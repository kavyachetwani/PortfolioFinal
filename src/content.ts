/**
 * ============================================================================
 *  SITE CONTENT — the single source of truth for every word, number and link.
 * ============================================================================
 *
 *  Fill github/demo/demoVideo fields to show buttons/videos; empty = hidden.
 *
 *  - github / demo: full URLs, e.g. "https://github.com/kavyachetwani/repo"
 *  - demoVideo:     a path inside /public, e.g. "/videos/compliance.mp4"
 *                   (put the file in public/videos/). MP4 (H.264) or WebM.
 *  - Résumé PDF:    drop it in public/ as Kavya_Chetwani_Resume.pdf
 *
 *  Text wrapped in [square brackets] inside `bullets` and `about.text` is
 *  rendered as a highlighted key phrase / metric.
 * ============================================================================
 */

export type DiagramKind = 'compliance' | 'onthefly' | 'entity' | null;

export interface Profile {
  name: string;
  initials: string;
  tagline: string;
  meta: string[];
  availability: string;
  email: string;
  resume: string;
  location: string;
  bio: string;
}

export interface Link {
  label: string;
  url: string;
  handle: string;
}

export interface Stat {
  /** numeric part to count up to (null = no count, show `display` as-is) */
  value: number | null;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  /** shown verbatim when value is null */
  display?: string;
  label: string;
  detail: string;
}

export interface Experience {
  company: string;
  role: string;
  location?: string;
  dates: string;
  bullets: string[];
}

export interface Project {
  id: string;
  title: string;
  subtitle?: string;
  pitch: string;
  description?: string;
  stack: string[];
  badge?: string;
  insight?: string;
  github: string;
  demo: string;
  demoVideo: string;
  featured: boolean;
  diagram: DiagramKind;
}

