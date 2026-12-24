export type ThemeMode = 'dark' | 'light';

export type PageId = 'home' | 'projects' | 'writings' | 'research' | 'connect';

export interface NavItem {
  id: PageId;
  label: string;
  href: string;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'home', label: 'Home', href: '/' },
  { id: 'projects', label: 'Projects', href: '/projects/' },
  { id: 'writings', label: 'Writings', href: '/writings/' },
  { id: 'research', label: 'Research', href: '/research/' },
  { id: 'connect', label: 'Connect', href: '/connect/' },
];

export const PROFILE = {
  fullName: 'Qingyang (Lucas) Fang',
  shortName: 'Lucas Fang',
  roleLine: 'Hardware–Software Co-Design · AI Systems · Mechatronics',
  location: 'California, United States',
  email: 'LucasFang2@outlook.com',
  githubUrl: 'https://github.com/lucialuka',
  githubHandle: 'lucialuka',
  linkedinUrl: 'https://www.linkedin.com/in/qingyang-f-0320563a3/',
  linkedinHandle: 'Qingyang-Lucas-Fang',
  scholarUrl: 'https://scholar.google.com/citations?user=5snMbcMAAAAJ&hl=en',
  openReviewUrl: 'https://openreview.net/profile?id=~Lucas_Qingyang_Fang1',
  portraitSrc: '/assets/lucas-avatar.jpg',
  portraitAlt: 'Portrait of Qingyang (Lucas) Fang',
  purposeLabel: 'A Note on Purpose',
  purposeQuote:
    'To build Machine Learning, hardware and mechatronics system for the people, benefit the people and controllable by the people.',
};

export interface AffiliationItem {
  id: string;
  org: string;
  role: string;
  detail: string;
  period: string;
  group: 'current' | 'prev';
  badge: string;
  href?: string;
}

export const AFFILIATIONS: AffiliationItem[] = [
  {
    id: 'openassembler',
    org: 'OpenAssembler',
    role: 'Creator & Maintainer',
    detail: 'Native NVIDIA SM80 SASS compiler',
    period: 'Present',
    group: 'current',
    badge: 'OA',
    href: 'https://openassembler.lucaf.me',
  },
  {
    id: 'dronelab',
    org: 'DroneLab',
    role: 'Creator & Lead Systems Engineer',
    detail: '3D physics & online RL robotics studio',
    period: 'Present',
    group: 'current',
    badge: 'DL',
    href: 'https://dronelab-web.lucaf.me',
  },
  {
    id: 'ucsc',
    org: 'UC Santa Cruz',
    role: 'Machine Learning Intern',
    detail: 'Inter-Networking Research Group',
    period: 'Jun – Aug 2026',
    group: 'prev',
    badge: 'UC',
    href: '/research/',
  },
  {
    id: 'hfls',
    org: 'Hangzhou Foreign Languages School',
    role: 'Computational & Applied Mathematics',
    detail: 'High School Diploma',
    period: '2024 – 2027',
    group: 'prev',
    badge: 'HF',
  },
];

export type PurposePillarId = 'overview' | 'ml' | 'hardware' | 'mechatronics';

export interface PurposePillar {
  id: PurposePillarId;
  label: string;
  caption: string;
  highlightWords: string[];
}

export const PURPOSE_PILLARS: PurposePillar[] = [
  {
    id: 'overview',
    label: 'Co-Design',
    caption: 'Unified stack: verifiable models, open silicon toolchains, and human-steered physical systems.',
    highlightWords: ['people', 'controllable'],
  },
  {
    id: 'ml',
    label: 'Machine Learning',
    caption: 'Inspectable, sample-efficient training and inference where behavior stays bounded and verifiable.',
    highlightWords: ['Machine', 'Learning,'],
  },
  {
    id: 'hardware',
    label: 'Hardware',
    caption: 'Direct control down to 128-bit GPU SASS words, scoreboards, RTL, and power electronics.',
    highlightWords: ['hardware'],
  },
  {
    id: 'mechatronics',
    label: 'Mechatronics',
    caption: 'Autonomous aerial and robotic platforms simulated in real 3D physics before touching the physical world.',
    highlightWords: ['mechatronics', 'system'],
  },
];

