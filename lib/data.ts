/**
 * Single source of truth for all site copy and links.
 * Copy is grounded in docs/CONTENT_STRATEGY.md / docs/FACTS.md; the Strivo
 * implementation details follow the project repository.
 * Implementers import from here — never hardcode facts or links in JSX.
 */

export type SiteLink = {
  label: string;
  href: string;
  external: boolean;
};

export const site = {
  name: "Shivam Chavan",
  title: "Full-stack engineer",
  location: "Bengaluru, India",
  email: "shivamrc189@gmail.com",
  resume:
    "https://drive.google.com/file/d/1Urq06xCQivEwkBLXqahpKLpPQHH0oW7O/view?usp=sharing",
  links: {
    github: "https://github.com/ShivamChavan01",
    linkedin: "https://www.linkedin.com/in/ShivamChavan01",
    x: "https://x.com/shivamrc2",
    /** Paste your public Spotify profile/playlist URL here (open.spotify.com/...) to enable the embed. */
    spotify: "",
  },
} as const;

export const nav = {
  anchors: [
    { index: "01", label: "work", href: "#experience" },
    { index: "02", label: "projects", href: "#work" },
    { index: "03", label: "notes", href: "#case-studies" },
    { index: "04", label: "open source", href: "#open-source" },
    { index: "05", label: "contact", href: "#contact" },
  ],
  mobile: [0, 1],
} as const;

export const hero = {
  eyebrow: "SHIVAM CHAVAN · FULL-STACK ENGINEER",
  headline: "I build production systems and AI infrastructure.",
  sub: "I work across voice AI observability, multi-tenant SaaS, and LLM tooling, from Angular frontends to event-driven backend systems.",
  metaRail: [
    "BENGALURU, INDIA",
    "FULL-STACK ENGINEER",
    "FOCUS: AGENTIC AI · VOICE AI · MULTI-TENANT SAAS",
    "PYTHON · JAVA 21 · TYPESCRIPT",
  ],
  ctaPrimary: { label: "View selected work", href: "#work" },
  ctaSecondary: [
    { label: "Email", href: "mailto:shivamrc189@gmail.com" },
    { label: "GitHub", href: "https://github.com/ShivamChavan01" },
    { label: "Resume", href: site.resume, external: true },
  ] as SiteLink[],
} as const;

export const sectionIntros = {
  work: "Things I've built.",
  experience:
    "One role, one platform. Features owned end to end, on-call included.",
  openSource:
    "Contributions to other people's codebases: merged PRs in Eclipse JKube, plus Atlassian and npm.",
  contact: "No forms. Email is fastest.",
} as const;

export type WorkEntry = {
  slug: string;
  index: string;
  name: string;
  year: string;
  descriptor: string;
  summary: string;
  stack: string[];
  spec: string[];
  highlights?: { label: string; detail: string }[];
  links: SiteLink[];
  /** In-page case study anchor (no external link exists in FACTS). */
  caseStudyHref?: string;
  current?: boolean;
};

