import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { SandboxTheme } from './DetectorRepairLab';

// Standard JPEG luminance quantization table (Annex K.1)
const BASE_Q_LUMA = [
  [16, 11, 10, 16, 24, 40, 51, 61],
  [12, 12, 14, 19, 26, 58, 60, 55],
  [14, 13, 16, 24, 40, 57, 69, 56],
  [14, 17, 22, 29, 51, 87, 80, 62],
  [18, 22, 37, 56, 68, 109, 103, 77],
  [24, 35, 55, 64, 81, 104, 113, 92],
  [49, 64, 78, 87, 103, 121, 120, 101],
  [72, 92, 95, 98, 112, 100, 103, 99],
];

type PatchPreset = 'portrait' | 'diagonal' | 'checker' | 'ring';

function makePatch(preset: PatchPreset): number[][] {
  const grid: number[][] = [];
  for (let y = 0; y < 8; y++) {
    const row: number[] = [];
    for (let x = 0; x < 8; x++) {
      let v = 128;
      if (preset === 'portrait') {
        const dx = x - 3.5;
        const dy = y - 3.5;
        const r = Math.sqrt(dx * dx + dy * dy);
        v = 215 - r * 32 + Math.sin(x * 0.9) * 20;
      } else if (preset === 'diagonal') {
        v = 30 + ((x + y) / 14) * 205 + (x === y ? 24 : 0);
      } else if (preset === 'checker') {
        v = ((Math.floor(x / 2) + Math.floor(y / 2)) % 2 === 0 ? 225 : 35) + x * 2;
      } else {
        const d = Math.hypot(x - 3.5, y - 3.5);
        v = 128 + Math.cos(d * 2.1) * 95;
      }
      row.push(Math.max(0, Math.min(255, Math.round(v))));
    }
    grid.push(row);
  }
  return grid;
}

function alpha(k: number) {
  return k === 0 ? 1 / Math.sqrt(2) : 1;
}

function dct2d(block: number[][]): number[][] {
  const out = Array.from({ length: 8 }, () => new Array<number>(8).fill(0));
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      let sum = 0;
      for (let x = 0; x < 8; x++) {
        for (let y = 0; y < 8; y++) {
          sum +=
            (block[y][x] - 128) *
            Math.cos(((2 * x + 1) * u * Math.PI) / 16) *
            Math.cos(((2 * y + 1) * v * Math.PI) / 16);
        }
      }
      out[v][u] = 0.25 * alpha(u) * alpha(v) * sum;
    }
  }
  return out;
}

function idct2d(coeff: number[][]): number[][] {
  const out = Array.from({ length: 8 }, () => new Array<number>(8).fill(0));
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      let sum = 0;
      for (let v = 0; v < 8; v++) {
        for (let u = 0; u < 8; u++) {
          sum +=
            alpha(u) *
            alpha(v) *
            coeff[v][u] *
            Math.cos(((2 * x + 1) * u * Math.PI) / 16) *
            Math.cos(((2 * y + 1) * v * Math.PI) / 16);
        }
      }
      out[y][x] = Math.max(0, Math.min(255, Math.round(0.25 * sum + 128)));
    }
  }
  return out;
}

function scaledQTable(quality: number): number[][] {
  const q = Math.max(1, Math.min(100, quality));
  const scale = q < 50 ? 5000 / q : 200 - 2 * q;
  return BASE_Q_LUMA.map((row) =>
    row.map((val) => Math.max(1, Math.min(255, Math.floor((val * scale + 50) / 100))))
  );
}

interface Props {
  theme: SandboxTheme;
}

