import React, { useEffect, useRef, useState } from 'react';

export type VisionKernel = 'sobel' | 'laplacian' | 'ycbcr' | 'magnifier';
export type PlateId = 'scanner' | 'stego' | 'vit' | 'canny';

const PLATES: { id: PlateId; label: string; src: string; caption: string }[] = [
  { id: 'scanner', label: 'Document Scanner', src: '/assets/doc_scanner_pipeline_v2.png', caption: 'document-scanner-cv · Multi-Cue Homography & Sauvola Pipeline' },
  { id: 'stego', label: 'Steganography', src: '/assets/stego_img.png', caption: 'Steganography v3 · Concealed RGB Container' },
  { id: 'vit', label: 'ViT Pos-Sim', src: '/assets/vit_posim.png', caption: 'CSC811 ViT · Learned 2D Pos-Emb Cosine Similarity' },
  { id: 'canny', label: 'Canny DSP', src: '/assets/cv_canny.png', caption: 'Image_Processing · Multi-Threshold Canny Edges' },
];

const KERNELS: { id: VisionKernel; label: string; spec: string }[] = [
  { id: 'sobel', label: 'SOBEL 3×3', spec: '√(Gx² + Gy²)' },
  { id: 'laplacian', label: 'LAPLACIAN HP', spec: 'HIGH-PASS RESIDUAL' },
  { id: 'ycbcr', label: 'YCbCr LUMA', spec: 'BT.601 SEPARATION' },
  { id: 'magnifier', label: '4× PIXEL PROBE', spec: 'NEAREST-NEIGHBOR' },
];

