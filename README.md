# Benedict Jason Armah — Applied AI & Computer Vision Portfolio

**Live Site:** https://benedict-armah.vercel.app · **CV (v5):** https://benedict-armah.vercel.app/cv/Benedict_Armah_CV_v5.pdf

Standalone production portfolio built with **React 19, TypeScript, Vite, Three.js, GSAP, and Lenis**, combining editorial typography with real client-side Computer Vision and Applied AI interactive sandboxes.

## Features

- **Drag-to-Orbit 3D CLIP Latent Manifold (`src/components/NeuralManifoldCanvas.tsx`):** 4,000-point custom GLSL WebGL scene animating between Unshared, Facebook Crop Shift, and Repaired + Guard states.
- **Interactive Detector Repair Confirmation Lab (`src/components/sandboxes/DetectorRepairLab.tsx`):** Explores verified Head A / Head B metrics from the separate SHA-256 locked 5,000-face confirmation study alongside clear scope disclosures.
- **Live Pixel-Kernel Computer Vision Lab (`src/components/PixelKernelLab.tsx`):** Runs real-time 3×3 Sobel, 3×3 Laplacian High-Pass, BT.601 YCbCr, and 4× Nearest-Neighbor Pixel Probe convolutions directly on real workspace images, paired with an **8×8 2D-DCT Codec** and **Draggable 4-Corner Homography Scanner**.
- **Versioned CV Integration (`public/cv/Benedict_Armah_CV_v5.pdf`):** Direct inline view and download links synced with `CV/2026-12-31_v5_Benedict_Armah_CV_source.html`.

## Local Development

```powershell
npm install
npm run dev
```

Build and preview the production bundle:

```powershell
npm run build
npm run preview
```

## Updating Your CV (`v5 → v6`)

1. Edit `../../CV/2026-12-31_v5_Benedict_Armah_CV_source.html` (or save a new dated `v6` HTML copy).
2. Re-render the crisp 2-page PDF:
   ```powershell
   python ..\..\CV\build_cv.py <source.html> ..\..\CV\<YYYY-MM-DD>_v6_Benedict_Armah_CV.pdf
   ```
3. Copy the new PDF into `public/cv/` and update `PROFILE.cv` in `src/data/portfolio.ts`.

## Deployment Options

- **Vercel (Recommended):** Push this folder to GitHub (`github.com/Bjarmah/portfolio`), import on vercel.com — `vercel.json` is preconfigured for instant auto-deploys.
- **GitHub Pages (`bjarmah.github.io`):** Push to a repo named `bjarmah.github.io` on `main` and enable *Settings → Pages → Source: GitHub Actions* — `.github/workflows/deploy.yml` is already included.
- **Cloudflare Pages:** Connect the GitHub repo with build command `npm run build` and output directory `dist`.