export type ProjectLinkKind = 'website' | 'github' | 'arxiv' | 'article' | 'macos';

export interface ProjectLink {
  kind: ProjectLinkKind;
  label: string;
  href: string;
  external?: boolean;
  iconOnlyOnCompact?: boolean;
}

export interface ProjectItem {
  id: 'dronelab' | 'openassembler' | 'losharness';
  name: string;
  tagline: string;
  year: string;
  category: string;
  description: string;
  highlights: string[];
  iconSrc: string;
  iconAlt: string;
  showcaseSrc?: string;
  showcaseAlt?: string;
  visualTone: 'dark' | 'light-print';
  links: ProjectLink[];
}

export const PROJECTS: ProjectItem[] = [
  {
    id: 'dronelab',
    name: 'DroneLab',
    tagline: 'Fly, train, and reshape autonomous drones in a living 3D physics studio',
    year: '2026',
    category: '3D Simulation · Online RL · Mechatronics',
    description:
      'An open-source 3D physics real-world simulation and online reinforcement learning platform for training autonomous edge-AI models for drones and robotics. Customize 25+ aerial and robotic platforms, drop into real 3D Earth locations, tune LiDAR and battery specs, and train policies live in the browser or native macOS app.',
    highlights: ['25+ configurable robots', 'Real-world 3D Earth', 'Browser + native macOS'],
    iconSrc: '/assets/aistudio/image_13b70317.png',
    iconAlt: 'DroneLab quadcopter geometric mark',
    showcaseSrc: '/assets/dronelab-showcase.gif',
    showcaseAlt: 'DroneLab 3D flight and online reinforcement learning studio showcase',
    visualTone: 'dark',
    links: [
      { kind: 'website', label: 'dronelab-web.lucaf.me', href: 'https://dronelab-web.lucaf.me', external: true },
      { kind: 'github', label: 'GitHub', href: 'https://github.com/lucialuka/DroneLab', external: true, iconOnlyOnCompact: true },
      { kind: 'macos', label: 'macOS', href: 'https://github.com/lucialuka/DroneLab/releases', external: true },
    ],
  },
  {
    id: 'openassembler',
    name: 'OpenAssembler',
    tagline: 'Independent compiler from PyTorch repositories straight to native NVIDIA SM80 SASS',
    year: '2026',
    category: 'GPU Compiler · NVIDIA SM80 · Apache 2.0',
    description:
      'An open-source compiler stack that takes zero-TOML PyTorch repositories, typed @kernel Python, CUDA C++, and PTX directly into verified 128-bit Ampere SASS and CUDA 12/13 cubins—without Triton, TorchInductor, ptxas, or cuBLAS fallback at runtime. Built from first principles with 627 SM80 templates, a software CTA emulator, and direct libcuda driver dispatch.',
    highlights: ['23/24 A100 wins vs Inductor', '5,848 local tests', '627 SM80 templates · ABI v8'],
    iconSrc: '/assets/openassembler-icon.svg',
    iconAlt: 'OpenAssembler OA compiler mark',
    showcaseSrc: '/assets/openassembler-figure.png',
    showcaseAlt: 'OpenAssembler hardware dithered wordmark',
    visualTone: 'dark',
    links: [
      { kind: 'website', label: 'openassembler.lucaf.me', href: 'https://openassembler.lucaf.me', external: true },
      { kind: 'github', label: 'GitHub', href: 'https://github.com/lucialuka/OpenAssembler', external: true, iconOnlyOnCompact: true },
      { kind: 'arxiv', label: 'arXiv:2612.18701', href: 'https://arxiv.org/abs/2612.18701', external: true },
      { kind: 'article', label: 'Architecture Post', href: '/blog/technical/openassembler-top-to-bottom.html', external: false },
    ],
  },
  {
    id: 'losharness',
    name: 'LosHarness',
    tagline: 'RL post-training harness for non-deterministic compiler components in OpenAssembler',
    year: '2026',
    category: 'Reinforcement Learning · Compiler Agents · Qwen 3',
    description:
      'A reinforcement learning fine-tuning harness built to train Qwen 3 models on the non-deterministic discovery and heuristic-search components of OpenAssembler. Pairs deterministic compiler verification and counterexample-guided gates with structured reward signals so learned models improve real build contracts without compromising backend safety.',
    highlights: ['Qwen 3 RL post-training', 'Compiler-verified rewards', 'Bounded CEGIS contracts'],
    iconSrc: '/assets/aistudio/image_ad87185d.png',
    iconAlt: 'LosHarness local compute node routing agentic compiler streams',
    visualTone: 'light-print',
    links: [
      { kind: 'github', label: 'GitHub', href: 'https://github.com/lucialuka/LosHarness', external: true },
      { kind: 'website', label: 'OpenAssembler', href: 'https://openassembler.lucaf.me', external: true },
    ],
  },
];

