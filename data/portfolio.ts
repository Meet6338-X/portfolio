import contributionsRaw from "@/data/contributions.json";

export interface ContributionDay {
  date: string;
  level: number;
  count: number;
}

export interface ContributionsSummary {
  totalContributions: number;
  activeDays: number;
  longestStreak: number;
  firstDate: string;
  lastDate: string;
  days: ContributionDay[];
}

export interface WorkEntry {
  period: string;
  monogram: string;
  company: string;
  companyUrl?: string;
  role: string;
  employmentType: string;
  location: string;
  summary: string;
  bullets: string[];
  stack: string[];
  link?: { label: string; href: string };
}

export interface ProjectEntry {
  id: string;
  leftLabel: string;
  name: string;
  subtitle?: string;
  summary: string;
  bullets: string[];
  stack: string[];
  repoUrl?: string;
  demoUrl?: string;
  year: number;
  highlight?: string;
}

export interface SkillGroup {
  category: string;
  items: string[];
}

export interface EducationEntry {
  period: string;
  institution: string;
  degree: string;
  score: string;
  note: string;
}

export interface CertificationEntry {
  year: number;
  name: string;
  issuer: string;
  url?: string;
}

export interface OpenSourceContribution {
  period: string;
  project: string;
  repo: string;
  repoUrl: string;
  homepageUrl?: string;
  role: string;
  summary: string;
  bullets: string[];
  prs: { label: string; href: string }[];
  stack: string[];
}

export const contributions: ContributionsSummary =
  contributionsRaw as ContributionsSummary;