export interface Award {
  title: string;
  event: string;
  date: string;
  story: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface Education {
  school: string;
  degree: string;
  dates: string;
  detail: string;
}

export interface Beyond {
  role: string;
  org: string;
  dates: string;
  detail: string;
}

// ---------------------------------------------------------------------------

export const profile: Profile = {
  name: 'Kavya Chetwani',
  initials: 'KC',
  tagline: 'I build AI agents that actually ship.',
  meta: ['AI/ML Engineer', 'Mumbai', 'CSE @ TSEC + Data Science & AI @ IIT Guwahati'],
  availability: 'Open to AI/ML roles · 2027',
  email: 'kavya422chetwani@gmail.com',
  resume: '/Kavya_Chetwani_Resume.pdf',
  location: 'Mumbai, India',
  bio: 'Final-year Computer Engineering student (TSEC) + Data Science & AI (IIT Guwahati). I build agentic AI systems, retrieval pipelines and knowledge graphs. Kaggle Competitions Expert. Amazon ML Challenge 2026 rank #90.',
};

export const links: Link[] = [
  { label: 'GitHub', url: 'https://github.com/kavyachetwani', handle: 'github.com/kavyachetwani' },
  { label: 'LinkedIn', url: 'https://linkedin.com/in/kavyachetwani', handle: 'linkedin.com/in/kavyachetwani' },
  { label: 'LeetCode', url: 'https://leetcode.com/u/kavyachetwani', handle: 'leetcode.com/u/kavyachetwani' },
  { label: 'Kaggle', url: 'https://kaggle.com/kavyachetwani', handle: 'kaggle.com/kavyachetwani' },
];

export const marquee: string[] = [
  'Agentic AI',
  'LLM Systems',
  'RAG',
  'Knowledge Graphs',
  'Kaggle Expert',
  'Entity Resolution',
];

export const about = {
  text:
    'Final-year Computer Engineering student building [agentic AI applications] and [applied ML systems]. Dual-degree — CSE at TSEC and Data Science & AI at IIT Guwahati. I focus on [LLM-powered agents], retrieval, [knowledge graphs] and AI infrastructure that scales.',
};

export const stats: Stat[] = [
  { value: 90, prefix: '#', label: 'Amazon ML Challenge 2026', detail: 'Top 100 nationally' },
  { value: 7, label: 'Hackathon podiums', detail: 'National & inter-college hackathons' },
  { value: 3, label: 'First-place wins', detail: 'CodeByte · RUBIX · ACE' },
  { value: null, display: 'Expert', label: 'Kaggle Competitions', detail: '2× bronze medals' },
  { value: 9.7, decimals: 1, label: 'CGPA at TSEC', detail: 'B.E. Computer Engineering' },
  { value: 3, suffix: '×', label: 'Perfect 10.0 semesters', detail: 'Sem 3, 4 & 5' },
];

export const experience: Experience[] = [
  {
    company: 'Tech Mahindra',
    role: 'Agentic AI Intern',
    location: 'Pune',
    dates: 'May – Jul 2026',
    bullets: [
      'Collaborated on an AI-powered [Healthcare Care Coordination Agent] using Agent0: prioritising post-discharge patients, monitoring high-risk cases, tracking referrals and follow-ups.',
      'Generated next-best-action recommendations through [human-in-the-loop] workflows.',
    ],
  },
  {
    company: 'Locobuzz',
    role: 'Data Science Intern',
    location: 'Mumbai',
    dates: 'Jun – Jul 2025',
    bullets: [
      'Built an end-to-end NLP pipeline for entity extraction and classification processing [100K+ posts daily].',
      'Fine-tuned domain-specific NER models to [92% accuracy] and deployed agentic RAG systems with LangGraph and open-source LLMs.',
    ],
  },
  {
    company: 'TaskLanceAI',
    role: 'Data Science Intern',
    dates: 'Oct 2024 – Jan 2025',
    bullets: [
      'Fashion recommender with vector embeddings: [+40% catalog search efficiency], [+25% engagement].',
      'CNN skin-analysis app at [89% accuracy]; YOLOv8 acne model tuned with Optuna, integrated into a React interface.',
    ],
  },
  {
    company: "Developer's Club, TSEC",
    role: 'DevOps Team',
    dates: 'Apr 2025 – Apr 2026',
    bullets: [
      'Managed GCP infrastructure, serverless functions and Cloud Run for apps serving [500 monthly active users].',
    ],
  },
];

export const projects: Project[] = [
  {
    id: 'compliance',
    title: 'Agentic Compliance Intelligence',
    pitch: 'An AI compliance analyst for Indian fintech SMEs that reads the regulators so they don’t have to.',
    description:
      'RBI/SEBI regulatory document ingestion, RAG retrieval, knowledge graphs and agentic workflows for automated drift detection, cross-regulator conflict analysis and citation-backed policy recommendations.',
    stack: ['Python', 'FastAPI', 'LangGraph', 'Neo4j', 'Pinecone', 'React'],
    github: '',
    demo: '',
    demoVideo: '',
    featured: true,
    diagram: 'compliance',
  },
  {
    id: 'onthefly',
    title: 'OnTheFly',
    subtitle: 'Agentic AI Marketing OS',
    pitch: 'A team of agents that drafts, reviews, approves and publishes your marketing — then learns from the numbers.',
    description:
      'Multi-agent platform for multimodal content generation, compliance review, approval workflows and automated publishing, with analytics-driven strategy feedback.',
    stack: ['Python', 'FastAPI', 'LangGraph', 'React', 'Node.js', 'Firestore', 'LLMs'],
    badge: 'AWS Track Winner · Hackxios 2K25 · Most Creative Use of Kiro',
    github: '',
    demo: '',
    demoVideo: '',
    featured: true,
    diagram: 'onthefly',
  },
  {
    id: 'entity',
    title: 'Entity Resolution at Scale',
    subtitle: 'Amazon ML Challenge 2026',
    pitch: 'Matching ~1.7M business records (India, US, France) against ~10M candidates with no shared IDs.',
    description:
      'Four-stage pipeline: (1) Multilingual-e5 + TF-IDF blocking, (2) XGBoost pairwise matching, (3) Qwen2.5-7B LoRA cross-encoders for hard cases, (4) custom decoding for multilingual, transliterated and noisy names.',
    stack: ['Multilingual-e5', 'TF-IDF', 'XGBoost', 'Qwen2.5-7B', 'LoRA'],
    badge: 'Top 100 · Rank #90 · F0.5 0.9898',
    insight: '26% of non-matches were deliberate decoys — modelling them explicitly moved the score.',
    github: '',
    demo: '',
    demoVideo: '',
    featured: true,
    diagram: 'entity',
  },
];

export const awards: Award[] = [
  {
    title: 'Kaggle Competitions Expert',
    event: 'Kaggle',
    date: 'Oct 2026',
    story: 'Bronze medals in RSNA Knee Abnormality Detection and Santa 2025 Christmas Tree Packing.',
  },
  {
    title: 'Amazon ML Challenge 2026',
    event: 'Amazon',
    date: '2026',
    story: 'Top 100 nationally, rank #90 — entity resolution across 1.7M records at F0.5 0.9898.',
  },
  {
    title: 'AWS Track Winner',
    event: 'Hackxios 2K25 · IIIT Bhopal',
    date: 'Jan 2026',
    story: 'OnTheFly, the agentic marketing OS — also awarded Most Creative Use of Kiro.',
  },
  {
    title: 'Track Winner',
    event: 'Quasar 3.0 National Hackathon',
    date: 'Mar 2025',
    story: 'Sambhav, a VR learning tool for children with ASD & ID — out of 660+ teams.',
  },
  {
    title: '1st Place',
    event: 'ACE 1.0 · NMIMS MPSTME',
    date: 'Jan 2025',
    story: 'Generative AI for content creation & marketing.',
  },
  {
    title: '1st Place',
    event: 'CodeByte 1.0 · TechZephyr LTCE',
    date: 'Jan 2025',
    story: 'NatyaAI, an AI virtual guru for Indian classical dance.',
  },
  {
    title: '1st Place',
    event: 'RUBIX’25 · CSI TSEC',
    date: 'Jan 2025',
    story: 'YugSmriti, interactive history learning with AR monuments and AI chatbots.',
  },
  {
    title: '2nd Runner-Up',
    event: 'HackCelestial 1.0 · Pillai College of Engineering',
    date: 'Sep 2024',
    story: 'पढ़AI, an AI-powered college management system.',
  },
  {
    title: '2nd Runner-Up',
    event: 'Innov8 2.0 · Terna Engineering College',
    date: 'Feb 2024',
    story: 'ForgeFinance, a set of financial literacy games.',
  },
  {
    title: 'Academic Excellence',
    event: 'TSEC',
    date: '2024 – 2025',
    story: 'Perfect 10 GPA in Semesters 3, 4 and 5; 2nd Rank Holder (Sem 3, Jan 2025) and 3rd Rank Holder (Sem 4, Jul 2025).',
  },
];

export const skills: { groups: SkillGroup[]; certifications: string } = {
  groups: [
    { category: 'Languages', items: ['Python', 'SQL', 'Java'] },
    { category: 'AI / ML', items: ['LangChain', 'LangGraph', 'OpenCV', 'Hugging Face', 'YOLOv8', 'TensorFlow', 'PyTorch'] },
    { category: 'Data Science', items: ['Pandas', 'NumPy', 'Scikit-learn', 'Matplotlib', 'Seaborn', 'Optuna'] },
    { category: 'Web', items: ['React', 'FastAPI', 'Django', 'Firebase', 'Firestore', 'AstraDB'] },
    { category: 'Cloud', items: ['Google Cloud Platform', 'AWS'] },
  ],
  certifications: 'Meta Front-End Developer · Meta Back-End Developer (2024)',
};

export const education: { main: Education[]; school: string } = {
  main: [
    {
      school: 'Thadomal Shahani Engineering College',
      degree: 'B.E. Computer Engineering',
      dates: '2023 – 2027',
      detail: 'CGPA 9.7/10 · three 10.0 semesters (Sem 3, 4, 5)',
    },
    {
      school: 'IIT Guwahati',
      degree: 'B.Sc. Data Science & AI',
      dates: '2024 – 2027',
      detail: 'CGPA 8.7/10',
    },
  ],
  school: 'Pace Junior Science College (XII, 2023) · Pawar Public School (X, 97.33%, 2021)',
};

export const beyond: Beyond[] = [
  {
    role: 'Head Volunteer',
    org: 'The Kripa Foundation',
    dates: '2024 – Present',
    detail: 'Led the volunteer team for Kripanite Fundraiser 2024; received a Letter of Commendation for leadership.',
  },
  {
    role: 'Joint Secretary',
    org: 'Rotaract Club of TSEC',
    dates: '2024 – 2025',
    detail: '',
  },
  {
    role: 'GBM Member',
    org: 'Rotaract Club of TSEC',
    dates: '',
    detail: '',
  },
];

export const contact = {
  headline: 'Let’s build something that thinks.',
  footer: '© 2026 Kavya Chetwani · built with three.js + too much coffee',
};

export const loader = {
  epochs: '1/1',
  lossStart: 0.421,
  lossEnd: 0.0102,
};

/** Small UI strings: section labels, buttons, hints. */
export const ui = {
  nav: { work: 'Work', awards: 'Awards', contact: 'Contact', resume: 'Résumé' },
  scroll: 'Scroll',
  sections: {
    about: '01 — About',
    numbers: '02 — By the numbers',
    experience: '03 — Experience',
    work: '04 — Selected work',
    awards: '05 — Trophy wall',
    skills: '06 — Toolkit',
    education: '07 — Education',
    beyond: '08 — Beyond the code',
    contact: '09 — Contact',
  },
  /** *word* renders in italics */
  projectsKicker: 'Things I’ve built that *think*.',
  projectsHint: 'Scroll →',
  moreOnGithub: 'More on GitHub',
  playVideo: '▶ Play with sound',
  keyInsight: 'Key insight',
  certifications: 'Certifications',
  copyEmail: 'Copy email',
  copied: 'Copied ✓',
  downloadResume: 'Download résumé',
  footerHint: 'Press / for a terminal',
  loaderSkip: 'Click or press any key to skip',
  /** Shown for a few seconds next to the >_ button after the page loads. */
  terminalBubble: 'Psst — try me',
};

export const seo = {
  title: 'Kavya Chetwani — AI/ML Engineer',
  description:
    'Kavya Chetwani is an AI/ML engineer in Mumbai building agentic AI systems, RAG pipelines and knowledge graphs. Amazon ML Challenge 2026 rank #90, Kaggle Competitions Expert, 7 hackathon podiums.',
  /** Set to your deployed URL (e.g. https://kavyachetwani.vercel.app) for absolute OG image links. */
  siteUrl: '',
};

/** Terminal easter egg copy (press "/" on the site). */
export const terminal = {
  welcome: 'kavya-os v1.0 — type `help` to see commands.',
  hireMe: 'email copied to clipboard. my inbox is warmer than my GPU.',
  coffee: 'brewing... ☕ espresso deployed to production.',
  notFound: 'command not found: ',
  projectsPrompt: 'press Enter to jump to the projects section.',
};
