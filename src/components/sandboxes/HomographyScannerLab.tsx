import React, { useEffect, useRef, useState } from 'react';
import type { SandboxTheme } from './DetectorRepairLab';

interface Point {
  x: number;
  y: number;
}

type ScanMode = 'sauvola' | 'color' | 'contrast' | 'edges';

interface Props {
  theme: SandboxTheme;
}

const DEFAULT_CORNERS: Point[] = [
  { x: 66, y: 38 }, // TL
  { x: 248, y: 58 }, // TR
  { x: 274, y: 214 }, // BR
  { x: 42, y: 198 }, // BL
];

/**
 * Solve the 8-DOF planar projective homography H mapping 4 destination corners
 * (x, y) to 4 source corners (u, v) via Gaussian elimination with partial pivoting.
 * Returns [h0..h7] with h8 = 1, or null if the quadrilateral is degenerate.
 */
function solveHomography(srcRect: Point[], dstQuad: Point[]): number[] | null {
  const A: number[][] = [];
  const b: number[] = [];

  for (let i = 0; i < 4; i++) {
    const x = srcRect[i].x;
    const y = srcRect[i].y;
    const u = dstQuad[i].x;
    const v = dstQuad[i].y;
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]);
    b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]);
    b.push(v);
  }

  const n = 8;
  for (let col = 0; col < n; col++) {
    let pivot = col;
    let maxVal = Math.abs(A[col][col]);
    for (let r = col + 1; r < n; r++) {
      const val = Math.abs(A[r][col]);
      if (val > maxVal) {
        maxVal = val;
        pivot = r;
      }
    }
    if (maxVal < 1e-10) return null;

    if (pivot !== col) {
      [A[col], A[pivot]] = [A[pivot], A[col]];
      [b[col], b[pivot]] = [b[pivot], b[col]];
    }

    const diag = A[col][col];
    for (let c = col; c < n; c++) A[col][c] /= diag;
    b[col] /= diag;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = A[r][col];
      if (Math.abs(factor) < 1e-12) continue;
      for (let c = col; c < n; c++) A[r][c] -= factor * A[col][c];
      b[r] -= factor * b[col];
    }
  }
  return b;
}

/** Build 2D summed-area tables (integral image + squared integral image) for O(1) window stats. */
function buildIntegralTables(buf: Float32Array, w: number, h: number) {
  const stride = w + 1;
  const sum = new Float64Array((h + 1) * stride);
  const sq = new Float64Array((h + 1) * stride);
  for (let y = 0; y < h; y++) {
    let rowSum = 0;
    let rowSq = 0;
    const prevRow = y * stride;
    const currRow = (y + 1) * stride;
    for (let x = 0; x < w; x++) {
      const v = buf[y * w + x];
      rowSum += v;
      rowSq += v * v;
      sum[currRow + x + 1] = sum[prevRow + x + 1] + rowSum;
      sq[currRow + x + 1] = sq[prevRow + x + 1] + rowSq;
    }
  }
  return { sum, sq, stride };
}

function queryWindowStats(
  sum: Float64Array,
  sq: Float64Array,
  stride: number,
  w: number,
  h: number,
  x: number,
  y: number,
  radius: number
) {
  const x0 = Math.max(0, x - radius);
  const y0 = Math.max(0, y - radius);
  const x1 = Math.min(w - 1, x + radius);
  const y1 = Math.min(h - 1, y + radius);
  const count = (x1 - x0 + 1) * (y1 - y0 + 1);

  const a = y0 * stride + x0;
  const b = y0 * stride + (x1 + 1);
  const c = (y1 + 1) * stride + x0;
  const d = (y1 + 1) * stride + (x1 + 1);

  const s = sum[d] - sum[b] - sum[c] + sum[a];
  const s2 = sq[d] - sq[b] - sq[c] + sq[a];
  const mean = s / count;
  const variance = Math.max(0, s2 / count - mean * mean);
  return { mean, std: Math.sqrt(variance) };
}