export type WritingBranch = 'technical' | 'essays';

export type WritingImageKey =
  | 'oa-top-down'
  | 'oa-runtime'
  | 'sm80-isa'
  | 'p2p-gossip'
  | 'eng-ai-era'
  | 'future-eng'
  | 'post-ai-eng'
  | 'agi-chaos';

export interface WritingItem {
  id: string;
  branch: WritingBranch;
  kicker: string;
  date: string;
  title: string;
  summary: string;
  href: string;
  imageKey: WritingImageKey;
  imageAlt: string;
  readTime: string;
}

export const WRITINGS: WritingItem[] = [
  {
    id: 'openassembler-top-to-bottom',
    branch: 'technical',
    kicker: 'OpenAssembler · Architecture',
    date: 'Dec 2026',
    title: 'OpenAssembler Top to Bottom: How a PyTorch Repo Compiles to Native SM80 SASS',
    summary:
      'A top-to-bottom walkthrough of OpenAssembler, from zero-TOML AST repo discovery and converging frontends down to SM80 scoreboard scheduling, CUDA 13 cubin splicing, and A100 runtime execution.',
    href: '/blog/technical/openassembler-top-to-bottom.html',
    imageKey: 'oa-top-down',
    imageAlt: 'Cross-section of layered silicon strata and copper micro-traces representing compiler lowering',
    readTime: '11 min read',
  },
  {
    id: 'openassembler-architecture',
    branch: 'technical',
    kicker: 'Runtime Optimization',
    date: 'Dec 2026',
    title: 'Inside OpenAssembler: Removing Host and Memory Bottlenecks for Whole-Model Parity',
    summary:
      'How removing per-shape rejects, fixing a 192-to-128 register spill, moving index checks onto the GPU, and using per-phase CUDA graphs cut host enqueue overhead from 429 µs to 52 µs.',
    href: '/blog/technical/openassembler-architecture.html',
    imageKey: 'oa-runtime',
    imageAlt: 'Parallel dark anodized graphite channels and copper bus bar representing GPU execution lanes',
    readTime: '9 min read',
  },
  {
    id: 'sm80-reverse-engineering',
    branch: 'technical',
    kicker: 'SM80 ISA & Verification',
    date: 'Dec 2026',
    title: 'Black-Box SM80: Cracking 128-Bit SASS Words, Scoreboards, and Hardware-Only Bugs',
    summary:
      'Mapping 627 instruction templates across 86 base mnemonics via 136-seed bit-flip fuzzing, why disassembly drops bits, and catching a divergent-loop BAR.SYNC race on physical A100 silicon.',
    href: '/blog/technical/sm80-reverse-engineering.html',
    imageKey: 'sm80-isa',
    imageAlt: 'Macro photograph of an etched silicon semiconductor wafer matrix under grazing tungsten light',
    readTime: '10 min read',
  },
  {
    id: 'gossip-kd-convergence',
    branch: 'technical',
    kicker: 'UCSC Research · arXiv:2609.01952',
    date: 'Sep 2026',
    title: 'Function-Space Consensus: Convergence of Asynchronous P2P Gossip Distillation',
    summary:
      'Why parameter averaging fails across mismatched peer architectures, how Hilbert-space logit consensus converges at O(1/ηT), and how IID data filtering cuts disagreement 40–61×.',
    href: '/blog/technical/gossip-kd-convergence.html',
    imageKey: 'p2p-gossip',
    imageAlt: 'Minimalist architectural sculpture of brass rods and matte dark spheres converging in a peer-to-peer lattice',
    readTime: '8 min read',
  },
  {
    id: 'engineering-in-ai-era',
    branch: 'essays',
    kicker: 'Personal Essay · Craft & Verification',
    date: '2026',
    title: 'My Two Cents On Engineering in the AI Era',
    summary:
      'AI speeds up parts of engineering, yet context limits, compounding errors, and real hardware costs still dominate. Thoughts on abstraction layers, taste, and what engineers should learn next.',
    href: '/blog/insights/engineering-in-ai-era.html',
    imageKey: 'eng-ai-era',
    imageAlt: 'Precision steel vernier caliper, drafting compass, and linen engineering notebook on a walnut desk',
    readTime: '6 min read',
  },
  {
    id: 'work-engineer-ai',
    branch: 'essays',
    kicker: 'Human-Centric AI',
    date: '2026',
    title: 'Future Engineering — A Human-Centric View',
    summary:
      'Why superintelligence does not have to become an unknowable black box—and why engineering becomes verification, preventing reward hacking, and keeping control systems firmly in human hands.',
    href: '/blog/insights/work-engineer-ai.html',
    imageKey: 'future-eng',
    imageAlt: 'Engineers inspecting and steering a transparent neural mechanism from human-operated control consoles',
    readTime: '5 min read',
  },
  {
    id: 'eng-in-ai-all',
    branch: 'essays',
    kicker: 'Control Engineering · Alignment',
    date: '2026',
    title: 'Will Engineering Disappear in Post-AI Era and What Should Engineers Do',
    summary:
      'A human-centric case that AI is a tool rather than a master, why engineers must refuse unverified black-box deployment, and what design work remains deeply human.',
    href: '/blog/insights/eng-in-ai-all.html',
    imageKey: 'post-ai-eng',
    imageAlt: 'Architectural control-layer blueprint illustrating human verification boundaries around automated systems',
    readTime: '7 min read',
  },
  {
    id: 'agi-chaos',
    branch: 'essays',
    kicker: 'Scenario Analysis · Society',
    date: '2026',
    title: 'AGI is Coming, and Probably in the Worst Way',
    summary:
      'A candid scenario analysis of white-collar and blue-collar displacement timelines, economic concentration, social disruption, and the institutional responses required before shockwaves hit.',
    href: '/blog/insights/AGI-chaos.html',
    imageKey: 'agi-chaos',
    imageAlt: 'Minimalist brutalist drafting hall illuminated by a single steep afternoon sunbeam',
    readTime: '8 min read',
  },
];

