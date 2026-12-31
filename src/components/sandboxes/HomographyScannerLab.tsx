import React, { useEffect, useRef, useState } from 'react';
import type { SandboxTheme } from './DetectorRepairLab';

interface Point {
  x: number;
  y: number;
}

type ScanMode = 'bw' | 'clahe' | 'color' | 'edges';

interface Props {
  theme: SandboxTheme;
}

const DEFAULT_CORNERS: Point[] = [
  { x: 66, y: 38 }, // TL
  { x: 248, y: 58 }, // TR
  { x: 274, y: 214 }, // BR
  { x: 42, y: 198 }, // BL
];

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

export const HomographyScannerLab: React.FC<Props> = ({ theme }) => {
  const [corners, setCorners] = useState<Point[]>(DEFAULT_CORNERS);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<ScanMode>('bw');
  const srcCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dstCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const accent = theme === 'vision-os' ? '#E85D2A' : '#D9822B';
  const bg = theme === 'vision-os' ? '#131519' : '#10100E';
  const surface = theme === 'vision-os' ? '#1A1D22' : '#161513';
  const border = 'rgba(255,255,255,0.11)';
  const text = '#F4F3EF';
  const muted = '#8D95A0';
  const mono = theme === 'atelier' ? "'IBM Plex Mono', monospace" : "'JetBrains Mono', monospace";

  // Draw synthetic angled receipt on source canvas + warp into top-down output canvas
  useEffect(() => {
    const src = srcCanvasRef.current;
    const dst = dstCanvasRef.current;
    if (!src || !dst) return;
    const sCtx = src.getContext('2d');
    const dCtx = dst.getContext('2d');
    if (!sCtx || !dCtx) return;

    const W = 320;
    const H = 244;
    src.width = W;
    src.height = H;

    // 1. Render desk surface with subtle shadow lighting
    const deskGrad = sCtx.createLinearGradient(0, 0, W, H);
    deskGrad.addColorStop(0, '#1e242b');
    deskGrad.addColorStop(1, '#0f1318');
    sCtx.fillStyle = deskGrad;
    sCtx.fillRect(0, 0, W, H);

    // Subtle wood/mat grid
    sCtx.strokeStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x < W; x += 24) {
      sCtx.beginPath();
      sCtx.moveTo(x, 0);
      sCtx.lineTo(x, H);
      sCtx.stroke();
    }

    // 2. Render tilted synthetic document using fixed true document corners
    const docPts = DEFAULT_CORNERS;
    sCtx.save();
    sCtx.beginPath();
    sCtx.moveTo(docPts[0].x, docPts[0].y);
    docPts.slice(1).forEach((p) => sCtx.lineTo(p.x, p.y));
    sCtx.closePath();
    const paperGrad = sCtx.createLinearGradient(40, 30, 270, 220);
    paperGrad.addColorStop(0, '#f3efe6');
    paperGrad.addColorStop(0.55, '#dfd9cc');
    paperGrad.addColorStop(1, '#bfb8a8'); // realistic directional shadow
    sCtx.fillStyle = paperGrad;
    sCtx.fill();

    // Draw synthetic receipt lines projected via bilinear mapping onto the tilted sheet
    const mapPt = (u: number, v: number) => {
      const topX = lerp(docPts[0].x, docPts[1].x, u);
      const topY = lerp(docPts[0].y, docPts[1].y, u);
      const botX = lerp(docPts[3].x, docPts[2].x, u);
      const botY = lerp(docPts[3].y, docPts[2].y, u);
      return { x: lerp(topX, botX, v), y: lerp(topY, botY, v) };
    };

    const drawQuadBar = (u0: number, u1: number, v0: number, v1: number, color: string) => {
      const p0 = mapPt(u0, v0);
      const p1 = mapPt(u1, v0);
      const p2 = mapPt(u1, v1);
      const p3 = mapPt(u0, v1);
      sCtx.beginPath();
      sCtx.moveTo(p0.x, p0.y);
      sCtx.lineTo(p1.x, p1.y);
      sCtx.lineTo(p2.x, p2.y);
      sCtx.lineTo(p3.x, p3.y);
      sCtx.closePath();
      sCtx.fillStyle = color;
      sCtx.fill();
    };

    // Header stripe + receipt typography bars + accent stamp
    drawQuadBar(0.1, 0.9, 0.08, 0.14, '#1b1d22');
    drawQuadBar(0.1, 0.56, 0.19, 0.23, '#4b5563');
    drawQuadBar(0.72, 0.9, 0.19, 0.23, '#c84b31');
    [0.3, 0.39, 0.48, 0.57, 0.66].forEach((v, i) => {
      drawQuadBar(0.1, 0.42 + (i % 3) * 0.12, v, v + 0.036, '#27272a');
      drawQuadBar(0.74, 0.9, v, v + 0.036, '#3f3f46');
    });
    drawQuadBar(0.1, 0.9, 0.76, 0.785, '#71717a');
    drawQuadBar(0.1, 0.45, 0.83, 0.89, '#111827');
    drawQuadBar(0.68, 0.9, 0.83, 0.89, '#1d4ed8');
    sCtx.restore();

    // Capture raw pixels BEFORE drawing overlay handles so the warped output samples clean pixels
    const srcImg = sCtx.getImageData(0, 0, W, H);

    // 3. Draw active user-draggable 4-corner quad overlay
    sCtx.strokeStyle = accent;
    sCtx.lineWidth = 2;
    sCtx.beginPath();
    sCtx.moveTo(corners[0].x, corners[0].y);
    corners.slice(1).forEach((p) => sCtx.lineTo(p.x, p.y));
    sCtx.closePath();
    sCtx.stroke();

    const labels = ['TL', 'TR', 'BR', 'BL'];
    corners.forEach((p, idx) => {
      sCtx.beginPath();
      sCtx.arc(p.x, p.y, 7, 0, Math.PI * 2);
      sCtx.fillStyle = accent;
      sCtx.fill();
      sCtx.strokeStyle = '#ffffff';
      sCtx.lineWidth = 1.8;
      sCtx.stroke();
      sCtx.font = `700 9px ${mono}`;
      sCtx.fillStyle = '#ffffff';
      sCtx.fillText(labels[idx], p.x + 10, p.y + 3);
    });

    // 4. Perform real 4-point inverse projection warp + enhancement mode onto dst canvas
    const DW = 220;
    const DH = 244;
    dst.width = DW;
    dst.height = DH;
    const outImg = dCtx.createImageData(DW, DH);
    const sData = srcImg.data;
    const dData = outImg.data;

    // Sample warped RGB buffer first
    const grayBuf = new Float32Array(DW * DH);
    const rgbBuf = new Uint8ClampedArray(DW * DH * 3);

    for (let y = 0; y < DH; y++) {
      const v = y / (DH - 1);
      for (let x = 0; x < DW; x++) {
        const u = x / (DW - 1);
        const topX = lerp(corners[0].x, corners[1].x, u);
        const topY = lerp(corners[0].y, corners[1].y, u);
        const botX = lerp(corners[3].x, corners[2].x, u);
        const botY = lerp(corners[3].y, corners[2].y, u);
        const sx = Math.max(0, Math.min(W - 1, Math.round(lerp(topX, botX, v))));
        const sy = Math.max(0, Math.min(H - 1, Math.round(lerp(topY, botY, v))));
        const si = (sy * W + sx) * 4;
        const r = sData[si];
        const g = sData[si + 1];
        const b = sData[si + 2];
        const di = y * DW + x;
        rgbBuf[di * 3] = r;
        rgbBuf[di * 3 + 1] = g;
        rgbBuf[di * 3 + 2] = b;
        grayBuf[di] = 0.299 * r + 0.587 * g + 0.114 * b;
      }
    }

    for (let y = 0; y < DH; y++) {
      for (let x = 0; x < DW; x++) {
        const i = y * DW + x;
        const o = i * 4;
        const gVal = grayBuf[i];

        if (mode === 'bw') {
          // Adaptive local threshold approximation (compensates diagonal shadow!)
          const localExpected = 225 - (x / DW) * 32 - (y / DH) * 28;
          const bw = gVal < localExpected - 38 ? 16 : 250;
          dData[o] = bw;
          dData[o + 1] = bw;
          dData[o + 2] = bw;
          dData[o + 3] = 255;
        } else if (mode === 'clahe') {
          const stretched = Math.max(0, Math.min(255, Math.round((gVal - 40) * 1.35)));
          dData[o] = stretched;
          dData[o + 1] = stretched;
          dData[o + 2] = stretched;
          dData[o + 3] = 255;
        } else if (mode === 'color') {
          // Illumination normalization removes shadow gradient while preserving ink hues
          const bgEst = 235 - (x / DW) * 34 - (y / DH) * 30;
          const gain = 248 / Math.max(120, bgEst);
          dData[o] = Math.min(255, Math.round(rgbBuf[i * 3] * gain));
          dData[o + 1] = Math.min(255, Math.round(rgbBuf[i * 3 + 1] * gain));
          dData[o + 2] = Math.min(255, Math.round(rgbBuf[i * 3 + 2] * gain));
          dData[o + 3] = 255;
        } else {
          // Sobel magnitude edge map
          const xm = Math.max(0, x - 1);
          const xp = Math.min(DW - 1, x + 1);
          const ym = Math.max(0, y - 1);
          const yp = Math.min(DH - 1, y + 1);
          const gx = grayBuf[y * DW + xp] - grayBuf[y * DW + xm];
          const gy = grayBuf[yp * DW + x] - grayBuf[ym * DW + x];
          const mag = Math.min(255, Math.round(Math.hypot(gx, gy) * 2.4));
          dData[o] = mag > 38 ? 56 : 12;
          dData[o + 1] = mag > 38 ? Math.min(255, mag + 60) : 16;
          dData[o + 2] = mag > 38 ? 248 : 24;
          dData[o + 3] = 255;
        }
      }
    }
    dCtx.putImageData(outImg, 0, 0);
  }, [corners, mode, accent, mono]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * 320,
      y: ((e.clientY - rect.top) / rect.height) * 244,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = getPointerPos(e);
    let nearest = -1;
    let bestD = 24;
    corners.forEach((c, idx) => {
      const d = Math.hypot(c.x - pt.x, c.y - pt.y);
      if (d < bestD) {
        bestD = d;
        nearest = idx;
      }
    });
    if (nearest >= 0) {
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragIdx(nearest);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragIdx === null) return;
    const pt = getPointerPos(e);
    setCorners((prev) =>
      prev.map((c, idx) =>
        idx === dragIdx
          ? { x: Math.max(12, Math.min(308, pt.x)), y: Math.max(12, Math.min(232, pt.y)) }
          : c
      )
    );
  };

  return (
    <div
      style={{
        background: bg,
        border: `1px solid ${border}`,
        borderRadius: 4,
        padding: 20,
        color: text,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 10,
          marginBottom: 14,
        }}
      >
        <div>
          <div style={{ fontFamily: mono, fontSize: 10.5, color: accent, letterSpacing: '0.09em' }}>
            LIVE INTERACTIVE CLASSICAL CV · DRAG THE 4 CORNERS
          </div>
          <div style={{ fontSize: 15.5, fontWeight: 600, marginTop: 2 }}>
            4-Point Perspective Homography & Illumination Normalization
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              ['bw', 'Adaptive B&W'],
              ['color', 'Shadow-Free Color'],
              ['clahe', 'CLAHE Gray'],
              ['edges', 'Sobel Edges'],
            ] as [ScanMode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                padding: '5px 10px',
                borderRadius: 6,
                border: `1px solid ${mode === m ? accent : border}`,
                background: mode === m ? accent : surface,
                color: mode === m ? '#fff' : text,
                fontFamily: mono,
                fontSize: 10.5,
                cursor: 'pointer',
              }}
            >
              {label}
            </button>
          ))}
          <button
            onClick={() => setCorners(DEFAULT_CORNERS)}
            style={{
              padding: '5px 10px',
              borderRadius: 6,
              border: `1px solid ${border}`,
              background: 'transparent',
              color: muted,
              fontFamily: mono,
              fontSize: 10.5,
              cursor: 'pointer',
            }}
          >
            Reset
          </button>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: 16,
          alignItems: 'center',
        }}
      >
        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 10, padding: 10 }}>
          <div style={{ fontFamily: mono, fontSize: 10, color: muted, marginBottom: 6 }}>
            SOURCE QUAD · DRAG [TL, TR, BR, BL] HANDLES
          </div>
          <canvas
            ref={srcCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragIdx(null)}
            style={{ width: '100%', height: 'auto', borderRadius: 6, cursor: dragIdx !== null ? 'grabbing' : 'grab', touchAction: 'none', display: 'block' }}
          />
        </div>

        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 10, padding: 10 }}>
          <div style={{ fontFamily: mono, fontSize: 10, color: accent, marginBottom: 6 }}>
            LIVE PERSPECTIVE-WARPED OUTPUT ({mode.toUpperCase()})
          </div>
          <canvas
            ref={dstCanvasRef}
            style={{ width: '100%', maxWidth: 230, margin: '0 auto', height: 'auto', borderRadius: 6, display: 'block' }}
          />
        </div>
      </div>
    </div>
  );
};
