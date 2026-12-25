import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { require } from "./register.mjs";

const { site, work, experience, openSource } = require("../lib/data.ts");
const html = readFileSync(
  new URL("../public/plain.html", import.meta.url),
  "utf8",
);
const escape = (value) =>
  value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

test("plain portfolio is a standalone accessible HTML document", () => {
  assert.match(html, /^<!doctype html>/i);
  assert.match(html, /<html lang="en">/);
  assert.match(html, /name="viewport"/);
  assert.equal((html.match(/<h1[\s>]/g) || []).length, 1);
  assert.match(html, /<main>/);
  assert.doesNotMatch(
    html,
    /<script\b|<iframe\b|<canvas\b|onclick=|next\/static/i,
  );
  assert.doesNotMatch(html, /<link[^>]+rel="stylesheet"/i);
});

test("plain portfolio retains project evidence and contact destinations", () => {
  assert.ok(html.includes(`href="${escape(site.resume)}"`));
  assert.ok(html.includes(`href="mailto:${site.email}"`));
  assert.ok(html.includes(escape(experience.framing)));
  for (const entry of work) {
    assert.ok(html.includes(`id="project-${entry.slug}"`));
    assert.ok(html.includes(escape(entry.summary)));
    // The notes must not repeat the one-line blurb shown above them.
    assert.ok(!html.includes(`<p>${escape(entry.descriptor)}</p>`), entry.slug);
    for (const link of entry.links)
      assert.ok(html.includes(`href="${escape(link.href)}"`));
  }
  assert.equal((html.match(/<details>/g) || []).length, work.length);
  for (const entry of openSource)
    assert.ok(html.includes(escape(entry.description)));
  const text = html.replace(/<[^>]+>/g, "");
  for (const bullet of experience.bullets)
    assert.ok(text.includes(escape(bullet)), bullet);
});

test("plain portfolio navigation resolves and has no duplicate IDs", () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, target] of html.matchAll(/href="#([^"]+)"/g))
    assert.ok(ids.includes(target), target);
});

test("VoiceScope is presented as voice AI observability", () => {
  const entry = work.find((project) => project.slug === "voicescope");
  const { approvedFacts } = require("../lib/profile-facts.ts");
  assert.match(entry.descriptor, /voice AI observability/i);
  assert.match(entry.descriptor, /post-call analysis and STT review/i);
  assert.match(html.match(/id="project-voicescope"[\s\S]*?<\/article>/)[0], /Voice AI observability/);
  assert.match(approvedFacts.find((fact) => fact.id === "voicescope.overview").text, /voice AI observability/i);
});

test("plain introduction leads with engineering work and selected projects", () => {
  const header = html.match(/<header[^>]*>([\s\S]*?)<\/header>/)[1];
  assert.match(header, /I’m a full-stack engineer who loves finding gaps in products/);
  const invitation = /If I’ve built something you’d like to bring to your product, I’d love to join your team and keep working on it/;
  assert.doesNotMatch(header, invitation);
  assert.match(html.match(/<section id="contact"[^>]*>([\s\S]*?)<\/section>/)[1], invitation);
  assert.ok(html.includes('<a href="https://cutroom-editor.vercel.app/?demo=1">Compare two cuts</a>'));
  assert.match(header, /platform for running gyms/);
  assert.match(header, /Outside work, I’m building/);
  assert.match(header, /frontend, backend, and database/);
  assert.match(header, /reviewing calls and finding where they went wrong/);
  assert.match(header, /video editor with version control/);
  assert.match(header, /voice AI observability tool/);
  assert.doesNotMatch(html, /valence|goldlend/i);
  assert.ok(html.indexOf('<section id="projects"') < html.indexOf('<section id="experience"'));
});

test("readers can ask a question without JavaScript or putting it in the URL", () => {
  const form = html.match(/<form id="ask"[\s\S]*?<\/form>/)[0];
  assert.match(html, /<nav[^>]*>.*href="#ask">Ask<\/a>.*<\/nav>/);
  assert.ok(html.indexOf(form) > html.lastIndexOf('</section>'));
  assert.match(html, /<details class="ask-dock">\s*<summary>Ask about my work<\/summary>\s*<form id="ask"/);
  assert.match(form, /placeholder="Ask me anything\. Go on…"/);
  assert.match(form, /action="\/api\/ask" method="post"/);
  assert.match(form, /<label for="ask-question">Ask about my work<\/label>/);
  assert.match(form, /id="ask-question" name="question"/);
  assert.match(form, /<button type="submit">Ask<\/button>/);
});

test("public page carries no audit wording, stale check dates or duplicate caveats", () => {
  const visible = html.replace(/<style>[\s\S]*?<\/style>/, "");
  assert.doesNotMatch(visible, /\baudit|profile-provided|supplied (?:employment|résumé)|was not rerun|not independently|checked (?:on )?\d|reviewed source/i);
  assert.doesNotMatch(visible, /OpenMetadata/);
  assert.match(visible, /Last updated December 2026/);
  assert.equal((visible.match(/runs an earlier version/g) || []).length, 1);
  assert.equal((visible.match(/Ask about (?:Shivam|my work)/g) || []).length, 2);
  assert.equal((visible.match(/Built (?:and demoed )?(?:at|during) (?:the )?OpenAI Build Week/g) || []).length, 1);
  assert.equal((visible.match(/No live collaboration yet/g) || []).length, 1);
  assert.equal((visible.match(/Final Cut Pro XML export has a known compatibility issue/g) || []).length, 1);
  assert.doesNotMatch(visible, /Rendered-sequence export|prototype/i);
});

test("suggested questions post exactly one field and leave room for an answer", () => {
  const form = html.match(/<form id="ask-suggestions"[\s\S]*?<\/form>/)[0];
  assert.match(form, /action="\/api\/ask" method="post" aria-label="Suggested questions"/);
  assert.equal((form.match(/<button name="question" value="[^"]+">/g) || []).length, 3);
  assert.doesNotMatch(form, /<input|<select|<textarea/);
  assert.match(html, /<div class="ask-answer" aria-live="polite"><\/div>/);
  assert.match(html, /<div class="thread-end" data-thread-end aria-hidden="true"><\/div>/);
});

test("text and links keep at least 4.5:1 contrast on both surfaces in both themes", () => {
  const luminance = (hex) => [1, 3, 5].reduce((total, offset, index) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    const channel = value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    return total + channel * [0.2126, 0.7152, 0.0722][index];
  }, 0);
  const ratio = (a, b) => {
    const [low, high] = [luminance(a), luminance(b)].sort((x, y) => x - y);
    return (high + 0.05) / (low + 0.05);
  };
  const { renderPlainAnswer } = require("../lib/plain-answer.ts");
  const answerPage = renderPlainAnswer(null, { ok: true, answer: "Answer", sources: [] });
  for (const document of [html, answerPage]) {
    // Every palette: light, system dark and, on the homepage, the chosen dark.
    const themes = [...document.matchAll(/:root[^{\s]*\s*\{([^}]*--paper[^}]*)\}/g)].map(([, block]) =>
      Object.fromEntries([...block.matchAll(/--([\w-]+):\s*(#[\da-f]{6})/g)].map(([, name, value]) => [name, value])));
    assert.equal(themes.length, document === html ? 3 : 2);
    for (const theme of themes)
      for (const surface of ["paper", "raised"])
        for (const text of ["ink", "muted", "accent"])
          assert.ok(ratio(theme[text], theme[surface]) >= 4.5, `${text} on ${surface}: ${ratio(theme[text], theme[surface])}`);
  }
});
