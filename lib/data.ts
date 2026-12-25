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
  work: "Things I’ve built.",
  experience:
    "One role, one platform. Features owned end to end, on-call included.",
  openSource:
    "Contributions to other people’s codebases: merged PRs in Eclipse JKube, plus Atlassian and npm.",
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
    "summary": "Every cut has a history you can branch and merge, like code. The merge compares both versions with the point where they split and stops for you when two edits claim the same time. The finished cut renders to MP4 in the browser and matches the preview, and nothing is uploaded. Share links let others play and compare chosen cuts and their history. An Assistant can suggest edits based on your brief, and you preview them before applying. It can also prepare full-resolution editing copies for smoother playback, and your work is saved in the browser.",
    "stack": [
      "TypeScript",
      "React",
      "WebCodecs",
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
    "summary": "After a call, VoiceScope reads the transcript, the original audio and your policies, and points to the exact quotes a person should look at. The latest code adds a Calls view with quote-linked findings, versioned refund and escalation checks, speech-to-text comparison against a reference, and local search with SQLite and FastEmbed. When it isn’t sure, it says so and leaves the call for review.",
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
      "Tools generated from a spec often have vague descriptions, and agents misuse them. MCP Foundry rewrites the unclear ones, tests every tool with a live agent on an isolated mock, and repairs failures for up to three rounds. Tools that pass are registered in Codex’s MCP config with a scorecard. Built at the OpenAI Build Week Hackathon.",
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
      { label: "Demo video", href: "https://youtu.be/vRT6zaGCySg", external: true },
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
    "summary": "Strivo handles memberships, bookings, payments and staff for gyms.",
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
      "Each project has its own prompt, conversations and knowledge base. Documents are searched with pgvector, and assistants can use a calculator, document search and web search. Replies and tool updates stream as they happen, and if a model is unavailable another provider takes over.",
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
        label: "Live app (needs sign-up)",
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
      "Nine fields per call, including tone, noise type and severity, audio quality, overlap and silence. Signal processing handles the cheap ones and language models the rest, for under $0.001 per audio minute. On three labeled calls it matched 85% of fields, against 56% for signal processing alone. A dashboard behind a login takes ZIP batches, tracks cost and exports CSV or JSON.",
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
      "Agent shells run a command and wait for it to finish, but real work needs servers that keep running, REPLs and interactive programs. Nine tools open native terminal windows, work out how to run the project across 15+ stacks, and manage background sessions: start, read logs, send input, and stop the whole process tree. Cleanup is best-effort and depends on the operating system. On npm under MIT.",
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
      "Hold Ctrl+Space to record; faster-whisper transcribes on your machine and the text is typed into whichever terminal has focus. A background watcher follows each agent’s session files and reads new replies aloud with Piper. After the models are downloaded it needs no cloud key, just a supported desktop.",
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
      { label: "Demo video", href: "https://youtu.be/fVV5UPiRxZI", external: true },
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
      "You describe a feature in plain words and the skill splits it across agents, one owner per file, each in its own git worktree. Nothing merges until the build and tests pass, a second agent has reviewed the branch, and the app has booted. It is plain instructions in a SKILL.md file, so it loads in Claude Code, Codex, Cursor, Gemini CLI and Copilot, and a handover card lets a different model pick up the work. Full runs so far are on Claude Code only, on a small Python game, with agents run one after another.",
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
      "38 real bug fixes from 10 open-source Python tools, including click, isort, flake8 and pyflakes. The agent gets the repository as it was before the fix and a one-line description, and only the maintainers’ hidden tests decide whether it solved the task. The maintainers’ own fixes pass 38 of 38. One run with a frontier coding agent solved 26, or 25 of 35 without three tasks whose answers had leaked, and that agent also helped build the set. It is a pilot: with 38 tasks, that number checks the harness and doesn’t rank anything. Not affiliated with xQc.",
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
  "dates": "October 2025 – Present",
  "location": "Bengaluru, India",
  "current": true,
  "framing": "Strivo serves 50+ gym businesses across about 100 gyms and 3,000+ members. I work across the whole stack: Angular on the front, Java 21 and Micronaut behind it, MongoDB underneath. Recent merged work:",
  "bullets": [
    "Memberships: a guided membership-extension flow with locked dates, history, an optional fee and admin approval, and personal training that can be sold without a gym membership.",
    "Money: a Sales report that shows who sold, how it was paid and what is still due, invoices that can go out by email or WhatsApp right after a sale, and Finance drilldowns that match the totals above them.",
    "Keeping members: at-risk reports and Not visited alerts based on each member’s latest visit, staff follow-up tracking, and alerts when a gym’s biometric device goes offline.",
    "Getting the rules right: gym-scoped search and booking history, waitlist spots that only ever go to one person, and upgrades, transfers and refunds that keep sales credit with the right staff."
  ]
} as const;

export const education =
  "B.E. in Electronics and Communication, Bapuji Institute of Engineering and Technology (BIET), Davangere, 2020 – 2023, CGPA 7.5.";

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
      "27 authored pull requests, 18 of them merged, including moving older tests to AssertJ and Mockito.",
    meta: "ECLIPSE FOUNDATION · 07/2024 – 11/2024 · 27 AUTHORED · 18 MERGED · ASSERTJ + MOCKITO",
    links: [
      {
        label: "My pull requests",
        href: "https://github.com/eclipse-jkube/jkube/pulls?q=is%3Apr+author%3AShivamChavan01",
        external: true,
      },
    ],
  },
  {
    name: "Jira CI/CD Status Panel",
    description:
      "Shows GitHub Actions status, commit details and recent runs inside a Jira issue. A demo tied to one repository, built for the Atlassian ForgeQuest hackathon.",
    meta: "ATLASSIAN FORGE · GITHUB ACTIONS IN JIRA",
    links: [{ label: "GitHub", href: "https://github.com/ShivamChavan01/jira-cicd-panel", external: true }],
  },
  {
    name: "supabase-lingo",
    description:
      "Mark a Supabase column as translatable and its content is translated as rows change, using Postgres triggers and edge functions. An npm package built for the Lingo.dev hackathon.",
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
    "I build production systems and take the on-call for them. If that’s useful to you, email is the fastest route.",
  colophon: "Shivam Chavan · Full-stack engineer · Bengaluru, India",
  buildNote: "NEXT.JS + TAILWIND · POSTHOG ANALYTICS",
} as const;
