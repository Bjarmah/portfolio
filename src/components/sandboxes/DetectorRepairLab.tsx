import React, { useEffect, useMemo, useRef, useState } from 'react';
import { DETECTOR_REPAIR_DATA } from '../../data/portfolio';

export type SandboxTheme = 'atelier' | 'vision-os';

interface Props {
  theme: SandboxTheme;
}

type MethodKey = 'original' | 'fwsp_fixed' | 'fwsp_guard' | 'ft_guard';

// Indices into filtered confirmationRows (which has 5 rows per head matching RESULTS.md)
const METHOD_OPTIONS: { key: MethodKey; label: string; rowIdx: number; badge: string }[] = [
  { key: 'original', label: 'Original Unedited', rowIdx: 0, badge: 'Baseline' },
  { key: 'fwsp_fixed', label: 'Closed-Form (Fixed)', rowIdx: 1, badge: 'Paper Setting (FWSP Reimpl.)' },
  { key: 'fwsp_guard', label: 'Closed-Form + Guard', rowIdx: 3, badge: '1,928 Labels · Ref' },
  { key: 'ft_guard', label: 'Capped FT + Guard', rowIdx: 4, badge: '1,928 Labels · Confirmed' },
];

const THEME_PALETTE: Record<
  SandboxTheme,
  {
    bg: string;
    surface: string;
    border: string;
    text: string;
    muted: string;
    realColor: string;
    fakeColor: string;
    fprFill: string;
    cutoffColor: string;
    accent: string;
    fontMono: string;
  }
> = {
  atelier: {
    bg: '#10100E',
    surface: '#161513',
    border: 'rgba(240, 236, 227, 0.13)',
    text: '#F0ECE3',
    muted: '#948E84',
    realColor: '#D6D1C6',
    fakeColor: '#D9822B',
    fprFill: 'rgba(217, 130, 43, 0.28)',
    cutoffColor: '#F0ECE3',
    accent: '#D9822B',
    fontMono: "'IBM Plex Mono', monospace",
  },
  'vision-os': {
    bg: '#131519',
    surface: '#1A1D22',
    border: 'rgba(255, 255, 255, 0.1)',
    text: '#F4F3EF',
    muted: '#8D95A0',
    realColor: '#C8D4E3',
    fakeColor: '#E85D2A',
    fprFill: 'rgba(232, 93, 42, 0.28)',
    cutoffColor: '#F4F3EF',
    accent: '#E85D2A',
    fontMono: "'JetBrains Mono', monospace",
  },
};

function normalPdf(x: number, mu: number, sigma: number) {
  const z = (x - mu) / sigma;
  return Math.exp(-0.5 * z * z) / (sigma * Math.sqrt(2 * Math.PI));
}