export interface PublicationLink {
  kind: ProjectLinkKind;
  label: string;
  href: string;
  external?: boolean;
}

export interface PublicationItem {
  id: string;
  title: string;
  authors: string;
  venue: string;
  status: string;
  year: string;
  summary: string;
  links: PublicationLink[];
}

export const PUBLICATIONS: PublicationItem[] = [
  {
    id: 'oa-paper',
    title: 'OpenAssembler: Compiling Whole Machine Learning Repositories Directly to Native SM80 SASS',
    authors: 'Qingyang (Lucas) Fang',
    venue: 'arXiv:2612.18701',
    status: 'Preprint',
    year: '2026',
    summary:
      'End-to-end native GPU compiler targeting NVIDIA Ampere (SM80) machine instructions from zero-TOML PyTorch repositories, typed @kernel Python, CUDA C++, and PTX with full ABI v7/v8 cubin ownership.',
    links: [
      { kind: 'arxiv', label: 'arXiv:2612.18701', href: 'https://arxiv.org/abs/2612.18701', external: true },
      { kind: 'website', label: 'openassembler.lucaf.me', href: 'https://openassembler.lucaf.me', external: true },
      { kind: 'github', label: 'GitHub', href: 'https://github.com/lucialuka/OpenAssembler', external: true },
    ],
  },
  {
    id: 'neurips-palm',
    title: 'Turning Experience into Better Decisions: Test-Time Evolution for LLM Agents',
    authors: 'Qingyang (Lucas) Fang et al.',
    venue: 'NeurIPS 2026 Workshop PALM',
    status: 'Workshop',
    year: '2026',
    summary:
      'Investigates structured test-time adaptation mechanisms allowing language-model agents to distill prior execution traces into improved sequential decision policies.',
    links: [
      { kind: 'website', label: 'Google Scholar', href: PROFILE.scholarUrl, external: true },
    ],
  },
  {
    id: 'gossip-kd',
    title: 'Convergence Theory of Knowledge Distillation in Asynchronous P2P Gossip Learning Network',
    authors: 'Qingyang (Lucas) Fang · UCSC Inter-Networking Research Group',
    venue: 'arXiv:2609.01952',
    status: 'Preprint',
    year: '2026',
    summary:
      'Establishes Hilbert-space function consensus bounds at O(1/ηT) for heterogeneous peer-to-peer gossip distillation, reducing cross-architecture disagreement 40–61× and reaching a ~5% neighborhood of theory via IID data filtering.',
    links: [
      { kind: 'arxiv', label: 'arXiv:2609.01952', href: 'https://arxiv.org/abs/2609.01952', external: true },
      { kind: 'article', label: 'Technical Post', href: '/blog/technical/gossip-kd-convergence.html', external: false },
    ],
  },
  {
    id: 'predictive-memory',
    title: 'Predictive Memory Localization: Forecasting Selective Intervention Paths from Internal Signals',
    authors: 'Qingyang (Lucas) Fang',
    venue: 'arXiv Preprint',
    status: 'Preprint',
    year: '2026',
    summary:
      'Analyzes internal activation signatures to forecast where targeted interventions should occur inside neural memory pathways prior to full downstream error propagation.',
    links: [
      { kind: 'website', label: 'Google Scholar', href: PROFILE.scholarUrl, external: true },
    ],
  },
  {
    id: 'lattice-crypto',
    title: 'Data Leakages in Lattice Based Cryptography System from Discrete Gaussian Distribution',
    authors: 'Qingyang (Lucas) Fang',
    venue: 'Cryptographic Systems Research',
    status: 'Manuscript',
    year: '2025',
    summary:
      'Examines statistical leakage channels arising from non-ideal discrete Gaussian sampling in lattice-based cryptographic implementations.',
    links: [
      { kind: 'website', label: 'Google Scholar', href: PROFILE.scholarUrl, external: true },
    ],
  },
];

