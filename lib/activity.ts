/**
 * Recent public GitHub activity for the portfolio.
 * Pure transform/filter helpers live here so they can be tested without the network.
 * Privacy: only public data is surfaced, and the employer organisation is always excluded.
 */
import { readBoundedJson } from "./bounded-json";

export const GITHUB_USER = "ShivamChavan01";
export const MAX_ITEMS = 8;
const EXCLUDED_OWNERS = ["kirankumarmaili", "is-a-dev"];
/** Curated portfolio repos (single source of truth). Forks and the portfolio repo itself are deliberately absent. */
export const ACTIVITY_REPOS = [
  "cutroom",
  "voiceScope",
  "agent-platform",
  "MCP_Foundry",
  "autoace-voice-tone-classifier",
  "opencode-terminal",
  "voicecli",
  "jira-cicd-panel",
  "supabase-lingo",
].map((name) => `${GITHUB_USER}/${name}`);
const NOISE_REPOS = ["shivamchavan01/portfilio", "shivamchavan01/t3code"];
const REPO_RE = /^[A-Za-z0-9_.-]{1,100}\/[A-Za-z0-9_.-]{1,100}$/;

export type ActivityKind = "commit" | "pr" | "release";
export type ActivityItem = { kind: ActivityKind; date: string; repo: string; title: string; url: string };
export type Calendar = { total: number; weeks: number[][]; start: string };
export type ActivityPayload = { items: ActivityItem[]; calendar: Calendar | null };
export type PushCandidate = { repo: string; date: string; sha: string; pushes: number };

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);
const str = (v: unknown, max = 300) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const validDate = (v: unknown) => {
  const s = str(v, 40);
  return s && Number.isFinite(Date.parse(s)) ? new Date(s).toISOString() : "";
};

export function isExcludedRepo(repo: string): boolean {
  const lower = repo.toLowerCase();
  return NOISE_REPOS.includes(lower) || EXCLUDED_OWNERS.some((owner) => lower.startsWith(`${owner}/`) || lower === owner) || lower.endsWith("/garadi") || lower === "garadi";
}

function safeRepo(v: unknown): string {
  const repo = str(v, 201);
  return REPO_RE.test(repo) && !isExcludedRepo(repo) ? repo : "";
}

function safeGithubUrl(v: unknown, repo: string): string {
  try {
    const url = new URL(str(v, 500));
    if (url.protocol !== "https:" || url.hostname !== "github.com" || url.username || url.port) return "";
    if (!url.pathname.toLowerCase().startsWith(`/${repo.toLowerCase()}/`)) return "";
    return url.toString();
  } catch {
    return "";
  }
}

function cleanTitle(v: unknown): string {
  return str(v, 400).split("\n")[0].replace(/\s+/g, " ").slice(0, 120);
}

/** Commits for one allowlisted repo -> one item per UTC day (newest commit titles the group). */
export function parseCommits(repoName: string, raw: unknown): ActivityItem[] {
  const repo = safeRepo(repoName);
  if (!repo || !ACTIVITY_REPOS.includes(repo) || !Array.isArray(raw)) return [];
  const days = new Map<string, { date: string; sha: string; title: string; count: number }>();
  for (const c of raw.slice(0, 100)) {
    if (!isRecord(c) || !isRecord(c.commit)) continue;
    const sha = str(c.sha, 40);
    const author = isRecord(c.commit.author) ? c.commit.author : {};
    const date = validDate(author.date) || validDate((isRecord(c.commit.committer) ? c.commit.committer : {}).date);
    const title = cleanTitle(c.commit.message);
    if (!/^[0-9a-f]{40}$/i.test(sha) || !date || !title) continue;
    const key = date.slice(0, 10);
    const day = days.get(key);
    if (!day) days.set(key, { date, sha, title, count: 1 });
    else {
      day.count += 1;
      if (date > day.date) Object.assign(day, { date, sha, title });
    }
  }
  return [...days.values()].map((d) => ({
    kind: "commit" as const,
    date: d.date,
    repo,
    title: d.count > 1 ? `${d.title} (+${d.count - 1} more commits)` : d.title,
    url: `https://github.com/${repo}/commit/${d.sha}`,
  }));
}

/** Releases for one allowlisted repo. */
export function parseReleases(repoName: string, raw: unknown): ActivityItem[] {
  const repo = safeRepo(repoName);
  if (!repo || !ACTIVITY_REPOS.includes(repo) || !Array.isArray(raw)) return [];
  const out: ActivityItem[] = [];
  for (const r of raw.slice(0, 20)) {
    if (!isRecord(r) || r.draft === true) continue;
    const date = validDate(r.published_at);
    const title = cleanTitle(r.name) || cleanTitle(r.tag_name);
    const url = safeGithubUrl(r.html_url, repo);
    if (date && title && url) out.push({ kind: "release", date, repo, title, url });
  }
  return out;
}

