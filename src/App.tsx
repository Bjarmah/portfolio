import React, { useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Check, Copy, Download, ExternalLink, X } from 'lucide-react';
import { PROFILE, PROJECTS, type ProjectItem } from './data/portfolio';
import { DetectorRepairLab } from './components/sandboxes/DetectorRepairLab';
import { DctCodecLab } from './components/sandboxes/DctCodecLab';
import { HomographyScannerLab } from './components/sandboxes/HomographyScannerLab';
import { PixelKernelLab } from './components/PixelKernelLab';
import { NeuralManifoldCanvas, type ManifoldRegime } from './components/NeuralManifoldCanvas';
import './styles/atelier.css';

gsap.registerPlugin(ScrollTrigger);

const REGIME_NOTES: Record<ManifoldRegime, { label: string; stat: string }> = {
  unshared: { label: 'UNSHARED ORIGINALS', stat: 'Target FPR 5.0% · Clean Margin' },
  fb_shift: { label: 'FACEBOOK CROP SHIFT', stat: 'Head A FPR 25.2% · Separation Collapses' },
  repaired: { label: 'CAPPED FT + GUARD', stat: 'Confirmation Head A 13.5% · Margin Recovered' },
};

type VisionLabTab = 'kernel' | 'dct' | 'homography';