export const RESEARCH_EXPERIENCE = {
  organization: 'University of California, Santa Cruz',
  group: 'UCSC Inter-Networking Research Group',
  role: 'Machine Learning Intern',
  period: 'June 2026 – August 2026',
  location: 'Santa Cruz, California',
  points: [
    'Researched machine learning dynamics in peer-to-peer decentralized networks and statistically analyzed convergence of soft-clustered gossip knowledge distillation toward an O(1/ηT) rate.',
    'Built and integrated network simulation protocols into decentralized learning testbeds, proposing and running experiments across existing and newly designed gossip protocols.',
    'Applied independent and identical data engineering to filter noise into a ~5% neighborhood of the theoretical convergence curve down to a fixed noise floor, achieving 40–61× disagreement reduction across mismatched peer architectures.',
  ],
  metrics: [
    { value: 'O(1/ηT)', label: 'Convergence rate' },
    { value: '~5%', label: 'Neighborhood of theory' },
    { value: '40–61×', label: 'Disagreement contraction' },
  ],
};

export const HONORS: { title: string; detail: string }[] = [
  { title: 'Berkeley Math Tournament', detail: 'National Individual First Place' },
  { title: 'Stanford Math Tournament', detail: 'Global 3rd Place' },
  { title: 'International Mathematical Modeling Challenge', detail: 'Finalist' },
  { title: 'AMC & AIME', detail: 'Competition Distinction & Math Olympiads' },
];

