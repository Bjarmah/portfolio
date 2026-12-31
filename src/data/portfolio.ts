export interface ProjectMetric {
  label: string;
  value: string;
  note?: string;
}

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  shortTitle: string;
  category: 'Research' | 'Computer Vision' | 'Applied AI Systems' | 'Full-Stack Security';
  year: string;
  status: string;
  tagline: string;
  summary: string;
  architecture: string[];
  stack: string[];
  metrics: ProjectMetric[];
  image?: string;
  secondaryImages?: { src: string; caption: string }[];
  repoUrl?: string;
  highlights: string[];
}

export interface ConfirmationRow {
  head: 'A' | 'B';
  headLabel: string;
  method: string;
  shortMethod: string;
  fbFpr: number;
  fbTpr: number;
  unsharedFpr: number;
  fbAuroc: number;
  rollbacks: string;
  isWinner?: boolean;
}

export const PROFILE = {
  name: 'Benedict Jason Armah',
  shortName: 'Benedict J. Armah',
  monogram: 'BJA',
  handle: 'Bjarmah',
  role: 'Applied AI & Computer Vision Researcher',
  degree: 'MPhil Computer Science Candidate',
  institution: 'Department of Computer Science & IT, University of Cape Coast',
  location: 'Cape Coast, Ghana',
  coordinates: '5.1053° N · 1.2466° W',
  email: 'bjarmah1@gmail.com',
  github: 'https://github.com/Bjarmah',
  linkedinUrl: 'https://linkedin.com/in/bjarmah',
  orcid: '0009-0001-2602-4188',
  orcidUrl: 'https://orcid.org/0009-0001-2602-4188',
  cv: {
    version: 'v5.1',
    updated: 'Dec 2026',
    url: '/cv/Benedict_Armah_CV_v5.1.pdf',
    downloadName: 'Benedict_Jason_Armah_CV_v5.1.pdf',
  },
  education: [
    {
      degree: 'MPhil in Computer Science',
      institution: 'University of Cape Coast (UCC) · Dept. of CS & IT',
      period: 'Sep 2026 – Jul 2028 (Expected)',
      detail: 'Research focus: robust computer vision, low-budget detector repair, and verified applied AI systems.',
    },
    {
      degree: 'BSc in Computer Science and Engineering',
      institution: 'University of Mines and Technology (UMaT)',
      period: '2021 – 2025',
      detail: 'Data Structures & Algorithms, Artificial Intelligence, Software Development, Web Development, Database Systems, HCI.',
    },
  ],
  experience: [
    {
      role: 'Web Developer Intern',
      org: 'Erudite Africa Network (KODER25) · Remote',
      period: 'May – Jun 2025',
      summary: 'Integrated the Paystack payment gateway into e-commerce checkout, customized WordPress sites, and handled web hosting and domain deployment.',
    },
    {
      role: 'Backend Intern',
      org: 'Ideation Axis Group · Remote',
      period: 'Oct – Dec 2024',
      summary: 'Developed and maintained RESTful APIs for startup MVPs along with authentication and authorization workflows.',
    },
    {
      role: 'Java Intern',
      org: 'CodTech IT Solutions · Remote',
      period: 'May – Jul 2024',
      summary: 'Developed core Java components and RESTful APIs supporting internal tools and client-facing web applications in a remote engineering team.',
    },
  ],
  headline:
    'Building verifiable computer vision research and resilient applied AI systems that hold up outside the lab.',
  bio:
    'MPhil Computer Science researcher at the University of Cape Coast working at the intersection of robust computer vision, low-budget model repair, and practical human-centered systems. I care about work you can inspect end-to-end: locked evaluation protocols, honest failure-mode analysis, classical geometry alongside foundation encoders, and everyday software built with obsessive engineering discipline.',
  researchPillars: [
    {
      code: '01',
      title: 'Low-Budget Model Repair',
      body: 'Investigating our reimplementation of closed-form weight-space programming (FWSP), bounded fine-tuning, and unshared-guard cut-off calibration to recover AI-image detectors degraded by social-media compression.',
    },
    {
      code: '02',
      title: 'Classical + Deep Computer Vision',
      body: 'From 2D-DCT codecs, homography warps, and 2D-FFT filters to Vision Transformer attention rollout and neural image steganography—grounding modern models in signal fundamentals.',
    },
    {
      code: '03',
      title: 'Local-First & Anti-Proxy Systems',
      body: 'Shipping lightweight local AI desktop utilities with offline Ollama fallback, OS-level Win32 UI Automation bridges, and anti-proxy campus infrastructure backed by 110 automated checks.',
    },
  ],
  capabilities: [
    {
      group: 'Vision & Deep Learning',
      items: ['PyTorch', 'CLIP ViT-L/14', 'OpenCV', 'MediaPipe', 'JAX / ViT', '2D-DCT & 2D-FFT', 'Homography / Canny', 'Neural Steganography'],
    },
    {
      group: 'Experimental Rigor',
      items: ['Locked Evaluation Protocols', 'Bootstrap CIs & Holm Correction', 'Failure-Mode Audits', 'Reproducible Pipelines', 'Ablation Engineering', 'NumPy / SciPy / Pandas'],
    },
    {
      group: 'Applied AI & Systems',
      items: ['Local Ollama & Gemini Routing', 'Flask / SQLite', 'Win32 Hooks & UI Automation', 'AutoHotkey v2', 'Chrome Manifest V3', 'Playwright & Pytest'],
    },
    {
      group: 'Interactive Graphics & Web',
      items: ['Three.js & WebGL', 'GLSL Shaders', 'TypeScript & React', 'GSAP & Lenis', 'Canvas Signal Processing', 'Deterministic Video Rendering'],
    },
  ],
};