export const App: React.FC = () => {
  const [regime, setRegime] = useState<ManifoldRegime>('unshared');
  const [visionLabTab, setVisionLabTab] = useState<VisionLabTab>('kernel');
  const [previewProj, setPreviewProj] = useState<ProjectItem>(PROJECTS[2]);
  const [activeModal, setActiveModal] = useState<ProjectItem | null>(null);
  const [copied, setCopied] = useState(false);
  const [cursorLabel, setCursorLabel] = useState('');
  const [scrollPct, setScrollPct] = useState(0);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    if (!reduced) {
      const lenis = new Lenis({ duration: 1.08, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const onScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollPct(Math.min(100, (window.scrollY / max) * 100));
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.at-reveal').forEach((el) => {
        gsap.from(el, {
          y: 26,
          opacity: 0,
          duration: 0.72,
          ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 86%', once: true },
        });
      });
    }, rootRef);

    return () => {
      cancelAnimationFrame(rafId);
      lenisRef.current?.destroy();
      lenisRef.current = null;
      window.removeEventListener('scroll', onScroll);
      ctx.revert();
    };
  }, []);

  // Lock background scroll and bind Escape key while Architecture Dossier modal is open
  useEffect(() => {
    if (!activeModal) return;
    document.body.style.overflow = 'hidden';
    lenisRef.current?.stop();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      lenisRef.current?.start();
      window.removeEventListener('keydown', onKey);
    };
  }, [activeModal]);

  // Magnetic reticle cursor (desktop)
  useEffect(() => {
    const el = cursorRef.current;
    if (!el) return;
    let tx = -100,
      ty = -100,
      cx = -100,
      cy = -100,
      raf = 0;
    const onMove = (e: MouseEvent) => {
      tx = e.clientX;
      ty = e.clientY;
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.19;
      cy += (ty - cy) * 0.19;
      el.style.left = `${cx}px`;
      el.style.top = `${cy}px`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
    };
  }, []);

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const featured = PROJECTS.slice(0, 2);
  const ledgerProjects = PROJECTS.slice(2);

  return (
    <div ref={rootRef}>
      <div className="at-progress" aria-hidden="true">
        <div className="at-progress-fill" style={{ width: `${scrollPct}%` }} />
      </div>

      <div ref={cursorRef} className={`at-cursor ${cursorLabel ? 'active' : ''}`} aria-hidden="true">
        {cursorLabel && <span className="at-cursor-text">{cursorLabel}</span>}
      </div>

      <div className="at-wrap">
        {/* FLUSH ARCHITECTURAL HEADER */}
        <header className="at-header">
          <a href="#top" style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 13 }}>
            {PROFILE.name}
          </a>
          <nav className="at-header-nav" aria-label="Primary Navigation">
            <a href="#research">Research</a>
            <a href="#works">Selected Works</a>
            <a href="#vision-lab">Vision Lab</a>
            <a href="#background">Experience</a>
            <a href="#contact">Contact</a>
          </nav>
          <div className="at-header-right">
            <a
              href={PROFILE.cv.url}
              target="_blank"
              rel="noreferrer"
              className="at-cv-chip"
              onMouseEnter={() => setCursorLabel('PDF CV')}
              onMouseLeave={() => setCursorLabel('')}
            >
              <Download size={12} /> CV {PROFILE.cv.version}
            </a>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" style={{ color: 'var(--muted)' }}>
              github/{PROFILE.handle} ↗
            </a>
          </div>
        </header>

        {/* MOBILE INLINE NAV BAR */}
        <nav className="at-mobile-nav" aria-label="Mobile Navigation">
          <a href="#research">Research</a>
          <a href="#works">Works</a>
          <a href="#vision-lab">Vision Lab</a>
          <a href="#background">Experience</a>
          <a href="#contact">Contact</a>
          <a href={PROFILE.github} target="_blank" rel="noreferrer">GitHub ↗</a>
        </nav>

        {/* ASYMMETRIC SPLIT HERO + DRAG-TO-ORBIT 3D LATENT MANIFOLD */}
        <section id="top" className="at-hero">
          <div className="at-hero-left">
            <div>
              <div className="at-meta-line">
                <strong>MPhil Computer Science</strong>
                <span>University of Cape Coast, Ghana</span>
                <span>{PROFILE.coordinates}</span>
              </div>

              <h1 className="at-hero-title">
                Applied AI &amp; <em>Computer Vision</em> built to survive real-world shift.
              </h1>

              <p className="at-hero-prose">{PROFILE.bio}</p>
            </div>

            <div className="at-hero-links">
              <a
                href="#research"
                className="at-link-underline"
                onMouseEnter={() => setCursorLabel('RESEARCH')}
                onMouseLeave={() => setCursorLabel('')}
              >
                Detector Repair Study <ArrowUpRight size={13} />
              </a>
              <a
                href="#vision-lab"
                className="at-link-underline"
                onMouseEnter={() => setCursorLabel('CV LAB')}
                onMouseLeave={() => setCursorLabel('')}
              >
                Live Pixel-Kernel Lab <ArrowUpRight size={13} />
              </a>
              <a
                href={PROFILE.cv.url}
                download={PROFILE.cv.downloadName}
                className="at-link-underline"
                onMouseEnter={() => setCursorLabel('DOWNLOAD')}
                onMouseLeave={() => setCursorLabel('')}
              >
                <Download size={13} /> CV {PROFILE.cv.version} ({PROFILE.cv.updated})
              </a>
              <button
                onClick={copyEmail}
                className="at-link-underline"
                onMouseEnter={() => setCursorLabel('COPY')}
                onMouseLeave={() => setCursorLabel('')}
              >
                {copied ? <Check size={13} /> : <Copy size={13} />}
                {copied ? 'Copied Email' : PROFILE.email}
              </button>
            </div>
          </div>

          <div
            className="at-stage-frame"
            onMouseEnter={() => setCursorLabel('DRAG 3D')}
            onMouseLeave={() => setCursorLabel('')}
          >
            <div className="at-stage-head">
              <span style={{ whiteSpace: 'nowrap' }}>CLIP ViT-L/14 · 3D LATENT MANIFOLD</span>
              <span style={{ color: 'var(--ochre)', textAlign: 'right' }}>{REGIME_NOTES[regime].stat}</span>
            </div>

            <NeuralManifoldCanvas regime={regime} />

            <div className="at-stage-hint">
              <span>● BONE: REAL FACES · ● OCHRE: AI-GENERATED</span>
              <span>DRAG TO ORBIT · ILLUSTRATIVE 3D</span>
            </div>

            <div className="at-stage-controls" role="group" aria-label="Latent Manifold Regime">
              {(
                [
                  ['unshared', '01', 'Unshared'],
                  ['fb_shift', '02', 'FB Crop Shift'],
                  ['repaired', '03', 'Repaired + Guard'],
                ] as [ManifoldRegime, string, string][]
              ).map(([key, idx, label]) => (
                <button
                  key={key}
                  className={`at-stage-btn ${regime === key ? 'active' : ''}`}
                  onClick={() => setRegime(key)}
                >
                  STATE {idx}
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* CHAPTER I: RESEARCH & LOCKED CONFIRMATION SIMULATOR */}
        <section id="research" className="at-section at-reveal">
          <div className="at-section-top">
            <div className="at-chapter-tag">I · Primary Research</div>
            <h2 className="at-section-heading">
              Low-budget repair of AI-generated image detectors after social-media sharing.
            </h2>
          </div>

          <div className="at-research-grid">
            <div>
              <p className="at-body-serif">
                When authentic photos pass through Facebook recompression, frozen CLIP ViT-L/14 heads trained on unshared faces spike from 5% false positives to 25.2% on Head A (20.9% on Head B) under native cropping. Because sharing weakens class separation rather than simply offsetting logits, naive threshold adjustments sacrifice fake detection.
              </p>
              <p className="at-body-serif" style={{ marginTop: 16 }}>
                Our Deep Learning Indaba 2027 submission evaluates our reimplementation of closed-form FWSP, fine-tuning, and 10 sandboxed LLM-agent runs under strict weight and norm budgets. In a separate SHA-256 locked confirmation study on 5,000 unused faces (40 draws, 1,928 labels), adding cut-off reset and a 1,000-photo unshared guard confirmed lower Facebook FPR for capped fine-tuning on both heads.
              </p>

              <div className="at-fact-list">
                <div className="at-fact-row">
                  <span>Submitted Paper</span>
                  <strong>DLI 2027 (IJCAI Special Volume · Under Review)</strong>
                </div>
                <div className="at-fact-row">
                  <span>Paper Setting (Old Faces, 10 Draws)</span>
                  <strong>Head A 25.2% → 22.1% · Head B 20.9% → 17.8%</strong>
                </div>
                <div className="at-fact-row">
                  <span>Separate 5,000-Face Confirmation</span>
                  <strong>Head A 22.4% → 13.5% (−2.9 pp · unplanned pick)</strong>
                </div>
                <div className="at-fact-row">
                  <span>Confirmation Head B (49,281 MLP)</span>
                  <strong>17.4% → 13.3% (−1.0 pp · 11/40 draws worse)</strong>
                </div>
                <div className="at-fact-row">
                  <span>LLM-Agent Audit (10 Runs)</span>
                  <strong>No consistent gain vs closed-form reimpl.</strong>
                </div>
              </div>
            </div>

            <div
              onMouseEnter={() => setCursorLabel('INTERACT')}
              onMouseLeave={() => setCursorLabel('')}
            >
              <DetectorRepairLab theme="atelier" />
            </div>
          </div>
        </section>

        {/* CHAPTER II: ASYMMETRIC FEATURED SPREADS + HAIRLINE LEDGER */}
        <section id="works" className="at-section at-reveal">
          <div className="at-section-top">
            <div className="at-chapter-tag">II · Selected Works</div>
            <h2 className="at-section-heading">
              Eight research studies, vision pipelines, and shipped systems.
            </h2>
          </div>

          <div className="at-featured-stack">
            {featured.map((proj) => (
              <article
                key={proj.id}
                className="at-spread"
                onClick={() => setActiveModal(proj)}
                onMouseEnter={() => setCursorLabel('DOSSIER')}
                onMouseLeave={() => setCursorLabel('')}
              >
                <div className="at-spread-media">
                  {proj.image && <img src={proj.image} alt={proj.title} />}
                </div>
                <div className="at-spread-copy">
                  <div>
                    <div style={{ fontSize: 11, color: 'var(--ochre)', letterSpacing: '0.09em', textTransform: 'uppercase' }}>
                      /{proj.index} · {proj.status}
                    </div>
                    <h3>{proj.title}</h3>
                    <p className="at-body-serif" style={{ fontSize: 16.5, marginTop: 14 }}>
                      {proj.tagline}
                    </p>
                  </div>

                  <div>
                    <div className="at-fact-list" style={{ marginTop: 0 }}>
                      {proj.metrics.slice(0, 2).map((m) => (
                        <div key={m.label} className="at-fact-row">
                          <span>{m.label}</span>
                          <strong>{m.value}</strong>
                        </div>
                      ))}
                    </div>
                    <div style={{ marginTop: 16, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ochre)' }}>
                      <span>{proj.stack.slice(0, 4).join(' · ')}</span>
                      <span>Inspect ↗</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="at-ledger-split">
            <div className="at-ledger">
              {ledgerProjects.map((proj) => {
                const isFocused = previewProj.id === proj.id;
                return (
                  <button
                    key={proj.id}
                    className={`at-ledger-row ${isFocused ? 'focused' : ''}`}
                    onMouseEnter={() => {
                      setPreviewProj(proj);
                      setCursorLabel('INSPECT');
                    }}
                    onMouseLeave={() => setCursorLabel('')}
                    onFocus={() => setPreviewProj(proj)}
                    onClick={() => setActiveModal(proj)}
                  >
                    <span style={{ fontSize: 11, color: 'var(--ochre)' }}>/{proj.index}</span>
                    <div>
                      <div className="at-ledger-title">{proj.title}</div>
                      <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 5 }}>
                        {proj.category} · {proj.status}
                      </div>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--bone)', whiteSpace: 'nowrap' }}>
                      {proj.metrics[0]?.value} ↗
                    </span>
                  </button>
                );
              })}
            </div>

            <aside className="at-ledger-preview">
              <div style={{ fontSize: 10.5, color: 'var(--ochre)', letterSpacing: '0.1em', marginBottom: 12 }}>
                ACTIVE PREVIEW · /{previewProj.index}
              </div>
              {previewProj.image ? (
                <img
                  src={previewProj.image}
                  alt={previewProj.title}
                  style={{
                    width: '100%',
                    height: 190,
                    objectFit: 'contain',
                    background: '#0e0f11',
                    border: '1px solid var(--rule)',
                    marginBottom: 14,
                    display: 'block',
                  }}
                />
              ) : (
                <div
                  style={{
                    padding: '28px 18px',
                    background: '#0c0c0b',
                    border: '1px solid var(--rule)',
                    marginBottom: 14,
                  }}
                >
                  <div style={{ fontSize: 10.5, color: 'var(--muted)' }}>{previewProj.metrics[0]?.label}</div>
                  <div style={{ fontFamily: 'var(--serif)', fontSize: 38, color: 'var(--ochre)', marginTop: 4 }}>
                    {previewProj.metrics[0]?.value}
                  </div>
                  <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 6 }}>{previewProj.metrics[0]?.note}</div>
                </div>
              )}

              <p className="at-body-serif" style={{ fontSize: 16, lineHeight: 1.55 }}>
                {previewProj.tagline}
              </p>

              <div style={{ marginTop: 14, fontSize: 11, color: 'var(--muted)', lineHeight: 1.7 }}>
                {previewProj.stack.join(' · ')}
              </div>

              <button
                onClick={() => setActiveModal(previewProj)}
                className="at-link-underline"
                style={{ marginTop: 16, fontSize: 11 }}
              >
                Open Full Architecture Dossier <ArrowUpRight size={13} />
              </button>
            </aside>
          </div>
        </section>

        {/* CHAPTER III: INTEGRATED LIVE INTERACTIVE VISION LAB (STOLEN FROM OPTICS) */}
        <section id="vision-lab" className="at-section at-reveal">
          <div className="at-section-top">
            <div className="at-chapter-tag">III · Interactive Vision Lab</div>
            <h2 className="at-section-heading">
              Inspect real pixels, frequency transforms, and homography live.
            </h2>
          </div>

          <div className="at-lab-tabs" role="tablist" aria-label="Interactive Computer Vision Sandboxes">
            {(
              [
                ['kernel', '01 · Live Pixel-Kernel Loupe'],
                ['dct', '02 · 8×8 2D-DCT Codec'],
                ['homography', '03 · Perspective Homography'],
              ] as [VisionLabTab, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={visionLabTab === id}
                className={`at-lab-tab ${visionLabTab === id ? 'active' : ''}`}
                onClick={() => setVisionLabTab(id)}
              >
                {label}
              </button>
            ))}
          </div>

          <div
            onMouseEnter={() => setCursorLabel('VISION LAB')}
            onMouseLeave={() => setCursorLabel('')}
          >
            {visionLabTab === 'kernel' && <PixelKernelLab />}
            {visionLabTab === 'dct' && <DctCodecLab theme="atelier" />}
            {visionLabTab === 'homography' && <HomographyScannerLab theme="atelier" />}
          </div>
        </section>

        {/* CHAPTER IV: EXPERIENCE, EDUCATION, CAPABILITIES & CV */}
        <section id="background" className="at-section at-reveal">
          <div className="at-section-top">
            <div className="at-chapter-tag">IV · Background &amp; Stack</div>
            <h2 className="at-section-heading">
              Academic trajectory, engineering internships, and toolchain.
            </h2>
          </div>

          <div className="at-bio-grid">
            <div>
              <div className="at-sub-label">Work Experience</div>
              {PROFILE.experience.map((exp) => (
                <div key={`${exp.role}-${exp.org}`} className="at-exp-entry">
                  <div className="at-exp-head">
                    <div className="at-exp-title">{exp.role}</div>
                    <span style={{ fontSize: 11, color: 'var(--ochre)' }}>{exp.period}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>{exp.org}</div>
                  <p className="at-body-serif" style={{ fontSize: 16, marginTop: 8 }}>
                    {exp.summary}
                  </p>
                </div>
              ))}
            </div>

            <div>
              <div className="at-sub-label">Education &amp; Curriculum Vitae</div>
              {PROFILE.education.map((ed) => (
                <div key={ed.degree} className="at-exp-entry">
                  <div className="at-exp-head">
                    <div className="at-exp-title">{ed.degree}</div>
                    <span style={{ fontSize: 11, color: 'var(--ochre)' }}>{ed.period}</span>
                  </div>
                  <div style={{ fontSize: 11.5, color: 'var(--muted)', marginTop: 3 }}>{ed.institution}</div>
                  <p className="at-body-serif" style={{ fontSize: 16, marginTop: 8 }}>
                    {ed.detail}
                  </p>
                </div>
              ))}

              <div
                style={{
                  marginTop: 20,
                  padding: '18px 20px',
                  border: '1px solid var(--rule-strong)',
                  background: 'var(--surface)',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 14,
                }}
              >
                <div>
                  <div style={{ fontSize: 10.5, color: 'var(--ochre)', letterSpacing: '0.1em' }}>
                    CURRICULUM VITAE · {PROFILE.cv.version.toUpperCase()} ({PROFILE.cv.updated})
                  </div>
                  <div style={{ fontSize: 12.5, color: '#ccc6bb', marginTop: 4 }}>
                    2-page ATS-ready PDF covering DLI 2027 research, CV systems &amp; 3 internships.
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 14 }}>
                  <a href={PROFILE.cv.url} target="_blank" rel="noreferrer" className="at-link-underline" style={{ fontSize: 11 }}>
                    View PDF <ArrowUpRight size={13} />
                  </a>
                  <a
                    href={PROFILE.cv.url}
                    download={PROFILE.cv.downloadName}
                    className="at-cv-chip"
                  >
                    <Download size={12} /> Download
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="at-cap-table">
            {PROFILE.capabilities.map((cap) => (
              <div key={cap.group} className="at-cap-row">
                <strong>{cap.group}</strong>
                <span>{cap.items.join('  /  ')}</span>
              </div>
            ))}
          </div>
        </section>

        {/* QUIET EDITORIAL COLOPHON */}
        <footer id="contact" className="at-footer">
          <div>
            <div style={{ fontFamily: 'var(--serif)', fontSize: 30, color: 'var(--bone)', marginBottom: 8 }}>
              {PROFILE.name}
            </div>
            <div>
              {PROFILE.degree} · {PROFILE.institution}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 22, alignItems: 'center' }}>
            <a href={PROFILE.cv.url} target="_blank" rel="noreferrer" className="at-link-underline">
              <Download size={13} /> CV {PROFILE.cv.version}
            </a>
            <a href={PROFILE.orcidUrl} target="_blank" rel="noreferrer" className="at-link-underline">
              ORCID {PROFILE.orcid} <ArrowUpRight size={13} />
            </a>
            <a href={PROFILE.linkedinUrl} target="_blank" rel="noreferrer" className="at-link-underline">
              linkedin.com/in/bjarmah <ArrowUpRight size={13} />
            </a>
            <button onClick={copyEmail} className="at-link-underline">
              {copied ? <Check size={13} /> : <Copy size={13} />}
              {copied ? 'Copied bjarmah1@gmail.com' : PROFILE.email}
            </button>
            <a href={PROFILE.github} target="_blank" rel="noreferrer" className="at-link-underline">
              github.com/{PROFILE.handle} <ArrowUpRight size={13} />
            </a>
          </div>
        </footer>
      </div>

      {/* HARDENED ARCHITECTURE DOSSIER MODAL (Esc + Scroll Lock + Multi-Figure Evidence Strip) */}
      {activeModal && (
        <div
          className="at-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={activeModal.title}
          data-lenis-prevent
          onClick={() => setActiveModal(null)}
        >
          <div className="at-modal" data-lenis-prevent onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ochre)', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                  DOSSIER /{activeModal.index} · {activeModal.status}
                </div>
                <h2 style={{ fontFamily: 'var(--serif)', fontSize: 34, fontWeight: 400, marginTop: 6 }}>
                  {activeModal.title}
                </h2>
              </div>
              <button
                onClick={() => setActiveModal(null)}
                aria-label="Close dossier (Escape)"
                title="Close (Esc)"
                style={{
                  border: '1px solid var(--rule-strong)',
                  background: 'transparent',
                  color: 'var(--bone)',
                  width: 34,
                  height: 34,
                  cursor: 'pointer',
                  display: 'grid',
                  placeItems: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            {activeModal.image && (
              <img
                src={activeModal.image}
                alt={activeModal.title}
                style={{
                  width: '100%',
                  maxHeight: 270,
                  objectFit: 'contain',
                  background: '#0e0f11',
                  border: '1px solid var(--rule)',
                  marginTop: 20,
                  display: 'block',
                }}
              />
            )}

            {activeModal.secondaryImages && activeModal.secondaryImages.length > 0 && (
              <div className="at-modal-gallery">
                {activeModal.secondaryImages.map((fig) => (
                  <figure key={fig.src} className="at-modal-fig">
                    <img src={fig.src} alt={fig.caption} />
                    <figcaption>{fig.caption}</figcaption>
                  </figure>
                ))}
              </div>
            )}

            <p className="at-body-serif" style={{ marginTop: 20, fontSize: 18 }}>
              {activeModal.summary}
            </p>

            <div className="at-fact-list">
              {activeModal.metrics.map((m) => (
                <div key={m.label} className="at-fact-row">
                  <span>{m.label}</span>
                  <strong>
                    {m.value} {m.note ? `— ${m.note}` : ''}
                  </strong>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 22 }}>
              <div style={{ fontSize: 10.5, color: 'var(--ochre)', letterSpacing: '0.1em', marginBottom: 10 }}>
                ARCHITECTURE &amp; VERIFIED PIPELINE
              </div>
              <ul style={{ paddingLeft: 18, display: 'grid', gap: 8, fontSize: 13, lineHeight: 1.65, color: '#ccc6bb' }}>
                {activeModal.architecture.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginTop: 24, paddingTop: 16, borderTop: '1px solid var(--rule)' }}>
              <span style={{ fontSize: 11.5, color: 'var(--muted)' }}>{activeModal.stack.join(' · ')}</span>
              {activeModal.repoUrl && (
                <a href={activeModal.repoUrl} target="_blank" rel="noreferrer" className="at-link-underline">
                  Open Repository <ExternalLink size={13} />
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
