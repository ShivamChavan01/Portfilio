import { currentTheme } from "./theme";

// The homepage background: fine threads running down the page as one twisting ribbon.
// "Background space" y is screenY + PARALLAX * scrollY. Apart from the ending, every
// position depends on y and time only, so a page that grows never reshapes itself.

export const PARALLAX = 0.85;
const ROW = 12;
// Half the trunk's wide-screen period: a strand stays in one margin while the trunk
// swings across the column and back, so it never has to travel far itself.
const TRUNK_PERIOD = 3200;
const BRANCH_EVERY = TRUNK_PERIOD / 2;
const FIRST_BRANCH = 100;
const STAGGER = 4;
const FLOW = 0.22;
const PHONE_HERO = 260;
// How far above the end the ribbon starts to swing towards it.
const ENDING_APPROACH = 1000;
// The share of the ending span spent closing from the fan to the point.
const CLOSING = 0.42;

export type Field = {
  width: number;
  phone: boolean;
  threads: number;
  wavelength: number;
  amplitude: number;
  lane: number;
  endingSpan: number;
  fan: number;
  branches: Branch[];
};
export type Branch = {
  start: number;
  length: number;
  first: number;
  count: number;
  highEdge: boolean;
  side: -1 | 1;
};
export type Ending = { x: number; y: number };
export type Row = {
  y: number;
  t: number;
  centre: number;
  amplitude: number;
  phase: number;
  near: Branch[];
};

