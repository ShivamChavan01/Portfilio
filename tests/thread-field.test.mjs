import { test } from "node:test";
import assert from "node:assert/strict";
import { require } from "./register.mjs";
const { PARALLAX, STEP, branchWeight, createField, endingAt, pluck, stepWave, threadX, trunkCentre } =
  require("../lib/thread-field.ts");

const WIDTHS = [360, 390, 768, 1440, 2560];
const fieldFor = (width) => {
  const text = Math.min(640, width - 40);
  return createField(width, { left: (width - text) / 2, right: (width + text) / 2 });
};
const every = (field, visit) => {
  for (let i = 0; i < field.threads; i++) visit(i);
};

test("positions are finite, deterministic and close to the screen at every width", () => {
  for (const width of WIDTHS) {
    const field = fieldFor(width);
    const again = fieldFor(width);
    every(field, (i) => {
      for (let y = -100; y < 12000; y += 37) {
        const x = threadX(field, i, y, 3.5);
        assert.ok(Number.isFinite(x), `${width}: thread ${i} at ${y}`);
        assert.equal(x, threadX(again, i, y, 3.5));
        assert.ok(x > -0.35 * width && x < 1.35 * width, `${width}: thread ${i} at ${y} is ${x}`);
      }
    });
  }
});

test("threads never jump between neighbouring rows", () => {
  for (const width of WIDTHS) {
    const field = fieldFor(width);
    every(field, (i) => {
      for (let y = 0; y < 9000; y += 12)
        assert.ok(Math.abs(threadX(field, i, y + 12, 0) - threadX(field, i, y, 0)) < 60, `${width}: ${i} at ${y}`);
    });
  }
});

test("on a phone the first screen's ribbon stands beside the name", () => {
  const field = fieldFor(390);
  for (let t = 0; t < 30; t += 1)
    every(field, (i) => {
      for (const y of [110, 160, 200]) assert.ok(threadX(field, i, y, t) > 240);
    });
});

test("every branch leaves, then rejoins", () => {
  for (const width of WIDTHS) {
    const field = fieldFor(width);
    for (const branch of field.branches) {
      every(field, (i) => {
        const member = i >= branch.first && i < branch.first + branch.count;
        assert.equal(branchWeight(branch, i, branch.start), 0);
        assert.equal(branchWeight(branch, i, branch.start + branch.length + 100), 0);
        assert.equal(branchWeight(branch, i, branch.start + branch.length / 2) > 0.9, member);
      });
    }
    // A thread is never in two branches at once.
    every(field, (i) => {
      for (let y = 0; y < 30000; y += 50)
        assert.ok(field.branches.filter((branch) => branchWeight(branch, i, y) > 0).length <= 1);
    });
  }
});

test("all threads fan out evenly and meet at the ending, whatever the page height", () => {
  for (const width of WIDTHS) {
    const field = fieldFor(width);
    for (let endY = 3000; endY < 9000; endY += 430) {
      const ending = { x: width / 2, y: endY };
      const widest = endY - field.endingSpan * 0.42;
      every(field, (i) => {
        assert.ok(Math.abs(threadX(field, i, endY, 2, ending) - ending.x) < 1e-6);
        const place = ending.x + (i / (field.threads - 1) - 0.5) * field.fan;
        assert.ok(Math.abs(threadX(field, i, widest, 2, ending) - place) < 1e-6);
      });
    }
  }
});

test("a taller page leaves the threads above the ending where they were", () => {
  const field = fieldFor(1440);
  const short = endingAt(720, 5000, 5200, 900);
  const tall = endingAt(720, 6400, 6600, 900);
  every(field, (i) => {
    for (let y = 0; y < short.y - 1100; y += 41)
      assert.equal(threadX(field, i, y, 1, short), threadX(field, i, y, 1, tall));
  });
});

test("the ending meets its target when the page is scrolled to the bottom", () => {
  const ending = endingAt(195, 4000, 4200, 800);
  assert.equal(ending.y - PARALLAX * (4200 - 800), 4000 - (4200 - 800));
});

test("the trunk starts to the right", () => {
  assert.ok(trunkCentre(fieldFor(1440), 0) > 1100);
});

test("a plucked string rings, decays and never blows up", () => {
  const d = new Float32Array(200);
  const v = new Float32Array(200);
  pluck(d, 100, 24);
  const energy = () => d.reduce((sum, x, r) => sum + v[r] ** 2 + (75 * (x - (d[r - 1] ?? 0))) ** 2 + 30 * x ** 2, 0);
  const start = energy();
  let travelled = 0;
  for (let step = 0; step < 2 / STEP; step++) {
    stepWave(d, v, 0, 200);
    travelled = Math.max(travelled, Math.abs(d[130]));
    assert.ok(d.every((x) => Number.isFinite(x) && Math.abs(x) <= 24));
  }
  assert.ok(travelled > 2, "the wave should travel along the string");
  assert.ok(energy() < start * 0.01);
});
