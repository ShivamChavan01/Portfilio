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
    "stack": "TypeScript · React · IndexedDB · OPFS",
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
      { label: "ARCHITECTURE", body: "A TypeScript engine records undoable timeline operations and merges branches against a common ancestor. Bounded retrieval ties the editing brief to timestamped source notes, and duration, coverage, and ordering checks gate proposals. IndexedDB transactions reject stale-tab overwrites; OPFS keeps media local." },
      { label: "ENGINEERING CHALLENGE", body: "Sharing without accounts: cuts, history, and footage are published by content hash to private object storage using presigned uploads. Only the creating device can update or stop a link, and recipients' edits stay on their device." },
      { label: "RESULT", body: "A browser-editor prototype. Rendered-sequence export and live collaboration are not implemented." },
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
      { label: "ARCHITECTURE", body: "FastAPI accepts audio, attributed text, and call webhooks. The pipeline combines speaker attribution, configured policy checks, retrieved context from local FastEmbed/SQLite indexes, and model analysis. A Next.js interface links exact-quote findings to transcript turns." },
      { label: "ENGINEERING CHALLENGE", body: "Uncertainty must survive the pipeline: inferred speakers keep their provenance, refund-completion claims need action evidence, and STT rates are withheld when a human-verified reference or timing alignment is missing." },
      { label: "RESULT", body: "Policy findings are limited to supported refund-guarantee and escalation checks. A lack of matches does not show that a call was compliant." },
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
      { label: "ARCHITECTURE", body: "An LLM pass rewrites ambiguous tool descriptions from the parsed OpenAPI spec. A live agent then tests each tool on an isolated Prism mock, and failures are repaired for up to three rounds across direct, rephrased, edge-case, and adversarial prompts. Passing tools register into Codex's MCP config with a scorecard." },
      { label: "ENGINEERING CHALLENGE", body: "Verification must not become the hazard: a live agent needs an isolated mock, repair needs a stopping condition (three rounds), and the prompts must go beyond the happy path." },
      { label: "RESULT", body: "Mock-based evaluation does not establish compatibility with every production API." },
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
      { label: "ARCHITECTURE", body: "Angular interfaces for extensions, Finance drilldowns, follow-ups, and staff activity sit on Java 21/Micronaut services and MongoDB. Tenant scope, approval routing, and membership rules are enforced server-side, including the package creation lock and extension approvals." },
      { label: "ENGINEERING CHALLENGE", body: "Totals must reconcile with their drilldowns, and upgrades, transfers, extensions, and refunds must keep usage, approval, and sales-attribution rules intact across existing data." },
      { label: "RESULT", body: "Delivered through shared team PRs that include collaborators' review changes." },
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
      { label: "ARCHITECTURE", body: "A React/TypeScript frontend talks to FastAPI. SQLAlchemy persists data in PostgreSQL, and document chunks are embedded in pgvector with project-scoped retrieval. Responses and tool or provider updates stream over SSE." },
      { label: "ENGINEERING CHALLENGE", body: "One request crosses authentication, tenant ownership, retrieval, provider choice, tools, and streaming, so the server owns project access and token accounting, and the tool-calling loop is bounded." },
      { label: "RESULT", body: "Includes automated tests and a public demo. Deployment-specific tenant-isolation testing is still needed." },
    ],
  },

];