export const work: WorkEntry[] = [
  {
    "slug": "cutroom",
    "index": "00",
    "name": "Cutroom",
    "year": "2026",
    "descriptor": "Versioned browser video editing with brief-grounded proposals and merge review.",
    "summary": "A browser video editor with alternate cuts, three-way timeline merges, and explicit conflict review. Brief-grounded Assistant proposals are previewed before Apply. Share links let others play and compare chosen cuts and their history. Also: local gain-match suggestions, synchronized multitrack playback, and full-resolution source editing copies. IndexedDB and OPFS restore local work with stale-tab overwrite protection. Timeline delivery uses OTIO, FCPXML, EDL, or native JSON.",
    "stack": [
      "TypeScript",
      "React",
      "IndexedDB",
      "OPFS"
    ],
    "spec": [
      "Three-way timeline merge",
      "Brief-grounded edit review",
      "Stale-tab save protection"
    ],
    "links": [
      {
        "label": "Try the editor",
        "href": "https://cutroom-editor.vercel.app/",
        "external": true
      },
      {
        "label": "GitHub",
        "href": "https://github.com/ShivamChavan01/cutroom",
        "external": true
      }
    ],
    "caseStudyHref": "#case-study-cutroom",
    "highlights": [
      {
        "label": "Review before applying",
        "detail": "Inspect retrieved source notes, preview proposed edits, and enforce required duration, source coverage, and ordering constraints."
      },
      {
        "label": "Local playback workflow",
        "detail": "Coordinate multitrack buffering and prepare source editing copies while retaining original media references."
      }
    ]
  },
  {
    "slug": "voicescope",
    "index": "01",
    "name": "VoiceScope",
    "year": "2026",
    "descriptor": "Voice AI observability through evidence-linked post-call analysis and STT review.",
    "summary": "Voice AI observability for post-call inspection using transcripts, original audio, policy findings, and evaluator checks. The latest code adds quote-linked Calls review, versioned refund and escalation checks, STT reference comparison, persistent Bolna ingestion receipts, and SQLite/FastEmbed retrieval. Automatic STT comparisons are labeled as transcript disagreement, and uncertain findings remain reviewable.",
    "stack": [
      "Python",
      "FastAPI",
      "Next.js",
      "TypeScript",
      "SQLite",
      "FastEmbed",
      "Deepgram",
      "PostgreSQL"
    ],
    "spec": [
      "Evidence-linked call review",
      "Policy and STT diagnostics",
      "Versioned refund and escalation checks"
    ],
    "links": [
      {
        "label": "GitHub",
        "href": "https://github.com/ShivamChavan01/voiceScope",
        "external": true
      },
      {
        "label": "Live demo",
        "href": "https://voice-scope.vercel.app/runs",
        "external": true
      },
      {
        "label": "Latest code",
        "href": "https://github.com/ShivamChavan01/voiceScope/tree/feat/voicescope-reliability-stt-demo",
        "external": true
      }
    ],
    "caseStudyHref": "#case-study-voicescope"
  },
  {
    slug: "mcp-foundry",
    index: "02",
    name: "MCP Foundry",
    year: "Jul 2026",
    descriptor:
      "Generate MCP tools from API specs, then evaluate and repair them.",
    summary:
      "A generated tool with a vague description fails at agent runtime. MCP Foundry rewrites ambiguous descriptions with an LLM, evaluates each tool against a live agent on an isolated Prism mock, and auto-repairs failures for up to 3 rounds across direct, rephrased, edge-case, and adversarial prompts. Survivors register into Codex's MCP config with a pass/fail scorecard. Built at the OpenAI Build Week Hackathon.",
    stack: [
      "Python",
      "FastAPI",
      "OpenAPI",
      "provider adapters",
      "Prism",
      "FastMCP",
    ],
    spec: [
      "up to 3 repair rounds",
      "4 prompt classes",
      "live-agent evals",
      "pass/fail scorecard",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ShivamChavan01/MCP_Foundry",
        external: true,
      },
      { label: "Demo", href: "https://youtu.be/vRT6zaGCySg", external: true },
    ],
    caseStudyHref: "#case-study-mcp-foundry",
  },
  {
    "slug": "strivo",
    "index": "03",
    "name": "Strivo",
    "year": "10/2025 – Present",
    "current": true,
    "descriptor": "Multi-tenant gym SaaS covering memberships, reporting, staff workflows, and biometric alerts.",
    "summary": "I work on Strivo at Eazytag. Recent merged work: guided membership extensions with fees, history, and admin approval; package-level creation locks; PT purchases on shared and family memberships; attendance-driven at-risk reports and notification audiences; Finance drilldowns; staff follow-ups and access attribution; biometric connectivity alerts; and gym-scoped search and booking history.",
    "stack": [
      "Angular",
      "Java 21",
      "Micronaut",
      "MongoDB",
      "Change Streams"
    ],
    "spec": [
      "Angular + Micronaut + MongoDB",
      "Reporting and staff workflows",
      "Tenant-scoped data access"
    ],
    "links": [],
    "caseStudyHref": "#case-study-strivo"
  },
  {
    slug: "open-agent",
    index: "04",
    name: "Open Agent",
    year: "AI PLATFORM",
    descriptor:
      "Project-specific AI assistants with document search, tools, and configurable model providers.",
    summary:
      "Built the React chat interface and FastAPI backend around project-specific prompts, conversations, and knowledge bases. Document retrieval uses pgvector, and assistants can call calculator, document-search, and web-search tools. Responses and tool updates stream over SSE; provider fallback handles unavailable models.",
    stack: [
      "Python",
      "FastAPI",
      "SQLAlchemy",
      "PostgreSQL",
      "pgvector",
      "JWT",
      "React",
      "TypeScript",
      "Docker",
    ],
    spec: ["multi-model interface", "provider fallback", "token-budget metering"],
    highlights: [
      { label: "Project boundaries", detail: "Server-side ownership checks and project-scoped document retrieval." },
      { label: "Controlled tool use", detail: "A bounded execution loop keeps model-driven tool calls from running indefinitely." },
      { label: "Usage controls", detail: "Configurable session and weekly token budgets, with server-side usage metering." },
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ShivamChavan01/agent-platform",
        external: true,
      },
      {
        label: "Live",
        href: "https://agent-platform-popb.onrender.com/",
        external: true,
      },
    ],
    caseStudyHref: "#case-study-open-agent",
  },
  {
    slug: "autoace",
    index: "05",
    name: "AutoAce",
    year: "2026",
    descriptor:
      "Hybrid DSP and LLM call-audio classification with calibration and cost reporting.",
    summary:
      "Nine fields — tone, noise type and severity, quality, overlap, silence — classified by a hybrid DSP + LLM pipeline that measures under $0.001/min at 85% field-match accuracy against 56% for DSP alone. A login-gated dashboard handles batch ZIP upload, cost tracking, and CSV/JSON export. The accuracy figure is a calibration measurement over three labeled calls.",
    stack: [
      "Python",
      "Groq (Whisper + LLM)",
      "librosa",
      "Silero VAD (ONNX)",
      "FastAPI",
      "React",
    ],
    spec: [
      "< $0.001/min vs $0.003 ceiling",
      "85% vs 56% on 3 calibration calls",
      "9 fields",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ShivamChavan01/autoace-voice-tone-classifier",
        external: true,
      },
    ],
  },
  {
    slug: "opencode-terminal",
    index: "06",
    name: "opencode-terminal",
    year: "Sep 2026",
    descriptor:
      "An OpenCode plugin for real terminals and persistent process control.",
    summary:
      "Agent shells run a command and wait; development needs persistent servers, REPLs, and TTY programs. Nine tools open native terminal windows, auto-detect the project's run command across 15+ stacks, and manage background sessions — start, poll logs, send input, kill the whole process tree. Process cleanup is best-effort and depends on the operating system and terminal setup. Published to npm under MIT.",
    stack: [
      "TypeScript",
      "Node",
      "Bun",
      "OpenCode Plugins",
      "macOS",
      "Windows",
      "Linux",
    ],
    spec: [
      "9 tools",
      "auto-detect 15+ stacks",
      "tree-kill cleanup",
      "npm published",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ShivamChavan01/opencode-terminal",
        external: true,
      },
      {
        label: "npm",
        href: "https://www.npmjs.com/package/opencode-terminal",
        external: true,
      },
    ],
  },
  {
    slug: "voicecli",
    index: "07",
    name: "voicecli",
    year: "Jun 2026",
    descriptor:
      "An offline push-to-talk voice layer for terminal coding agents.",
    summary:
      "Terminal agents are read, not heard. voicecli holds Ctrl+Space to record, transcribes locally with faster-whisper, and types the text into whichever CLI has focus. A background watcher tails each agent's session store — Claude Code and Codex CLI JSONL, OpenCode's SQLite database — and speaks new assistant messages back through Piper TTS. The core loop runs locally after model setup, using a supported desktop environment, with no cloud STT key.",
    stack: ["Python", "faster-whisper", "xdotool", "Piper TTS", "SQLite"],
    spec: [
      "fully offline",
      "Ctrl+Space push-to-talk",
      "watches Claude Code, OpenCode, Codex CLI",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ShivamChavan01/voicecli",
        external: true,
      },
      { label: "Demo", href: "https://youtu.be/fVV5UPiRxZI", external: true },
    ],
  },
  {
    slug: "xqc-swarm",
    index: "08",
    name: "xqc-swarm",
    year: "Dec 2026",
    descriptor:
      "An agent skill that runs a swarm of coding agents in parallel, each on its own copy of the code.",
    summary:
      "You describe the feature in plain words and the skill splits it across parallel agents, one owner per file, each in its own git worktree. Nothing merges until the build and tests pass, a second agent has reviewed the branch, and the app has booted. It is plain instructions in a SKILL.md file, so it loads in Claude Code, Codex, Cursor, Gemini CLI, and Copilot, and a handover card lets a different model pick the swarm up from the repo. Full runs so far are on Claude Code only, on a small Python game, with agents run one after another.",
    stack: ["SKILL.md", "Git worktrees", "AGENTS.md", "Python"],
    spec: [
      "test-gated merge queue",
      "model-to-model handover",
      "tested on Claude Code so far",
    ],
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ShivamChavan01/XqC-skill",
        external: true,
      },
    ],
  },
  {
    slug: "xqc-bench",
    index: "09",
    name: "xQc-Bench",
    year: "Dec 2026",
    descriptor:
      "A small coding-agent benchmark built from real bug fixes in open-source Python tools.",
    summary:
      "38 real bug fixes from 10 open-source Python tools, including click, isort, flake8, and pyflakes. An agent gets the repo at the commit before the fix and a one-line problem statement, and only the maintainers' hidden tests decide whether it solved the task. The maintainers' own fixes pass 38 of 38. A frontier coding agent solved 26 of 38 in one attempt. It is a pilot with 38 tasks, so that number checks the harness rather than ranking anything.",
    stack: ["Python", "pytest", "LaTeX"],
    spec: ["38 tasks from 10 repos", "maintainer fixes 38/38", "reference run 26/38"],
    links: [
      {
        label: "Paper (PDF)",
        href: "https://github.com/ShivamChavan01/XqC-skill/blob/main/bench/xqc-bench.pdf",
        external: true,
      },
      {
        label: "Dataset and scoring script",
        href: "https://github.com/ShivamChavan01/XqC-skill/tree/main/bench",
        external: true,
      },
    ],
  },

];