export const PixelKernelLab: React.FC = () => {
  const [kernel, setKernel] = useState<VisionKernel>('sobel');
  const [plate, setPlate] = useState<PlateId>('scanner');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const srcBufferRef = useRef<{ width: number; height: number; data: Uint8ClampedArray; gray: Float32Array } | null>(null);
  const pointerRef = useRef({ x: 0.25, y: 0.48 });

  const [probe, setProbe] = useState({ x: 0, y: 0, r: 0, g: 0, b: 0, luma: 0, grad: 0 });
  const [imgReady, setImgReady] = useState(false);

  const activePlate = PLATES.find((p) => p.id === plate) || PLATES[0];

  useEffect(() => {
    let cancelled = false;
    setImgReady(false);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const W = 760;
      const H = 400;
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const octx = off.getContext('2d');
      if (!octx) return;

      octx.fillStyle = '#0c0c0a';
      octx.fillRect(0, 0, W, H);

      const scale = Math.min((W - 28) / img.naturalWidth, (H - 28) / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      const dx = (W - dw) / 2;
      const dy = (H - dh) / 2;
      octx.drawImage(img, dx, dy, dw, dh);

      const imgData = octx.getImageData(0, 0, W, H);
      const gray = new Float32Array(W * H);
      for (let i = 0; i < W * H; i++) {
        gray[i] =
          0.299 * imgData.data[i * 4] +
          0.587 * imgData.data[i * 4 + 1] +
          0.114 * imgData.data[i * 4 + 2];
      }
      srcBufferRef.current = { width: W, height: H, data: imgData.data, gray };
      setImgReady(true);
    };
    img.src = activePlate.src;
    return () => {
      cancelled = true;
    };
  }, [activePlate.src]);

  const renderFrame = (nx: number, ny: number) => {
    const canvas = canvasRef.current;
    const buf = srcBufferRef.current;
    if (!canvas || !buf) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: W, height: H, data, gray } = buf;
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W;
      canvas.height = H;
    }

    const cx = Math.max(1, Math.min(W - 2, Math.round(nx * W)));
    const cy = Math.max(1, Math.min(H - 2, Math.round(ny * H)));
    const radius = 88;
    const r2 = radius * radius;

    const out = ctx.createImageData(W, H);
    const dst = out.data;
    dst.set(data);

    const minY = Math.max(1, cy - radius);
    const maxY = Math.min(H - 2, cy + radius);
    const minX = Math.max(1, cx - radius);
    const maxX = Math.min(W - 2, cx + radius);

    if (kernel === 'magnifier') {
      const zoom = 4;
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dy = y - cy;
          if (dx * dx + dy * dy > r2) continue;
          const sx = Math.max(0, Math.min(W - 1, Math.round(cx + dx / zoom)));
          const sy = Math.max(0, Math.min(H - 1, Math.round(cy + dy / zoom)));
          const si = (sy * W + sx) * 4;
          const di = (y * W + x) * 4;
          const gridEdge = (x - cx) % zoom === 0 || (y - cy) % zoom === 0;
          dst[di] = gridEdge ? Math.max(0, data[si] - 26) : data[si];
          dst[di + 1] = gridEdge ? Math.max(0, data[si + 1] - 26) : data[si + 1];
          dst[di + 2] = gridEdge ? Math.max(0, data[si + 2] - 26) : data[si + 2];
          dst[di + 3] = 255;
        }
      }
    } else {
      for (let y = minY; y <= maxY; y++) {
        for (let x = minX; x <= maxX; x++) {
          const dx = x - cx;
          const dy = y - cy;
          if (dx * dx + dy * dy > r2) continue;
          const idx = y * W + x;
          const di = idx * 4;

          if (kernel === 'sobel') {
            const tl = gray[(y - 1) * W + (x - 1)];
            const tc = gray[(y - 1) * W + x];
            const tr = gray[(y - 1) * W + (x + 1)];
            const ml = gray[y * W + (x - 1)];
            const mr = gray[y * W + (x + 1)];
            const bl = gray[(y + 1) * W + (x - 1)];
            const bc = gray[(y + 1) * W + x];
            const br = gray[(y + 1) * W + (x + 1)];
            const gx = -tl + tr - 2 * ml + 2 * mr - bl + br;
            const gy = -tl - 2 * tc - tr + bl + 2 * bc + br;
            const mag = Math.min(255, Math.round(Math.hypot(gx, gy) * 0.72));
            // Harmonized cadmium-ochre & warm-bone thermal edge mapping
            dst[di] = mag > 30 ? Math.min(255, Math.round(mag * 1.04)) : 14;
            dst[di + 1] = mag > 30 ? Math.round(mag * 0.64) : 14;
            dst[di + 2] = mag > 30 ? Math.round(mag * 0.28) : 12;
            dst[di + 3] = 255;
          } else if (kernel === 'laplacian') {
            const c = gray[idx];
            const lap =
              gray[(y - 1) * W + x] +
              gray[(y + 1) * W + x] +
              gray[y * W + (x - 1)] +
              gray[y * W + (x + 1)] -
              4 * c;
            const v = Math.min(255, Math.round(Math.abs(lap) * 2.6));
            dst[di] = Math.min(255, 14 + v);
            dst[di + 1] = Math.min(255, 14 + Math.round(v * 0.94));
            dst[di + 2] = Math.min(255, 12 + Math.round(v * 0.84));
            dst[di + 3] = 255;
          } else {
            const r = data[di];
            const g = data[di + 1];
            const b = data[di + 2];
            const yVal = Math.round(gray[idx]);
            const cr = Math.max(0, Math.min(255, Math.round(128 + 0.5 * r - 0.4187 * g - 0.0813 * b)));
            const cb = Math.max(0, Math.min(255, Math.round(128 - 0.1687 * r - 0.3313 * g + 0.5 * b)));
            dst[di] = Math.round(yVal * 0.55 + cr * 0.45);
            dst[di + 1] = Math.round(yVal * 0.85);
            dst[di + 2] = Math.round(yVal * 0.5 + cb * 0.5);
            dst[di + 3] = 255;
          }
        }
      }
    }

    ctx.putImageData(out, 0, 0);

    // Precision optical loupe bezel + center crosshair
    ctx.strokeStyle = '#D9822B';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(240, 236, 227, 0.78)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 10, cy);
    ctx.lineTo(cx - 3, cy);
    ctx.moveTo(cx + 3, cy);
    ctx.lineTo(cx + 10, cy);
    ctx.moveTo(cx, cy - 10);
    ctx.lineTo(cx, cy - 3);
    ctx.moveTo(cx, cy + 3);
    ctx.lineTo(cx, cy + 10);
    ctx.stroke();

    const labelY = cy - radius > 22 ? cy - radius - 8 : cy + radius + 16;
    ctx.font = '600 10px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#F0ECE3';
    ctx.textAlign = 'center';
    ctx.fillText(
      `${KERNELS.find((k) => k.id === kernel)?.label} · (${cx}, ${cy})`,
      Math.max(88, Math.min(W - 88, cx)),
      labelY
    );

    const ci = cy * W + cx;
    const gx = gray[cy * W + (cx + 1)] - gray[cy * W + (cx - 1)];
    const gy = gray[(cy + 1) * W + cx] - gray[(cy - 1) * W + cx];
    setProbe({
      x: cx,
      y: cy,
      r: data[ci * 4],
      g: data[ci * 4 + 1],
      b: data[ci * 4 + 2],
      luma: Math.round(gray[ci]),
      grad: Math.round(Math.hypot(gx, gy)),
    });
  };

  useEffect(() => {
    if (!imgReady) return;
    renderFrame(pointerRef.current.x, pointerRef.current.y);
  }, [imgReady, kernel]);

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.max(0.05, Math.min(0.95, (e.clientX - rect.left) / rect.width));
    const ny = Math.max(0.05, Math.min(0.95, (e.clientY - rect.top) / rect.height));
    pointerRef.current = { x: nx, y: ny };
    renderFrame(nx, ny);
  };

  return (
    <div className="at-kernel-lab">
      <div className="at-kernel-topbar">
        <div className="at-kernel-plates" role="tablist" aria-label="Workspace Image Plate">
          {PLATES.map((p) => (
            <button
              key={p.id}
              role="tab"
              aria-selected={plate === p.id}
              className={`at-plate-pill ${plate === p.id ? 'active' : ''}`}
              onClick={() => setPlate(p.id)}
            >
              {p.label}
            </button>
          ))}
        </div>
        <span className="at-probe-telemetry">
          RGB({probe.r}, {probe.g}, {probe.b}) · Y={probe.luma} · |∇I|={probe.grad}
        </span>
      </div>

      <div className="at-kernel-stage">
        <canvas
          ref={canvasRef}
          onPointerMove={onPointerMove}
          onPointerDown={onPointerMove}
          className="at-kernel-canvas"
        />
        <div className="at-kernel-caption">
          <span>{activePlate.caption}</span>
          <span>MOVE POINTER TO RUN LIVE 3×3 CONVOLUTION ON REAL PIXELS</span>
        </div>
      </div>

      <div className="at-kernel-controls" role="group" aria-label="Computer Vision Kernel">
        {KERNELS.map((k) => (
          <button
            key={k.id}
            className={`at-stage-btn ${kernel === k.id ? 'active' : ''}`}
            onClick={() => setKernel(k.id)}
          >
            {k.spec}
            <span>{k.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};
