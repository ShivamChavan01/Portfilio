import { test } from "node:test";
import assert from "node:assert/strict";
import { require } from "./register.mjs";

const a = require("../lib/activity.ts");
const sha = (n) => String(n).padStart(40, "a");

const commit = (n, date, message = `msg ${n}`) => ({ sha: sha(n), commit: { message, author: { date } } });

test("employer repos, forks, the portfolio repo and is-a-dev are excluded", () => {
  for (const r of ["kirankumarmaili/garadi", "KiranKumarMaili/other", "someone/garadi", "ShivamChavan01/t3code", "ShivamChavan01/Portfilio", "is-a-dev/register"]) {
    assert.equal(a.isExcludedRepo(r), true, r);
  }
  const prs = a.parseMergedPRs({ items: [
    { title: "x", html_url: "https://github.com/is-a-dev/register/pull/1", repository_url: "https://api.github.com/repos/is-a-dev/register", pull_request: { merged_at: "2026-01-01T00:00:00Z" } },
    { title: "ok", html_url: "https://github.com/eclipse-jkube/jkube/pull/2", repository_url: "https://api.github.com/repos/eclipse-jkube/jkube", pull_request: { merged_at: "2026-01-01T00:00:00Z" } },
  ] });
  assert.deepEqual(prs.map((p) => p.repo), ["eclipse-jkube/jkube"]);
  assert.equal(a.buildItems([{ kind: "commit", date: "2026-01-01T00:00:00Z", repo: "kirankumarmaili/x", title: "t", url: "https://github.com/kirankumarmaili/x/commit/1" }]).length, 0);
});

test("commits only come from the allowlist and group per day", () => {
  assert.equal(a.ACTIVITY_REPOS.includes("ShivamChavan01/cutroom"), true);
  assert.equal(a.ACTIVITY_REPOS.some((r) => /t3code|portfilio/i.test(r)), false);
  const raw = [commit(1, "2026-12-08T19:39:55Z", "Newest\n\nbody"), commit(2, "2026-12-08T19:35:59Z"), commit(3, "2026-11-20T10:00:00Z")];
  const items = a.parseCommits("ShivamChavan01/cutroom", raw);
  assert.equal(items.length, 2);
  assert.equal(items[0].title, "Newest (+1 more commits)");
  assert.ok(items[0].url.endsWith(`/commit/${sha(1)}`));
  assert.deepEqual(a.parseCommits("ShivamChavan01/t3code", raw), []);
  assert.deepEqual(a.parseCommits("ShivamChavan01/Portfilio", raw), []);
  assert.deepEqual(a.parseCommits("kirankumarmaili/garadi", raw), []);
});

test("a failing repo does not break the feed", async () => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url) => {
    const u = String(url);
    const json = (v, ok = true) => new Response(JSON.stringify(v), { status: ok ? 200 : 500 });
    if (u.includes("/repos/ShivamChavan01/cutroom/commits")) return json([commit(1, "2026-12-08T19:39:55Z", "Cutroom work")]);
    if (u.includes("/commits")) return json({}, false);
    if (u.includes("/releases")) throw new Error("network");
    return json({ items: [] });
  };
  try {
    const out = await a.fetchActivity(undefined);
    assert.deepEqual(out.items.map((i) => i.title), ["Cutroom work"]);
    assert.equal(out.calendar, null);
  } finally {
    globalThis.fetch = realFetch;
  }
});

test("items are sorted newest first and capped", () => {
  const list = Array.from({ length: 20 }, (_, i) => ({ kind: "pr", date: new Date(Date.UTC(2026, 0, i + 1)).toISOString(), repo: "u/r", title: `t${i}`, url: `https://github.com/u/r/pull/${i}` }));
  const out = a.buildItems(list);
  assert.equal(out.length, a.MAX_ITEMS);
  assert.equal(out[0].title, "t19");
  assert.ok(out.every((item, i) => i === 0 || out[i - 1].date >= item.date));
});

test("releases need a same-repo github URL; unsafe URLs and drafts are dropped", () => {
  const rel = (url, extra = {}) => [{ name: "v1", published_at: "2026-12-01T00:00:00Z", html_url: url, ...extra }];
  const repo = "ShivamChavan01/voicecli";
  assert.equal(a.parseReleases(repo, rel("https://github.com/ShivamChavan01/voicecli/releases/tag/v1")).length, 1);
  assert.equal(a.parseReleases(repo, rel("https://evil.test/ShivamChavan01/voicecli/releases/tag/v1")).length, 0);
  assert.equal(a.parseReleases(repo, rel("javascript:alert(1)")).length, 0);
  assert.equal(a.parseReleases(repo, rel("https://github.com/ShivamChavan01/voicecli/releases/tag/v1", { draft: true })).length, 0);
});

test("malformed GitHub responses yield empty results, not throws", () => {
  for (const bad of [null, undefined, 5, "x", {}, [], [null, 1, "x", {}, { commit: 3 }], { items: "no" }, { items: [null, 3, {}] }]) {
    assert.deepEqual(a.parseCommits("ShivamChavan01/cutroom", bad), []);
    assert.deepEqual(a.parseReleases("ShivamChavan01/cutroom", bad), []);
    assert.deepEqual(a.parseMergedPRs(bad), []);
    assert.equal(a.parseCalendar(bad), null);
  }
});

test("calendar keeps counts only and validates shape", () => {
  const ok = { data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: 3, weeks: [{ contributionDays: [{ date: "2026-01-01", contributionCount: 1, extra: "x" }, { date: "2026-01-02", contributionCount: 2 }] }] } } } } };
  assert.deepEqual(a.parseCalendar(ok), { total: 3, weeks: [[1, 2]], start: "2026-01-01" });
  const bad = JSON.parse(JSON.stringify(ok));
  bad.data.user.contributionsCollection.contributionCalendar.weeks[0].contributionDays[0].contributionCount = -1;
  assert.equal(a.parseCalendar(bad), null);
});
