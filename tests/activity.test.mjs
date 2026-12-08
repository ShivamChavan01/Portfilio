import { test } from "node:test";
import assert from "node:assert/strict";
import { require } from "./register.mjs";

const a = require("../lib/activity.ts");
const sha = (n) => String(n).padStart(40, "a");
const push = (repo, date, n = 1, extra = {}) => ({ type: "PushEvent", public: true, repo: { name: repo }, created_at: date, payload: { head: sha(n) }, ...extra });

test("employer and private repos are excluded everywhere", () => {
  assert.equal(a.isExcludedRepo("kirankumarmaili/garadi"), true);
  assert.equal(a.isExcludedRepo("KiranKumarMaili/other"), true);
  assert.equal(a.isExcludedRepo("someone/garadi"), true);
  const { pushes } = a.parseEvents([
    push("kirankumarmaili/garadi", "2026-12-01T10:00:00Z"),
    push("ShivamChavan01/secret", "2026-12-01T10:00:00Z", 2, { public: false }),
    push("ShivamChavan01/cutroom", "2026-12-01T10:00:00Z", 3),
  ]);
  assert.deepEqual(pushes.map((p) => p.repo), ["ShivamChavan01/cutroom"]);
  const prs = a.parseMergedPRs({ items: [
    { title: "x", html_url: "https://github.com/kirankumarmaili/garadi/pull/1", repository_url: "https://api.github.com/repos/kirankumarmaili/garadi", pull_request: { merged_at: "2026-01-01T00:00:00Z" } },
    { title: "ok", html_url: "https://github.com/eclipse-jkube/jkube/pull/2", repository_url: "https://api.github.com/repos/eclipse-jkube/jkube", pull_request: { merged_at: "2026-01-01T00:00:00Z" } },
  ] });
  assert.deepEqual(prs.map((p) => p.repo), ["eclipse-jkube/jkube"]);
  const items = a.buildItems([{ kind: "commit", date: "2026-01-01T00:00:00Z", repo: "kirankumarmaili/x", title: "t", url: "https://github.com/kirankumarmaili/x/commit/1" }]);
  assert.equal(items.length, 0);
});

test("pushes group per repo and day, newest head wins", () => {
  const { pushes } = a.parseEvents([
    push("u/r", "2026-12-01T09:00:00Z", 1),
    push("u/r", "2026-12-01T11:00:00Z", 2),
    push("u/r", "2026-12-02T11:00:00Z", 3),
  ]);
  assert.equal(pushes.length, 2);
  const day1 = pushes.find((p) => p.date.startsWith("2026-12-01"));
  assert.equal(day1.pushes, 2);
  assert.equal(day1.sha, sha(2));
  assert.match(a.commitItem(day1, { commit: { message: "Fix thing\n\nbody" } }).title, /^Fix thing \(\+1 more pushes\)$/);
});

test("items are sorted newest first and capped", () => {
  const list = Array.from({ length: 20 }, (_, i) => ({ kind: "pr", date: new Date(Date.UTC(2026, 0, i + 1)).toISOString(), repo: "u/r", title: `t${i}`, url: `https://github.com/u/r/pull/${i}` }));
  const out = a.buildItems(list);
  assert.equal(out.length, a.MAX_ITEMS);
  assert.equal(out[0].title, "t19");
  assert.ok(out.every((item, i) => i === 0 || out[i - 1].date >= item.date));
});

test("releases need a same-repo github URL; unsafe URLs are dropped", () => {
  const rel = (url) => ({ type: "ReleaseEvent", repo: { name: "u/r" }, created_at: "2026-12-01T00:00:00Z", payload: { action: "published", release: { name: "v1", html_url: url } } });
  assert.equal(a.parseEvents([rel("https://github.com/u/r/releases/tag/v1")]).releases.length, 1);
  assert.equal(a.parseEvents([rel("https://evil.test/u/r/releases/tag/v1")]).releases.length, 0);
  assert.equal(a.parseEvents([rel("javascript:alert(1)")]).releases.length, 0);
});

test("malformed GitHub responses yield empty results, not throws", () => {
  for (const bad of [null, undefined, 5, "x", {}, [], [null, 1, "x", {}, { type: "PushEvent" }], { items: "no" }, { items: [null, 3, {}] }]) {
    assert.doesNotThrow(() => a.parseEvents(bad));
    assert.deepEqual(a.parseMergedPRs(bad), []);
    assert.equal(a.parseCalendar(bad), null);
  }
  assert.equal(a.commitItem({ repo: "u/r", date: "d", sha: sha(1), pushes: 1 }, 42).title, "Pushed changes");
});

test("calendar keeps counts only and validates shape", () => {
  const ok = { data: { user: { contributionsCollection: { contributionCalendar: { totalContributions: 3, weeks: [{ contributionDays: [{ date: "2026-01-01", contributionCount: 1, extra: "x" }, { date: "2026-01-02", contributionCount: 2 }] }] } } } } };
  assert.deepEqual(a.parseCalendar(ok), { total: 3, weeks: [[1, 2]], start: "2026-01-01" });
  const bad = JSON.parse(JSON.stringify(ok));
  bad.data.user.contributionsCollection.contributionCalendar.weeks[0].contributionDays[0].contributionCount = -1;
  assert.equal(a.parseCalendar(bad), null);
});