/** Search API result -> merged, public, authored PRs. */
export function parseMergedPRs(raw: unknown): ActivityItem[] {
  if (!isRecord(raw) || !Array.isArray(raw.items)) return [];
  const out: ActivityItem[] = [];
  for (const item of raw.items.slice(0, 50)) {
    if (!isRecord(item) || !isRecord(item.pull_request)) continue;
    const merged = validDate(item.pull_request.merged_at);
    const repo = safeRepo(str(item.repository_url, 300).replace("https://api.github.com/repos/", ""));
    const title = cleanTitle(item.title);
    const url = repo ? safeGithubUrl(item.html_url, repo) : "";
    if (merged && repo && title && url) out.push({ kind: "pr", date: merged, repo, title, url });
  }
  return out;
}

export function buildItems(...lists: ActivityItem[][]): ActivityItem[] {
  const seen = new Set<string>();
  return lists
    .flat()
    .filter((i) => !isExcludedRepo(i.repo) && !seen.has(i.url) && seen.add(i.url))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, MAX_ITEMS);
}

/** GraphQL response -> counts only (weeks of daily counts). */
export function parseCalendar(raw: unknown): Calendar | null {
  try {
    const data = isRecord(raw) && isRecord(raw.data) ? raw.data : null;
    const user = data && isRecord(data.user) ? data.user : null;
    const cc = user && isRecord(user.contributionsCollection) ? user.contributionsCollection : null;
    const cal = cc && isRecord(cc.contributionCalendar) ? cc.contributionCalendar : null;
    if (!cal || !Array.isArray(cal.weeks) || cal.weeks.length === 0 || cal.weeks.length > 60) return null;
    let start = "";
    const weeks: number[][] = [];
    for (const week of cal.weeks) {
      if (!isRecord(week) || !Array.isArray(week.contributionDays) || week.contributionDays.length > 7) return null;
      const days = week.contributionDays.map((d) => {
        if (!isRecord(d) || typeof d.contributionCount !== "number" || !Number.isInteger(d.contributionCount) || d.contributionCount < 0 || d.contributionCount > 100000) throw new Error("bad day");
        if (!start) start = str(d.date, 10);
        return d.contributionCount;
      });
      weeks.push(days);
    }
    const total = typeof cal.totalContributions === "number" && Number.isInteger(cal.totalContributions) && cal.totalContributions >= 0 ? cal.totalContributions : weeks.flat().reduce((a, b) => a + b, 0);
    return { total, weeks, start };
  } catch {
    return null;
  }
}

async function getJson(url: string, init: RequestInit, ms = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    return await readBoundedJson({ body: res.body, maxBytes: 1_500_000, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

const REVALIDATE = 21600;

export async function fetchActivity(token = process.env.GITHUB_TOKEN): Promise<ActivityPayload> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "shivam-chavan-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (token) headers.Authorization = `Bearer ${token}`;
  const rest = { headers, next: { revalidate: REVALIDATE } } as RequestInit;
  const query = encodeURIComponent(`author:${GITHUB_USER} type:pr is:merged is:public -user:kirankumarmaili`);

  const [prs, calendar, ...perRepo] = await Promise.allSettled([
    getJson(`https://api.github.com/search/issues?q=${query}&sort=updated&order=desc&per_page=10`, rest),
    token
      ? getJson("https://api.github.com/graphql", {
          method: "POST",
          headers: { ...headers, "Content-Type": "application/json" },
          body: JSON.stringify({
            query: `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`,
            variables: { login: GITHUB_USER },
          }),
          next: { revalidate: REVALIDATE },
        } as RequestInit)
      : Promise.resolve(null),
    ...ACTIVITY_REPOS.flatMap((repo) => [
      // Default branch is implied. No author filter: some commits are authored with an
      // unlinked local email and GitHub would drop them from an author-filtered list.
      getJson(`https://api.github.com/repos/${repo}/commits?per_page=15`, rest).then((r) => parseCommits(repo, r)),
      getJson(`https://api.github.com/repos/${repo}/releases?per_page=3`, rest).then((r) => parseReleases(repo, r)),
    ]),
  ]);

  const repoItems = perRepo.flatMap((r) => (r.status === "fulfilled" ? (r.value as ActivityItem[]) : []));
  return {
    items: buildItems(repoItems, prs.status === "fulfilled" ? parseMergedPRs(prs.value).filter((pr) => !pr.repo.toLowerCase().startsWith(`${GITHUB_USER.toLowerCase()}/`)) : []),
    calendar: calendar.status === "fulfilled" ? parseCalendar(calendar.value) : null,
  };
}
