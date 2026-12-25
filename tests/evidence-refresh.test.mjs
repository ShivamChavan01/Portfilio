import { test } from "node:test";
import assert from "node:assert/strict";
import { require } from "./register.mjs";
const { work, experience, openSource } = require("../lib/data.ts");
const { caseStudies } = require("../lib/case-studies.ts");
const { approvedFacts } = require("../lib/profile-facts.ts");
const { findProfileFacts } = require("../lib/ask.ts");

const fact = (id) => approvedFacts.find((entry) => entry.id === id);

test("newer project capabilities retain their delivery boundaries", () => {
  const cutroom = work.find((project) => project.slug === "cutroom");
  assert.match(cutroom.summary, /suggest edits based on your brief/);
  assert.match(cutroom.summary, /Share links/);
  assert.match(cutroom.summary, /full-resolution editing copies/);
  assert.match(fact("cutroom.delivery").text, /main branch passes its automated checks/);
  assert.match(fact("cutroom.limits").text, /renders the edited timeline to an MP4/);
  const voicescope = work.find((project) => project.slug === "voicescope");
  assert.ok(voicescope.stack.includes("SQLite"));
  assert.ok(voicescope.stack.includes("FastEmbed"));
  assert.ok(!voicescope.stack.includes("ChromaDB"));
  assert.match(voicescope.summary, /latest code/);
  assert.match(fact("voicescope.delivery").text, /not been merged into main/);
  assert.match(fact("cutroom.sharing").text, /publish password/);
  assert.match(
    fact("voicescope.stt-review").text,
    /human-verified timed reference/,
  );
});

test("excluded private projects are absent from public content and AI facts", () => {
  assert.ok(!work.some((project) => project.slug === "valence"));
  assert.ok(!caseStudies.some((study) => study.slug === "valence"));
  assert.ok(!approvedFacts.some((entry) => /valence|goldlend/i.test(JSON.stringify(entry))));
  assert.deepEqual(findProfileFacts("What is Valence?"), []);
  assert.deepEqual(findProfileFacts("What is Goldlend?"), []);
});

test("source references and employment wording match the December refresh", () => {
  for (const entry of approvedFacts) {
    for (const source of entry.evidence) {
      if (source.href.includes("/cutroom/blob/")) {
        assert.ok(
          /8faedfec10e9c7c2d200a4d586ee3c5b457f53c5|8435ef513fe7af1b4b1abe9fd399a815152e27a8|4f80b852745542564ef532770610909546594f68/.test(source.href),
        );
      }
      if (source.href.includes("/voiceScope/blob/")) {
        assert.ok(
          source.href.includes("f661ef06fcdc9b1600edc118ce1939ef4a5906f5"),
        );
      }
    }
  }
  assert.match(experience.framing, /Recent merged work/);
  assert.ok(
    experience.bullets.some((bullet) => /Finance drilldowns/.test(bullet)),
  );
  assert.ok(
    experience.bullets.some((bullet) => /membership-extension flow/.test(bullet)),
  );
  assert.ok(experience.bullets.length <= 5);
  assert.ok(
    experience.bullets.some((bullet) => /staff follow-up/.test(bullet)),
  );
  assert.ok(experience.bullets.some((bullet) => /gym-scoped/.test(bullet)));
  assert.match(fact("experience.recent").text, /review commits/);
  assert.match(fact("experience.recent").text, /membership extensions/);
  assert.match(
    openSource.find((entry) => entry.name === "Eclipse JKube").description,
    /27 authored.*18 of them merged/,
  );
  assert.ok(!openSource.some((entry) => entry.name === "OpenMetadata"));
  assert.ok(
    openSource
      .find((entry) => entry.name === "Jira CI\/CD Status Panel")
      .links.some((link) => link.href.endsWith("/jira-cicd-panel")),
  );
});

test("Strivo scale appears on the public page and in the Ask employment facts", async () => {
  const { readFileSync } = await import("node:fs");
  const line = "Strivo serves 50+ gym businesses across about 100 gyms and 3,000+ members.";
  assert.ok(experience.framing.includes(line));
  assert.ok(readFileSync(new URL("../public/plain.html", import.meta.url), "utf8").includes(line));
  for (const id of ["experience.scope", "experience.role"]) {
    assert.match(fact(id).text, /50\+ gym businesses.*about 100 gyms.*3,000\+ members/);
    assert.doesNotMatch(fact(id).text, /provided|supplied/i);
  }
  for (const question of ["How big is Strivo?", "What scale does Eazytag operate at?"])
    assert.ok(findProfileFacts(question).some((entry) => entry.id === "experience.scope"), question);
});

test("the suggested merge question has a fact that answers it", () => {
  const candidates = findProfileFacts("How does Cutroom handle merge conflicts?");
  assert.ok(candidates.some((entry) => entry.id === "cutroom.merge"));
  assert.match(fact("cutroom.merge").text, /clips now overlap on the same track/);
});

test("public files never identify a private repository", async () => {
  const { readdirSync, readFileSync } = await import("node:fs");
  const named = /private repository `[^`]+\/[^`]+`/i;
  for (const folder of ["docs", "lib", "app", "components", "public"]) {
    const root = new URL(`../${folder}/`, import.meta.url);
    for (const entry of readdirSync(root, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const path = `${entry.parentPath}/${entry.name}`;
      assert.doesNotMatch(readFileSync(path, "utf8"), named, path);
    }
  }
});