export const portfolio = {
  name: "Meet Shah",
  fullName: "Meet Vidyut Shah",
  handle: "Meet6338-X",
  status: "Building",
  locations: "Pune / Remote",
  availability: "Open to Summer SWE, AI & Technical Ops Roles",
  roleLine: "AI Engineer, Full-Stack Software & Technical Operations Builder",
  email: "shahmeet644@gmail.com",
  phone: "+91 8080037798",
  locationFull: "Pune, Maharashtra, India",
  resumeUrl:
    "https://drive.google.com/drive/folders/1xQUTthMHDokDid00l1y2SXnD6ShH6dld?usp=sharing",
  calendlyUrl: "https://calendly.com/meet6338/15-min-meeting",
  avatarPath: "/pfpimage.jpg",

  bio: "AI Engineer and Full-Stack Software Engineer studying B.Tech IT at VIT Pune (**9.29 CGPA**), building LLM verification pipelines, multi-agent harnesses, Flutter/Firebase apps, and AI-automated business operations. Won **1st prize out of 450+ entries** at a state-level logistics competition and **2nd place** at VIT Pune's Hackspiration hackathon.",

  links: {
    website: { label: "meet.is-a.dev", href: "https://meet.is-a.dev" },
    github: { label: "/Meet6338-X", href: "https://github.com/Meet6338-X" },
    x: { label: "/Meet_644", href: "https://x.com/Meet_644" },
    linkedin: {
      label: "/meet-shah-co",
      href: "https://www.linkedin.com/in/meet-shah-co",
    },
    leetcode: { label: "leetcode", href: "https://leetcode.com/u/bugslayermeet" },
    buymeacoffee: {
      label: "buymeacoffee",
      href: "https://buymeacoffee.com/shahmeet64k",
    },
  },

  pinnedRepos: [
    { name: "kalpataru", lang: "Python", href: "https://github.com/Meet6338-X/kalpataru" },
    { name: "MeetKitAI", lang: "Python", href: "https://github.com/Meet6338-X/MeetKitAI" },
    { name: "A-DRISHYA", lang: "Python", href: "https://github.com/Meet6338-X/A-DRISHYA" },
    { name: "App-Roadline", lang: "Dart", href: "https://github.com/Meet6338-X/App-Roadline" },
  ],

  about: [
    "I don't just write software, I run it like a **factory**. **Claude Code is the build floor**, and around it I build the **orchestration layer**: specs become plans, plans fan out to parallel subagents, an independent reviewer attacks every diff, and passing tests are the only gate to \"done\". One engineer, a whole pipeline. That is how FinVerify, Nitivayu and this site ship at team speed.",
  ],


  work: [
    {
      period: "Aug 2024 – Apr 2025",
      monogram: "SR",
      company: "SHINDE ROADLINES PRIVATE LIMITED",
      companyUrl:
        "https://tracxn.com/d/legal-entities/india/shinde-roadlines-private-limited/__2lUXPY1xYPdb8NuGgC49g_FTHdenoxRrMN-GDBKBgSw",
      role: "Full Stack Engineer & ML Developer",
      employmentType: "Full-Stack / ML",
      location: "Maharashtra, India · Hybrid",
      summary:
        "Architected an Integrated Parcel Management System with **ML-based resource analysis** and live fleet telemetry for goods transport.",
      bullets: [
        "Built **Flutter** driver and dispatch clients backed by **Firebase** real-time sync and Python route-optimization services.",
        "Applied ML-based resource analysis to cut simulated transit delays by **40%** across multi-stop logistics corridors.",
      ],
      stack: [
        "Machine Learning",
        "Flutter",
        "Firebase",
        "Python",
        "Route Optimization",
        "Full-Stack",
      ],
      link: {
        label: "App-Roadline ↗",
        href: "https://github.com/Meet6338-X/App-Roadline",
      },
    },
    {
      period: "Jun – Jul 2024",
      monogram: "TG",
      company: "TechGigs LLP",
      companyUrl: "https://www.linkedin.com/company/techgigs/posts/",
      role: "Flutter Developer Intern",
      employmentType: "Internship",
      location: "Pune District, Maharashtra, India",
      summary:
        "Built cross-platform Flutter modules, REST integrations, and Firebase serverless backends under multi-developer Git workflows.",
      bullets: [
        "Integrated modular Flutter interfaces with external REST APIs, cutting client response latency by **35%**.",
        "Architected Firebase Auth, Cloud Functions, and Firestore caching rules, reducing onboarding drop-off by **25%** and DB read/write overhead by **22%**.",
      ],
      stack: [
        "Flutter",
        "Dart",
        "GitHub",
        "Firebase",
        "Cloud Functions",
        "REST APIs",
      ],
    },
    {
      period: "Apr 2023 – Mar 2024",
      monogram: "VE",
      company: "Vijayratna Enterprises",
      companyUrl: "https://www.vijayratna.com",
      role: "Technical Operations & AI Automation Developer",
      employmentType: "Part-time",
      location: "Pune City, Maharashtra, India · On-site",
      summary:
        "Designed systemized technical and **business operations pipelines**—connecting AI automation, internal SOPs, and commercial reporting across finance, sales, and customer workflows.",
      bullets: [
        "Modeled operational systems mapping intake, vendor/client coordination, invoicing, and **risk checks** into repeatable automation pipelines.",
        "Built **AI-assisted workflow scripts** and structured tracking layers to remove manual handoff bottlenecks across daily business operations and business development.",
        "Standardized cross-functional execution playbooks spanning **consulting-style bottleneck audits**, e-commerce/client fulfillment, and post-delivery customer success.",
      ],
      stack: [
        "Business Operations",
        "Business Development",
        "AI Automation",
        "Systems Design",
        "Consulting",
        "Customer Success",
        "E-Commerce",
        "Engineering",
        "Finance",
        "Leadership",
        "Marketing",
        "Operations",
        "Product",
        "Risk",
        "Sales",
        "Startups",
        "Strategy",
      ],
    },
  ] satisfies WorkEntry[],

  projects: [
    {
      id: "zoolibots",
      leftLabel: "AI Platform · 2026",
      name: "Zoolibots",
      subtitle: "Zoolibots ITC Ledger · GST credit reconciliation (Phase 1 plan approved)",
      summary:
        "GST input-tax-credit reconciliation for CA firms, built on the Zoolibots platform (66 skills, 22 actions, MCP, credit ledger). A self-serve page that runs on the user's own device: drop in a GSTR-2B file and a purchase-register export, get matched, mismatched and missing invoices with a reason on every line and the ₹ ITC at risk.",
      bullets: [
        "Drafts supplier chase messages for **CA approval before anything sends**, plus a one-page monthly client report; the Phase 1 build plan is approved, not yet launched.",
        "Three red lines by design: never touches money, never calls GST APIs or files returns, never pools other businesses' data.",
      ],
      stack: [
        "TypeScript",
        "Bun",
        "Hono",
        "MCP SDK",
        "Vercel AI SDK",
        "PostgreSQL",
        "Zod",
      ],
      repoUrl: "https://github.com/Meet6338-X/Zoolibots",
      year: 2026,
      highlight: "ITC Ledger · 66 skills · 22 actions · MCP",
    },
    {
      id: "nitivayu",
      leftLabel: "Governance · 2026",
      name: "Nitivayu — Crowdsourced Societal Challenge Pipeline",
      subtitle: "SIH26043 · Governance & Administration",
      summary:
        "Durable multi-agent AI pipeline that turns messy, multilingual citizen grievances into structured, university-matched, milestone-tracked research challenges with enforceable SLAs.",
      bullets: [
        "Orchestrated **4 Temporal workflows**: real-time triage, weekly batch clustering, monthly macro re-centering, and a **7-day SLA auto-reroute** for universities.",
        "Built a fleet of Python worker agents for extraction, taxonomy classification, **pgvector semantic dedup**, and explainable university routing behind a FastAPI gateway.",
      ],
      stack: ["Temporal", "FastAPI", "PostgreSQL + pgvector", "React + Vite", "sentence-transformers"],
      repoUrl: "https://github.com/Meet6338-X/Nitivayu",
      year: 2026,
      highlight: "Grievance → funded research challenge, durably orchestrated",
    },
    {
      id: "integrated-parcel-transportation",
      leftLabel: "Logistics · 2025",
      name: "Integrated Parcel Transportation Management System",
      subtitle: "1st Prize / 450+ entries · State Level Competition",
      summary:
        "Real-time parcel tracking, fleet telemetry, and algorithmic route optimization platform.",
      bullets: [
        "Built live Flutter driver and dispatch clients synchronized with Firebase telemetry and Python routing services.",
        "Algorithmic route optimization engine cut simulated transit delays by **40%** across multi-stop delivery legs.",
      ],
      stack: ["Flutter", "Firebase", "Python", "Route Optimization"],
      repoUrl: "https://github.com/Meet6338-X/delivery_app",
      year: 2025,
      highlight: "1st prize out of 450+ entries at MM Polytechnic",
    },
    {
      id: "drishya-data-intelligence",
      leftLabel: "Data · 2026",
      name: "DRISHYA — Data Intelligence System",
      subtitle: "Aadhaar-scale analytical engine",
      summary:
        "Decision intelligence platform processing high-volume Aadhaar transaction datasets across 8 modules.",
      bullets: [
        "Replaced row-wise Python loops with vectorized Pandas aggregations, cutting module render delays by **25%**.",
        "Connected Scikit-Learn clustering and trend detection to an interactive Streamlit analyst console.",
      ],
      stack: ["Python", "Pandas", "Scikit-Learn", "Streamlit"],
      repoUrl: "https://github.com/Meet6338-X/A-DRISHYA",
      year: 2026,
      highlight: "25% faster analytics rendering across 8 modules",
    },
    {
      id: "meetkit-ai",
      leftLabel: "Agents · 2026",
      name: "MeetKit AI",
      subtitle: "Agent skill & orchestration framework",
      summary:
        "Agent framework and productivity layer built with Python, Node.js, TypeScript, and REST APIs to equip and coordinate 50+ autonomous agents.",
      bullets: [
        "Architected asynchronous REST messaging and composable skill modules so agents execute specialized workflows reliably.",
        "Improved microservice execution velocity and iteration speed across multi-agent pipelines.",
      ],
      stack: ["Python", "Node.js", "TypeScript", "REST APIs", "Agentic AI"],
      repoUrl: "https://github.com/Meet6338-X/MeetKitAI",
      year: 2026,
      highlight: "Coordinates 50+ autonomous agents",
    },
    {
      id: "vendops-agentic-harness",
      leftLabel: "Harness · 2026",
      name: "VendOps Agentic Harness",
      subtitle: "Agent execution runtime & operator UI",
      summary:
        "Standalone Python execution harness paired with a TypeScript operator console (vendops-ui) for bounded, inspectable agent runs.",
      bullets: [
        "Isolated tool execution boundaries, timeout budgets, and state handoffs to keep agent runs deterministic and debuggable.",
        "Built a dedicated TypeScript operator interface (vendops-ui) to monitor step traces and execution telemetry.",
      ],
      stack: ["Python", "TypeScript", "Agent Harness", "Telemetry UI"],
      repoUrl: "https://github.com/Meet6338-X/VendOps-Agentic-Harness",
      year: 2026,
    },
    {
      id: "finverify",
      leftLabel: "Verification · 2026",
      name: "FinVerify",
      subtitle: "Proof-carrying financial LLM verification",
      summary:
        "Deterministic symbolic re-execution for financial LLM outputs grounded against SEC EDGAR filings.",
      bullets: [
        "Re-executes model-generated financial ratios symbolically against SEC EDGAR ground truth instead of trusting token arithmetic.",
        "Issues **Ed25519-signed**, tamper-evident verification certificates for every audited claim.",
      ],
      stack: ["Python", "Symbolic Execution", "Ed25519", "SEC EDGAR"],
      repoUrl: "https://github.com/Meet6338-X/finverify",
      year: 2026,
      highlight: "Cryptographic Ed25519 proof certificates",
    },
    {
      id: "kalpataru",
      leftLabel: "ML / Agri · 2025",
      name: "Kalpataru — Agricultural AI Platform",
      subtitle: "DIPEX 2025 National Finalist",
      summary:
        "Multi-model agricultural intelligence combining leaf disease vision with market and irrigation forecasts.",
      bullets: [
        "Paired MobileNetV2 plant disease classification with an ensemble of LSTM, XGBoost, Prophet, and Random Forest.",
        "Forecasts mandi market rates and optimizes irrigation timing from crop and weather signals.",
      ],
      stack: ["Python", "MobileNetV2", "LSTM", "XGBoost", "Prophet"],
      repoUrl: "https://github.com/Meet6338-X/kalpataru",
      year: 2025,
      highlight: "DIPEX 2025 National Level Finalist",
    },
    {
      id: "accu-paid",
      leftLabel: "Fintech · 2026",
      name: "Accu-Paid",
      subtitle: "Cited reconciliation agent",
      summary:
        "Hinglish-first payroll and vendor-reconciliation agent requiring cited proof before any payout executes.",
      bullets: [
        "Verifies every rupee against cited invoice and ledger lines with a mandatory human approval gate.",
      ],
      stack: ["Python", "Agentic AI", "Document Reconciliation"],
      repoUrl: "https://github.com/Meet6338-X/Accu-Paid",
      year: 2026,
    },
  ] satisfies ProjectEntry[],

  skills: [
    {
      category: "AI & LLM Systems",
      items: [
        "Large Language Models",
        "RAG Pipelines",
        "Agentic Architectures",
        "MCP SDK & Agent Harnesses",
        "Symbolic Verification (Ed25519)",
        "vLLM & SGLang",
        "Python Toolchain (uv · ruff · ty)",
        "AI Productivity & Automation",
      ],
    },
    {
      category: "Engineering & Cloud",
      items: [
        "Bun · Vite+ / Vite 8",
        "Oxlint · Oxfmt · tsrs / tsgo",
        "TypeScript & ElysiaJS / Hono",
        "Rust (axum / ntex + sqlx)",
        "SolidJS · HTMX · Next.js · Tailwind v4",
        "PostgreSQL · Dragonfly / Valkey",
        "DuckDB · ClickHouse · SQLite WAL",
        "Flutter & Dart · Firebase",
        "Turborepo · Bazelisk · Docker",
      ],
    },
    {
      category: "Data & ML",
      items: [
        "Pandas & NumPy",
        "Scikit-Learn & XGBoost",
        "TensorFlow & MobileNetV2",
        "LSTM & Prophet",
        "Streamlit",
        "Data Intelligence",
      ],
    },
    {
      category: "Operations & Strategy",
      items: [
        "Consulting",
        "Business Operations",
        "Business Development",
        "Strategy",
        "Product",
        "Startups",
        "Engineering Management",
        "Leadership",
        "Finance",
        "Risk",
        "Sales",
        "Marketing",
        "Customer Success",
        "E-Commerce",
      ],
    },
  ] satisfies SkillGroup[],

  operatingDomains: [
    "consulting",
    "engineering",
    "operations",
    "product",
    "strategy",
    "startups",
    "finance",
    "risk",
    "sales",
    "marketing",
    "customer-success",
    "ecommerce",
    "leadership",
  ],

  toolkit: [
    { label: "Software Factory", value: "Claude Code as the build floor · specs → plans → parallel subagents → independent reviewer → tests as the gate · I ship the pipeline, not just the code" },
    { label: "Orchestration Layer", value: "Herdr + swarm orchestration · Executor MCP as the single tool gateway · custom skills & hooks · agent routing · worktree isolation · verify-before-done loops · cost/latency budgets per agent" },
    { label: "Thinking Frameworks", value: "First principles · Inversion (how would this fail?) · Lotus Blossom (1 problem → 8 angles → 64 ideas) · Second-order effects · Pre-mortems" },
    { label: "Stack", value: "TypeScript (Bun, Next.js, Hono) · Python (uv, ruff) · Rust · Flutter · Postgres · DuckDB · Cloudflare" },
  ],

  learning:
    "Self-taught from the open internet — docs, source code, papers, CS50x, NVIDIA DLI, Hugging Face — then proven in shipped systems.",

  education: [
    {
      period: "2025 – Present",
      institution: "Vishwakarma Institute of Technology (VIT), Pune",
      degree: "B.Tech in Information Technology",
      score: "9.29 / 10.0 CGPA",
      note: "Lateral entry via Diploma; Hackspiration Hackathon 2nd place winner.",
    },
    {
      period: "2022 – 2025",
      institution: "AISSMS Polytechnic, Pune",
      degree: "Diploma in Computer Engineering",
      score: "94.12%",
      note: "Distinction; core grounding in Java, C++, OS, DBMS, and networking.",
    },
  ] satisfies EducationEntry[],

  certifications: [
    { year: 2026, name: "Fine-tuning LLM", issuer: "Hugging Face" },
    { year: 2026, name: "Getting Started with Deep Learning", issuer: "NVIDIA DLI" },
    {
      year: 2026,
      name: "Introduction to Transformer-Based NLP Applications",
      issuer: "NVIDIA DLI",
    },
    {
      year: 2026,
      name: "Walmart USA — Advanced Software Engineering Job Simulation",
      issuer: "Forage",
    },
    {
      year: 2026,
      name: "Citi — Technology Software Development Job Simulation",
      issuer: "Forage",
    },
    {
      year: 2026,
      name: "Mastercard — Cybersecurity Job Simulation",
      issuer: "Forage",
    },
    {
      year: 2026,
      name: "Tata — Data Visualisation Job Simulation",
      issuer: "Forage",
    },
    {
      year: 2025,
      name: "Google Gemini Certified Student",
      issuer: "Google for Education",
    },
    {
      year: 2024,
      name: "CS50x: Introduction to Computer Science",
      issuer: "Harvard University (edX)",
    },
  ] satisfies CertificationEntry[],

  awards: [
    "**1st Prize Winner** — State Level Project Competition at MM Polytechnic (**450+ entries**, logistics & ML)",
    "**2nd Place Winner** — Hackspiration Hackathon at VIT Pune (Algorand blockchain + AI decision workflows)",
    "**National Level Finalist** — DIPEX 2025 National Level Project Expo",
  ],

  openSource: [
    {
      period: "Aug 2026 · v3.8.51",
      project: "OmniRoute",
      repo: "cheaper-inference/OmniRoute",
      repoUrl: "https://github.com/cheaper-inference/OmniRoute",
      homepageUrl: "https://omniroute.online",
      role: "Open-Source Contributor (2 Merged PRs · 2 Diagnostics)",
      summary:
        "Contributed routing correctness fixes, CI quality-gate repairs, and cache/retry bug diagnostics to OmniRoute—an MIT-licensed AI gateway supporting 350+ providers and 1,200+ models.",
      bullets: [
        "**PR #11598 (merged, +295/−23 across 3 files):** Fixed `autoCombo` routing in `models_dev_tier`—enforcing lifecycle veto handling, deterministic cross-provider capability merging, and variant inheritance (**5/5** tests passing).",
        "**PR #11609 (merged):** Unblocked CI quality gates via `env-doc` sync fixes and Stryker mutation-test `tap.testFiles` registration (**4/4** tests passing).",
        "**Root-cause issues (#11559, #11611):** Diagnosed same-UTC-day semantic cache TTL non-expiration (ISO vs SQLite `datetime('now')` text compare) and `EXPIRED_RETRY_MAX` bypassing terminal-skip for GitHub Copilot OAuth connections.",
      ],
      prs: [
        {
          label: "PR #11598 ↗",
          href: "https://github.com/cheaper-inference/OmniRoute/pull/11598",
        },
        {
          label: "PR #11609 ↗",
          href: "https://github.com/cheaper-inference/OmniRoute/pull/11609",
        },
        {
          label: "Issues #11559/#11611 ↗",
          href: "https://github.com/cheaper-inference/OmniRoute/issues/11559",
        },
      ],
      stack: [
        "TypeScript",
        "AI Gateway",
        "AutoCombo Routing",
        "Stryker / CI",
        "SQLite Cache TTL",
        "OAuth Resilience",
      ],
    },
  ] satisfies OpenSourceContribution[],

  colophon: {
    motto: "Build for real users · Measure under load · Keep the surface quiet",
  },

  seo: {
    title: "Meet Shah — AI Engineer & Full-Stack Software Engineer",
    description:
      "Meet Shah — AI Engineer & Full-Stack Software Engineer (VIT Pune, 9.29 CGPA). Builder of Zoolibots, FinVerify, DRISHYA & OmniRoute contributor. Open to SWE.",
    keywords: [
      "Meet Shah",
      "Meet Shah AI",
      "Meet Shah AI Engineer",
      "Meet Vidyut Shah",
      "Meet6338-X",
      "meet.is-a.dev",
      "AI Engineer Pune",
      "Software Engineer Pune",
      "Technical Operations AI Automation",
      "Full Stack Engineer ML Developer",
      "Shinde Roadlines",
      "TechGigs LLP Flutter",
      "Vijayratna Enterprises",
      "VIT Pune B.Tech IT",
      "LLM Verification FinVerify",
      "MeetKitAI",
      "DRISHYA",
      "Business Operations Consulting Strategy",
      "OmniRoute Open Source Contributor",
      "System Design Google Search",
      "Amazon E-Commerce System Design",
      "Instagram Photo Feed Architecture",
      "Temporal Durable Execution",
      "Geospatial Proximity Search",
      "Real-Time Collaboration CRDT OT",
      "Zoolibots MCP AI Platform",
      "Next.js TypeScript Portfolio",
    ],
    twitterHandle: "@Meet_644",
  },
};
