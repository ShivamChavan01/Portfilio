/**
 * Recent public GitHub activity for the portfolio.
 * Pure transform/filter helpers live here so they can be tested without the network.
 * Privacy: only public data is surfaced, and the employer organisation is always excluded.
 */
import { readBoundedJson } from "./bounded-json";

export const GITHUB_USER = "ShivamChavan01";
export const MAX_ITEMS = 8;
const EXCLUDED_OWNERS = ["kirankumarmaili"];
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
  return EXCLUDED_OWNERS.some((owner) => lower.startsWith(`${owner}/`) || lower === owner) || lower.endsWith("/garadi") || lower === "garadi";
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

/** Public events -> grouped pushes (one per repo per UTC day) and releases. */
export function parseEvents(raw: unknown): { pushes: PushCandidate[]; releases: ActivityItem[] } {
  const pushes = new Map<string, PushCandidate>();
  const releases: ActivityItem[] = [];
  if (!Array.isArray(raw)) return { pushes: [], releases };
  for (const event of raw.slice(0, 300)) {
    if (!isRecord(event) || event.public === false) continue;
    const repoObj = isRecord(event.repo) ? event.repo : {};
    const repo = safeRepo(repoObj.name);
    const date = validDate(event.created_at);
    const payload = isRecord(event.payload) ? event.payload : {};
    if (!repo || !date) continue;
    if (event.type === "PushEvent") {
      const sha = str(payload.head, 40);
      if (!/^[0-9a-f]{40}$/i.test(sha)) continue;
      const key = `${repo}@${date.slice(0, 10)}`;
      const existing = pushes.get(key);
      if (!existing) pushes.set(key, { repo, date, sha, pushes: 1 });
      else {
        existing.pushes += 1;
        if (date > existing.date) Object.assign(existing, { date, sha });
      }
    } else if (event.type === "ReleaseEvent" && payload.action === "published" && isRecord(payload.release)) {
      const release = payload.release;
      if (release.draft === true) continue;
      const url = safeGithubUrl(release.html_url, repo);
      const title = cleanTitle(release.name) || cleanTitle(release.tag_name);
      if (url && title) releases.push({ kind: "release", date, repo, title, url });
    }
  }
  return { pushes: [...pushes.values()], releases };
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

/** Commit object (repos/:r/commits/:sha) -> title and URL. */
export function commitItem(push: PushCandidate, raw: unknown): ActivityItem {
  const commit = isRecord(raw) && isRecord(raw.commit) ? raw.commit : {};
  const title = cleanTitle(commit.message) || "Pushed changes";
  const url = `https://github.com/${push.repo}/commit/${push.sha}`;
  return { kind: "commit", date: push.date, repo: push.repo, title: push.pushes > 1 ? `${title} (+${push.pushes - 1} more pushes)` : title, url };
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

  const [events, prs, calendar] = await Promise.allSettled([
    getJson(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=100`, rest),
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
  ]);

  const parsed = events.status === "fulfilled" ? parseEvents(events.value) : { pushes: [], releases: [] };
  const recentPushes = parsed.pushes.sort((a, b) => (a.date < b.date ? 1 : -1)).slice(0, MAX_ITEMS);
  const commits = await Promise.all(
    recentPushes.map(async (push) => {
      try {
        return commitItem(push, await getJson(`https://api.github.com/repos/${push.repo}/commits/${push.sha}`, rest));
      } catch {
        return commitItem(push, null);
      }
    }),
  );
  return {
    items: buildItems(commits, parsed.releases, prs.status === "fulfilled" ? parseMergedPRs(prs.value).filter((pr) => !pr.repo.toLowerCase().startsWith(`${GITHUB_USER.toLowerCase()}/`)) : []),
    calendar: calendar.status === "fulfilled" ? parseCalendar(calendar.value) : null,
  };
}