export const DctCodecLab: React.FC<Props> = ({ theme }) => {
  const [preset, setPreset] = useState<PatchPreset>('portrait');
  const [quality, setQuality] = useState<number>(42);
  const [hoverBin, setHoverBin] = useState<[number, number]>([1, 2]);
  const basisRef = useRef<HTMLCanvasElement | null>(null);

  const accent = theme === 'vision-os' ? '#E85D2A' : '#D9822B';
  const bg = theme === 'vision-os' ? '#131519' : '#10100E';
  const surface = theme === 'vision-os' ? '#1A1D22' : '#161513';
  const border = 'rgba(255,255,255,0.11)';
  const text = '#F4F3EF';
  const muted = '#8D95A0';
  const mono = theme === 'atelier' ? "'IBM Plex Mono', monospace" : "'JetBrains Mono', monospace";

  const { original, quantized, reconstructed, qTable, zeros, psnr } = useMemo(() => {
    const orig = makePatch(preset);
    const freq = dct2d(orig);
    const qt = scaledQTable(quality);
    const qMat = freq.map((row, v) => row.map((val, u) => Math.round(val / qt[v][u])));
    const deq = qMat.map((row, v) => row.map((val, u) => val * qt[v][u]));
    const recon = idct2d(deq);

    let zeroCount = 0;
    let mseSum = 0;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        if (qMat[y][x] === 0) zeroCount++;
        const diff = orig[y][x] - recon[y][x];
        mseSum += diff * diff;
      }
    }
    const mse = mseSum / 64;
    const psnrVal = mse === 0 ? 99.9 : +(10 * Math.log10((255 * 255) / mse)).toFixed(1);
    return {
      original: orig,
      quantized: qMat,
      reconstructed: recon,
      qTable: qt,
      zeros: zeroCount,
      psnr: psnrVal,
    };
  }, [preset, quality]);

  useEffect(() => {
    const canvas = basisRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = 96;
    canvas.width = size;
    canvas.height = size;
    const [u, v] = hoverBin;
    const cell = size / 8;
    for (let y = 0; y < 8; y++) {
      for (let x = 0; x < 8; x++) {
        const b =
          Math.cos(((2 * x + 1) * u * Math.PI) / 16) *
          Math.cos(((2 * y + 1) * v * Math.PI) / 16);
        const lum = Math.round(((b + 1) / 2) * 255);
        ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }
  }, [hoverBin]);

  const sparsity = Math.round((zeros / 64) * 100);
  const [hu, hv] = hoverBin;

  const render8x8 = (grid: number[][], label: string, isResidual = false) => (
    <div>
      <div style={{ fontFamily: mono, fontSize: 10.5, color: muted, marginBottom: 6 }}>{label}</div>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(8, 1fr)',
          width: 128,
          height: 128,
          border: `1px solid ${border}`,
          overflow: 'hidden',
          borderRadius: 4,
        }}
      >
        {grid.flatMap((row, y) =>
          row.map((val, x) => {
            const c = isResidual ? Math.min(255, Math.abs(val) * 6) : val;
            return (
              <div
                key={`${x}-${y}`}
                style={{
                  background: isResidual
                    ? `rgb(${c}, ${Math.round(c * 0.35)}, ${Math.round(c * 0.2)})`
                    : `rgb(${c},${c},${c})`,
                }}
              />
            );
          })
        )}
      </div>
    </div>
  );

  const residual = original.map((row, y) => row.map((v, x) => v - reconstructed[y][x]));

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
            LIVE IN-BROWSER 2D-DCT CODEC · ZERO LIBRARIES
          </div>
          <div style={{ fontSize: 15.5, fontWeight: 600, marginTop: 2 }}>
            8×8 Frequency Quantization & Reconstruction Explorer
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {(['portrait', 'diagonal', 'checker', 'ring'] as PatchPreset[]).map((p) => (
            <button
              key={p}
              onClick={() => setPreset(p)}
              style={{
                padding: '5px 10px',
                borderRadius: 6,
                border: `1px solid ${preset === p ? accent : border}`,
                background: preset === p ? accent : surface,
                color: preset === p ? '#fff' : text,
                fontFamily: mono,
                fontSize: 10.5,
                textTransform: 'uppercase',
                cursor: 'pointer',
              }}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Quality Slider */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          padding: '10px 14px',
          background: surface,
          border: `1px solid ${border}`,
          borderRadius: 8,
          marginBottom: 16,
        }}
      >
        <span style={{ fontFamily: mono, fontSize: 11, color: muted }}>JPEG QUALITY (Q):</span>
        <input
          type="range"
          min={5}
          max={95}
          value={quality}
          onChange={(e) => setQuality(Number(e.target.value))}
          style={{ flex: 1, accentColor: accent, cursor: 'pointer' }}
        />
        <span style={{ fontFamily: mono, fontSize: 12, fontWeight: 700, color: accent, minWidth: 160, textAlign: 'right' }}>
          Q={quality} · {sparsity}% ZEROED · {psnr} dB
        </span>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 18, alignItems: 'start' }}>
        {/* Left: Quantized 8x8 matrix (hoverable) */}
        <div>
          <div style={{ fontFamily: mono, fontSize: 10.5, color: muted, marginBottom: 6 }}>
            QUANTIZED DCT COEFFICIENTS (HOVER ANY BIN u,v)
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 1fr)',
              gap: 3,
              background: surface,
              padding: 8,
              border: `1px solid ${border}`,
              borderRadius: 8,
            }}
          >
            {quantized.flatMap((row, v) =>
              row.map((val, u) => {
                const isZero = val === 0;
                const isHover = u === hu && v === hv;
                return (
                  <button
                    key={`${u}-${v}`}
                    onMouseEnter={() => setHoverBin([u, v])}
                    onClick={() => setHoverBin([u, v])}
                    style={{
                      aspectRatio: '1',
                      border: isHover ? `1.5px solid ${accent}` : `1px solid ${border}`,
                      borderRadius: 3,
                      background: isZero
                        ? 'transparent'
                        : 'rgba(232,93,42,0.18)',
                      color: isZero ? muted : text,
                      opacity: isZero ? 0.42 : 1,
                      fontFamily: mono,
                      fontSize: 10,
                      fontWeight: isZero ? 400 : 700,
                      cursor: 'pointer',
                      padding: 0,
                    }}
                  >
                    {val}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right: Spatial visuals + hovered 2D cosine basis */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {render8x8(original, 'INPUT 8×8')}
            {render8x8(reconstructed, 'IDCT RECON')}
            {render8x8(residual, '6× RESIDUAL', true)}
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              padding: 12,
              background: surface,
              border: `1px solid ${border}`,
              borderRadius: 8,
            }}
          >
            <canvas
              ref={basisRef}
              style={{ width: 72, height: 72, borderRadius: 4, border: `1px solid ${border}`, flexShrink: 0 }}
            />
            <div style={{ fontFamily: mono, fontSize: 11, lineHeight: 1.6 }}>
              <div style={{ color: accent, fontWeight: 700 }}>
                BASIS FUNCTION Φ({hu}, {hv})
              </div>
              <div>
                Quantized coeff: <strong>{quantized[hv][hu]}</strong> · Q-step: <strong>{qTable[hv][hu]}</strong>
              </div>
              <div style={{ color: muted }}>
                {hu === 0 && hv === 0
                  ? 'DC component (mean block brightness)'
                  : hu + hv > 6
                    ? 'High-frequency detail (aggressively pruned at low Q)'
                    : 'Mid-frequency edge / contour energy'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
