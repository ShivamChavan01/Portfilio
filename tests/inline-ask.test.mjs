import { test } from "node:test";
import assert from "node:assert/strict";
import { require } from "./register.mjs";
const { pageHref } = require("../lib/ask-shared.ts");
const { ASK_FAILED, answerView, requestAnswer, usableQuestion } = require("../components/inline-ask.tsx");

test("source links point at the sections of the public page", () => {
  assert.equal(pageHref("#hero-heading"), "#top");
  assert.equal(pageHref("#work"), "#projects");
  assert.equal(pageHref("#case-study-open-agent"), "#project-open-agent");
  assert.equal(pageHref("#workshop"), "#workshop");
  assert.equal(pageHref("https://github.com/ShivamChavan01/cutroom"), "https://github.com/ShivamChavan01/cutroom");
});

test("only questions of 1 to 500 characters are sent", () => {
  assert.equal(usableQuestion("  What is Cutroom?  "), "What is Cutroom?");
  assert.equal(usableQuestion("   "), null);
  assert.equal(usableQuestion("a".repeat(500)), "a".repeat(500));
  assert.equal(usableQuestion("a".repeat(501)), null);
});

test("a reply becomes an answer, a server message, or the fallback", () => {
  const sources = [
    { id: "a", title: "Cutroom", href: "#case-study-cutroom" },
    { id: "b", title: "Code", href: "https://github.com/ShivamChavan01/cutroom" },
  ];
  assert.deepEqual(answerView({ ok: true, answer: "Yes.", sources }), {
    text: "Yes.",
    sources: [
      { title: "Cutroom", href: "#project-cutroom", external: false },
      { title: "Code", href: "https://github.com/ShivamChavan01/cutroom", external: true },
    ],
  });
  assert.equal(answerView({ ok: false, message: "Try later.", sources: [] }).text, "Try later.");
  for (const invalid of [null, "text", {}, { ok: true, sources: [] }, { ok: true, answer: "x", sources: [{ id: "c", title: "x", href: "javascript:alert(1)" }] }])
    assert.deepEqual(answerView(invalid), { text: ASK_FAILED, sources: [] });
});

test("requests post JSON, read refusals, and survive failures", async () => {
  const signal = new AbortController().signal;
  let sent;
  const refused = await requestAnswer("Hi?", signal, async (url, options) => {
    sent = { url, ...options };
    return Response.json({ ok: false, message: "Slow down.", sources: [] }, { status: 429 });
  });
  assert.equal(refused.text, "Slow down.");
  assert.equal(sent.url, "/api/ask");
  assert.equal(sent.method, "POST");
  assert.equal(sent.headers["Content-Type"], "application/json");
  assert.deepEqual(JSON.parse(sent.body), { question: "Hi?" });
  assert.equal(sent.signal, signal);
  assert.equal((await requestAnswer("Hi?", signal, async () => { throw new Error("offline"); })).text, ASK_FAILED);
  assert.equal((await requestAnswer("Hi?", signal, async () => new Response("<html>"))).text, ASK_FAILED);
});