export const DETECTOR_REPAIR_DATA = {
  paperTitle:
    'Weight-Space Programming and Fine-Tuning for Low-Budget Repair of AI-Generated Image Detectors',
  venue: 'Deep Learning Indaba 2027 (IJCAI Special Volume) — Submitted / Under Review',
  confirmationNote:
    'Separate Post-Submission Confirmation Study (29 Dec 2026, not part of the submitted DLI 2027 paper): 3,000 real + 2,000 fake unused TrueFake faces, 40 draws, SHA-256 locked, scored once using 1,928 labelled images.',
  authors:
    'Maame G. Asante-Mensah, Benedict J. Armah, Jason Obiri-Tetteh, Francis Oppong Twum, Sandro K. Amofa, Paul K. Arhin',
  encoder: 'Frozen CLIP ViT-L/14-quickgelu (768-d features)',
  dataset: 'TrueFake (FFHQ + Stable Diffusion 1.5, StyleGAN2, StyleGAN3)',
  caveat:
    'Separate post-submission confirmation on 5,000 unused TrueFake faces (40 draws, 1,928 labelled images) is conditional on one edit pool, encoder, and platform—not a universal claim. The Head A candidate originated from an unplanned exploratory check (explicitly disclosed here), and p_max / 95% CIs cover new faces only, not a new edit pool.',
  paperOldFaces: {
    // 10-draw means for baselines/FWSP/FT128; 5-draw means (draws 0–4) for LLM agent runs
    headA: {
      unsharedTarget: 5.0,
      noRepairFpr: 25.2,
      noRepairTpr: 86.0,
      resizedFpr: 7.6,
      fwspFpr: 22.1,
      fwspTpr: 86.1,
      ft128Fpr: 15.3,
      ft128Tpr: 87.1,
      ft128Unshared: 7.9,
      agentMeanFpr5Draws: 18.6,
    },
    headB: {
      unsharedTarget: 5.0,
      noRepairFpr: 20.9,
      noRepairTpr: 86.6,
      fwspFpr: 17.8,
      fwspTpr: 85.9,
      ft128Fpr: 19.3,
      ft128Tpr: 86.1,
      agentMeanFpr5Draws: 17.5,
    },
  },
  confirmationRows: [
    {
      head: 'A',
      headLabel: 'Head A · Logistic (769 params)',
      method: 'Original unedited detector',
      shortMethod: 'Original',
      fbFpr: 22.4,
      fbTpr: 86.6,
      unsharedFpr: 3.9,
      fbAuroc: 90.7,
      rollbacks: '—',
    },
    {
      head: 'A',
      headLabel: 'Head A · Logistic (769 params)',
      method: 'Closed-form edits (FWSP reimpl., fixed cut-off)',
      shortMethod: 'Closed-Form Fixed',
      fbFpr: 19.5,
      fbTpr: 86.8,
      unsharedFpr: 4.5,
      fbAuroc: 92.0,
      rollbacks: '5 / 40',
    },
    {
      head: 'A',
      headLabel: 'Head A · Logistic (769 params)',
      method: 'Unedited + reset + 1,000-photo guard',
      shortMethod: 'Unedited + Guard',
      fbFpr: 22.4,
      fbTpr: 86.6,
      unsharedFpr: 3.9,
      fbAuroc: 90.7,
      rollbacks: '0 / 40',
    },
    {
      head: 'A',
      headLabel: 'Head A · Logistic (769 params)',
      method: 'Closed-form edits (FWSP reimpl.) + reset + guard',
      shortMethod: 'Closed-Form + Guard',
      fbFpr: 16.4,
      fbTpr: 86.7,
      unsharedFpr: 4.3,
      fbAuroc: 93.1,
      rollbacks: '0 / 40',
    },
    {
      head: 'A',
      headLabel: 'Head A · Logistic (769 params)',
      method: 'Capped fine-tuning + reset + guard (unplanned-check pick)',
      shortMethod: 'Capped FT + Guard',
      fbFpr: 13.5,
      fbTpr: 86.9,
      unsharedFpr: 4.3,
      fbAuroc: 94.3,
      rollbacks: '3 / 40',
      isWinner: true,
    },
    {
      head: 'B',
      headLabel: 'Head B · MLP 768-64-1 (49,281 params)',
      method: 'Original unedited detector',
      shortMethod: 'Original',
      fbFpr: 17.4,
      fbTpr: 86.5,
      unsharedFpr: 4.4,
      fbAuroc: 92.3,
      rollbacks: '—',
    },
    {
      head: 'B',
      headLabel: 'Head B · MLP 768-64-1 (49,281 params)',
      method: 'Closed-form edits (FWSP reimpl., fixed cut-off)',
      shortMethod: 'Closed-Form Fixed',
      fbFpr: 15.2,
      fbTpr: 86.6,
      unsharedFpr: 4.9,
      fbAuroc: 93.3,
      rollbacks: '3 / 40',
    },
    {
      head: 'B',
      headLabel: 'Head B · MLP 768-64-1 (49,281 params)',
      method: 'Unedited + reset + 1,000-photo guard',
      shortMethod: 'Unedited + Guard',
      fbFpr: 17.3,
      fbTpr: 86.4,
      unsharedFpr: 4.4,
      fbAuroc: 92.3,
      rollbacks: '0 / 40',
    },
    {
      head: 'B',
      headLabel: 'Head B · MLP 768-64-1 (49,281 params)',
      method: 'Closed-form edits (FWSP reimpl.) + reset + guard',
      shortMethod: 'Closed-Form + Guard',
      fbFpr: 14.3,
      fbTpr: 86.6,
      unsharedFpr: 4.8,
      fbAuroc: 93.7,
      rollbacks: '0 / 40',
    },
    {
      head: 'B',
      headLabel: 'Head B · MLP 768-64-1 (49,281 params)',
      method: 'Capped fine-tuning + reset + guard',
      shortMethod: 'Capped FT + Guard',
      fbFpr: 13.3,
      fbTpr: 87.2,
      unsharedFpr: 4.8,
      fbAuroc: 94.3,
      rollbacks: '3 / 40',
      isWinner: true,
    },
  ] as ConfirmationRow[],
  confirmationDeltas: {
    A: {
      deltaFpr: '-2.9 pp',
      ciFpr: '[-3.3, -2.5]',
      deltaTpr: '+0.2 pp',
      deltaUnshared: '+0.1 pp',
      pValue: '2e-6',
      worseDraws: '5 / 40',
      disclosure: 'Head A method originated from an unplanned exploratory check before confirmation.',
    },
    B: {
      deltaFpr: '-1.0 pp',
      ciFpr: '[-1.2, -0.8]',
      deltaTpr: '+0.6 pp',
      deltaUnshared: '-0.1 pp',
      pValue: '2e-20',
      worseDraws: '11 / 40',
      disclosure: 'Pre-specified confirmation comparison (C1).',
    },
  },
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'detector-repair',
    index: '01',
    title: 'Low-Budget AI-Image Detector Repair',
    shortTitle: 'Detector Repair & Confirmation',
    category: 'Research',
    year: '2026',
    status: 'DLI 2027 Submitted + Separate Confirmation',
    tagline: 'Our reimplementation of FWSP, capped fine-tuning, and a separate locked 5,000-face confirmation under Facebook sharing.',
    summary:
      'After Facebook recompression, frozen CLIP ViT-L/14 heads trained on unshared faces spike from 5% false positives to 25.2% on Head A (20.9% on Head B) under cropped older-generator faces, because sharing weakens class separation rather than simply shifting scores. In the submitted DLI 2027 paper (old faces, 10 draws, fixed cut-off), we benchmarked our reimplementation of closed-form FWSP (≤20% weights, Frobenius cap), fine-tuning, and 10 sandboxed LLM-agent runs. In a separate post-submission SHA-256 locked confirmation study on 5,000 unused faces (40 draws, 1,928 labels), adding cut-off reset and a 1,000-photo unshared guard confirmed lower Facebook FPR for capped fine-tuning over closed-form edits on both heads (Head A pick came from an unplanned check).',
    architecture: [
      'Frozen CLIP ViT-L/14-quickgelu (768-d) → Head A (769-param logistic) & Head B (49,281-param MLP)',
      'Submitted paper budget: 128 edit images/draw (16 misflagged + 48 FB + 64 unshared), ≤8 scored checks, fixed cut-off',
      'Two distinct unshared guards: a 32-image prompt guard added during agent runs after S_A20_d1 hit 30.1% unshared FPR, and a 1,000-photo guard cut-off calibration built for the separate confirmation study',
      'Accompanied by a deterministic 10-chapter Three.js + Kokoro-82M neural voiceover 1080p 3D explainer studio',
    ],
    stack: ['Python', 'NumPy / SciPy', 'CLIP ViT-L/14', 'TrueFake', 'Three.js', 'Kokoro-82M', 'LaTeX (IJCAI)'],
    metrics: [
      { label: 'Confirmation Head A', value: '22.4% → 13.5%', note: '−2.9 pp vs closed-form+guard (p_max=2e-6; 5/40 worse; unplanned pick)' },
      { label: 'Confirmation Head B', value: '17.4% → 13.3%', note: '−1.0 pp vs closed-form+guard (p_max=2e-20; 11/40 worse; faces only)' },
      { label: 'Unshared FPR', value: '4.3% / 4.8%', note: 'Within +1 pp guard (+0.4 pp vs unedited)' },
      { label: 'DLI Paper (Old Faces)', value: '25.2% → 22.1%', note: 'Head A closed-form reimpl. fixed cut-off (Head B: 20.9% → 17.8%)' },
    ],
    image: '/assets/detector_repair_fig.svg',
    highlights: [
      'Exposed why naive threshold shifts fail under cropping: sharing weakens real/fake separation rather than shifting a constant bias.',
      'Found no consistent difference between sandboxed LLM-agent weight editing and our reimplementation of closed-form FWSP across 10 audited runs.',
      'Proposed MPhil thesis direction (pending supervisor approval): repair-first recovery, uncertainty referral, and a sealed final evaluation.',
    ],
  },
  {
    id: 'document-scanner',
    index: '02',
    title: 'Perspective Document & Receipt Scanner',
    shortTitle: 'Document Scanner CV',
    category: 'Computer Vision',
    year: '2026',
    status: 'Open Source · Benchmarked',
    tagline: 'Zero-GPU classical CV pipeline combining multi-cue quad scoring, 4-point homography, Sauvola binarization, and an 8-scene benchmark.',
    summary:
      'A deterministic classical computer vision workbench built with OpenCV, NumPy, Pillow, and Streamlit, requiring no deep learning or GPU. Combines morphological text suppression, three localization cues (auto-Canny, homomorphic log-Otsu, CIELAB chroma), rotation-safe centroid-angle corner ordering, Sauvola local binarization, multi-page PDF export, and a live focus-gated camera scanner.',
    architecture: [
      'Morphological text suppression → multi-cue extraction (auto-Canny, log-luminance Otsu, CIELAB chroma) with convex-hull recovery',
      'Explicit 4-term geometric quad scorer (perimeter gradient support, area, angle regularity, solidity) + rotation-safe atan2 [TL, TR, BR, BL] ordering',
      'Full-resolution 4-point bicubic projective homography with matrix H, condition number kappa(H), and manual corner override',
      '5 scan pipelines (Sauvola 2000 binarization, adaptive B&W, CLAHE gray, morphological-closing shadow-free color, raw) + multi-page PDF export',
    ],
    stack: ['Python', 'OpenCV', 'NumPy', 'Pillow', 'Streamlit', 'Pytest', 'Playwright'],
    metrics: [
      { label: 'Core 7 Benchmark', value: '0.9944 IoU', note: '7/7 pass >=0.90 IoU · 1.19 px mean corner error' },
      { label: 'Enhancement Modes', value: '5 pipelines', note: 'Sauvola · Adaptive B&W · CLAHE · Color · Raw' },
      { label: 'Automated Suite', value: '28 + E2E', note: '28 pytest geometry/CLI checks + Playwright UI' },
    ],
    image: '/assets/doc_scanner_pipeline_v2.png',
    repoUrl: 'https://github.com/Bjarmah/document-scanner-cv',
    highlights: [
      'Rescues isoluminant warm-desk pages via CIELAB chroma (0.9928 IoU) where fixed Canny falls back (0.4455 IoU), while honestly documenting white-on-white internal-frame capture (0.1580 IoU) as a classical CV limit.',
      'Archival Streamlit workbench exposes live telemetry, exact 3×3 homography H, manual corner overrides, multi-page PDF queueing, and the live 8-scene benchmark table.',
      'Native OpenCV live scanner gates auto-capture on both EMA corner stability and Laplacian focus variance to reject motion-blurred frames.',
    ],
  },
  {
    id: 'qr-attendance',
    index: '03',
    title: 'QR Attendance — Anti-Proxy Campus System',
    shortTitle: 'QR Attendance',
    category: 'Full-Stack Security',
    year: '2026',
    status: 'Deployed · Production',
    tagline: 'Rotating cryptographic QR attendance with Haversine geofencing, device fingerprinting, and 110 automated checks.',
    summary:
      'Production-deployed university lecture attendance platform engineered against proxy sign-ins while respecting student privacy. Lecturers project 20-second rotating QR tokens; students scan on their phones with server-side Haversine distance verification, multi-store device identity, weighted anomaly flagging, and randomized 5-student live spot-checks.',
    architecture: [
      '20-second rotating signed tokens + 6-digit fallback code (accepts current & previous step)',
      'Server-side Haversine geofence (150 m default + GPS accuracy allowance) with manual Pending queue',
      'Triple-redundant device ID (Cookie + localStorage + IndexedDB) + weighted risk flags (flag_score > 0 flagged) + hashed 6-digit PIN with lockout',
      'Privacy-by-design: stores only distance/accuracy (never raw GPS coordinates) + 120-day fingerprint/IP purge CLI',
    ],
    stack: ['Python', 'Flask', 'SQLite', 'Vanilla JS', 'OpenPyXL', 'Pytest', 'Playwright', 'PythonAnywhere'],
    metrics: [
      { label: 'Automated Suite', value: '110 checks', note: '50 pytest + 60 Playwright multi-phone GPS' },
      { label: 'Token Rotation', value: '20 sec', note: 'Server-verified anti-screenshot window' },
      { label: 'Spec Coverage', value: '95 cases', note: 'A1–N5 flow, race & hardening verified' },
    ],
    repoUrl: 'https://github.com/Bjarmah/QR_Attendance',
    highlights: [
      'End-to-end Playwright simulator acts as a lecturer laptop plus multiple phones with simulated GPS, decoding real QR codes and verifying Excel export annotations.',
      'Transparently documents real-world threat-model boundaries (indoor GPS drift, shared mobile IPs, phone lending mitigated by randomized spot-checks).',
    ],
  },
  {
    id: 'vit-reproduction',
    index: '04',
    title: 'Vision Transformer Reproduction & Ablation Suite',
    shortTitle: 'ViT Ablation Lab',
    category: 'Research',
    year: '2026',
    status: 'CSC811 Group 4 Study',
    tagline: 'From-scratch PyTorch ViT architecture, FLOPs profiling, attention rollout, and CIFAR-10 fine-tuning.',
    summary:
      'Graduate computer vision reproduction and empirical ablation study of Dosovitskiy et al. (ICLR 2021), "An Image is Worth 16×16 Words", co-presented with CSC811 Group 4. Implemented every Vision Transformer component from scratch in PyTorch (`vit_lib.py`) to visualize learned RGB patch filters, 2D positional embedding similarity grids, and attention rollout—paired with official JAX ViT-B/32 fine-tuning on CIFAR-10.',
    architecture: [
      'Modular PyTorch ViT implementation covering patchify, class token, 1D/2D/relative positional embeddings, and hybrid ResNet+ViT stages',
      'Exact forward-pass compute profiler across ViT-B/32 (8.82 GFLOPs) through ViT-H/14 (334.59 GFLOPs)',
      'Attention rollout visualizer tracing class-token focus from output layer back to input spatial patches',
      'Official JAX ViT-B/32 (ImageNet-21k) fine-tune on Colab T4: 200 steps, batch 128, 384 px, cosine decay',
    ],
    stack: ['PyTorch', 'JAX', 'NumPy', 'Scikit-Learn', 'Matplotlib', 'Google Colab T4'],
    metrics: [
      { label: 'CIFAR-10 Test Acc', value: '97.19%', note: '9,703 / 9,984 imgs in 200 steps (50× fewer)' },
      { label: 'Compute Range', value: '8.82–334.59', note: 'GFLOPs profiled (ViT-B/32 → ViT-H/14)' },
      { label: 'Ablation Stages', value: '9 modules', note: 'Posemb, hybrid, scaling, rollout, resolution' },
    ],
    image: '/assets/vit_posim.png',
    secondaryImages: [
      { src: '/assets/vit_rollout.png', caption: 'Attention rollout back-projected to input image space' },
      { src: '/assets/vit_posim.png', caption: 'Learned 2D cosine similarity across positional embeddings' },
      { src: '/assets/vit_filters.png', caption: 'Principal components of learned linear patch-embedding filters' },
    ],
    repoUrl: 'https://github.com/Bjarmah/ViT_Group4_CSC811',
    highlights: [
      'Every plotted number in comparison_table.md is traced directly to its JSON log or source paper table—zero unverified estimates.',
      'Reproduced the inductive-bias data-efficiency gap between CNNs and ViTs on small datasets with equal-update audit checks.',
    ],
  },
  {
    id: 'deep-steganography',
    index: '05',
    title: 'Deep Image Steganography',
    shortTitle: 'Neural Steganography',
    category: 'Computer Vision',
    year: '2026',
    status: 'Open Source · PyTorch',
    tagline: 'Two pretrained PyTorch image-steganography architectures concealing full RGB secrets inside cover photos.',
    summary:
      'Two generations of pretrained deep image steganography networks in PyTorch (direct encoder–decoder v2 checkpoint plus Prep/Hiding/Reveal v3 checkpoint) that embed an entire color secret photograph into a cover image with minimal visual distortion, accompanied by 1× raw and amplified residual inspection strips.',
    architecture: [
      'v3 Prep + Hiding encoder fuses secret image tensors into high-frequency cover features (v2 uses a direct encoder–decoder)',
      'Reveal decoder network recovers hidden RGB image solely from the stego container',
      'Joint reconstruction loss balances cover imperceptibility against secret recovery fidelity',
      'Automated side-by-side presentation strip & amplified pixel-residual visual debugger',
    ],
    stack: ['PyTorch', 'Torchvision', 'Pillow', 'Google Colab', 'CIFAR-10'],
    metrics: [
      { label: 'Payload Capacity', value: 'Full RGB', note: 'Hides 24-bit color image in same-size cover' },
      { label: 'Checkpoints', value: 'v2 + v3', note: 'Two pretrained iterative model generations' },
    ],
    image: '/assets/stego_strip.png',
    secondaryImages: [
      { src: '/assets/stego_img.png', caption: 'Stego container carrying concealed RGB image' },
      { src: '/assets/stego_revealed.png', caption: 'Secret image decoded by reveal network' },
      { src: '/assets/stego_residual.png', caption: 'Amplified residual map exposing high-frequency embedding' },
    ],
    repoUrl: 'https://github.com/Bjarmah/Steganography',
    highlights: [
      'Visualizes raw 1× vs amplified embedding residuals so cover distortion can be audited pixel by pixel.',
      'Reproducible Colab training notebook plus instant CPU/CUDA inference scripts.',
    ],
  },
  {
    id: 'jpeg-codec',
    index: '06',
    title: 'JPEG Compression Codec & Visualizer',
    shortTitle: 'JPEG 2D-DCT Codec',
    category: 'Computer Vision',
    year: '2026',
    status: 'Open Source · Zero-Dep JS (+ Python v2)',
    tagline: 'From-scratch browser JPEG pipeline—RGB→YCbCr, 4:2:0 subsampling, 8×8 2D-DCT, quantization, and Huffman coding.',
    summary:
      'Implemented the complete mathematical pipeline behind JPEG image compression without any compression library: a zero-dependency vanilla JavaScript interactive browser visualizer (`JPeg_Compression`, custom `.jcv` binary format + Node unit tests) paired with a companion Python/NumPy implementation (`Jpeg_Compression_v2`, `.jpc` output).',
    architecture: [
      'Color-space transform: RGB → Luminance (Y) + Chrominance (Cb, Cr) with 2×2 (4:2:0) chroma subsampling',
      '8×8 spatial block partitioning → forward & inverse 2D Discrete Cosine Transform (DCT)',
      'Quality-scaled luminance/chrominance quantization matrices (the tunable lossy bottleneck)',
      'Zig-zag coefficient traversal → zero-run-length encoding → Huffman entropy bit-packing',
    ],
    stack: ['Vanilla JavaScript', 'HTML5 Canvas', 'Node Test Runner', 'Python (Companion v2)'],
    metrics: [
      { label: 'JS Dependencies', value: '0 libs', note: 'Pure JS math in JPeg_Compression (no encoder lib)' },
      { label: 'Pipeline Stages', value: '6 live views', note: 'YCbCr · 4:2:0 · 8×8 blocks · DCT · Q-table · Huffman' },
    ],
    image: '/assets/jpeg_dct_fig.svg',
    repoUrl: 'https://github.com/Bjarmah/JPeg_Compression',
    highlights: [
      'Computes exact byte counts of the custom .jcv header, frequency table, and Huffman payload for honest compression ratios.',
      'Includes focused Node.js unit tests verifying transform invertibility and entropy coding.',
    ],
  },
  {
    id: 'applied-ai-suite',
    index: '07',
    title: 'Local-First Applied AI Desktop Suite',
    shortTitle: 'Applied AI Utilities',
    category: 'Applied AI Systems',
    year: '2026',
    status: 'Open Source · Daily Driver',
    tagline: 'Practical Windows & Chrome AI tools engineered for low idle RAM, offline fallback, and deterministic safety.',
    summary:
      'A suite of four daily-driver engineering tools combining OS-level Windows hooks, hybrid cloud/local LLM routing, and strict failure-mode engineering: `downloads-organizer` (deterministic + semantic file router with labeled benchmark eval), `quill-assist` (hotkey academic writing assistant with word-diff UI), and `chrome-omnibox-ai-paste` + `ai-mode-paste` (sub-millisecond Win32 UIA & MV3 image-to-AI-Mode bridges).',
    architecture: [
      'downloads-organizer: 7-day rolling ISO inbox, byte-size → SHA-256 dedup, heuristic/Ollama/Gemini router (≥0.70 confidence gate), full JSON manifest undo',
      'quill-assist: ~2 MB AHK v2 tray listener + zero-pip Python 3.12 + Gemini 3.5 Flash-Lite primary / offline Ollama qwen3.5:4b fallback',
      'chrome-omnibox-ai-paste: <0.05 ms Win32 WH_KEYBOARD_LL fast-gate (~2–4 MB AHK daily driver + Python learning edition) + IUIAutomation COM InvokePattern',
      'ai-mode-paste: Manifest V3 Chrome extension with verify-then-fallback attachment pipeline and Shadow-DOM toasts',
    ],
    stack: ['Python 3.12', 'AutoHotkey v2', 'Win32 COM / UIA', 'Ollama', 'Gemini API', 'Chrome MV3', 'Pytest'],
    metrics: [
      { label: 'AHK Tray Footprint', value: '~2–4 MB', note: '0% idle CPU (quill-assist ~2 MB; omnibox ~2–4 MB)' },
      { label: 'Fast-Gate Hook', value: '<0.05 ms', note: 'Zero overhead on plain text & URLs' },
      { label: 'Safety Guarantee', value: 'Dry-run + Undo', note: 'Confidence gating + SHA-256 lossless dedup' },
    ],
    repoUrl: 'https://github.com/Bjarmah/downloads-organizer',
    highlights: [
      'Every utility ships with quantitative evaluation or automated unit test suites (15 pytest checks in downloads-organizer, 13 in quill-assist).',
      'Graceful offline degradation: when cloud keys are absent or offline, semantic routing and writing polish fall back to local heuristics or Ollama (open source at Bjarmah/downloads-organizer and Bjarmah/quill-assist).',
    ],
  },
  {
    id: 'hand-and-dsp',
    index: '08',
    title: 'Real-Time Hand Tracking & Classical DSP Lab',
    shortTitle: 'Hand Tracking & DSP',
    category: 'Computer Vision',
    year: '2026',
    status: 'Open Source · 2 Repos',
    tagline: 'Two-player webcam Rock-Paper-Scissors via 21-point MediaPipe landmarks alongside spatial & 2D-FFT image processing.',
    summary:
      'Combines two computer vision repositories: `HandTracking_cV2` (real-time two-player gesture recognition via MediaPipe 21-point hand skeletons with multi-frame flicker smoothing) and `Image_Processing` (classical spatial/frequency DSP covering contrast stretching, median/Gaussian denoising, Sobel/Laplacian/Canny edges, and 2D-FFT filtering).',
    architecture: [
      'MediaPipe legacy Hands landmark extractor splitting Player 1 / Player 2 dynamically by horizontal centroid',
      'Extended-finger geometric classifier stabilized across sliding temporal frame window',
      'Classical DSP lab (Image_Processing): histogram restoration, salt-and-pepper noise ablation, Sobel/Laplacian/Canny gradients',
      'Frequency-domain 2D Fast Fourier Transform (FFT) low-pass smoothing and high-pass sharpening',
    ],
    stack: ['Python', 'MediaPipe', 'OpenCV', 'NumPy', 'Matplotlib'],
    metrics: [
      { label: 'Tracked Landmarks', value: '21 pts/hand', note: 'Dual-hand real-time webcam tracking' },
      { label: 'DSP Modules', value: '6 pipelines', note: 'Spatial restoration through 2D-FFT (Q1–Q6)' },
    ],
    image: '/assets/cv_canny.png',
    secondaryImages: [
      { src: '/assets/cv_canny.png', caption: 'Multi-threshold Canny edge extraction benchmark' },
      { src: '/assets/cv_fft.png', caption: '2D-FFT frequency-domain smoothing & sharpening comparison' },
    ],
    repoUrl: 'https://github.com/Bjarmah/HandTracking_cV2',
    highlights: [
      'Bridges spatial-domain and frequency-domain intuition essential for diagnosing compression artifacts in deep detectors.',
      'Repositories on GitHub (HandTracking_cV2 and Image_Processing) with reproducible scripts and figures.',
    ],
  },
];
