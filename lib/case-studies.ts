/** Short engineering notes for each featured project. */

export type CaseStudySection = {
  label:
    | "CONTEXT"
    | "ARCHITECTURE"
    | "ENGINEERING CHALLENGE"
    | "DECISIONS"
    | "RESULT";
  body: string;
};

export type CaseStudy = {
  slug: string;
  /** Stable anchor id, e.g. #case-study-strivo */
  anchor: string;
  project: string;
  teaser: string;
  focus: string;
  decision: string;
  flow: { label: string; detail: string }[];
  stack: string;
  year: string;
  heroMetric: string;
  links: { label: string; href: string }[];
  /** Optional demo video (YouTube id) — rendered as a click-to-load facade. */
  video?: { id: string; label: string };
  sections: CaseStudySection[];
};

export const caseStudies: CaseStudy[] = [
  {
    "slug": "cutroom",
    "focus": "Evidence-grounded editing",
    "decision": "Show the evidence behind an edit, preview its effect, and reject proposals that worsen required brief constraints.",
    "flow": [
      {
        "label": "Ground",
        "detail": "Brief + authored source notes"
      },
      {
        "label": "Propose",
        "detail": "Bounded evidence + preview"
      },
      {
        "label": "Validate",
        "detail": "Source, duration & ordering"
      },
      {
        "label": "Review",
        "detail": "Explicit Apply / Undo"
      }
    ],
    "anchor": "case-study-cutroom",
    "project": "Cutroom",
    "teaser": "Versioned editing, bounded Assistant proposals, and shareable cuts.",
    "stack": "TypeScript · React · WebCodecs · IndexedDB · OPFS",
    "year": "2026",
    "heroMetric": "Reviewed editing decisions",
    "links": [
      {
        "label": "GitHub",
        "href": "https://github.com/ShivamChavan01/cutroom"
      },
      {
        "label": "Try the editor",
        "href": "https://cutroom-editor.vercel.app/"
      }
    ],
    sections: [
      { label: "ARCHITECTURE", body: "A TypeScript engine records every edit as an undoable operation and merges branches against their common ancestor. Projects live in IndexedDB and media in OPFS, so footage stays on your machine unless you share a cut, and a stale tab can’t overwrite newer work." },
      { label: "ENGINEERING CHALLENGE", body: "Sharing without accounts. Cuts, history and footage are stored by content hash in private object storage through presigned uploads, so republishing after a small trim sends only a few KB. Only the device that made a link can change or stop it." },
      { label: "RESULT", body: "Live collaboration is not implemented, and the Final Cut Pro XML export has a known compatibility issue. About 3,000 automated tests cover the editor and engine." },
    ],
  },
  {
    "slug": "voicescope",
    "focus": "Evidence-first voice observability",
    "decision": "Link findings to call evidence, retain applied policy versions, and withhold STT rates when the reference or alignment is insufficient.",
    "flow": [
      {
        "label": "Ingest",
        "detail": "Attributed text or recording"
      },
      {
        "label": "Assess",
        "detail": "Versioned rules + analysis"
      },
      {
        "label": "Inspect",
        "detail": "Quotes, audio & STT reference"
      },
      {
        "label": "Review",
        "detail": "Explicit evidence states"
      }
    ],
    "anchor": "case-study-voicescope",
    "project": "VoiceScope",
    "teaser": "Review voice-agent calls through source quotes, original audio, policy evidence, and STT diagnostics.",
    "stack": "Python · FastAPI · Next.js · TypeScript · SQLite · FastEmbed · Deepgram · PostgreSQL",
    "year": "2026",
    "heroMetric": "Evidence-linked call review",
    "links": [
      {
        "label": "GitHub",
        "href": "https://github.com/ShivamChavan01/voiceScope"
      },
      {
        "label": "Live demo",
        "href": "https://voice-scope.vercel.app/runs"
      },
      {
        "label": "Latest code",
        "href": "https://github.com/ShivamChavan01/voiceScope/tree/feat/voicescope-reliability-stt-demo"
      }
    ],
    sections: [
      { label: "ARCHITECTURE", body: "FastAPI takes in audio, transcripts and call webhooks. The pipeline works out who is speaking, checks the configured policies, pulls in matching context and runs a model over the result. A Next.js interface ties each finding to the turn it came from." },
      { label: "ENGINEERING CHALLENGE", body: "Keeping uncertainty visible. Guessed speakers stay marked as guesses, a claimed refund needs evidence that it happened, and speech-to-text error rates are held back unless a person has checked the reference." },
      { label: "RESULT", body: "Policy checks cover refund guarantees and escalations only. A call with no findings isn’t proof that it was compliant." },
    ],
  },
  {
    slug: "mcp-foundry",
    focus: "Agent tool evaluation",
    decision: "Evaluate generated tools on an isolated API mock and cap repair attempts at three rounds.",
    flow: [
      { label: "Generate", detail: "OpenAPI \u2192 MCP tools" },
      { label: "Evaluate", detail: "Agent + Prism mock" },
      { label: "Repair", detail: "Up to three rounds" },
      { label: "Register", detail: "Passing tool scorecard" },
    ],
    anchor: "case-study-mcp-foundry",
    project: "MCP Foundry",
    teaser: "Evaluating generated MCP tools against an isolated API mock.",
    stack: "Python · FastAPI · OpenAPI · provider adapters · Prism · FastMCP",
    year: "Jul 2026",
    heroMetric: "up to 3 repair rounds",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ShivamChavan01/MCP_Foundry",
      },
      { label: "Demo", href: "https://youtu.be/vRT6zaGCySg" },
    ],
    video: {
      id: "vRT6zaGCySg",
      label: "MCP Foundry demo",
    },
    sections: [
      { label: "ARCHITECTURE", body: "Each tool faces four kinds of prompt: direct, rephrased, edge-case and adversarial. The mock runs on Prism, so no test touches the real API." },
      { label: "ENGINEERING CHALLENGE", body: "Testing with a live agent has to be safe and has to stop. That is why it runs on a mock and gives up after three rounds." },
      { label: "RESULT", body: "Passing on a mock doesn’t prove a tool works with every production API." },
    ],
  },
  {
    "slug": "strivo",
    "focus": "Full-stack operational workflows",
    "decision": "Keep tenant scope and membership invariants on the server, and make reporting and staff actions traceable.",
    "flow": [
      {
        "label": "Interface",
        "detail": "Angular workflows"
      },
      {
        "label": "Backend",
        "detail": "Java / Micronaut"
      },
      {
        "label": "Persist",
        "detail": "Tenant-scoped MongoDB"
      },
      {
        "label": "Broadcast",
        "detail": "Change Streams"
      }
    ],
    "anchor": "case-study-strivo",
    "project": "Strivo",
    "teaser": "Recent contributions across membership lifecycle, reporting, staff operations, and tenant isolation.",
    "stack": "Angular · Java 21 · Micronaut · MongoDB · Change Streams",
    "year": "10/2025 – Present",
    "heroMetric": "Merged full-stack contributions",
    "links": [],
    sections: [
      { label: "ARCHITECTURE", body: "Angular screens sit on Java 21 and Micronaut services with MongoDB. Tenant scope, approval routing and membership rules are enforced on the server, so a locked package stays locked whatever the screen sends." },
      { label: "ENGINEERING CHALLENGE", body: "Totals have to match the drilldowns under them, and upgrades, transfers, extensions and refunds have to keep usage, approvals and sales credit right across existing data." },
      { label: "RESULT", body: "Delivered through shared team pull requests, which include teammates’ review changes." },
    ],
  },
  {
    slug: "open-agent",
    focus: "Multi-tenant AI",
    decision: "Enforce project access, retrieval scope, tool limits, and token accounting on the server.",
    flow: [
      { label: "Authorize", detail: "Project ownership" },
      { label: "Retrieve", detail: "Project-scoped pgvector" },
      { label: "Execute", detail: "Provider + bounded tools" },
      { label: "Stream", detail: "SSE + usage accounting" },
    ],
    anchor: "case-study-open-agent",
    project: "Open Agent",
    teaser:
      "A multi-tenant chatbot platform with provider fallback, grounded tools, and server-enforced usage limits.",
    stack:
      "Python · FastAPI · SQLAlchemy · PostgreSQL · pgvector · React · TypeScript · Docker",
    year: "AI PLATFORM",
    heroMetric: "Configurable model providers",
    links: [
      {
        label: "GitHub",
        href: "https://github.com/ShivamChavan01/agent-platform",
      },
      { label: "Live", href: "https://agent-platform-popb.onrender.com/" },
    ],
    sections: [
      { label: "ARCHITECTURE", body: "A React and TypeScript frontend talks to FastAPI. PostgreSQL holds the data, with document chunks embedded in pgvector and searched per project." },
      { label: "ENGINEERING CHALLENGE", body: "One request crosses sign-in, project ownership, search, model choice, tools and streaming. The server owns access and token budgets, and tool calls stop after a fixed number of turns." },
      { label: "RESULT", body: "It has automated tests and a public demo. Tenant isolation still needs testing in a real deployment." },
    ],
  },

];