export const SKILLS = [
  { group: 'Hardware & Mechatronics', items: 'Hardware Engineering · Embedded Systems · RTL · ASIC Design · Design Verification · Power Electronics · Robotics Simulation' },
  { group: 'AI & Systems', items: 'MLOps · GPU Compilers (SM80 SASS / PTX / CUDA) · Reinforcement Learning · Decentralized ML · Full-Stack Engineering' },
  { group: 'Languages', items: 'English (Native / Bilingual) · Mandarin Chinese (Native / Bilingual) · French (Working Proficiency)' },
];

// --- Pure Logic Helpers (unit-tested via node:test) ---

export function resolveInitialTheme(stored: string | null | undefined): ThemeMode {
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }
  // Pure black dark mode is the explicit site default.
  return 'dark';
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}

export function filterWritings(items: WritingItem[], branch: 'all' | WritingBranch): WritingItem[] {
  if (branch === 'all') return items;
  return items.filter((item) => item.branch === branch);
}

export function computeWordProgress(scrollProgress: number, wordIndex: number, totalWords: number): number {
  if (totalWords <= 0) return 1;
  const clamped = Math.max(0, Math.min(1, scrollProgress));
  const wordStart = (wordIndex / totalWords) * 0.78;
  const span = 0.22;
  const raw = (clamped - wordStart) / span;
  return Math.max(0.22, Math.min(1, raw));
}

export function getNavOrder(): PageId[] {
  return NAV_ITEMS.map((item) => item.id);
}

export const PAGE_TITLES: Record<PageId, string> = {
  home: 'Qingyang (Lucas) Fang — Hardware–Software Co-Design & AI Systems',
  projects: 'Projects — Qingyang (Lucas) Fang',
  writings: 'Writings — Qingyang (Lucas) Fang',
  research: 'Research — Qingyang (Lucas) Fang',
  connect: 'Connect — Qingyang (Lucas) Fang',
};

export interface ResolvedRoute {
  page: PageId;
  filter: 'all' | WritingBranch;
  href: string;
  title: string;
}

export function getHrefForPage(page: PageId): string {
  return NAV_ITEMS.find((item) => item.id === page)?.href ?? '/';
}

/**
 * Resolves an internal site pathname to a top-level SPA view.
 * Returns null for static Markdown article pages (/blog/.../*.html) or external paths.
 */
export function resolveRouteFromPath(pathname: string): ResolvedRoute | null {
  const clean = pathname.split(/[?#]/)[0].replace(/\/+$/, '') || '/';
  if (clean.endsWith('.html') && clean !== '/index.html') {
    return null;
  }

  switch (clean) {
    case '/':
    case '/index.html':
      return { page: 'home', filter: 'all', href: '/', title: PAGE_TITLES.home };
    case '/projects':
      return { page: 'projects', filter: 'all', href: '/projects/', title: PAGE_TITLES.projects };
    case '/writings':
    case '/blog':
      return { page: 'writings', filter: 'all', href: '/writings/', title: PAGE_TITLES.writings };
    case '/blog/technical':
      return { page: 'writings', filter: 'technical', href: '/blog/technical/', title: PAGE_TITLES.writings };
    case '/blog/insights':
      return { page: 'writings', filter: 'essays', href: '/blog/insights/', title: PAGE_TITLES.writings };
    case '/research':
      return { page: 'research', filter: 'all', href: '/research/', title: PAGE_TITLES.research };
    case '/connect':
      return { page: 'connect', filter: 'all', href: '/connect/', title: PAGE_TITLES.connect };
    default:
      return null;
  }
}