const clamp = (value: number, low = 0, high = 1) => Math.min(high, Math.max(low, value));
const smoother = (value: number) => {
  const x = clamp(value);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export function createField(width: number, column: { left: number; right: number }): Field {
  const phone = width < 760;
  const margin = Math.max(0, (width - (column.right - column.left)) / 2);
  const field: Field = {
    width,
    phone,
    threads: phone ? 24 : 44,
    wavelength: phone ? 620 : 760,
    amplitude: phone ? 0.23 * width : Math.min(175, 0.13 * width),
    // Very wide screens keep the ribbon near the text instead of at the far edges.
    lane: Math.min(width / 2 - margin / 2, 660),
    endingSpan: phone ? 400 : 520,
    fan: phone ? 0.55 * width : 350,
    branches: [],
  };
  for (let k = 0; k < 48; k++) {
    const start = FIRST_BRANCH + k * BRANCH_EVERY + (k ? (hash(k) - 0.5) * 60 : 0);
    // Wide strands last until the trunk comes back to their margin.
    const length = phone ? 1900 + hash(k + 17) * 700 : 2900 + hash(k + 17) * 150;
    const count = phone ? 6 + Math.floor(hash(k + 41) * 2) : 10 + Math.floor(hash(k + 41) * 3);
    const highEdge = k % 2 === 1;
    field.branches.push({
      start,
      length,
      count,
      highEdge,
      first: highEdge ? field.threads - count : 0,
      // Wide: the side the trunk is leaving. Phone: away from where the trunk will be.
      side: phone ? (trunkCentre(field, start + length / 2) > width / 2 ? -1 : 1) : highEdge ? -1 : 1,
    });
  }
  return field;
}

export function trunkCentre(field: Field, y: number) {
  const { width } = field;
  if (field.phone) return width * (0.62 + 0.24 * Math.cos((2 * Math.PI * (y - 560)) / 1700));
  const swing = Math.tanh(1.5 * Math.cos((2 * Math.PI * (y - 120)) / TRUNK_PERIOD)) / Math.tanh(1.5);
  return width / 2 + field.lane * swing;
}

function createRow(): Row {
  return { y: 0, t: 0, centre: 0, amplitude: 0, phase: 0, near: [] };
}

/** Fills in the terms shared by every thread at one height, without allocating. */
function setRow(field: Field, row: Row, y: number, t: number) {
  const turn = (2 * Math.PI * y) / field.wavelength;
  row.y = y;
  row.t = t;
  // Phones: at the top the ribbon narrows and stands to the right, beside the name.
  const beside = field.phone ? 1 - smoother((y - PHONE_HERO) / 500) : 0;
  row.centre = trunkCentre(field, y);
  row.centre += (0.86 * field.width - row.centre) * beside;
  row.amplitude = field.amplitude * (0.72 + 0.28 * Math.sin(turn / 3.1 + 0.6)) * (1 - 0.3 * beside);
  row.phase = turn + 0.9 * Math.sin(turn / 2.7 + 1.3) - FLOW * t;
  row.near.length = 0;
  const k = Math.floor((y - FIRST_BRANCH) / BRANCH_EVERY);
  for (let j = Math.max(0, k - 1); j <= k + 1 && j < field.branches.length; j++) {
    const branch = field.branches[j];
    if (y > branch.start && y < branch.start + branch.length + STAGGER * branch.count) row.near.push(branch);
  }
}

/** 0 on the trunk, 1 fully away. Threads leave one after another, outermost first. */
export function branchWeight(branch: Branch, thread: number, y: number) {
  const order = branch.highEdge ? branch.first + branch.count - 1 - thread : thread - branch.first;
  if (order < 0 || order >= branch.count) return 0;
  const start = branch.start + STAGGER * order;
  // Long ramps keep the crossing steep enough to read as one gentle curve.
  const ramp = Math.min(0.45 * branch.length, 1150);
  return smoother((y - start) / ramp) * smoother((start + branch.length - y) / ramp);
}

function rowX(field: Field, row: Row, thread: number, ending?: Ending) {
  const u = thread / (field.threads - 1);
  const phase = row.phase;
  let spread =
    row.amplitude * Math.sin(phase + 2.5 * u) +
    0.34 * row.amplitude * Math.sin(0.95 * phase + 4.2 * u + 0.07 * row.t) +
    (u - 0.5) * 36;
  let centre = row.centre;
  for (const branch of row.near) {
    const weight = branchWeight(branch, thread, row.y);
    if (!weight) continue;
    const away = field.phone
      ? branch.side * 0.45 * field.width
      : field.width / 2 + branch.side * field.lane - row.centre;
    centre += away * weight;
    spread *= 1 - 0.73 * weight;
  }
  if (ending) {
    // Swing over the point, open each thread into its own place in a fan, then close.
    const span = field.endingSpan;
    const widest = ending.y - span * CLOSING;
    const swing = smoother((row.y - (ending.y - ENDING_APPROACH)) / (widest - ending.y + ENDING_APPROACH));
    const open = smoother((row.y - (ending.y - span)) / (widest - ending.y + span));
    const close = smoother((row.y - widest) / (span * CLOSING));
    centre += (ending.x - centre) * swing;
    spread += ((u - 0.5) * field.fan - spread) * open;
    spread *= 1 - close;
  }
  return centre + spread;
}

export function threadX(field: Field, thread: number, y: number, t: number, ending?: Ending) {
  const row = createRow();
  setRow(field, row, y, t);
  return rowX(field, row, thread, ending);
}

/** The ending's place in background space, so it meets `targetY` when scrolled to the bottom. */
export function endingAt(x: number, targetY: number, documentHeight: number, viewport: number): Ending {
  return { x, y: targetY - Math.max(0, documentHeight - viewport) * (1 - PARALLAX) };
}

const WAVE_SPEED = 900;
const SPRING = 30;
const DAMPING = 3.2;
const SMOOTHING = 14;
export const STEP = 1 / 120;

/** Advances one string between rows `from` and `to`; rows beyond are held still. */
export function stepWave(d: Float32Array, v: Float32Array, from: number, to: number) {
  const tension = (WAVE_SPEED / ROW) ** 2;
  let previousD = 0;
  let previousV = 0;
  for (let r = from; r < to; r++) {
    const nextD = r + 1 < to ? d[r + 1] : 0;
    const nextV = r + 1 < to ? v[r + 1] : 0;
    const speed = v[r];
    v[r] += STEP * (tension * (previousD - 2 * d[r] + nextD) - SPRING * d[r] - DAMPING * speed +
      SMOOTHING * (previousV - 2 * speed + nextV));
    previousD = d[r];
    previousV = speed;
  }
  let motion = 0;
  for (let r = from; r < to; r++) {
    d[r] += v[r] * STEP;
    motion = Math.max(motion, Math.abs(v[r]));
  }
  return motion;
}

/** Lifts a smooth bump into a string; it splits into two waves travelling apart. */
export function pluck(d: Float32Array, row: number, height: number) {
  for (let r = Math.max(0, row - 6); r <= Math.min(d.length - 1, row + 6); r++) {
    d[r] += height * Math.cos(((r - row) / 7) * (Math.PI / 2)) ** 2;
  }
}

type Rgb = [number, number, number];
const PALETTES = {
  light: { threads: ["#a4502e", "#7d6248", "#b08e68"], paper: "#e9e4da", alpha: 0.48 },
  dark: { threads: ["#dd8d63", "#a3866c", "#6d6458"], paper: "#171614", alpha: 0.38 },
};
const INTRO = 1600;
const INTRO_STAGGER = 5;
const REACH = 90;
const BOTTOM_FADE = 70;
const SIDE_FADE = 90;

export function mountThreadField(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext("2d");
  if (!context) return () => {};
  const ctx: CanvasRenderingContext2D = context;

  const dark = matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
  let still = reduced.matches || saveData;

  let width = 0;
  let height = 0;
  let ratio = 1;
  let field: Field;
  let ending: Ending = { x: 0, y: 0 };
  let target: Ending = { x: 0, y: 0 };
  let placed = false;
  // Document coordinates. The threads are quiet behind the navigation down to `nav`,
  // clear from `clear` to `top`, then fade out again behind the text below.
  let quiet = { left: 0, right: 0, nav: 0, clear: 0, top: 0, topFade: 0, bottom: 0 };
  let colors: string[] = [];
  let paper = "";
  let alpha = 0.6;

  const bandMask = document.createElement("canvas");
  const topMask = document.createElement("canvas");
  const bottomMask = document.createElement("canvas");

  // `live` marks a string that has been touched and is not yet still; only those are simulated.
  let strings: { d: Float32Array; v: Float32Array; live: boolean }[] = [];
  let rows = 0;
  let activeFrom = 0;
  let activeTo = 0;
  let motion = 0;

  // Per frame scratch, resized only with the layout.
  let points = new Float32Array(0);
  let visible: Row[] = [];
  const row = createRow();

  const pointer = { x: 0, y: 0, vx: 0, at: 0, present: false };
  let sway = 0;
  let lastScroll = scrollY;
  let frame = 0;
  let previous = 0;
  let started = 0;
  let accumulator = 0;
  let skip = false;

  function readColors() {
    const palette = PALETTES[currentTheme(root.dataset.theme, dark.matches)];
    const style = getComputedStyle(root);
    const read = (name: string, fallback: string): Rgb => {
      ctx.fillStyle = fallback;
      ctx.fillStyle = style.getPropertyValue(name).trim() || fallback;
      let hex = String(ctx.fillStyle);
      if (!hex.startsWith("#")) hex = fallback;
      const value = parseInt(hex.slice(1), 16);
      return [value >> 16, (value >> 8) & 255, value & 255];
    };
    const stops = palette.threads.map((color, index) => read(`--thread-${index + 1}`, color));
    paper = `rgb(${read("--paper", palette.paper).join()})`;
    alpha = palette.alpha;
    colors = Array.from({ length: field.threads }, (_, i) => {
      const u = (i / (field.threads - 1)) * 2;
      const [a, b] = u < 1 ? [stops[0], stops[1]] : [stops[1], stops[2]];
      const mix = u < 1 ? u : u - 1;
      return `rgb(${a.map((channel, c) => Math.round(channel + (b[c] - channel) * mix)).join()})`;
    });
  }

  // One row of the quiet column, feathered downwards or upwards; drawImage stretches it to any height.
  function fadeMask(sprite: HTMLCanvasElement, downward: boolean) {
    const fade = 64;
    sprite.width = width;
    sprite.height = fade;
    const paint = sprite.getContext("2d")!;
    paint.drawImage(bandMask, 0, 0, width, 1, 0, 0, width, fade);
    const gradient = paint.createLinearGradient(0, downward ? 0 : fade, 0, downward ? fade : 0);
    for (let s = 0; s <= 4; s++) gradient.addColorStop(s / 4, `rgba(0,0,0,${smoother(s / 4)})`);
    paint.globalCompositeOperation = "destination-in";
    paint.fillStyle = gradient;
    paint.fillRect(0, 0, width, fade);
  }

  function buildMasks() {
    bandMask.width = width;
    bandMask.height = 1;
    const paint = bandMask.getContext("2d")!;
    if (!field.phone) {
      const soft = SIDE_FADE;
      const from = quiet.left - soft;
      const span = quiet.right - quiet.left + soft * 2;
      const gradient = paint.createLinearGradient(from, 0, from + span, 0);
      for (let s = 0; s <= 4; s++) {
        const strength = `rgba(0,0,0,${smoother(s / 4)})`;
        gradient.addColorStop(((s / 4) * soft) / span, strength);
        gradient.addColorStop(1 - ((s / 4) * soft) / span, strength);
      }
      paint.fillStyle = gradient;
    } else paint.fillStyle = "#000";
    paint.fillRect(0, 0, width, 1);
    fadeMask(topMask, true);
    fadeMask(bottomMask, false);
  }

  function measure() {
    const cssWidth = canvas.clientWidth;
    const cssHeight = canvas.clientHeight;
    const nextRatio = Math.min(devicePixelRatio || 1, 2);
    // Mobile URL bars resize the window constantly; reallocating would flash the canvas.
    const resized = cssWidth !== width || cssHeight > height || nextRatio !== ratio;
    if (resized) {
      width = cssWidth;
      height = cssWidth === width ? Math.max(cssHeight, height) : cssHeight;
      ratio = nextRatio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }

    const main = document.querySelector("main");
    const box = main?.getBoundingClientRect();
    const padding = main ? getComputedStyle(main) : undefined;
    const column = box && padding
      ? { left: box.left + parseFloat(padding.paddingLeft), right: box.right - parseFloat(padding.paddingRight) }
      : { left: Math.max(20, width / 2 - 320), right: Math.min(width - 20, width / 2 + 320) };
    const headingTop = (document.querySelector("h1") ?? main)?.getBoundingClientRect().top ?? 0;
    const nav = document.querySelector("header nav")?.getBoundingClientRect();
    const end = document.querySelector("[data-thread-end]")?.getBoundingClientRect();
    const documentHeight = document.documentElement.scrollHeight;
    const bottomY = end ? end.bottom + scrollY - 12 : documentHeight - 130;
    target = endingAt(end ? end.left + end.width / 2 : (column.left + column.right) / 2, bottomY, documentHeight, innerHeight);
    const navBottom = nav ? nav.bottom + scrollY : 0;
    const nameTop = headingTop + scrollY;
    const phone = width < 760;
    // Phones keep the ribbon continuous: clear mid-band, then a long fade behind the first lines.
    const top = phone ? (navBottom + nameTop) / 2 : nameTop - 60;
    const nextQuiet = {
      left: column.left - 28,
      right: column.right + 28,
      nav: navBottom,
      clear: phone ? top : navBottom + 28,
      top,
      topFade: phone ? 170 : 60,
      bottom: end ? end.top + scrollY + BOTTOM_FADE : bottomY - 100,
    };
    const sides = nextQuiet.left !== quiet.left || nextQuiet.right !== quiet.right;
    quiet = nextQuiet;

    if (resized || sides) {
      field = createField(width, column);
      points = new Float32Array(Math.ceil(height / ROW) + 4);
      visible = Array.from(points, createRow);
      strings = [];
      rows = 0;
      readColors();
      buildMasks();
    }
    const needed = Math.ceil((target.y + height) / ROW) + 8;
    if (needed > rows) {
      strings = Array.from({ length: field.threads }, (_, i) => {
        const d = new Float32Array(needed);
        const v = new Float32Array(needed);
        if (strings[i]) {
          d.set(strings[i].d);
          v.set(strings[i].v);
        }
        return { d, v, live: strings[i]?.live ?? false };
      });
      rows = needed;
    }
    if (!placed || still) ending = { ...target };
    placed = true;
  }

  function endDot(x: number, y: number) {
    for (const [radius, color] of [[6, paper], [5, colors[0]]] as const) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  /** Knocks the threads back behind one run of text, from `top` to `bottom` on screen. */
  function hush(top: number, bottom: number, fadeIn: number, fadeOut: number) {
    if (top >= height || bottom <= 0) return;
    if (fadeIn) ctx.drawImage(topMask, 0, top, width, fadeIn);
    const from = Math.max(0, top + fadeIn);
    const to = Math.min(height, bottom - fadeOut);
    if (to > from) ctx.drawImage(bandMask, 0, 0, width, 1, 0, from, width, to - from);
    ctx.drawImage(bottomMask, 0, bottom - fadeOut, width, fadeOut);
  }

  function draw(now: number) {
    const t = still ? 0 : (now - started) / 1000;
    const age = still ? Infinity : now - started;
    const scrolled = scrollY * PARALLAX;
    const first = Math.floor(scrolled / ROW) - 1;
    const last = Math.ceil((scrolled + height) / ROW) + 1;

    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);
    ctx.globalAlpha = alpha;
    ctx.lineWidth = field.phone ? 0.75 : 0.85;
    ctx.lineJoin = "round";

    // Heights are shared by all threads, so their terms are worked out once a frame.
    const rowCount = Math.min(last - first + 1, visible.length);
    for (let j = 0; j < rowCount; j++) setRow(field, visible[j], Math.min((first + j) * ROW, ending.y), t);

    for (let i = 0; i < field.threads; i++) {
      const progress = clamp((age - i * INTRO_STAGGER) / INTRO);
      const reveal = progress < 1 ? (1 - (1 - progress) ** 3) * (height + ROW * 2) : Infinity;
      const string = strings[i];
      let count = 0;
      for (let j = 0; j < rowCount; j++) {
        const r = first + j;
        const y = visible[j].y;
        let x = rowX(field, visible[j], i, ending);
        // Waves and sway die out towards the ending, so the threads still meet in the dot.
        const loose = clamp((ending.y - y) / 200);
        if (r >= 0 && r < rows) x += string.d[r] * loose;
        if (sway) x += sway * Math.sin(y * 0.008 + i * 0.09) * loose;
        points[count++] = x;
        if (y >= ending.y || y - scrolled > reveal) break;
      }
      if (count < 2) continue;
      ctx.beginPath();
      ctx.moveTo(points[0], first * ROW - scrolled);
      for (let j = 1; j < count - 1; j++) {
        const y = (first + j) * ROW - scrolled;
        ctx.quadraticCurveTo(points[j], y, (points[j] + points[j + 1]) / 2, y + ROW / 2);
      }
      ctx.lineTo(points[count - 1], Math.min((first + count - 1) * ROW, ending.y) - scrolled);
      ctx.strokeStyle = colors[i];
      ctx.stroke();
    }

    // Quiet the threads behind the text. The text scrolls at full speed, so this does too.
    ctx.globalCompositeOperation = "destination-out";
    const strength = field.phone ? 0.88 : 0.86;
    // Behind the few navigation links a phone's ribbon stays at about half strength.
    ctx.globalAlpha = field.phone ? 0.5 : strength;
    hush(-scrollY, quiet.clear - scrollY, 0, quiet.clear - quiet.nav);
    ctx.globalAlpha = strength;
    hush(quiet.top - scrollY, quiet.bottom - scrollY, quiet.topFade, BOTTOM_FADE);

    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    if (age > INTRO && ending.y - scrolled < height + 10) endDot(ending.x, ending.y - scrolled);
  }

  function simulate(dt: number, now: number) {
    const scrolled = scrollY * PARALLAX;
    const from = clamp(Math.floor(scrolled / ROW) - 30, 0, rows);
    const to = clamp(Math.ceil((scrolled + height) / ROW) + 30, 0, rows);
    // Rows that left the screen are stilled so old waves never reappear.
    for (const { d, v } of strings) {
      if (activeFrom < from) { d.fill(0, activeFrom, Math.min(from, activeTo)); v.fill(0, activeFrom, Math.min(from, activeTo)); }
      if (activeTo > to) { d.fill(0, Math.max(to, activeFrom), activeTo); v.fill(0, Math.max(to, activeFrom), activeTo); }
    }
    activeFrom = from;
    activeTo = to;

    if (pointer.present) {
      const y = pointer.y + scrolled;
      const drag = now - pointer.at < 80 ? pointer.vx : 0;
      const t = (now - started) / 1000;
      const end = Math.min(rows - 1, Math.floor((y + REACH) / ROW));
      for (let r = Math.max(0, Math.ceil((y - REACH) / ROW)); r <= end; r++) {
        setRow(field, row, r * ROW, t);
        for (let i = 0; i < field.threads; i++) {
          const string = strings[i];
          const { d, v } = string;
          const dx = rowX(field, row, i, ending) + d[r] - pointer.x;
          const distance = Math.hypot(dx, r * ROW - y);
          if (distance >= REACH) continue;
          const fall = (1 - distance / REACH) ** 2;
          string.live = true;
          v[r] += dt * fall * (Math.sign(dx) * 5000 + (drag - v[r]) * (drag ? 30 : 0));
        }
      }
    }

    accumulator = Math.min(accumulator + dt, STEP * 6);
    const steps = Math.floor(accumulator / STEP);
    accumulator -= steps * STEP;
    // A frame shorter than one step leaves the last measured motion standing.
    if (!steps) return;
    motion = 0;
    for (const string of strings) {
      if (!string.live) continue;
      const { d, v } = string;
      let speed = 0;
      for (let step = 0; step < steps; step++) speed = stepWave(d, v, from, to);
      let reach = 0;
      for (let r = from; r < to; r++) {
        d[r] = clamp(d[r], -70, 70);
        reach = Math.max(reach, Math.abs(d[r]));
      }
      motion = Math.max(motion, speed);
      if (!pointer.present && speed < 1 && reach < 0.1) rest(string);
    }
  }

  /** Flattens a string. Also avoids computing with ever tinier numbers. */
  function rest(string: (typeof strings)[number]) {
    string.d.fill(0);
    string.v.fill(0);
    string.live = false;
  }

  function tick(now: number) {
    frame = 0;
    const dt = previous ? Math.min(0.05, (now - previous) / 1000) : STEP;
    previous = now;

    const speed = (scrollY - lastScroll) / dt;
    lastScroll = scrollY;
    sway += (clamp(speed * 0.006, -11, 11) - sway) * Math.min(1, dt * 6);
    if (Math.abs(sway) < 0.05) sway = 0;

    const ease = 1 - Math.exp(-dt / 0.11);
    ending.x += (target.x - ending.x) * ease;
    ending.y += (target.y - ending.y) * ease;

    const calm = motion < 4 && !sway && now - pointer.at > 500 && now - started > INTRO + 500 &&
      Math.abs(target.y - ending.y) < 0.5;
    simulate(dt, now);
    skip = calm && !skip;
    if (!skip) draw(now);
    schedule();
  }

  function paintStill(now: number) {
    frame = 0;
    draw(now);
  }

  function schedule() {
    if (!frame && !document.hidden) frame = requestAnimationFrame(still ? paintStill : tick);
  }

  function refresh() {
    measure();
    schedule();
  }

  function move(x: number, y: number, at: number) {
    const elapsed = at - pointer.at;
    pointer.vx = pointer.present && elapsed > 0 && elapsed < 100 ? clamp(((x - pointer.x) / elapsed) * 1000, -1800, 1800) : 0;
    pointer.x = x;
    pointer.y = y;
    pointer.at = at;
    pointer.present = true;
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "touch") move(event.clientX, event.clientY, performance.now());
  }
  function onTouchMove(event: TouchEvent) {
    const touch = event.touches[0];
    if (touch) move(touch.clientX, touch.clientY, performance.now());
  }
  function onLeave(event: PointerEvent) {
    if (!event.relatedTarget) pointer.present = false;
  }
  function onTouchEnd() {
    pointer.present = false;
  }
  function onClick(event: MouseEvent) {
    // Keyboard activation reports no pointer position.
    if (still || !event.detail) return;
    const y = event.clientY + scrollY * PARALLAX;
    const at = Math.round(y / ROW);
    if (at < 0 || at >= rows) return;
    setRow(field, row, y, (performance.now() - started) / 1000);
    const near = field.phone ? 90 : 130;
    for (let i = 0; i < field.threads; i++) {
      const dx = rowX(field, row, i, ending) - event.clientX;
      if (Math.abs(dx) >= near) continue;
      pluck(strings[i].d, at, (dx < 0 ? -1 : 1) * 24 * (1 - Math.abs(dx) / near));
      strings[i].live = true;
    }
    motion = Infinity;
  }
  function onScroll() {
    if (still) schedule();
  }
  function onVisibility() {
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      previous = 0;
      lastScroll = scrollY;
      schedule();
    }
  }
  function onTheme() {
    readColors();
    schedule();
  }
  function onMotionPreference() {
    still = reduced.matches || saveData;
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    sway = 0;
    pointer.present = false;
    strings.forEach(rest);
    motion = 0;
    refresh();
  }

  const passive = { passive: true };
  addEventListener("resize", refresh, passive);
  addEventListener("scroll", onScroll, passive);
  addEventListener("pointermove", onPointerMove, passive);
  addEventListener("pointerout", onLeave, passive);
  addEventListener("touchstart", onTouchMove, passive);
  addEventListener("touchmove", onTouchMove, passive);
  addEventListener("touchend", onTouchEnd, passive);
  addEventListener("touchcancel", onTouchEnd, passive);
  addEventListener("click", onClick, passive);
  document.addEventListener("visibilitychange", onVisibility);
  dark.addEventListener("change", onTheme);
  reduced.addEventListener("change", onMotionPreference);
  const observer = new ResizeObserver(refresh);
  observer.observe(document.body);
  const themeObserver = new MutationObserver(onTheme);
  themeObserver.observe(root, { attributeFilter: ["data-theme"] });

  measure();
  started = performance.now();
  schedule();

  return () => {
    cancelAnimationFrame(frame);
    observer.disconnect();
    themeObserver.disconnect();
    removeEventListener("resize", refresh);
    removeEventListener("scroll", onScroll);
    removeEventListener("pointermove", onPointerMove);
    removeEventListener("pointerout", onLeave);
    removeEventListener("touchstart", onTouchMove);
    removeEventListener("touchmove", onTouchMove);
    removeEventListener("touchend", onTouchEnd);
    removeEventListener("touchcancel", onTouchEnd);
    removeEventListener("click", onClick);
    document.removeEventListener("visibilitychange", onVisibility);
    dark.removeEventListener("change", onTheme);
    reduced.removeEventListener("change", onMotionPreference);
  };
}