export const experience = {
  "role": "Full Stack Developer",
  "org": "Eazytag",
  "platform": "Strivo SaaS Platform",
  "dates": "10/2025 – Present",
  "location": "Bengaluru, India",
  "current": true,
  "framing": "Strivo serves 50+ gym businesses across about 100 gyms and 3,000+ members. Full-stack contributions across Angular, Java 21 with Micronaut, and MongoDB. Recent merged work spans membership lifecycle, reporting, staff operations, and tenant isolation.",
  "bullets": [
    "Built a guided membership-extension flow: dates lock after sale, each extension keeps a history and an optional fee, and non-admin roles route through admin approval.",
    "Added a per-package setting that locks terms during membership creation for non-admin staff, enforced on the server, and let members covered by a shared or family membership buy their own PT and add-ons.",
    "Reworked the at-risk member report and Not visited notifications around each member's latest recorded visit, alongside Finance drilldowns, staff follow-up counts, access attribution, and biometric connectivity alerts.",
    "Kept tenant and membership rules intact: gym-scoped product search and booking history, atomic waitlist admission, and upgrade, transfer, refund, and sales-attribution handling across existing data."
  ]
} as const;

export const education =
  "08/2020 – 06/2023 · B.E. ELECTRONICS AND COMMUNICATION · BIET, DAVANGERE · CGPA 7.5";

