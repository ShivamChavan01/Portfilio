import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { require } from "./register.mjs";

const { THEME_SCRIPT, PAPER, currentTheme, isTheme } = require("../lib/theme.ts");
const html = readFileSync(new URL("../public/plain.html", import.meta.url), "utf8");

function load(getItem) {
  const attributes = {};
  runInNewContext(THEME_SCRIPT, {
    localStorage: { getItem },
    document: { documentElement: { setAttribute: (name, value) => { attributes[name] = value; } } },
  });
  return attributes;
}

test("only a stored light or dark is applied before paint", () => {
  for (const theme of ["light", "dark"]) assert.deepEqual(load(() => theme), { "data-theme": theme });
  for (const value of [null, "", "Dark", "sepia", '"dark"']) {
    assert.deepEqual(load(() => value), {});
    assert.equal(isTheme(value), false);
  }
  assert.deepEqual(load(() => { throw new Error("storage is off"); }), {});
});

test("with no choice the look follows the system", () => {
  assert.equal(currentTheme(undefined, true), "dark");
  assert.equal(currentTheme("sepia", false), "light");
  assert.equal(currentTheme("light", true), "light");
  assert.equal(currentTheme("dark", false), "dark");
});

test("the palette obeys the system without scripts and data-theme in both directions", () => {
  const block = pattern => html.match(pattern)[1].replace(/\s+/g, " ").trim();
  const light = block(/:root \{([^}]*--paper[^}]*)\}/);
  const system = block(/@media \(prefers-color-scheme: dark\) \{\s*:root:not\(\[data-theme="light"\]\) \{([^}]+)\}/);
  const chosen = block(/:root\[data-theme="dark"\] \{([^}]+)\}/);
  assert.equal(system, chosen);
  assert.match(light, /color-scheme: light;/);
  assert.match(chosen, /color-scheme: dark;/);
  for (const name of ["--thread-1", "--thread-2", "--thread-3", "--shadow"])
    for (const palette of [light, chosen]) assert.ok(palette.includes(`${name}:`), name);
  assert.ok(light.includes(PAPER.light));
  assert.ok(chosen.includes(PAPER.dark));
  assert.doesNotMatch(html, /theme-switch|<script\b/i);
});

test("the layout applies the stored theme and the homepage mounts the switch", () => {
  const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
  assert.match(read("../app/layout.tsx"), /<html lang="en" suppressHydrationWarning>[\s\S]*<head>[\s\S]*THEME_SCRIPT/);
  assert.match(read("../app/page.tsx"), /<ThemeSwitch \/>/);
});

test("the thread field follows data-theme and lets go of everything on cleanup", t => {
  const { mountThreadField } = require("../lib/thread-field.ts");
  const listeners = new Set();
  const observers = new Set();
  const frames = new Set();
  const target = name => ({
    addEventListener: (type, listener) => listeners.add(`${name}:${type}`),
    removeEventListener: type => listeners.delete(`${name}:${type}`),
  });
  const context = new Proxy({}, {
    get: (object, key) => key in object ? object[key] : () => ({ addColorStop() {} }),
    set: (object, key, value) => { object[key] = value; return true; },
  });
  const canvas = () => ({ getContext: () => context, clientWidth: 800, clientHeight: 600, width: 0, height: 0 });
  const root = { dataset: {}, scrollHeight: 2000 };
  let mutated;
  class Observer {
    constructor(callback) { this.callback = callback; }
    observe(node, options) {
      observers.add(this);
      if (options?.attributeFilter) { assert.deepEqual(options.attributeFilter, ["data-theme"]); mutated = this.callback; }
    }
    disconnect() { observers.delete(this); }
  }
  const window = target("window");
  const globals = {
    MutationObserver: Observer, ResizeObserver: Observer,
    matchMedia: query => ({ matches: false, ...target(query) }),
    document: { ...target("document"), documentElement: root, body: {}, hidden: false, createElement: canvas, querySelector: () => null },
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    addEventListener: window.addEventListener, removeEventListener: window.removeEventListener,
    requestAnimationFrame: () => { frames.add(1); return 1; }, cancelAnimationFrame: id => frames.delete(id),
    navigator: {}, scrollY: 0, innerHeight: 600, devicePixelRatio: 1,
  };
  const before = Object.fromEntries(Object.keys(globals).map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  for (const [key, value] of Object.entries(globals)) Object.defineProperty(globalThis, key, { value, configurable: true, writable: true });
  t.after(() => {
    for (const [key, descriptor] of Object.entries(before))
      if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key];
  });

  const paper = [];
  let filled;
  Object.defineProperty(context, "fillStyle", { get: () => filled, set: value => { filled = value; paper.push(value); }, configurable: true });
  const cleanup = mountThreadField(canvas());
  assert.ok(paper.includes("#e9e4da"));
  assert.ok(!paper.includes("#171614"));
  root.dataset.theme = "dark";
  mutated();
  assert.ok(paper.includes("#171614"), "repaints in the chosen theme");
  cleanup();
  assert.deepEqual([...listeners], []);
  assert.equal(observers.size, 0);
  assert.equal(frames.size, 0);
});