export const DetectorRepairLab: React.FC<Props> = ({ theme }) => {
  const [head, setHead] = useState<'A' | 'B'>('A');
  const [method, setMethod] = useState<MethodKey>('ft_guard');
  const [shift, setShift] = useState<number>(100);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pal = THEME_PALETTE[theme];

  const rows = useMemo(
    () => DETECTOR_REPAIR_DATA.confirmationRows.filter((r) => r.head === head),
    [head]
  );

  const selectedOpt = METHOD_OPTIONS.find((m) => m.key === method)!;
  const activeRow = rows[selectedOpt.rowIdx];
  const deltaInfo = DETECTOR_REPAIR_DATA.confirmationDeltas[head];
  const t = shift / 100;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = canvas.clientWidth || 640;
    const height = 240;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, width, height);

    const padL = 36;
    const padR = 20;
    const padT = 26;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    // Illustrative Gaussian curves demonstrating separation collapse under social-media compression
    const repairBoost =
      method === 'original' ? 0 : method === 'fwsp_fixed' ? 0.35 : method === 'fwsp_guard' ? 0.68 : 1.0;

    const baseRealMu = -2.35;
    const baseFakeMu = 2.65;
    const realShift = (head === 'A' ? 1.75 : 1.38) * t * (1 - 0.34 * repairBoost);
    const fakeShift = -(head === 'A' ? 1.55 : 1.25) * t * (1 - 0.25 * repairBoost);

    const realMu = baseRealMu + realShift;
    const fakeMu = baseFakeMu + fakeShift;
    const realSigma = 0.85 + 0.35 * t * (1 - 0.25 * repairBoost);
    const fakeSigma = 0.92 + 0.28 * t * (1 - 0.2 * repairBoost);

    const cutoffX =
      method === 'fwsp_guard' || method === 'ft_guard'
        ? -0.25 + 0.42 * t * (method === 'ft_guard' ? 1.08 : 0.88)
        : -0.25;

    const xMin = -5.2;
    const xMax = 5.4;
    const toPxX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const maxY = 0.54;
    const toPxY = (y: number) => padT + plotH - (y / maxY) * plotH;

    ctx.strokeStyle = 'rgba(255,255,255,0.06)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= 4; i++) {
      const y = padT + (plotH / 4) * i;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(width - padR, y);
      ctx.stroke();
    }

    // Shaded illustrative FPR region (Real photos with score >= cutoff)
    ctx.beginPath();
    ctx.moveTo(toPxX(cutoffX), toPxY(0));
    const steps = 180;
    for (let i = 0; i <= steps; i++) {
      const x = cutoffX + ((xMax - cutoffX) * i) / steps;
      const y = normalPdf(x, realMu, realSigma);
      ctx.lineTo(toPxX(x), toPxY(y));
    }
    ctx.lineTo(toPxX(xMax), toPxY(0));
    ctx.closePath();
    ctx.fillStyle = pal.fprFill;
    ctx.fill();

    const drawCurve = (mu: number, sigma: number, color: string, alphaFill: number) => {
      ctx.beginPath();
      ctx.moveTo(toPxX(xMin), toPxY(0));
      for (let i = 0; i <= 220; i++) {
        const x = xMin + ((xMax - xMin) * i) / 220;
        const y = normalPdf(x, mu, sigma);
        ctx.lineTo(toPxX(x), toPxY(y));
      }
      ctx.lineTo(toPxX(xMax), toPxY(0));
      ctx.closePath();
      ctx.save();
      ctx.globalAlpha = alphaFill;
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();

      ctx.beginPath();
      for (let i = 0; i <= 220; i++) {
        const x = xMin + ((xMax - xMin) * i) / 220;
        const y = normalPdf(x, mu, sigma);
        if (i === 0) ctx.moveTo(toPxX(x), toPxY(y));
        else ctx.lineTo(toPxX(x), toPxY(y));
      }
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.stroke();
    };

    drawCurve(realMu, realSigma, pal.realColor, 0.14);
    drawCurve(fakeMu, fakeSigma, pal.fakeColor, 0.14);

    const cx = toPxX(cutoffX);
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = pal.cutoffColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, padT - 6);
    ctx.lineTo(cx, padT + plotH);
    ctx.stroke();
    ctx.restore();

    ctx.font = `600 11px ${pal.fontMono}`;
    ctx.fillStyle = pal.cutoffColor;
    ctx.textAlign = 'center';
    ctx.fillText(
      method === 'fwsp_guard' || method === 'ft_guard' ? 'GUARDED CUT-OFF τ*' : 'FIXED CUT-OFF τ₀',
      cx,
      padT - 10
    );

    ctx.textAlign = 'left';
    ctx.fillStyle = pal.realColor;
    ctx.fillText('● REAL FACES', padL + 6, padT + 14);
    ctx.fillStyle = pal.fakeColor;
    ctx.fillText('● AI-GENERATED', padL + 114, padT + 14);

    ctx.textAlign = 'right';
    ctx.fillStyle = pal.accent;
    ctx.fillText('ILLUSTRATIVE SCORE DISTRIBUTION', width - padR - 4, padT + 14);

    ctx.strokeStyle = pal.border;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    ctx.lineTo(width - padR, padT + plotH);
    ctx.stroke();

    ctx.fillStyle = pal.muted;
    ctx.font = `400 10px ${pal.fontMono}`;
    ctx.textAlign = 'left';
    ctx.fillText('← More Real (schematic logit)', padL, height - 10);
    ctx.textAlign = 'right';
    ctx.fillText('More AI-Generated (schematic logit) →', width - padR, height - 10);
  }, [head, method, shift, theme, pal, t]);

  const vsClosedFormValue =
    method === 'ft_guard'
      ? `${deltaInfo.deltaFpr} ${deltaInfo.ciFpr}`
      : method === 'fwsp_guard'
        ? '0.0 pp (Reference)'
        : '— (Not primary pair)';

  return (
    <div
      style={{
        background: pal.bg,
        border: `1px solid ${pal.border}`,
        borderRadius: 4,
        padding: '22px',
        color: pal.text,
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 12,
          marginBottom: 16,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: pal.fontMono,
              fontSize: 11,
              letterSpacing: '0.1em',
              textTransform: 'uppercase',
              color: pal.accent,
              marginBottom: 4,
            }}
          >
            SEPARATE POST-PAPER LOCKED CONFIRMATION · 5,000 UNUSED FACES (40 DRAWS)
          </div>
          <div style={{ fontSize: 16, fontWeight: 600 }}>
            CLIP ViT-L/14 Detector Repair Under Facebook Sharing Shift
          </div>
        </div>

        <div style={{ display: 'flex', gap: 6 }}>
          {(['A', 'B'] as const).map((h) => (
            <button
              key={h}
              onClick={() => setHead(h)}
              style={{
                padding: '7px 12px',
                borderRadius: 3,
                border: `1px solid ${head === h ? pal.accent : pal.border}`,
                background: head === h ? pal.accent : pal.surface,
                color: head === h ? '#0B0B0A' : pal.text,
                fontFamily: pal.fontMono,
                fontSize: 11,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.18s ease',
              }}
            >
              {h === 'A' ? 'HEAD A · LOGISTIC (769)' : 'HEAD B · MLP (49,281)'}
            </button>
          ))}
        </div>
      </div>

      {/* Method Selector Pills */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
          gap: 8,
          marginBottom: 16,
        }}
      >
        {METHOD_OPTIONS.map((opt) => {
          const isActive = opt.key === method;
          return (
            <button
              key={opt.key}
              onClick={() => setMethod(opt.key)}
              style={{
                textAlign: 'left',
                padding: '10px 12px',
                borderRadius: 3,
                border: `1px solid ${isActive ? pal.accent : pal.border}`,
                background: isActive ? pal.surface : 'transparent',
                color: pal.text,
                cursor: 'pointer',
                transition: 'all 0.18s ease',
              }}
            >
              <div
                style={{
                  fontFamily: pal.fontMono,
                  fontSize: 10,
                  color: isActive ? pal.accent : pal.muted,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                }}
              >
                {opt.badge}
              </div>
              <div style={{ fontSize: 12.5, fontWeight: 600, marginTop: 2 }}>{opt.label}</div>
            </button>
          );
        })}
      </div>

      {/* Illustrative Distribution Canvas */}
      <div
        style={{
          background: pal.surface,
          border: `1px solid ${pal.border}`,
          borderRadius: 3,
          padding: '8px 10px',
          marginBottom: 16,
        }}
      >
        <canvas ref={canvasRef} style={{ width: '100%', height: 240, display: 'block' }} />
      </div>

      {/* Illustrative Compression Shift Slider (curve only — verified tiles stay strictly factual) */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 14,
          marginBottom: 18,
          padding: '10px 14px',
          borderRadius: 3,
          background: pal.surface,
          border: `1px solid ${pal.border}`,
        }}
      >
        <label
          htmlFor={`shift-slider-${theme}`}
          style={{
            fontFamily: pal.fontMono,
            fontSize: 11,
            color: pal.muted,
            minWidth: 230,
          }}
        >
          ILLUSTRATIVE CURVE SHIFT (UNSHARED → FB):
        </label>
        <input
          id={`shift-slider-${theme}`}
          type="range"
          min={0}
          max={100}
          value={shift}
          onChange={(e) => setShift(Number(e.target.value))}
          style={{ flex: 1, minWidth: 140, accentColor: pal.accent, cursor: 'pointer' }}
        />
        <span
          style={{
            fontFamily: pal.fontMono,
            fontSize: 12,
            fontWeight: 600,
            color: pal.accent,
            minWidth: 138,
            textAlign: 'right',
          }}
        >
          {shift === 0
            ? 'UNSHARED (0%)'
            : shift === 100
              ? 'FACEBOOK CROP (100%)'
              : `SHIFT PREVIEW (${shift}%)`}
        </span>
      </div>

      {/* Verified Confirmation Readout Tiles (locked to exact RESULTS.md values; unshared fakes were not scored) */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(135px, 1fr))',
          gap: 10,
          marginBottom: 12,
        }}
      >
        {[
          { label: 'FB FALSE POS (FPR)', value: `${activeRow.fbFpr.toFixed(1)}%`, highlight: true },
          { label: 'FB FAKES CAUGHT (TPR)', value: `${activeRow.fbTpr.toFixed(1)}%` },
          { label: 'UNSHARED REAL FPR', value: `${activeRow.unsharedFpr.toFixed(1)}%` },
          { label: 'FB AUROC', value: `${activeRow.fbAuroc.toFixed(1)}%` },
          { label: 'VS CLOSED-FORM+GUARD', value: vsClosedFormValue },
        ].map((m) => (
          <div
            key={m.label}
            style={{
              padding: '10px 12px',
              borderRadius: 3,
              background: pal.surface,
              border: `1px solid ${m.highlight ? pal.accent : pal.border}`,
            }}
          >
            <div style={{ fontFamily: pal.fontMono, fontSize: 10, color: pal.muted }}>{m.label}</div>
            <div
              style={{
                fontFamily: pal.fontMono,
                fontSize: 14.5,
                fontWeight: 700,
                marginTop: 4,
                color: m.highlight ? pal.accent : pal.text,
              }}
            >
              {m.value}
            </div>
          </div>
        ))}
      </div>

      <div style={{ fontFamily: pal.fontMono, fontSize: 10.5, color: pal.muted, lineHeight: 1.6 }}>
        * Readout tiles show exact verified 40-draw means from the separate post-submission confirmation study (unshared fakes were not scored; curves above are illustrative).{' '}
        {head === 'A'
          ? `Head A: p_max = ${deltaInfo.pValue} (faces only, 1 edit pool), worse on ${deltaInfo.worseDraws} draws. ${deltaInfo.disclosure}`
          : `Head B: p_max = ${deltaInfo.pValue} (faces only, 1 edit pool), worse on ${deltaInfo.worseDraws} draws.`}
        {' '}Closed-form edits use our reimplementation of FWSP. Not a general superiority claim.
      </div>
    </div>
  );
};