export type OpenSourceEntry = {
  name: string;
  org?: string;
  period?: string;
  description: string;
  meta: string;
  links: SiteLink[];
};

export const openSource: OpenSourceEntry[] = [
  {
    name: "Eclipse JKube",
    org: "Eclipse Foundation",
    period: "07/2024 – 11/2024",
    description:
      "27 authored pull requests, 18 of them merged, in Eclipse JKube, including AssertJ and Mockito test modernization.",
    meta: "ECLIPSE FOUNDATION · 07/2024 – 11/2024 · 27 AUTHORED · 18 MERGED · ASSERTJ + MOCKITO",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/eclipse-jkube/jkube",
        external: true,
      },
    ],
  },
  {
    name: "Jira CI/CD Status Panel",
    description:
      "A Forge/React Jira issue panel that shows GitHub Actions status, commit information, and recent runs, using fixed demo configuration.",
    meta: "ATLASSIAN FORGE · GITHUB ACTIONS IN JIRA",
    links: [{ label: "GitHub", href: "https://github.com/ShivamChavan01/jira-cicd-panel", external: true }],
  },
  {
    name: "supabase-lingo",
    description:
      "Published an npm package for a real-time, PostgreSQL event-driven translation pipeline, built for the Lingo.dev Hackathon.",
    meta: "NPM PACKAGE · POSTGRESQL EVENT-DRIVEN PIPELINE · LINGO.DEV HACKATHON",
    links: [
      {
        label: "npm",
        href: "https://www.npmjs.com/package/supabase-lingo",
        external: true,
      },
      { label: "Demo", href: "https://youtu.be/03hsGuhBdzQ", external: true },
      { label: "GitHub", href: "https://github.com/ShivamChavan01/supabase-lingo", external: true },
    ],
  },
];

export const contact = {
  closing:
    "I build production systems and take the on-call for them. If that's useful to you, email is the fastest route.",
  colophon: "Shivam Chavan · Full-stack engineer · Bengaluru, India",
  buildNote: "NEXT.JS + TAILWIND · POSTHOG ANALYTICS",
} as const;