export const HomographyScannerLab: React.FC<Props> = ({ theme }) => {
  const [corners, setCorners] = useState<Point[]>(DEFAULT_CORNERS);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [mode, setMode] = useState<ScanMode>('sauvola');
  const [projMeta, setProjMeta] = useState<{ h31: number; h32: number; valid: boolean }>({
    h31: 0,
    h32: 0,
    valid: true,
  });
  const srcCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dstCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const accent = theme === 'vision-os' ? '#E85D2A' : '#D9822B';
  const bg = theme === 'vision-os' ? '#131519' : '#10100E';
  const surface = theme === 'vision-os' ? '#1A1D22' : '#161513';
  const border = 'rgba(255,255,255,0.11)';
  const text = '#F4F3EF';
  const muted = '#8D95A0';
  const mono = theme === 'atelier' ? "'IBM Plex Mono', monospace" : "'JetBrains Mono', monospace";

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

    // 1. Render desk surface
    const deskGrad = sCtx.createLinearGradient(0, 0, W, H);
    deskGrad.addColorStop(0, '#1e242b');
    deskGrad.addColorStop(1, '#0f1318');
    sCtx.fillStyle = deskGrad;
    sCtx.fillRect(0, 0, W, H);

    sCtx.strokeStyle = 'rgba(255,255,255,0.04)';
    for (let x = 0; x < W; x += 24) {
      sCtx.beginPath();
      sCtx.moveTo(x, 0);
      sCtx.lineTo(x, H);
      sCtx.stroke();
    }

    // 2. Render tilted synthetic document using a true forward projective homography
    const docPts = DEFAULT_CORNERS;
    const unitRect: Point[] = [
      { x: 0, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 1 },
      { x: 0, y: 1 },
    ];
    const hDoc = solveHomography(unitRect, docPts);

    const projectDoc = (u: number, v: number): Point => {
      if (!hDoc) return { x: 0, y: 0 };
      const denom = hDoc[6] * u + hDoc[7] * v + 1;
      return {
        x: (hDoc[0] * u + hDoc[1] * v + hDoc[2]) / denom,
        y: (hDoc[3] * u + hDoc[4] * v + hDoc[5]) / denom,
      };
    };

    sCtx.save();
    sCtx.beginPath();
    sCtx.moveTo(docPts[0].x, docPts[0].y);
    docPts.slice(1).forEach((p) => sCtx.lineTo(p.x, p.y));
    sCtx.closePath();
    const paperGrad = sCtx.createLinearGradient(45, 35, 265, 215);
    paperGrad.addColorStop(0, '#f3efe6');
    paperGrad.addColorStop(0.46, '#e7e1d5');
    paperGrad.addColorStop(0.54, '#9b9487'); // realistic diagonal cast shadow
    paperGrad.addColorStop(1, '#7e786c');
    sCtx.fillStyle = paperGrad;
    sCtx.fill();

    const drawQuadBar = (u0: number, u1: number, v0: number, v1: number, color: string) => {
      const p0 = projectDoc(u0, v0);
      const p1 = projectDoc(u1, v0);
      const p2 = projectDoc(u1, v1);
      const p3 = projectDoc(u0, v1);
      sCtx.beginPath();
      sCtx.moveTo(p0.x, p0.y);
      sCtx.lineTo(p1.x, p1.y);
      sCtx.lineTo(p2.x, p2.y);
      sCtx.lineTo(p3.x, p3.y);
      sCtx.closePath();
      sCtx.fillStyle = color;
      sCtx.fill();
    };

    drawQuadBar(0.1, 0.9, 0.08, 0.14, '#1b1d22');
    drawQuadBar(0.1, 0.56, 0.19, 0.23, '#3c434f');
    drawQuadBar(0.72, 0.9, 0.19, 0.23, '#b84a27');
    [0.3, 0.39, 0.48, 0.57, 0.66].forEach((v, i) => {
      drawQuadBar(0.1, 0.42 + (i % 3) * 0.12, v, v + 0.036, '#1f2228');
      drawQuadBar(0.74, 0.9, v, v + 0.036, '#2d3139');
    });
    drawQuadBar(0.1, 0.9, 0.76, 0.785, '#52525b');
    drawQuadBar(0.1, 0.45, 0.83, 0.89, '#111827');
    drawQuadBar(0.68, 0.9, 0.83, 0.89, '#1d4ed8');
    sCtx.restore();

    // Capture raw pixels BEFORE drawing interactive handles
    const srcImg = sCtx.getImageData(0, 0, W, H);

    // 3. Draw draggable 4-corner quadrilateral overlay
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

    // 4. Solve real 3x3 inverse projective homography (dst -> src) and resample bilinearly
    const DW = 220;
    const DH = 244;
    dst.width = DW;
    dst.height = DH;
    const outImg = dCtx.createImageData(DW, DH);
    const sData = srcImg.data;
    const dData = outImg.data;

    const dstRect: Point[] = [
      { x: 0, y: 0 },
      { x: DW - 1, y: 0 },
      { x: DW - 1, y: DH - 1 },
      { x: 0, y: DH - 1 },
    ];
    const Hinv = solveHomography(dstRect, corners);
    if (!Hinv) {
      setProjMeta({ h31: 0, h32: 0, valid: false });
      dCtx.putImageData(outImg, 0, 0);
      return;
    }
    setProjMeta({ h31: Hinv[6], h32: Hinv[7], valid: true });

    const grayBuf = new Float32Array(DW * DH);
    const rBuf = new Float32Array(DW * DH);
    const gBuf = new Float32Array(DW * DH);
    const bBuf = new Float32Array(DW * DH);

    for (let y = 0; y < DH; y++) {
      for (let x = 0; x < DW; x++) {
        const denom = Hinv[6] * x + Hinv[7] * y + 1.0;
        const sx = (Hinv[0] * x + Hinv[1] * y + Hinv[2]) / denom;
        const sy = (Hinv[3] * x + Hinv[4] * y + Hinv[5]) / denom;

        const x0 = Math.max(0, Math.min(W - 2, Math.floor(sx)));
        const y0 = Math.max(0, Math.min(H - 2, Math.floor(sy)));
        const fx = Math.max(0, Math.min(1, sx - x0));
        const fy = Math.max(0, Math.min(1, sy - y0));

        const i00 = (y0 * W + x0) * 4;
        const i10 = i00 + 4;
        const i01 = i00 + W * 4;
        const i11 = i01 + 4;

        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;

        const r = sData[i00] * w00 + sData[i10] * w10 + sData[i01] * w01 + sData[i11] * w11;
        const g = sData[i00 + 1] * w00 + sData[i10 + 1] * w10 + sData[i01 + 1] * w01 + sData[i11 + 1] * w11;
        const b = sData[i00 + 2] * w00 + sData[i10 + 2] * w10 + sData[i01 + 2] * w01 + sData[i11 + 2] * w11;

        const di = y * DW + x;
        rBuf[di] = r;
        gBuf[di] = g;
        bBuf[di] = b;
        grayBuf[di] = 0.299 * r + 0.587 * g + 0.114 * b;
      }
    }

    if (mode === 'sauvola') {
      // Real O(1) Sauvola (2000) local binarization via summed-area tables (no hardcoded gradient)
      const { sum, sq, stride } = buildIntegralTables(grayBuf, DW, DH);
      const radius = 14;
      const k = 0.22;
      for (let y = 0; y < DH; y++) {
        for (let x = 0; x < DW; x++) {
          const i = y * DW + x;
          const { mean, std } = queryWindowStats(sum, sq, stride, DW, DH, x, y, radius);
          const thresh = mean * (1.0 + k * (std / 128.0 - 1.0));
          const val = grayBuf[i] > thresh ? 250 : 18;
          const o = i * 4;
          dData[o] = val;
          dData[o + 1] = val;
          dData[o + 2] = val;
          dData[o + 3] = 255;
        }
      }
    } else if (mode === 'color') {
      // Real local background estimation (mean + 0.9*std upper envelope per channel) + division
      const tR = buildIntegralTables(rBuf, DW, DH);
      const tG = buildIntegralTables(gBuf, DW, DH);
      const tB = buildIntegralTables(bBuf, DW, DH);
      const radius = 18;
      for (let y = 0; y < DH; y++) {
        for (let x = 0; x < DW; x++) {
          const i = y * DW + x;
          const o = i * 4;
          const stR = queryWindowStats(tR.sum, tR.sq, tR.stride, DW, DH, x, y, radius);
          const stG = queryWindowStats(tG.sum, tG.sq, tG.stride, DW, DH, x, y, radius);
          const stB = queryWindowStats(tB.sum, tB.sq, tB.stride, DW, DH, x, y, radius);
          const bgR = Math.max(40, stR.mean + 0.9 * stR.std);
          const bgG = Math.max(40, stG.mean + 0.9 * stG.std);
          const bgB = Math.max(40, stB.mean + 0.9 * stB.std);
          dData[o] = Math.min(255, Math.round((rBuf[i] / bgR) * 246));
          dData[o + 1] = Math.min(255, Math.round((gBuf[i] / bgG) * 246));
          dData[o + 2] = Math.min(255, Math.round((bBuf[i] / bgB) * 246));
          dData[o + 3] = 255;
        }
      }
    } else if (mode === 'contrast') {
      // Local contrast normalization using windowed mean/std
      const { sum, sq, stride } = buildIntegralTables(grayBuf, DW, DH);
      const radius = 22;
      for (let y = 0; y < DH; y++) {
        for (let x = 0; x < DW; x++) {
          const i = y * DW + x;
          const o = i * 4;
          const { mean, std } = queryWindowStats(sum, sq, stride, DW, DH, x, y, radius);
          const norm = 190 + ((grayBuf[i] - mean) / Math.max(18, std)) * 58;
          const val = Math.max(0, Math.min(255, Math.round(norm)));
          dData[o] = val;
          dData[o + 1] = val;
          dData[o + 2] = val;
          dData[o + 3] = 255;
        }
      }
    } else {
      // 3x3 Sobel gradient magnitude
      for (let y = 0; y < DH; y++) {
        const ym = Math.max(0, y - 1);
        const yp = Math.min(DH - 1, y + 1);
        for (let x = 0; x < DW; x++) {
          const xm = Math.max(0, x - 1);
          const xp = Math.min(DW - 1, x + 1);
          const gx =
            -grayBuf[ym * DW + xm] +
            grayBuf[ym * DW + xp] -
            2 * grayBuf[y * DW + xm] +
            2 * grayBuf[y * DW + xp] -
            grayBuf[yp * DW + xm] +
            grayBuf[yp * DW + xp];
          const gy =
            -grayBuf[ym * DW + xm] -
            2 * grayBuf[ym * DW + x] -
            grayBuf[ym * DW + xp] +
            grayBuf[yp * DW + xm] +
            2 * grayBuf[yp * DW + x] +
            grayBuf[yp * DW + xp];
          const mag = Math.min(255, Math.round(Math.hypot(gx, gy) * 0.65));
          const o = (y * DW + x) * 4;
          dData[o] = mag > 26 ? 217 : 14;
          dData[o + 1] = mag > 26 ? Math.min(230, Math.round(mag * 0.78)) : 14;
          dData[o + 2] = mag > 26 ? 48 : 13;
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
            8-DOF PROJECTIVE HOMOGRAPHY · DRAG THE 4 CORNERS
          </div>
          <div style={{ fontSize: 15.5, fontWeight: 600, marginTop: 2 }}>
            3×3 DLT Homography Warp &amp; Integral-Image Sauvola Binarization
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(
            [
              ['sauvola', 'Sauvola B&W'],
              ['color', 'Shadow-Free Color'],
              ['contrast', 'Local Contrast'],
              ['edges', 'Sobel 3×3'],
            ] as [ScanMode, string][]
          ).map(([m, label]) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              style={{
                padding: '5px 10px',
                borderRadius: 3,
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
              borderRadius: 3,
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
        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 4, padding: 10 }}>
          <div style={{ fontFamily: mono, fontSize: 10, color: muted, marginBottom: 6 }}>
            SOURCE QUAD · DRAG [TL, TR, BR, BL] HANDLES
          </div>
          <canvas
            ref={srcCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDragIdx(null)}
            style={{
              width: '100%',
              height: 'auto',
              borderRadius: 2,
              cursor: dragIdx !== null ? 'grabbing' : 'grab',
              touchAction: 'none',
              display: 'block',
            }}
          />
        </div>

        <div style={{ background: surface, border: `1px solid ${border}`, borderRadius: 4, padding: 10 }}>
          <div
            style={{
              fontFamily: mono,
              fontSize: 10,
              color: accent,
              marginBottom: 6,
              display: 'flex',
              justifyContent: 'space-between',
              gap: 8,
            }}
          >
            <span>RECTIFIED OUTPUT ({mode.toUpperCase()})</span>
            <span style={{ color: muted }}>
              {projMeta.valid
                ? `h31=${projMeta.h31.toExponential(1)} h32=${projMeta.h32.toExponential(1)}`
                : 'DEGENERATE QUAD'}
            </span>
          </div>
          <canvas
            ref={dstCanvasRef}
            style={{ width: '100%', maxWidth: 230, margin: '0 auto', height: 'auto', borderRadius: 2, display: 'block' }}
          />
        </div>
      </div>
    </div>
  );
};
