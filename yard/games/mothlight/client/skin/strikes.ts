// The blows as they are drawn: how each comes from the one who strikes to the one struck, and what it does as its number
// lands. Every drawing is a function of its own time alone, so a frozen page shows it mid-swing and a skip drops it whole.
//
// `come` runs u from 0 to 1, reaching its foe at 1, the frame the first number shows. `land` runs in ms from there.

import * as THREE from "three";
import type { Blow, FoeBlow } from "./blows.ts";
import type { Pen, Tint } from "./pen.ts";
import { tint } from "./pen.ts";
import type { Spot, Spots, Weather } from "./show.ts";

export type P = readonly [x: number, y: number];

/** What one drawing is given. */
export type Cut = {
  readonly pen: Pen;
  readonly sky: Weather;
  readonly spots: Spots;
  /** Where Pip's lantern burns; the striker's own middle for a foe. */
  readonly from: P;
  readonly pip: Spot;
  readonly to: Spot;
  /** The foe struck before this one, for a blow that goes from one to the next. */
  readonly last: Spot | null;
  readonly power: number;
  /** Which hit of the blow this is, from 0, and what it dealt. */
  readonly k: number;
  readonly amount: number;
  readonly marks: Blow["marks"];
  readonly act: number;
};

const TAU = Math.PI * 2;
const { sin, cos, min, max, abs } = Math;
export const clamp = (v: number): number => min(1, max(0, v));
export const mix = (a: number, b: number, u: number): number => a + (b - a) * u;
export const part = (u: number, from: number, to: number): number => clamp((u - from) / (to - from));
export const out = (u: number): number => 1 - (1 - clamp(u)) ** 3;
export const into = (u: number): number => clamp(u) ** 2.4;
export const soft = (u: number): number => { const v = clamp(u); return v * v * (3 - 2 * v); };
/** Up at once and slowly gone. */
export const fade = (p: number): number => (p < 0 || p >= 1 ? 0 : (1 - p) ** 1.6);
/** A number from 0 to 1 that is the same for the same i and salt. */
export const rnd = (i: number, salt = 0): number => { const s = sin(i * 127.1 + salt * 311.7 + 1.3) * 43758.5453; return s - Math.floor(s); };
export const lerp = (a: P, b: P, u: number): P => [mix(a[0], b[0], u), mix(a[1], b[1], u)];
/** The way from a to b, risen by `lift` in its middle. */
export const over = (a: P, b: P, u: number, lift: number): P => [mix(a[0], b[0], u), mix(a[1], b[1], u) + lift * 4 * u * (1 - u)];
export const heading = (a: P, b: P): number => Math.atan2(b[1] - a[1], b[0] - a[0]);
export const trail = (n: number, at: (u: number) => P): P[] => Array.from({ length: n }, (_, i) => at(i / (n - 1)));
const at = (s: Spot): P => [s.x, s.y];

export const C = {
  gold: tint("#ffdf9c"), warm: tint("#ffc058"), white: tint("#fffaf0"), glass: tint("#9ff0e6"), sea: tint("#3fb6bf"), pale: tint("#dcfffa"),
  ember: tint("#ff8436"), fire: tint("#ffb347"), smoke: tint("#1c1a26"), char: tint("#0d0b12"), brine: tint("#4fe0a6"), weed: tint("#1a7d69"), blood: tint("#ff3b46"),
  moon: tint("#a9d4ff"), foam: tint("#eaf6ff"), deep: tint("#2f6fb5"), silk: tint("#ffe2b8"), dust: tint("#ffb27a"), night: tint("#060312"),
} as const;
const color = (t: Tint): THREE.Color => new THREE.Color().setRGB(t[0], t[1], t[2], THREE.SRGBColorSpace);

/** Throws light from a point on everyone near it and on the sea. */
export function shine(c: Cut, [x, y]: P, reach: number, power: number, t: Tint) {
  if (power > 0.02) c.sky.glows.push({ x, y, z: 0.5, reach, power, color: color(t) });
}
export function ripple(c: Cut, x: number, ms: number, power: number) {
  if (ms >= 0 && ms < 900) c.sky.rings.push({ x, z: 0.1, r: 0.15 + ms / 420, power: power * fade(ms / 900) });
}

/** Bits thrown from a point, falling as they go. */
export function scatter(c: Cut, shape: "ember" | "shard" | "drop" | "dot" | "clod" | "star", [x, y]: P, ms: number, o: { n: number; far: number; size: number; tint: Tint; life?: number; fall?: number; up?: number; add?: number; way?: number; spread?: number; salt?: number }) {
  const life = o.life ?? 460, spread = o.spread ?? TAU, way = o.way ?? 0;
  for (let i = 0; i < o.n; i++) {
    const salt = (o.salt ?? 0) + c.k * 7, p = ms / (life * (0.65 + 0.5 * rnd(i, salt)));
    if (p >= 1 || p < 0) continue;
    const a = way + (rnd(i, salt + 1) - 0.5) * spread, go = out(p) * o.far * (0.35 + 0.8 * rnd(i, salt + 2)), t = p * life / 1000;
    const dx = cos(a) * go, dy = sin(a) * go + (o.up ?? 0) * t - (o.fall ?? 2.4) * t * t;
    const size = o.size * (0.6 + 0.8 * rnd(i, salt + 3));
    const turn = shape === "drop" ? Math.atan2(sin(a) * o.far + (o.up ?? 0) - 2 * (o.fall ?? 2.4) * t, cos(a) * o.far) : a + p * 7 * (rnd(i, salt + 4) - 0.5);
    c.pen.put(shape, x + dx, y + dy, size, size * (shape === "shard" ? 1.7 : shape === "drop" ? 0.55 : 1), turn, o.tint, fade(p) * 0.95, o.add ?? 1);
  }
}

/** Streaks drawn in to a point as it gathers. */
export function gather(c: Cut, [x, y]: P, u: number, n: number, far: number, t: Tint) {
  if (u >= 1) return;
  for (let i = 0; i < n; i++) {
    const a = rnd(i, 5) * TAU, p = clamp(u * 1.35 - rnd(i, 6) * 0.35), r = far * (0.5 + 0.6 * rnd(i, 7)) * (1 - into(p));
    c.pen.put("streak", x + cos(a) * r, y + sin(a) * r, 0.34 * (0.4 + r), 0.045, a + Math.PI, t, sin(clamp(p) * Math.PI) * 0.8);
  }
}

/** The mark every blow leaves: a flash, spokes and a ring, no longer than the eye needs. */
export function burst(c: Cut, p: P, ms: number, size: number, t: Tint, core: Tint = C.white) {
  const q = ms / 260;
  if (q >= 1) return;
  c.pen.put("burst", p[0], p[1], size * (0.7 + 0.55 * out(q)), size * (0.7 + 0.55 * out(q)), rnd(c.k, 9) * TAU, t, 0.8 * fade(q), 1, rnd(c.k, 3));
  c.pen.put("star", p[0], p[1], size * 1.5 * (1 - 0.4 * q), size * 0.8 * (1 - q), rnd(c.k, 2) * 0.6 - 0.3, core, fade(q) * 0.9);
  c.pen.put("ring", p[0], p[1], size * (0.5 + 1.1 * out(q)), size * (0.5 + 1.1 * out(q)), 0, t, fade(q) * 0.6, 1, 0.12);
}

export function beam(c: Cut, a: P, b: P, wide: number, t: Tint, alpha: number, z = 3) {
  if (alpha <= 0.01) return;
  const path = [a, lerp(a, b, 0.33), lerp(a, b, 0.66), b];
  c.pen.band(path, (u) => wide * (0.55 + 0.45 * u) * 2.6, t, () => alpha * 0.4, "light", 1, z);
  c.pen.band(path, (u) => wide * (0.45 + 0.55 * u), t, () => alpha, "light", 1, z);
}

/** The lantern's light goes round over the water as a lighthouse's does, past every foe, and is by the last of them `ms` after it began. */
export const sweeps = (whole: number): Gift => (c, ms) => {
  const foes = c.spots.list.filter((s) => s.foe).sort((a, b) => a.x - b.x), [first] = foes, last = foes.at(-1);
  if (first === undefined || last === undefined) return;
  const goes = whole + 160, u = ms / goes, on = Math.min(1, u * 7) * (1 - part(u, 0.82, 1)), size = Math.max(first.size, last.size);
  // It comes up from the water before the first and leaves the picture past the last, so that it lies on none of them longer than on another.
  const end = (v: number): P => { const w = soft(clamp(v)); return [mix(first.x - 0.4, last.x + 1.1 * size, w), mix(first.y - 0.55 * size, last.y + 0.5 * size, w)]; };
  const to = end(u), way = heading(c.from, to), far = Math.hypot(to[0] - c.from[0], to[1] - c.from[1]) * 1.12, tip: P = [c.from[0] + cos(way) * far, c.from[1] + sin(way) * far];
  const path = trail(16, (v) => lerp(c.from, tip, v)), gone = (v: number) => 1 - soft(part(v, 0.68, 1));
  c.pen.band(path, (v) => 0.05 + 0.95 * size * v, C.warm, (v) => 0.3 * on * (1 - 0.65 * v) * gone(v), "light", 1, 2.8);
  c.pen.band(path, (v) => 0.03 + 0.4 * size * v, C.gold, (v) => 0.55 * on * (1 - 0.7 * v) * gone(v), "light", 1, 2.9);
  c.pen.put("star", c.from[0], c.from[1], 1.1 * on, 0.6 * on, 0.4 * u, C.white, on);
  shine(c, c.from, 1.8, 0.9 * on, C.gold);
  shine(c, to, 2.6, 1.3 * on, C.warm);
};

/** A pane of sea glass. */
function pane(c: Cut, x: number, y: number, h: number, turn: number, alpha: number, sheen: number, t: Tint = C.glass, z = 3) {
  // Half of them lie the other way up, so no two side by side are cut alike.
  c.pen.put("glass", x, y, h * 0.74, h * 1.06, turn + (Math.round(h * 90) % 2) * Math.PI, t, alpha, 0.5, sheen, z);
}

/** A fire `wide` across, burning up from `y`. */
function flames(c: Cut, x: number, y: number, wide: number, high: number, alpha: number, salt = 0) {
  for (let i = 0; i < 3; i++) {
    const h = high * (1.1 - 0.22 * i) * (0.94 + 0.08 * sin(c.spots.time * 17 + i * 2 + salt));
    c.pen.put("fire", x + wide * 0.17 * (i === 2 ? 0 : i * 2 - 1), y + h * 0.46, wide * (1.35 - 0.25 * i), h * 1.1, 0, i === 2 ? C.fire : C.ember, alpha * 0.9, 0.3, c.spots.time * 1.2 + salt * 3.1 + i * 5.3);
  }
}

function smoke(c: Cut, x: number, y: number, size: number, alpha: number, salt = 0, t: Tint = C.smoke, z = 2.9) {
  c.pen.put("smoke", x, y, size, size * 0.86, rnd(salt) * TAU, t, alpha, 0, rnd(salt, 2) * 9 + c.spots.time * 0.25, z);
}

/** Water thrown up where it strikes, and falling back. */
function splash(c: Cut, x: number, ms: number, high: number, t: Tint = C.moon) {
  const p = ms / 520, g = c.spots.ground;
  ripple(c, x, ms, 1);
  if (p < 0 || p >= 1) return;
  for (let i = 0; i < 9; i++) {
    const f = (i - 4) / 4 + 0.12 * (rnd(i, 6) - 0.5), h = high * (1 - 0.55 * abs(f)) * (0.6 + 0.6 * rnd(i, 4)) * sin(Math.PI * min(1, p * 1.12) ** 0.6), lean = f * 0.55 * high;
    c.pen.band(trail(7, (u) => [x + f * 0.24 * high + lean * u * u, g + h * u]), (u) => 0.075 * high * (1 - u * 0.75) * (0.6 + 0.7 * rnd(i, 8)), i % 2 ? t : C.foam, (u) => (1 - p) * (0.85 - 0.6 * u), "water", 0.3);
  }
  scatter(c, "drop", [x, g + high * 0.45], ms, { n: 26, far: high * 0.85, size: 0.085, tint: C.foam, up: 2.1, fall: 4.6, life: 560, way: Math.PI / 2, spread: 2.4 });
}

/** A crest running over the water, `high` over it: its long back behind, its lip thrown forward past `x`, foam along the top. */
export function crest(c: Cut, x: number, high: number, wide: number, alpha: number, t: Tint, foam: Tint = C.foam, z = 3, way = 1) {
  const g = c.spots.ground - 0.06, time = c.spots.time, n = 26, peak = 0.7;
  if (high < 0.03) return;
  const wave = (lag: number, tall: number, paint: Tint, a: number) => {
    const lift = (u: number) => high * tall * (u < peak ? soft(u / peak) ** 1.25 : Math.sqrt(1 - ((u - peak) / (1 - peak)) ** 2)) * (1 + 0.035 * sin(u * 13 + time * 9 + lag * 5));
    const base = (u: number) => x + way * ((u - 0.8) * wide - lag);
    const top = trail(n, (u) => { const h = lift(u); return [base(u) + way * (0.3 + 0.32 * u) * high * (h / high) ** 2.2, g + h]; });
    c.pen.sheet(trail(n, (u) => [base(u), g - 0.02]), top, paint, (u) => a * min(1, u * 5), "water", 0.1, z);
    return top;
  };
  wave(0.26, 1, [t[0] * 0.5, t[1] * 0.6, t[2] * 0.75], alpha * 0.75);
  const lip = wave(0, 0.9, t, alpha * 0.9);
  wave(-0.1, 0.4, [t[0] * 0.8 + 0.1, t[1] * 0.8 + 0.12, t[2] * 0.8 + 0.12], alpha * 0.7);
  c.pen.band(lip.slice(6), (u) => 0.012 + 0.04 * high * sin(min(1, u * 1.15) * Math.PI) ** 0.7, foam, (u) => alpha * clamp(u * 2.4), "light", 0.6, z);
  for (let i = 0; i < 12; i++) {
    const [px, py] = lip[8 + Math.floor(rnd(i, 21) * (n - 9))]!, off = (time * 1.7 + rnd(i, 24)) % 1;
    c.pen.put("drop", px - way * 0.35 * off * high, py + (0.05 + 0.22 * off - 0.2 * off * off) * high, 0.09, 0.05, way > 0 ? 0.5 : 2.6, foam, alpha * 0.85 * (1 - off), 0.4, 0, z);
  }
}

function moth(c: Cut, x: number, y: number, size: number, turn: number, alpha: number, i: number, t: Tint = C.silk, z = 3) {
  c.pen.put("moth", x, y, size, size, turn, t, alpha, 0.35, 0.3 + 0.7 * abs(sin(c.spots.time * 19 + i * 1.7 + c.k)), z);
}

function slash(c: Cut, [x, y]: P, size: number, turn: number, ms: number, t: Tint) {
  const p = ms / 300;
  if (p < 0 || p >= 1) return;
  c.pen.put("slash", x, y, size, size, turn, t, 1.15 * fade(max(0, p - 0.2)), 0.8, 0.45 + 0.8 * out(p * 1.2));
}

type Come = (c: Cut, u: number) => void;
type Land = (c: Cut, ms: number) => void;
export type Look = { readonly come?: Come; readonly land: Land; readonly lasts?: number };

/** Where a blow strikes: a foe's front, a little higher or lower each time. */
const mark = (c: Cut): P => [c.to.x - c.to.size * 0.12 + (rnd(c.k, 11) - 0.5) * 0.32 * c.to.size * min(1, c.k), c.to.y + (rnd(c.k, 12) - 0.45) * 0.34 * c.to.size * min(1, c.k + 0.3)];
const front = (c: Cut): P => [c.pip.x + c.pip.size * 0.55, c.pip.y];

// ---------------------------------------------------------------------------
// The six plans. Each goes its own way for one great blow, for many small ones, and for one that takes every foe.

/** Lamplight: rays. */
const glow: Readonly<Record<"bolt" | "flurry" | "sweep", Look>> = {
  bolt: {
    come(c, u) {
      gather(c, c.from, part(u, 0, 0.7), 9 + Math.round(8 * c.power), 0.9, C.gold);
      const g = part(u, 0, 0.75);
      c.pen.put("star", c.from[0], c.from[1], (0.5 + 1.2 * c.power) * g, 0.7 * g, 0, C.gold, g);
      const go = part(u, 0.6, 1);
      if (go > 0) beam(c, c.from, lerp(c.from, mark(c), out(go)), 0.05 + 0.09 * c.power, C.warm, 0.95);
    },
    land(c, ms) {
      const p = ms / 330, m = mark(c);
      beam(c, c.from, m, (0.05 + 0.11 * c.power) * (1 - p * 0.7), C.warm, fade(p));
      burst(c, m, ms, 0.8 + 0.9 * c.power, C.warm);
      scatter(c, "ember", m, ms, { n: 8 + Math.round(12 * c.power), far: 0.6 + 0.6 * c.power, size: 0.055, tint: C.gold });
      shine(c, m, 2.2 + 1.5 * c.power, 1.6 * fade(p), C.warm);
    },
  },
  flurry: {
    come(c, u) {
      const m = mark(c), lift = 0.75 * (rnd(c.k, 1) - 0.25), p = over(c.from, m, soft(u), lift);
      c.pen.band(trail(8, (v) => over(c.from, m, max(0, soft(u) - 0.28 * (1 - v)), lift)), (v) => 0.075 * v, C.warm, (v) => v * 0.9);
      c.pen.put("star", p[0], p[1], 0.46, 0.46, u * 5, C.gold, 1);
      c.pen.put("orb", p[0], p[1], 0.2, 0.2, 0, C.gold, 1);
      shine(c, p, 1.2, 0.6, C.warm);
    },
    land(c, ms) {
      const m = mark(c);
      burst(c, m, ms, 0.72, C.warm);
      scatter(c, "ember", m, ms, { n: 9, far: 0.6, size: 0.05, tint: C.gold });
      shine(c, m, 1.8, 1.1 * fade(ms / 260), C.warm);
    },
  },
  // The beam swings round from foe to foe.
  sweep: {
    come(c, u) {
      const aim = c.last === null ? heading(c.from, [c.from[0] + 1, c.from[1] + 2.2]) : heading(c.from, at(c.last)), to = heading(c.from, at(c.to));
      const a = mix(aim, to, soft(u)), far = 9, on = c.last === null ? soft(u * 1.6) : 1;
      wedge(c, c.from, a, far, 0.5, C.warm, 0.62 * on);
      if (c.last === null) gather(c, c.from, u, 10, 0.8, C.gold);
    },
    land(c, ms) {
      const p = ms / 300, m = at(c.to);
      wedge(c, c.from, heading(c.from, m), 9, 0.5, C.warm, 0.62 * fade(p));
      burst(c, m, ms, 1.15, C.warm);
      scatter(c, "ember", m, ms, { n: 10, far: 0.8, size: 0.055, tint: C.gold, way: 0, spread: 2 });
      shine(c, m, 2.8, 1.5 * fade(p), C.warm);
    },
  },
};
function wedge(c: Cut, a: P, turn: number, far: number, wide: number, t: Tint, alpha: number) {
  const b: P = [a[0] + cos(turn) * far, a[1] + sin(turn) * far], path = trail(5, (u) => lerp(a, b, u));
  c.pen.band(path, (u) => 0.04 + wide * u, t, (u) => alpha * 0.6 * (1 - u * 0.75));
  c.pen.band(path, (u) => 0.03 + wide * 0.32 * u, t, (u) => alpha * (1 - u * 0.8));
}

/** Sea glass: panes that slide up out of the water, and go. */
const WALL = [[-0.13, 0.32], [0.15, 0.3], [-0.16, -0.02], [0.13, -0.05], [-0.12, -0.36], [0.16, -0.38]] as const;
const guard: Readonly<Record<"bolt" | "flurry" | "sweep", Look>> = {
  bolt: {
    come(c, u) {
      const s = 0.62 + 0.4 * c.power, f = front(c), m = mark(c), go = into(part(u, 0.3, 1));
      const [x, y] = lerp([f[0] + 0.1, f[1]], [m[0] - 0.25, m[1]], go);
      if (go > 0) c.pen.band([[mix(f[0], x, 0.2), y], [mix(f[0], x, 0.6), y], [x, y]], (v) => 0.5 * s * v, C.sea, (v) => 0.5 * v * go);
      WALL.forEach(([dx, dy], i) => pane(c, x + dx * s, y + (dy - 0.5 * (1 - out(part(u, i * 0.03, 0.26 + i * 0.03)))) * s, 0.44 * s, 0.05 * sin(i * 2), 0.95 * part(u, 0, 0.2), part(u, 0.05, 0.7)));
      shine(c, [x, y], 1.8, 0.5 + 0.7 * go, C.glass);
    },
    land(c, ms) {
      const m = mark(c), p = ms / 360;
      burst(c, m, ms, 1.1 + 0.6 * c.power, C.glass, C.pale);
      scatter(c, "shard", m, ms, { n: 14 + Math.round(12 * c.power), far: 1.1 + 0.6 * c.power, size: 0.13, tint: C.glass, up: 1.3, fall: 4.4, add: 0.4, life: 620 });
      shine(c, m, 2.6, 1.4 * fade(p), C.glass);
      ripple(c, c.to.x, ms, 0.8);
    },
  },
  flurry: {
    come(c, u) {
      const f = front(c), m = mark(c), [x, y] = over(f, m, into(u), 0.35 * (rnd(c.k, 3) - 0.3));
      c.pen.band([over(f, m, max(0, into(u) - 0.3), 0), [x, y]], (v) => 0.2 * v, C.sea, (v) => 0.55 * v);
      pane(c, x, y, 0.56, heading(f, m) + u * 0.5, 0.95, u);
      shine(c, [x, y], 1.4, 0.6, C.glass);
    },
    land: (c, ms) => {
      const m = mark(c);
      burst(c, m, ms, 0.85, C.glass, C.pale);
      scatter(c, "shard", m, ms, { n: 11, far: 0.9, size: 0.11, tint: C.glass, up: 1.1, fall: 4.4, add: 0.4 });
      shine(c, m, 2, 1.1 * fade(ms / 300), C.glass);
    },
  },
  sweep: {
    come(c, u) {
      const x = mix(c.last?.x ?? front(c)[0], c.to.x - 0.2, c.last === null ? into(u) : soft(u));
      const up = c.last === null ? out(u * 2) : 1, h = 1.5 + 0.5 * c.power;
      crest(c, x, h * up, 1.9, 0.9, C.sea);
      for (let i = 0; i < 4; i++) pane(c, x - 0.35 + i * 0.2, c.spots.ground + (0.25 + 0.21 * i) * h * up, 0.5, 0.35 - i * 0.12, 0.7 * up, clamp(u + i * 0.1));
      shine(c, [x, 0], 2.4, 0.8, C.glass);
    },
    land(c, ms) {
      const m = at(c.to), p = ms / 300;
      crest(c, c.to.x + 0.5 * out(p), 1.7 * (1 - p), 1.7, fade(p), C.sea);
      splash(c, c.to.x, ms, 1.1, C.sea);
      scatter(c, "shard", m, ms, { n: 16, far: 1.1, size: 0.13, tint: C.glass, up: 1.5, fall: 4.6, add: 0.4, life: 600 });
      shine(c, m, 2.6, 1.2 * fade(p), C.glass);
    },
  },
};

/** Fire and what it leaves. Cards given to it go with the blow, burning. */
function burning(c: Cut, p: P, u: number, n: number) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.1 + u * 9, r = 0.3 + 0.1 * i, x = p[0] - 0.12 * i + cos(a) * r * 0.6, y = p[1] + sin(a) * r;
    c.pen.put("pane", x, y, 0.2, 0.28, a, tint("#ffe9c2"), 0.9 * (1 - 0.3 * u), 0.1, 0.4);
    c.pen.put("fire", x - 0.03, y + 0.16, 0.34, 0.5, 0.4, C.ember, 0.95, 0.3, c.spots.time * 2 + i);
  }
}
const ash: Readonly<Record<"bolt" | "flurry" | "sweep", Look>> = {
  bolt: {
    come(c, u) {
      const m = mark(c), v = into(u) * 0.75 + u * 0.25, lift = 0.35, p = over(c.from, m, v, lift), size = 0.42 + 0.45 * c.power;
      for (let i = 0; i < 7; i++) { const q = v - 0.09 * (i + 1); if (q > 0) { const s = over(c.from, m, q, lift); smoke(c, s[0], s[1] + 0.05 * i, size * (0.7 + 0.16 * i), 0.62 * (1 - i / 7), i + 3); } }
      c.pen.band(trail(9, (w) => over(c.from, m, max(0, v - 0.3 * (1 - w)), lift)), (w) => size * 0.34 * w, C.ember, (w) => w);
      if (c.marks.has("burn")) burning(c, p, u, 3);
      c.pen.put("orb", p[0], p[1], size * 0.7, size * 0.7, 0, C.fire, 1);
      c.pen.put("fire", p[0] - 0.22, p[1] + 0.04, size * 1.5, size * 2.3, heading(c.from, m) + Math.PI / 2, C.ember, 1, 0.3, c.spots.time * 2.4);
      shine(c, p, 2, 1, C.ember);
    },
    land(c, ms) {
      const m = mark(c), p = ms / 520, g = c.spots.ground, s = c.to.size;
      flames(c, c.to.x, mix(g, m[1] - 0.45 * s, 0.4), s * 0.8, s * (0.8 + 0.65 * c.power) * out(p * 5), fade(p), c.k);
      burst(c, m, ms, 1 + 0.8 * c.power, C.ember, C.fire);
      for (let i = 0; i < 4; i++) smoke(c, m[0] + (rnd(i, 2) - 0.5) * 0.8, m[1] + 0.55 * s + 0.9 * p, 0.6 + 0.8 * p, 0.42 * (1 - p), i + 20);
      scatter(c, "ember", m, ms, { n: 20, far: 0.9, size: 0.055, tint: C.fire, up: 1.6, fall: 0.4, life: 720 });
      shine(c, m, 3, 1.9 * fade(p), C.ember);
    },
    lasts: 720,
  },
  flurry: {
    come(c, u) {
      for (let i = 0; i < 3; i++) {
        const m = mark(c), v = soft(clamp(u * 1.15 - i * 0.07)), w = (i - 1) * 0.35 + 0.5 * (rnd(c.k, i) - 0.5);
        const p = over(c.from, m, v, w + 0.2), wob = 0.09 * sin(v * 17 + i * 2 + c.k);
        c.pen.band(trail(6, (q) => { const z = max(0, v - 0.16 * (1 - q)), o = over(c.from, m, z, w + 0.2); return [o[0], o[1] + 0.09 * sin(z * 17 + i * 2 + c.k)]; }), (q) => 0.03 * q, C.fire, (q) => q * 0.8);
        c.pen.put("dot", p[0], p[1] + wob, 0.42, 0.42, 0, C.ember, 0.9);
        c.pen.put("orb", p[0], p[1] + wob, 0.13, 0.13, 0, C.gold, 1);
      }
    },
    land(c, ms) {
      const m = mark(c), p = ms / 340;
      flames(c, m[0], m[1] - 0.2, 0.55, 0.95 * out(p * 5), fade(p), c.k);
      burst(c, m, ms, 0.62, C.ember, C.fire);
      scatter(c, "ember", m, ms, { n: 9, far: 0.6, size: 0.05, tint: C.fire, up: 1.2, fall: 0.6 });
      shine(c, m, 1.9, 1.1 * fade(p), C.ember);
    },
  },
  sweep: {
    come(c, u) {
      const a = c.last?.x ?? front(c)[0], x = mix(a, c.to.x, c.last === null ? into(u) : soft(u)), g = c.spots.ground, h = 0.9 + 0.7 * c.power;
      if (c.marks.has("burn") && c.last === null) burning(c, [x, g + 0.7], u, 3);
      for (let i = 0; i < 9; i++) {
        const q = x - i * 0.17, k = 1 - i / 9;
        if (q < a - 0.1) continue;
        if (i % 2 === 0) c.pen.put("fire", q, g + 0.42 * h * k, 0.75 * k + 0.3, h * (0.5 + 0.7 * k), -0.2, i % 4 ? C.fire : C.ember, 0.95 * k, 0.3, c.spots.time * 1.4 + i);
        smoke(c, q - 0.2, g + h * (0.75 + 0.06 * i), 0.6 + 0.06 * i, 0.32 * k, i + 40);
      }
      shine(c, [x, g + 0.4], 2.4, 1.2, C.ember);
    },
    land: (c, ms) => ash.bolt.land(c, ms),
    lasts: 720,
  },
};

/** Brine: hooks, spines and salt, and what it leaves runs down. */
function drip(c: Cut, ms: number, n: number, t: Tint) {
  for (let i = 0; i < n; i++) {
    const p = (ms - i * 35) / 620;
    if (p <= 0 || p >= 1) continue;
    const x = c.to.x + (rnd(i, 31) - 0.5) * c.to.size * 0.62, y = c.to.y + (0.28 - rnd(i, 32) * 0.35) * c.to.size, fall = 1.1 * p * p;
    c.pen.band([[x, y], [x, y - fall * 0.5], [x, y - fall]], (u) => 0.02 + 0.03 * u, t, (u) => (1 - p) * (0.35 + 0.65 * u), "light", 0.4);
    c.pen.put("drop", x, y - fall - 0.03, 0.19, 0.12, -Math.PI / 2, t, 1 - p, 0.3);
  }
}
/** A barbed spine, its point at `p`, and the light in it. */
function spine(c: Cut, p: P, turn: number, long: number, alpha: number, t: Tint = C.brine) {
  const back: P = [p[0] - cos(turn) * long * 0.5, p[1] - sin(turn) * long * 0.5];
  c.pen.put("shard", back[0], back[1], long * 0.17, long, turn - Math.PI / 2, t, alpha, 0.3);
  c.pen.band([[p[0] - cos(turn) * long, p[1] - sin(turn) * long], back, p], () => long * 0.024, C.pale, (u) => alpha * u, "light", 1);
  for (const s of [-1, 1]) c.pen.band([p, [p[0] - cos(turn + s * 0.5) * long * 0.26, p[1] - sin(turn + s * 0.5) * long * 0.26]], (u) => long * 0.045 * (1 - u), t, () => alpha, "light", 0.6);
}
const brine: Readonly<Record<"bolt" | "flurry" | "sweep" | "hex", Look>> = {
  // A harpoon, and the line it runs out on.
  bolt: {
    come(c, u) {
      const m = mark(c), v = into(u) * 0.7 + u * 0.3, way = (q: number) => over(c.from, m, q, 0.22), p = way(v), a = heading(way(max(0, v - 0.05)), p);
      c.pen.band(trail(18, (q) => { const o = way(v * q); return [o[0], o[1] + 0.09 * sin(q * 26 + u * 12) * (1 - q)]; }), () => 0.026, C.brine, (q) => 0.45 + 0.5 * q);
      spine(c, p, a, 0.75 + 0.4 * c.power, 1);
      for (let i = 0; i < 9; i++) { const o = way(max(0, v - 0.045 * (i + 1))); c.pen.put("drop", o[0], o[1] + 0.12 * (rnd(i) - 0.7), 0.15, 0.09, a, C.brine, 0.9 * (1 - i / 9), 0.5); }
      shine(c, p, 1.7, 0.9, C.brine);
    },
    land(c, ms) {
      const m = mark(c), on = fade((ms - 130) / 460), a = heading(c.from, m) - 0.16, held = min(1, ms / 130);
      const line = 1 - held * 0.9;
      c.pen.band(trail(14, (q) => { const o = lerp(c.from, m, q); return [o[0], o[1] + 0.12 * line * sin(q * Math.PI * 4 + ms * 0.06)]; }), () => 0.02, C.brine, () => 0.8 * (ms < 130 ? 1 : on));
      spine(c, [m[0] + 0.12, m[1]], a, 0.75 + 0.4 * c.power, ms < 130 ? 1 : on);
      burst(c, m, ms, 1 + 0.6 * c.power, C.brine, C.pale);
      scatter(c, "drop", m, ms, { n: 22, far: 1.1, size: 0.17, tint: C.brine, up: 1.5, fall: 4.6, add: 0.3, life: 640 });
      drip(c, ms, c.marks.has("bleed") ? 12 : 6, C.brine);
      shine(c, m, 2.4, 1.4 * fade(ms / 360), C.brine);
    },
    lasts: 900,
  },
  flurry: {
    come(c, u) {
      const m = mark(c), a0: P = [c.from[0], c.from[1] + 0.3 * (rnd(c.k, 5) - 0.5)], a = heading(a0, m), v = into(u) * 0.6 + u * 0.4;
      for (let i = 0; i < 3; i++) { const p = lerp(a0, [m[0] - 0.1 * i, m[1] + (i - 1) * 0.17], v); spine(c, p, a, 0.55, 1, i ? C.weed : C.brine); }
      c.pen.band([lerp(a0, m, max(0, v - 0.3)), lerp(a0, m, v)], (q) => 0.16 * q, C.brine, (q) => 0.55 * q);
      shine(c, lerp(a0, m, v), 1.3, 0.6, C.brine);
    },
    land(c, ms) {
      const m = mark(c), a = heading(c.from, m);
      burst(c, m, ms, 0.75, C.brine, C.pale);
      for (let i = 0; i < 3; i++) spine(c, [m[0] + 0.1, m[1] + (i - 1) * 0.17], a + (i - 1) * 0.16, 0.5, ms < 90 ? 1 : fade((ms - 90) / 380), i ? C.weed : C.brine);
      scatter(c, "drop", m, ms, { n: 10, far: 0.8, size: 0.14, tint: C.brine, up: 1.2, fall: 4.6, add: 0.3 });
      shine(c, m, 1.8, 1 * fade(ms / 280), C.brine);
    },
  },
  sweep: {
    come: (c, u) => crest(c, mix(c.last?.x ?? front(c)[0], c.to.x - 0.1, into(u)), 1.2, 1.7, 0.9, C.weed, C.brine),
    land(c, ms) { splash(c, c.to.x, ms, 1, C.brine); drip(c, ms, 8, C.brine); shine(c, at(c.to), 2.2, 0.9 * fade(ms / 320), C.brine); },
    lasts: 900,
  },
  // Spray, ink or kelp: what weakens comes as a cloud and clings.
  hex: {
    come(c, u) {
      const m = at(c.to);
      for (let i = 0; i < 16; i++) {
        const v = clamp(u * 1.3 - rnd(i, 3) * 0.3), p = over(c.from, [m[0] + (rnd(i, 4) - 0.5) * 0.8, m[1] + (rnd(i, 5) - 0.4) * 0.9], out(v), 0.55 * (rnd(i, 6) - 0.2));
        c.pen.put("drop", p[0], p[1], 0.24, 0.14, heading(c.from, m) - (v - 0.5) * 0.9, i % 3 ? C.brine : C.pale, sin(clamp(v) * Math.PI) ** 0.5, 0.4);
        if (i % 3 === 0) smoke(c, p[0], p[1], 0.45 + 0.35 * v, 0.4 * v, i, tint("#0b3a3c"));
      }
    },
    land(c, ms) {
      const p = ms / 760, m = at(c.to), s = c.to.size;
      for (let i = 0; i < 6; i++) smoke(c, m[0] + cos(i * 1.05 + p) * s * 0.36, m[1] + sin(i * 1.05 + p) * s * 0.3 - 0.1, s * (0.55 + 0.25 * p), 0.46 * (1 - p) * min(1, p * 8), i + 9, i % 2 ? tint("#0b3a3c") : tint("#0f5a50"));
      for (let i = 0; i < 5; i++) { const x = m[0] + (i - 2) * s * 0.17; c.pen.band(trail(9, (u) => [x + 0.06 * sin(u * 7 + i * 2 + c.spots.time * 3), c.spots.ground + u * s * (0.65 + 0.2 * rnd(i, 3)) * out(p * 3)]), (u) => 0.1 * (1 - u * 0.75), i % 2 ? C.weed : C.brine, (u) => 0.9 * (1 - p) * (1 - 0.3 * u), "water", 0.15); }
      drip(c, ms, c.marks.has("bleed") ? 12 : 6, C.brine);
      shine(c, m, 2.2, 1.2 * fade(p), C.brine);
    },
    lasts: 900,
  },
};

/** The tide: crests on the water that rise under a foe, and the ring of something still to come. */
const tide: Readonly<Record<"bolt" | "flurry" | "sweep" | "hex", Look>> = {
  bolt: {
    come(c, u) {
      const x = mix(front(c)[0] - 0.2, c.to.x - 0.15, soft(u) * 0.6 + into(u) * 0.4), h = (0.55 + 0.8 * into(u)) * (0.75 + 0.5 * c.power);
      crest(c, x, h, 1.5, 0.95 * min(1, u * 5), C.deep);
      ripple(c, x, 250, 0.8);
      shine(c, [x, c.spots.ground + h], 1.8, 0.7, C.moon);
    },
    land(c, ms) {
      const m = mark(c);
      splash(c, c.to.x - 0.1, ms, 1.25 + 0.6 * c.power, C.deep);
      burst(c, m, ms, 0.9, C.moon, C.foam);
      shine(c, m, 2.4, 1.2 * fade(ms / 360), C.moon);
    },
    lasts: 900,
  },
  flurry: {
    come: (c, u) => tide.bolt.come!({ ...c, power: 0.2 }, u),
    land(c, ms) { splash(c, c.to.x + (rnd(c.k, 4) - 0.5) * 0.5, ms, 0.95, C.deep); burst(c, mark(c), ms, 0.6, C.moon, C.foam); shine(c, at(c.to), 1.8, 0.8 * fade(ms / 300), C.moon); },
    lasts: 900,
  },
  sweep: {
    come(c, u) {
      const first = c.last === null, x = mix(first ? c.pip.x - 1.2 : c.last!.x, c.to.x, first ? into(u) : soft(u));
      crest(c, x - 0.45, 1.05, 2.4, 0.6, C.deep, C.moon, -1);
      crest(c, x, 1.4 + 0.4 * c.power, 2.3, 0.92, C.deep);
      shine(c, [x, 0.1], 2.6, 0.8, C.moon);
    },
    land(c, ms) {
      const p = ms / 420;
      crest(c, c.to.x + 0.7 * out(p), 1.5 * (1 - p), 2.2, 0.9 * fade(p), C.deep);
      splash(c, c.to.x, ms, 1.15, C.deep);
      shine(c, at(c.to), 2.4, 1 * fade(p), C.moon);
    },
    lasts: 900,
  },
  // Sound over still water: rings that go out, and a hush where they pass.
  hex: {
    come(c, u) {
      for (let i = 0; i < 4; i++) {
        const v = clamp(u * 1.3 - i * 0.12), p = lerp(c.from, at(c.to), soft(v));
        c.pen.put("ring", p[0], p[1], 0.22 + 0.75 * v, (0.22 + 0.75 * v) * 1.5, 0, C.moon, 0.75 * sin(v * Math.PI) ** 0.5, 1, 0.05);
      }
    },
    land(c, ms) {
      const p = ms / 700, m = at(c.to), s = c.to.size;
      for (let i = 0; i < 3; i++) { const q = clamp(p * 1.5 - i * 0.2); c.pen.put("ring", m[0], c.spots.ground + 0.04 + 0.35 * i * s * 0.6, s * (1.5 - 0.7 * q), s * (0.42 - 0.2 * q), 0, C.moon, 0.7 * sin(q * Math.PI), 1, 0.1); }
      for (let i = 0; i < 4; i++) smoke(c, m[0] + (i - 1.5) * 0.35 * s, m[1] - 0.15 * s + 0.1 * sin(i * 2 + p * 3), s * 0.75, 0.3 * sin(min(1, p) * Math.PI), i + 60, tint("#a9c6ea"));
      ripple(c, c.to.x, ms, 0.6);
      shine(c, m, 1.8, 0.6 * fade(p), C.moon);
    },
    lasts: 900,
  },
};

/** Wings: Pip's own, home and back in a breath, and every moth that follows. */
const wing: Readonly<Record<"bolt" | "flurry" | "sweep", Look>> = {
  bolt: {
    come(c, u) {
      const a: P = [c.pip.x - 1.5 * u, c.pip.y + 0.1], b: P = [c.pip.x, c.pip.y];
      for (let i = 0; i < 3; i++) c.pen.band(trail(7, (v) => [mix(a[0], b[0], v), b[1] + (i - 1) * 0.36 + 0.08 * sin(v * 6 + i * 2 + u * 5)]), (v) => 0.03 + 0.07 * v, i === 1 ? C.silk : C.dust, (v) => 0.75 * v * u);
      for (let i = 0; i < 6; i++) c.pen.put("dot", mix(b[0], a[0], rnd(i, 3)), b[1] + (rnd(i, 4) - 0.5) * 0.8, 0.09, 0.09, 0, C.dust, 0.9 * u);
    },
    land(c, ms) {
      const m = mark(c), size = 1.4 + 0.9 * c.power;
      slash(c, m, size, -0.55, ms, C.white);
      slash(c, [m[0] + 0.05, m[1]], size * 0.92, Math.PI + 0.65, ms - 50, C.silk);
      burst(c, m, ms, 0.7 + 0.5 * c.power, C.silk);
      scatter(c, "dot", m, ms, { n: 20, far: 1, size: 0.09, tint: C.dust, fall: 0.5, life: 640 });
      shine(c, m, 2.1, 1.1 * fade(ms / 280), C.silk);
    },
  },
  flurry: {
    come(c, u) {
      const m = mark(c);
      for (let i = 0; i < 5; i++) {
        const v = soft(clamp(u * 1.2 - i * 0.05)), lift = (rnd(i + c.k * 5, 2) - 0.4) * 1.5, p = over([c.from[0] - 0.3, c.from[1] + 0.2], m, v, lift), q = over([c.from[0] - 0.3, c.from[1] + 0.2], m, min(1, v + 0.04), lift);
        moth(c, p[0], p[1], 0.3 + 0.1 * rnd(i, 3), heading(p, q) - Math.PI / 2, 0.95 * min(1, u * 5), i, i % 2 ? C.silk : C.dust);
      }
    },
    land(c, ms) {
      const m = mark(c), side = c.k % 2;
      slash(c, m, 1.15, side ? Math.PI - 0.5 : -0.5 + 0.3 * rnd(c.k, 4), ms, C.white);
      burst(c, m, ms, 0.55, C.silk);
      scatter(c, "dot", m, ms, { n: 9, far: 0.8, size: 0.08, tint: C.dust, fall: 0.4, life: 520 });
      shine(c, m, 1.7, 0.8 * fade(ms / 240), C.silk);
    },
  },
  sweep: {
    come(c, u) {
      const first = c.last === null, x = mix(first ? c.from[0] : c.last!.x, c.to.x + 0.2, first ? into(u) : soft(u)), n = 5;
      for (let i = 0; i < n; i++) {
        const y = c.to.y + (i - 2) * 0.3;
        c.pen.band(trail(14, (v) => [x - 2.4 * (1 - v), y + 0.13 * sin(v * 8 + i * 1.3 - u * 7)]), (v) => 0.02 + 0.075 * sin(v * Math.PI * 0.9), i % 2 ? C.silk : C.white, (v) => 0.7 * v * (1 - 0.4 * v));
      }
      for (let i = 0; i < 6; i++) moth(c, x - 0.25 * rnd(i, 1) * 5, c.to.y + (rnd(i, 2) - 0.5) * 1.4, 0.26, -Math.PI / 2 + 0.4 * sin(u * 9 + i), 0.85, i, C.dust);
      shine(c, [x, c.to.y], 1.9, 0.6, C.silk);
    },
    land(c, ms) {
      const m = at(c.to), s = 1.7 + 0.5 * c.power;
      slash(c, m, s, 0.15, ms, C.white);
      slash(c, [m[0], m[1] - 0.15], s * 0.8, -0.35, ms - 40, C.silk);
      burst(c, m, ms, 0.8, C.silk);
      scatter(c, "dot", m, ms, { n: 14, far: 1.1, size: 0.09, tint: C.dust, fall: 0.3, life: 600, way: 0, spread: 1.6 });
      shine(c, m, 2.2, 1 * fade(ms / 260), C.silk);
    },
  },
};

const PLANS: Readonly<Record<Blow["plan"], Readonly<Partial<Record<Blow["form"], Look>>>>> = { glow, guard, ash, brine, tide, wing };
/** The look of a blow on a foe. A plan with no way of its own to weaken a foe goes as it would to strike one. */
export const strikeOf = (b: Pick<Blow, "plan" | "form">): Look => PLANS[b.plan][b.form] ?? PLANS[b.plan].bolt!;

// ---------------------------------------------------------------------------
// What a card does for Pip, in the plan's own stuff. `amount` is the Block it raised, or 0.

export type Gift = (c: Cut, ms: number) => void;
export const GIFT_MS = 900;
const wards: Readonly<Record<Blow["plan"], Gift>> = {
  glow(c, ms) {
    const p = ms / 700, { x, y, size } = c.pip;
    for (let i = 0; i < 3; i++) { const q = clamp(p * 1.5 - i * 0.18); c.pen.put("ring", x, mix(c.spots.ground, y + size * 0.2, out(q)), size * (1.25 - 0.3 * q), size * (0.34 - 0.08 * q), 0, C.gold, 0.85 * sin(q * Math.PI), 1, 0.14); }
    c.pen.put("bubble", x, y, size * 1.45, size * 1.45, 0, C.warm, 0.6 * fade(p), 1, p);
    shine(c, [x, y], 2, 0.8 * fade(p), C.warm);
  },
  guard(c, ms) {
    const p = ms / 820, { x, y, size } = c.pip, n = 5 + min(4, Math.floor(c.amount / 5));
    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 0 : i / (n - 1) - 0.5, up = out((p - 0.03 * i) * 4.5), a = f * 1.5;
      pane(c, x + size * (0.36 + 0.3 * cos(a * 1.6)), y + f * size * 1.05 - 0.45 * (1 - up), 0.4 + 0.16 * cos(a), -a * 0.5, 0.95 * up * fade(max(0, p - 0.3) / 0.7), clamp(p * 1.9 - i * 0.06));
    }
    ripple(c, x + 0.4, ms, 0.5);
    shine(c, [x + 0.5, y], 1.9, 0.8 * fade(p), C.glass);
  },
  ash(c, ms) {
    const p = ms / 820, { x, y, size } = c.pip;
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + p * 2.4; smoke(c, x + cos(a) * size * 0.52, y - size * 0.3 + size * 0.8 * (i / 9) + 0.2 * p, size * 0.6, 0.5 * sin(clamp(p) * Math.PI) ** 0.7, i, i % 2 ? C.smoke : tint("#3a2a2c"), i % 2 ? 2.9 : -1); }
    for (let i = 0; i < 14; i++) { const a = i * 0.45 + p * 3.2; c.pen.put("ember", x + cos(a) * size * 0.62, y - size * 0.45 + ((i / 14 + p) % 1) * size * 1.1, 0.05, 0.05, a, C.fire, fade(p) * 0.95); }
    shine(c, [x, y - 0.3], 1.6, 0.6 * fade(p), C.ember);
  },
  brine(c, ms) {
    const p = ms / 820, { x, y, size } = c.pip, g = c.spots.ground;
    for (let i = 0; i < 8; i++) { const f = i / 7 - 0.5, up = out((p - 0.02 * i) * 5), h = (0.55 + 0.45 * rnd(i, 3)) * size * 0.75; c.pen.put("shard", x + f * size * 1.3 + 0.1, g + h * 0.42 * up, 0.2, h * up, -f * 0.8, i % 2 ? C.brine : C.pale, 0.85 * fade(max(0, p - 0.3) / 0.7), 0.35, 0, i % 3 ? 3 : -1); }
    ripple(c, x, ms, 0.6);
    shine(c, [x, y - 0.3], 1.6, 0.6 * fade(p), C.brine);
  },
  tide(c, ms) {
    const p = ms / 820, { x, size } = c.pip, g = c.spots.ground, up = sin(clamp(p * 1.05) * Math.PI) ** 0.6, n = 20;
    for (const [z, tall, wide, a, t] of [[-1, 1.3, 1.5, 0.75, C.deep], [3, 0.62, 1.7, 0.6, C.sea]] as const) {
      const low = trail(n, (u): P => [x + (u - 0.5) * size * wide, g + (z > 0 ? -0.14 : 0.06) * sin(u * Math.PI)]);
      const top = low.map(([px, py], i): P => { const u = i / (n - 1); return [px + (u - 0.5) * 0.35 * up, py + size * tall * up * sin(u * Math.PI) ** 0.5 * (0.86 + 0.09 * sin(u * 21 + p * 9) + 0.07 * sin(u * 9 - p * 13))]; });
      c.pen.sheet(low, top, t, () => a * (1 - p * 0.6), "water", 0.2, z);
      c.pen.band(top.slice(1, -1), () => 0.03, C.foam, () => 0.8 * up * (1 - p * 0.6), "light", 0.7, z);
    }
    scatter(c, "drop", [x, g + size * 0.8 * up], ms, { n: 16, far: size * 0.7, size: 0.1, tint: C.foam, up: 1.4, fall: 3.4, life: 760, way: Math.PI / 2, spread: 2.6 });
    ripple(c, x, ms, 0.9);
    shine(c, [x, c.pip.y], 1.8, 0.6 * fade(p), C.moon);
  },
  wing(c, ms) {
    const p = ms / 780, { x, y, size } = c.pip;
    for (let i = 0; i < 12; i++) { const a = i * 0.52 + p * 1.7, r = size * (0.42 + 0.34 * out(p)), rise = 0.3 * p; c.pen.put("bubble", x + cos(a) * r * 1.15, y + sin(a) * r * 0.95 + rise, 0.24 + 0.16 * rnd(i, 1), 0.24 + 0.16 * rnd(i, 1), 0, i % 2 ? C.silk : C.foam, 0.9 * fade(max(0, p - 0.15) / 0.85), 0.8, rnd(i)); }
    for (let i = 0; i < 2; i++) c.pen.put("slash", x + (i ? 0.12 : -0.12), y, size * 1.5, size * 1.5, i ? Math.PI : 0, C.silk, 0.8 * fade(p), 0.8, 0.3 + 0.7 * out(p * 2));
    shine(c, [x, y], 1.7, 0.5 * fade(p), C.silk);
  },
};
export const wardOf = (plan: Blow["plan"]): Gift => wards[plan];

const STUFF: Readonly<Record<Blow["plan"], Tint>> = { glow: C.gold, guard: C.glass, ash: C.fire, brine: C.brine, tide: C.moon, wing: C.dust };
/** Moths out of the lantern and once round Pip, `n` of them, `far` times Pip's size out: they turn the way they fly. */
export function flock(c: Cut, ms: number, n: number, far: number) {
  const p = clamp(ms / GIFT_MS), { x, y, size } = c.pip;
  const place = (i: number, v: number): P => {
    const a = i * 2.4 + v * (3.4 + rnd(i, 2)), r = size * far * (0.55 + 0.6 * rnd(i, 3)) * out(v * 1.8), u = out(v * 2.2);
    return [mix(c.from[0], x + cos(a) * r * 1.25, u), mix(c.from[1], y + 0.12 + sin(a) * r * 0.72 + 0.55 * v * v, u)];
  };
  for (let i = 0; i < n; i++) {
    const v = clamp((p - 0.16 * rnd(i, 4)) / 0.84), q = place(i, v), after = place(i, v + 0.02);
    moth(c, q[0], q[1], 0.3 + 0.2 * rnd(i, 5), heading(q, after) - Math.PI / 2, 0.95 * min(1, v * 9) * fade(max(0, v - 0.5) / 0.5), i, i % 3 === 0 ? C.gold : i % 3 === 1 ? C.silk : C.dust, i % 4 ? 3 : -1);
  }
  shine(c, [x, y + 0.2], 2.4, 0.8 * sin(p * Math.PI) ** 0.6, C.silk);
}
/** What a card with no blow in it does round Pip, by its plan, so that no card is played and nothing seen. */
const givings: Readonly<Record<Blow["plan"], Gift>> = {
  // The lantern throws its light out in spokes.
  glow(c, ms) {
    const p = ms / 760, [x, y] = c.from, open = out(p * 1.6);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU + 0.5 * p, long = (i % 2 ? 1.1 : 0.7) * open, r = 0.28 + 0.75 * open; c.pen.put("streak", x + cos(a) * r, y + sin(a) * r, long, 0.1, a, i % 2 ? C.gold : C.warm, 0.95 * fade(p)); }
    for (let i = 0; i < 2; i++) { const q = clamp(p * 1.4 - 0.25 * i); c.pen.put("ring", x, y, 0.5 + 2.1 * out(q), 0.5 + 2.1 * out(q), 0, C.gold, 0.8 * sin(q * Math.PI), 1, 0.06, -1); }
    shine(c, [x, y], 2.6, 1.1 * fade(p), C.warm);
  },
  // Panes of glass, once round the lantern.
  guard(c, ms) {
    const p = ms / 820, [x, y] = c.from, up = out(p * 3);
    for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU + 2.6 * out(p), r = 0.72 * up; pane(c, x + cos(a) * r, y + sin(a) * r * 0.8, 0.42, a * 0.4, 0.95 * up * fade(max(0, p - 0.35) / 0.65), clamp(p * 1.8 - i * 0.1), C.glass, sin(a) > 0.2 ? -1 : 3); }
    c.pen.put("star", x, y, 1.6 * fade(p), 1.1 * fade(p), 0, C.pale, 0.9);
    shine(c, [x, y], 2.2, 0.9 * fade(p), C.glass);
  },
  // Fire along the water, round Pip's feet, and sparks off it.
  ash(c, ms) {
    const p = ms / 820, { x, size } = c.pip, g = c.spots.ground, up = sin(clamp(p * 1.05) * Math.PI) ** 0.6;
    for (let i = 0; i < 7; i++) { const f = i / 6 - 0.5; flames(c, x + f * size * 1.25, g + 0.05 - 0.12 * cos(f * Math.PI), 0.46, (0.3 + 0.35 * cos(f * Math.PI) + 0.3 * rnd(i, 2)) * up, 0.9 * up, i); }
    scatter(c, "ember", [x, g + 0.3], ms, { n: 16, far: size * 0.6, size: 0.06, tint: C.fire, up: 1.8, fall: -0.4, life: 820 });
    shine(c, [x, g + 0.4], 2.2, 0.9 * up, C.ember);
  },
  // Salt: it comes up off the water in grains and hangs a moment.
  brine(c, ms) {
    const p = ms / 820, { x, y, size } = c.pip, g = c.spots.ground;
    for (let i = 0; i < 18; i++) { const v = clamp(p * 1.4 - 0.4 * rnd(i, 1)), f = rnd(i, 2) - 0.5, s = 0.1 + 0.14 * rnd(i, 4); c.pen.put("shard", x + f * size * 1.5, mix(g, y + size * (0.7 * rnd(i, 3) - 0.1), out(v)), s, s * 1.5, i + v * 3, i % 3 ? C.brine : C.pale, 0.95 * sin(v * Math.PI) ** 0.5, 0.6); }
    ripple(c, x, ms, 0.7);
    shine(c, [x, y - 0.2], 2, 0.8 * fade(p), C.brine);
  },
  // The water lifts under Pip, a ring at a time.
  tide(c, ms) {
    const p = ms / 820, { x, size } = c.pip, g = c.spots.ground;
    for (let i = 0; i < 3; i++) { const q = clamp(p * 1.5 - 0.2 * i); c.pen.put("ring", x, g + 0.5 * size * out(q), size * (0.8 + 0.8 * q), size * (0.22 + 0.16 * q), 0, i % 2 ? C.foam : C.moon, 0.9 * sin(q * Math.PI), 1, 0.12); }
    scatter(c, "drop", [x, g + 0.2], ms, { n: 14, far: size * 0.6, size: 0.1, tint: C.foam, up: 2.2, fall: 3, life: 780, way: Math.PI / 2, spread: 2 });
    ripple(c, x, ms, 1);
    shine(c, [x, g + 0.5], 2, 0.8 * fade(p), C.moon);
  },
  // A gust, and moths in it.
  wing(c, ms) {
    const p = ms / 760, { x, y, size } = c.pip;
    flock(c, ms, 11, 0.75);
    for (let i = 0; i < 2; i++) c.pen.put("slash", x, y + 0.1, size * (1.5 + 0.5 * p), size * (1.2 + 0.4 * p), i * Math.PI + p * 1.6, C.silk, 0.75 * fade(p), 0.8, 0.3 + 0.7 * out(p * 2));
  },
};
/** Cards drawn come up out of the hand as moths, energy goes into the lantern, a card burned goes up beside Pip. */
export function gifts(b: Blow): Gift {
  return (c, ms) => {
    const p = ms / 760, { x, y } = c.pip, [lx, ly] = c.from, t = STUFF[b.plan];
    if (b.form === "gift" || b.plan === "wing") givings[b.plan](c, ms);
    if (b.marks.has("draw")) for (let i = 0; i < 5; i++) {
      const from: P = [x + 0.5 * (i - 2), c.spots.ground - 0.5], v = clamp(p * 1.35 - i * 0.08), fly = (u: number): P => over(from, [lx, ly], soft(u), 0.5 - 0.22 * i), q = fly(v), w = sin(v * Math.PI) ** 0.5;
      c.pen.band(trail(8, (u) => fly(max(0, v - 0.28 * (1 - u)))), (u) => 0.035 * u, t, (u) => 0.7 * u * w);
      moth(c, q[0], q[1], 0.42, heading(q, fly(min(1, v + 0.03))) - Math.PI / 2, w, i, t);
    }
    if (b.marks.has("energy") || b.marks.has("flame") || b.form === "gift") {
      gather(c, [lx, ly], p * 1.4, 14, 0.9, t);
      c.pen.put("star", lx, ly, 1.3 * sin(clamp(p) * Math.PI), 0.7 * sin(clamp(p) * Math.PI), 0, t, 0.8);
      shine(c, [lx, ly], 1.7, 0.8 * sin(clamp(p) * Math.PI), t);
    }
    if (b.marks.has("burn")) {
      burning(c, [x - 0.75, y + 0.5 * p], p * 0.6, 2);
      scatter(c, "ember", [x - 0.75, y + 0.2], ms, { n: 14, far: 0.5, size: 0.05, tint: C.fire, up: 1.4, fall: 0.2, life: 800 });
      smoke(c, x - 0.75, y + 0.5 + 0.5 * p, 0.5 + 0.5 * p, 0.4 * (1 - p), 4);
    }
  };
}

/** Something sent up to hang in the sky until next turn (show.ts keeps it there), and its coming down. */
export const OMEN: P = [-0.32, 1.62];
export function rise(c: Cut, u: number) {
  const v = out(u), p = over(c.from, OMEN, v, 0.35);
  c.pen.band(trail(10, (q) => over(c.from, OMEN, max(0, v - 0.3 * (1 - q)), 0.35)), (q) => 0.05 * q, C.moon, (q) => 0.9 * q * (1 - into(u)));
  c.pen.put("star", p[0], p[1], 0.5 + 0.3 * sin(u * Math.PI), 0.5 + 0.3 * sin(u * Math.PI), u * 2, C.foam, 0.95);
}
export const fallen: Look = {
  come(c, u) {
    const a: P = c.last === null ? OMEN : [c.to.x - 1.2, 2.1], m = mark(c), p = lerp(a, m, into(u));
    c.pen.band(trail(8, (q) => lerp(a, m, max(0, into(u) - 0.45 * (1 - q)))), (q) => 0.12 * q, C.moon, (q) => q);
    c.pen.put("star", p[0], p[1], 0.9, 0.9, u * 4, C.foam, 1);
    shine(c, p, 2, 1, C.moon);
  },
  land(c, ms) {
    burst(c, mark(c), ms, 1.2, C.moon, C.foam);
    scatter(c, "star", mark(c), ms, { n: 14, far: 1, size: 0.16, tint: C.foam, fall: 1.4, life: 560 });
    splash(c, c.to.x, ms, 0.8, C.deep);
    shine(c, mark(c), 2.6, 1.5 * fade(ms / 340), C.moon);
  },
  lasts: 900,
};

/** Block that takes a blow: glass in front, struck and ringing. */
export function guarded(c: Cut, ms: number) {
  const p = ms / 360;
  if (p >= 1) return;
  const side = c.to.foe ? -1 : 1, x = c.to.x + side * c.to.size * 0.5, y = c.to.y;
  for (let i = -1; i <= 1; i++) pane(c, x + side * 0.05 * (1 - abs(i)), y + i * 0.36, 0.48, -side * i * 0.22, fade(p), 0.2 + p);
  c.pen.put("ring", x, y, 0.5 + 1.2 * out(p), 0.9 + 1.4 * out(p), 0, C.glass, fade(p) * 0.8, 1, 0.1);
  scatter(c, "shard", [x, y], ms, { n: 8, far: 0.6, size: 0.09, tint: C.glass, add: 0.4, fall: 3, way: side > 0 ? 0 : Math.PI, spread: 2.4 });
  shine(c, [x, y], 1.6, 0.8 * fade(p), C.glass);
}

const IRON = tint("#d6e4f2"), PINE = tint("#e8ac62"), OAK = tint("#a5642e");
/** Bits of plank, thrown up and falling in the sea. */
function chips(c: Cut, p: P, ms: number, n: number) {
  scatter(c, "shard", p, ms, { n: Math.ceil(n / 2), far: 1.05, size: 0.15, tint: PINE, up: 1.9, fall: 5, add: 0, life: 720 });
  scatter(c, "shard", p, ms, { n: n >> 1, far: 0.85, size: 0.12, tint: OAK, up: 2.2, fall: 5, add: 0, life: 660, salt: 31 });
}
/** The Shipwright's Block takes a blow: planks, and they splinter. */
export function splintered(c: Cut, ms: number) {
  const p: P = [c.to.x - 0.24 * c.to.size, c.to.y - 0.04 * c.to.size];
  burst(c, p, ms, 0.7, PINE);
  chips(c, p, ms, 10 + Math.min(14, c.amount));
}
/** And goes on: a knock of the mallet for each plank or so, up and down its front. */
export function nailedOn(c: Cut, ms: number) {
  const n = 1 + Math.min(3, Math.round(c.amount / 5));
  for (let i = 0; i < n; i++) {
    const t = ms - 60 - i * 120, p: P = [c.to.x + (i % 2 ? 0.06 : -0.2) * c.to.size, c.to.y + (0.12 - 0.14 * i) * c.to.size];
    if (t < 0) continue;
    burst(c, p, t, 0.42, C.warm);
    scatter(c, "ember", p, t, { n: 7, far: 0.42, size: 0.05, tint: C.fire, up: 0.8, fall: 3, life: 340, salt: i * 5 });
    shine(c, p, 1.1, 0.7 * fade(t / 220), C.warm);
  }
}

// ---------------------------------------------------------------------------
// The foes'. Theirs comes from the dark toward Pip, in the colour of their eyes.

const EYES: readonly Tint[] = [tint("#4affdf"), tint("#78eeff"), tint("#ff75bc")], SHADE: readonly Tint[] = [tint("#04211f"), tint("#080f3a"), tint("#12041f")];
const eyes = (c: Cut): Tint => EYES[c.act - 1] ?? EYES[0]!;
const shade = (c: Cut): Tint => SHADE[c.act - 1] ?? SHADE[0]!;
const struck = (c: Cut, ms: number, size: number, t: Tint) => {
  burst(c, mark(c), ms, size, t);
  scatter(c, "ember", mark(c), ms, { n: 10, far: 0.8, size: 0.06, tint: t, way: Math.PI, spread: 2.4 });
  shine(c, mark(c), 2, 1.1 * fade(ms / 280), t);
};

export const foeLooks: Readonly<Record<FoeBlow["move"], Look>> = {
  claw: {
    land(c, ms) {
      const m = mark(c), turn = c.k % 2 ? 2.5 : 0.65;
      for (let i = 0; i < 3; i++) slash(c, [m[0] + (i - 1) * 0.2, m[1] + (i - 1) * 0.1 * (c.k % 2 ? -1 : 1)], 1.25 + 0.5 * c.power, turn, ms - i * 22, i === 1 ? C.white : eyes(c));
      struck(c, ms, 0.8 + 0.5 * c.power, eyes(c));
    },
  },
  dive: {
    come(c, u) {
      const [x, y] = c.from;
      for (let i = 0; i < 4; i++) c.pen.band(trail(6, (v) => [x + 1.7 * u * (1 - v), y + (i - 1.5) * 0.22 + 0.5 * (1 - v) * u]), (v) => 0.02 + 0.05 * v, i % 2 ? eyes(c) : C.white, (v) => 0.6 * v * u);
    },
    land(c, ms) {
      const m = mark(c);
      slash(c, m, 1.7 + 0.5 * c.power, 2.2, ms, C.white);
      struck(c, ms, 0.9 + 0.8 * c.power, eyes(c));
      splash(c, c.to.x + 0.2, ms, 0.6 + 0.7 * c.power, C.sea);
    },
    lasts: 900,
  },
  slam: {
    land(c, ms) { struck(c, ms, 1.1 + 0.6 * c.power, eyes(c)); splash(c, c.to.x + 0.3, ms, 0.8 + 0.6 * c.power, C.sea); },
    lasts: 900,
  },
  // A stinger on a long thread, lit from inside.
  lash: {
    come(c, u) {
      const m = mark(c), v = into(u);
      for (let i = 0; i < 3; i++) c.pen.band(trail(16, (q) => { const p = over([c.from[0], c.from[1] - 0.3], m, v * q, 0.6 - 0.5 * i); return [p[0], p[1] + 0.09 * sin(q * 14 + u * 11 + i * 2) * (1 - q)]; }), (q) => 0.05 * (1 - 0.7 * q), eyes(c), (q) => 0.35 + 0.6 * q);
      const p = over([c.from[0], c.from[1] - 0.3], m, v, 0.6);
      c.pen.put("star", p[0], p[1], 0.5, 0.5, u * 6, C.white, 0.9);
      shine(c, p, 1.3, 0.6, eyes(c));
    },
    land(c, ms) {
      const m = mark(c), p = ms / 420;
      for (let i = 0; i < 7; i++) { const a = rnd(i, 2 + c.k) * TAU; c.pen.band(trail(5, (u) => [m[0] + cos(a) * 0.55 * u + 0.09 * (rnd(i * 5 + Math.round(u * 4), 7) - 0.5), m[1] + sin(a) * 0.55 * u + 0.09 * (rnd(i * 5 + Math.round(u * 4), 8) - 0.5)]), () => 0.028, eyes(c), (u) => fade(p) * (1 - u * 0.6)); }
      struck(c, ms, 0.7, eyes(c));
      drip(c, ms, 6, C.brine);
    },
    lasts: 900,
  },
  // A bell's note, a scream: it goes through everything.
  ring: {
    come(c, u) {
      const n = 3 + Math.round(3 * c.power), m = at(c.to);
      for (let i = 0; i < n; i++) {
        const v = clamp(u * 1.25 - i * 0.075), p = lerp(c.from, m, v), s = 0.5 + (1.2 + 1.3 * c.power) * v;
        c.pen.put("ring", p[0], p[1], s * 0.5, s, 0, i % 2 ? C.white : eyes(c), 0.85 * sin(min(1, v * 1.02) * Math.PI) ** 0.5, 1, 0.08);
      }
      c.pen.put("burst", c.from[0], c.from[1], 1.4 * u, 1.4 * u, 0, eyes(c), 0.5 * (1 - u), 1, 0.3);
      ripple(c, mix(c.from[0], m[0], u), 200, 0.7);
    },
    land(c, ms) {
      const p = ms / 420, m = at(c.to);
      for (let i = 0; i < 3; i++) { const q = clamp(p * 1.4 - i * 0.14), s = (1 + 1.4 * c.power) * (0.6 + 1.1 * out(q)); c.pen.put("ring", m[0], m[1], s, s, 0, eyes(c), 0.8 * fade(q) * (q > 0 ? 1 : 0), 1, 0.06); }
      struck(c, ms, 0.8 + 0.5 * c.power, eyes(c));
      ripple(c, c.to.x, ms, 1);
    },
    lasts: 900,
  },
  // Black water, lit along its lip.
  wave: {
    come(c, u) {
      const x = mix(c.from[0] - 0.4, c.to.x + 0.35, soft(u) * 0.5 + into(u) * 0.5), h = (0.9 + 1.4 * c.power) * out(u * 2.2), g = c.spots.ground;
      crest(c, x + 0.5, h * 0.7, 2.2, 0.8, shade(c), eyes(c), -1, -1);
      for (let i = 0; i < 4; i++) smoke(c, x + 0.3 + i * 0.28, g + h * (0.5 - 0.1 * i), h * 0.8, 0.5 * (1 - i / 5), i, shade(c));
      crest(c, x, h, 2.4, 1.15, shade(c), eyes(c), 3, -1);
      shine(c, [x, g + h], 1.9, 0.6, eyes(c));
      ripple(c, x, 260, 0.9);
    },
    land(c, ms) {
      const p = ms / 460;
      if (p < 1) crest(c, c.to.x + 0.2 - 0.9 * out(p), (0.9 + 1.4 * c.power) * (1 - soft(p)), 2.4, 1.1 * fade(p * 0.8), shade(c), eyes(c), 3, -1);
      splash(c, c.to.x + 0.1, ms, 1 + 0.9 * c.power, eyes(c));
      struck(c, ms, 0.9 + 0.5 * c.power, eyes(c));
    },
    lasts: 900,
  },
  stars: {
    come(c, u) {
      const m = mark(c), a: P = [m[0] + 1.5 + 0.7 * rnd(c.k, 2), 2.5], p = lerp(a, m, into(u) * 0.7 + u * 0.3);
      c.pen.band(trail(8, (q) => lerp(a, m, max(0, (into(u) * 0.7 + u * 0.3) - 0.5 * (1 - q)))), (q) => 0.1 * q, eyes(c), (q) => q);
      c.pen.put("star", p[0], p[1], 0.85, 0.85, u * 5, C.white, 1);
      shine(c, p, 1.7, 0.9, eyes(c));
    },
    land(c, ms) { struck(c, ms, 1, eyes(c)); scatter(c, "star", mark(c), ms, { n: 9, far: 0.9, size: 0.16, tint: eyes(c), fall: 1.6, life: 520 }); splash(c, c.to.x, ms, 0.5, C.sea); },
    lasts: 900,
  },
  // The moon's own light, turned to a needle.
  burn: {
    come(c, u) { const m = mark(c), a: P = [-1, 1.4]; gather(c, a, part(u, 0, 0.6), 14, 1, eyes(c)); const go = part(u, 0.5, 1); if (go > 0) beam(c, a, lerp(a, m, out(go)), 0.09, eyes(c), 0.95); },
    land(c, ms) { const p = ms / 360, m = mark(c); beam(c, [-1, 1.4], m, 0.13 * (1 - p), eyes(c), fade(p)); struck(c, ms, 1, eyes(c)); drip(c, ms, 6, C.brine); },
    lasts: 900,
  },
  shadow: {
    come(c, u) {
      const m = mark(c), v = into(u) * 0.6 + u * 0.4, lift = 0.5 * (rnd(c.k, 6) - 0.4), p = over(c.from, m, v, lift), size = 1 + 1.1 * c.power;
      for (let i = 0; i < 5; i++) { const q = over(c.from, m, max(0, v - 0.08 * i), lift); smoke(c, q[0], q[1], size * (0.8 - 0.1 * i), 0.85 * (1 - i / 5), i + c.k * 9, shade(c)); }
      c.pen.put("slash", p[0], p[1], size, size, heading(c.from, m) + u * 2, eyes(c), 0.95, 0.8, 0.62);
      c.pen.put("slash", p[0] + 0.05, p[1], size * 0.86, size * 0.86, heading(c.from, m) + u * 2, C.night, 0.9, 0, 0.62);
    },
    land(c, ms) {
      const p = ms / 520, m = mark(c);
      for (let i = 0; i < 6; i++) smoke(c, m[0] + cos(i * 1.05) * (0.2 + 0.5 * out(p)), m[1] + sin(i * 1.05) * (0.2 + 0.5 * out(p)), 0.8, 0.7 * (1 - p), i, shade(c));
      slash(c, m, 1.3 + 0.9 * c.power, 2.4, ms, eyes(c));
      struck(c, ms, 0.8 + 0.5 * c.power, eyes(c));
    },
    lasts: 700,
  },
  wreck: {
    come(c, u) {
      const m = mark(c);
      for (let i = 0; i < 6; i++) { const v = clamp(into(u) * 1.1 - i * 0.025), p = over(c.from, [m[0] + 0.2 * (rnd(i, 3) - 0.5), m[1] + 0.5 * (rnd(i, 4) - 0.5)], v, 0.9 - 0.25 * i); c.pen.put("shard", p[0], p[1], 0.2, 0.75, u * 5 + i, i % 2 ? tint("#7a4b33") : tint("#33201c"), 1, 0); }
      const p = over(c.from, m, into(u), 0.9);
      c.pen.put("ring", p[0], p[1] + 0.2, 0.24, 0.24, 0, C.fire, 0.9, 0.3, 0.7);
      c.pen.put("hook", p[0], p[1] - 0.1, 0.7, 0.8, u * 3, tint("#b7c8cf"), 1, 0.1);
    },
    land(c, ms) { struck(c, ms, 1.2, C.fire); scatter(c, "shard", mark(c), ms, { n: 14, far: 1.1, size: 0.13, tint: tint("#8a5636"), up: 1.6, fall: 4.6, add: 0, life: 640 }); splash(c, c.to.x, ms, 1, C.sea); },
    lasts: 900,
  },
  brace: { land: (c, ms) => own(c, ms, eyes(c)) },
  // A hull let go: the water stands up on both sides of it all the way to Pip, and breaks over him.
  launch: {
    come(c, u) {
      const x = mix(c.from[0] - 0.2, c.to.x + 0.5, into(u) * 0.5 + u * 0.5), h = (0.45 + 0.85 * c.power) * out(part(u, 0.2, 0.65)), g = c.spots.ground;
      crest(c, x + 0.5, h * 0.8, 2, 0.7, C.deep, C.foam, -1, -1);
      c.pen.band(trail(14, (q) => [mix(x + 0.2, c.from[0] + 0.7, q), g + 0.05 * sin(q * 17 + u * 9)]), (q) => 0.09 * (1 - 0.4 * q) * h, C.foam, (q) => 0.75 * (1 - q), "water", 0.5);
      crest(c, x, h * 0.62, 1.5, 0.95, C.sea, C.foam, 3, -1);
      if (h > 0) scatter(c, "drop", [x - 0.2, g + 0.5 * h], u * 420, { n: 12, far: 0.7, size: 0.09, tint: C.foam, up: 2, fall: 4.4, life: 520, way: 2.4, spread: 1.4 });
      ripple(c, x, 200, 0.9);
    },
    land(c, ms) {
      const p = ms / 460;
      if (p < 1) crest(c, c.to.x + 0.1 - 0.8 * out(p), (0.6 + 1.1 * c.power) * (1 - soft(p)), 2, fade(p * 0.8), C.sea, C.foam, 3, -1);
      splash(c, c.to.x + 0.15, ms, 1 + 0.9 * c.power, C.sea);
      struck(c, ms, 1 + 0.7 * c.power, C.fire);
      chips(c, mark(c), ms, 10 + Math.round(10 * c.power));
    },
    lasts: 900,
  },
  // A mouthful of nails, spat one after another.
  tacks: {
    come(c, u) {
      const m = mark(c), mouth: P = [c.from[0] - 0.2 * c.pip.size, c.from[1] + 0.22 * c.pip.size];
      for (let i = 0; i < 4; i++) {
        const v = clamp(u * 1.18 - i * 0.06), aim: P = [m[0], m[1] + 0.26 * (i - 1.5) * (0.5 + 0.5 * rnd(c.k, i))], lift = 0.22 * (rnd(i, c.k + 4) - 0.3), p = over(mouth, aim, v, lift), back = over(mouth, aim, max(0, v - 0.13), lift);
        if (v <= 0 || v >= 1) continue;
        c.pen.band([back, lerp(back, p, 0.5), p], (q) => 0.012 + 0.034 * q, IRON, (q) => 0.35 + 0.65 * q);
        c.pen.put("star", p[0], p[1], 0.2, 0.2, u * 4 + i, C.white, 0.9);
      }
      shine(c, over(mouth, m, u, 0), 0.9, 0.35, IRON);
    },
    land(c, ms) {
      const m = mark(c);
      burst(c, m, ms, 0.62 + 0.3 * c.power, IRON);
      scatter(c, "shard", m, ms, { n: 7, far: 0.7, size: 0.075, tint: IRON, up: 1.4, fall: 5, life: 520, way: Math.PI, spread: 2.6 });
      shine(c, m, 1.6, 0.8 * fade(ms / 260), IRON);
    },
  },
  swell: {
    land(c, ms) {
      const p = ms / 760, [x, y] = c.from;
      for (let i = 0; i < 10; i++) { const a = i * 0.63 + p * 2.6, r = 0.75 * (1 - 0.35 * p); c.pen.put("flame", x + cos(a) * r, y - 0.4 + 0.9 * p + 0.1 * sin(a), 0.24, 0.5, 0, eyes(c), 0.9 * sin(clamp(p) * Math.PI), 0.8, c.spots.time + i); }
      own(c, ms, eyes(c));
    },
  },
  call: { land(c, ms) { const p = ms / 760; for (let i = 0; i < 4; i++) { const q = clamp(p * 1.5 - i * 0.16); c.pen.put("ring", c.from[0], c.from[1], 0.4 + 3 * q, 0.4 + 3 * q, 0, eyes(c), 0.7 * sin(q * Math.PI), 1, 0.05); } } },
  // It drinks the light out of Pip's own lantern before it strikes with it.
  maw: {
    come(c, u) {
      const lamp: P = [c.spots.lamp.x, c.spots.lamp.y];
      for (let i = 0; i < 22; i++) { const v = clamp(u * 1.7 - rnd(i, 2) * 0.6), p = over(lamp, c.from, soft(v), 0.7 * (rnd(i, 3) - 0.4)); c.pen.put("star", p[0], p[1], 0.22, 0.22, i, C.gold, sin(v * Math.PI)); }
      c.pen.put("smoke", c.from[0], c.from[1], 1.7 * u, 1.7 * u, u * 3, C.night, 0.5 * u, 0, 4, -1);
      c.sky.dark = max(c.sky.dark, 0.6 * sin(clamp(u) * Math.PI * 0.6));
      const go = part(u, 0.72, 1);
      if (go > 0) beam(c, c.from, lerp(c.from, mark(c), out(go)), 0.16, eyes(c), 0.95);
    },
    land(c, ms) { const p = ms / 420; beam(c, c.from, mark(c), 0.2 * (1 - p), eyes(c), fade(p)); c.sky.dark = max(c.sky.dark, 0.6 * fade(p)); struck(c, ms, 1.2, eyes(c)); },
  },
  // Every light goes out but one, and the ring of it closes on Pip.
  dark: {
    come(c, u) {
      const m = at(c.to), k = soft(u * 1.6);
      c.sky.dark = max(c.sky.dark, 0.96 * k);
      const s = mix(9, 1.5, soft(part(u, 0.15, 1)));
      c.pen.put("ring", m[0], m[1], s, s, u * 0.5, C.white, 0.9 * k, 1, 0.02);
      c.pen.put("ring", m[0], m[1], s * 1.06, s * 1.06, -u, eyes(c), 0.8 * k, 1, 0.22);
      for (let i = 0; i < 16; i++) { const a = i * 0.3927 + u, r = s * 0.55; c.pen.put("streak", m[0] + cos(a) * r, m[1] + sin(a) * r, 1.1, 0.06, a + Math.PI, eyes(c), 0.8 * k); }
    },
    land(c, ms) {
      const p = ms / 620;
      c.sky.dark = max(c.sky.dark, 0.96 * (1 - soft(p)));
      struck(c, ms, 2.2, eyes(c));
      for (let i = 0; i < 3; i++) { const q = clamp(p * 1.3 - i * 0.1); c.pen.put("ring", c.to.x, c.to.y, 1 + 7 * out(q), 1 + 7 * out(q), 0, i ? eyes(c) : C.white, fade(q) * (q > 0 ? 0.8 : 0), 1, 0.05); }
      splash(c, c.to.x, ms, 1.6, eyes(c));
    },
    lasts: 900,
  },
  // A key off the ring, thrown end over end, that turns once in what it strikes.
  keys: {
    come(c, u) {
      const m = mark(c), a: P = [c.from[0] - 0.8, c.from[1] - 0.1], v = into(u) * 0.5 + u * 0.5, p = over(a, m, v, 0.35 + 0.2 * (c.k % 2));
      for (let i = 1; i < 4; i++) key(c, over(a, m, max(0, v - 0.09 * i), 0.35 + 0.2 * (c.k % 2)), 0.62, Math.PI + (1 - v + 0.09 * i) * 8, 0.3 * (1 - i / 4), C.gold);
      key(c, p, 0.7, Math.PI + (1 - v) * 8, 1, C.gold);
      shine(c, p, 1.4, 0.6, C.warm);
    },
    land(c, ms) {
      const p = ms / 420, m = mark(c), turn = soft(p * 2.4);
      // Seen from its end as it turns: its bit goes edge on.
      if (p < 1) key(c, [m[0] + 0.25, m[1]], 0.8, Math.PI, 1 - soft(part(p, 0.45, 1)), C.gold, cos(turn * Math.PI * 0.5));
      c.pen.put("ring", m[0], m[1], 0.5 + 0.9 * out(p), 0.5 + 0.9 * out(p), 0, C.warm, fade(p) * 0.8, 1, 0.1);
      struck(c, ms, 0.75 + 0.4 * c.power, C.gold);
    },
    lasts: 700,
  },
  // Two leaves of a church door, made of the light he keeps, swing shut on Pip.
  doors: {
    come: (c, u) => { const open = 1 - into(u); leaves(c, 1.35 * open, 0.25 + 0.75 * soft(u * 1.6)); ripple(c, c.to.x, 260 * (1 - open), 0.5); shine(c, at(c.to), 2, 0.5 * u, eyes(c)); },
    land(c, ms) {
      const p = ms / 620, [x, y] = at(c.to), high = c.to.size * 1.5;
      if (p < 1) leaves(c, 0.05 * sin(min(1, p * 3) * Math.PI), 1 - soft(part(p, 0.25, 1)));
      c.sky.knock = max(c.sky.knock, 0.09 * fade(ms / 260));
      c.pen.band([[x, c.spots.ground], [x, y], [x, c.spots.ground + high]], (u) => 0.34 * (1 - 0.6 * u) * (1 - 0.5 * p), C.white, () => fade(p * 1.6), "light", 1, 3.2);
      struck(c, ms, 1.2 + 0.7 * c.power, eyes(c));
      splash(c, x, ms, 0.8 + 0.7 * c.power, C.moon);
    },
    lasts: 900,
  },
  // Two bars of brass, one after the other, straight across.
  bolts: {
    come(c, u) {
      for (const i of [0, 1]) {
        const y = 0.3 - 0.5 * i, v = into(clamp(u * 1.25 - 0.25 * i)), a: P = [c.from[0] - 0.2, c.from[1] + y], b: P = [mix(a[0], c.to.x + 0.1, v), mix(a[1], c.to.y + y * 0.7, v)];
        if (v > 0) bar(c, lerp(a, b, max(0, v - 0.45)), b, 1);
      }
    },
    land(c, ms) {
      const p = ms / 460;
      for (const i of [0, 1]) { const y = c.to.y + (0.3 - 0.5 * i) * 0.7; if (p < 1) bar(c, [c.to.x + 1.7 - 0.5 * out(p), y], [c.to.x - 0.35 * out(p * 3), y], 1 - soft(p)); }
      struck(c, ms, 0.9 + 0.5 * c.power, C.warm);
      own(c, ms, C.warm);
    },
    lasts: 700,
  },
  // One long breath down that snout, and for a moment Pip's lantern is as good as out.
  snuff: {
    come(c, u) {
      const a: P = [c.from[0] - 0.9, c.from[1] + 0.5], m: P = [c.to.x, c.to.y + 0.1], time = c.spots.time;
      for (let i = 0; i < 7; i++) {
        const wide = (i - 3) * 0.17, head = clamp(u * 1.3 - rnd(i, 4) * 0.25), tail = max(0, head - 0.5);
        c.pen.band(trail(14, (q) => { const v = mix(tail, head, q), p = lerp(a, m, v); return [p[0], p[1] + wide * (0.3 + 1.7 * v) + 0.07 * sin(v * 9 - time * 14 + i * 2)]; }), (q) => 0.03 + 0.06 * q, i % 3 ? C.moon : C.white, (q) => 0.75 * q * (1 - 0.3 * u), "light", 1);
        const s = lerp(a, m, head); smoke(c, s[0], s[1] + wide * 1.8, 0.5 + 0.3 * rnd(i, 7), 0.35 * u, i, C.smoke);
      }
      c.sky.dark = max(c.sky.dark, 0.55 * into(u));
    },
    land(c, ms) {
      const p = ms / 760, x = c.spots.lamp.x, y = c.spots.lamp.y;
      c.sky.dark = max(c.sky.dark, 0.55 * (1 - soft(p)));
      for (let i = 0; i < 5; i++) { const q = clamp(p * 1.3 - i * 0.09); c.pen.put("smoke", x + 0.12 * sin(q * 7 + i), y + 0.1 + 1.1 * out(q), 0.24 + 0.5 * q, 0.3 + 0.5 * q, i, tint("#9fb0c9"), 0.5 * fade(q) * (q > 0 ? 1 : 0), 0.2, i + p * 2); }
      struck(c, ms, 0.8 + 0.5 * c.power, eyes(c));
    },
    lasts: 900,
  },
  // A bolt of sea water out of its spout, white at the head, roped with foam, falling apart behind.
  jet: {
    come(c, u) {
      const a: P = [c.from[0] - 0.3, c.from[1] - 0.5], m = mark(c), v = into(u), tail = max(0, v - 0.7), run = (q: number): P => over(a, m, mix(tail, v, q), 0.16), wide = (q: number) => (0.13 + 0.16 * c.power) * min(1, v * 6) * (q < 0.85 ? 0.25 + 0.88 * q : Math.sqrt(max(0, 1 - ((q - 0.85) / 0.15) ** 2)));
      gather(c, a, part(u, 0, 0.5), 12, 0.8, C.foam);
      const line = trail(26, run);
      c.pen.band(line, (q) => 1.7 * wide(q), C.deep, (q) => 0.3 + 0.4 * q, "light", 0.2);
      c.pen.band(line, wide, C.deep, (q) => 0.25 + 0.65 * q, "solid", 0);
      // Foam drawn out along it, each streak on its own line.
      for (let i = 0; i < 6; i++) { const f = (i - 2.5) / 2.9, from = 0.5 * rnd(i, 8); c.pen.band(trail(14, (k) => { const q = mix(from, 0.97, k), p = run(q); return [p[0], p[1] + wide(q) * (f + 0.16 * sin(q * 9 - u * 19 + i * 1.7))]; }), (k) => (i % 2 ? 0.05 : 0.028) * min(1, v * 6) * sin(Math.PI * min(1, 0.08 + k * 0.9)), i === 2 ? C.white : i % 2 ? C.foam : C.moon, (k) => 0.3 + 0.6 * k, "light", 0.4); }
      for (let i = 0; i < 16; i++) { const q = rnd(i, 3), d = run(q), off = (rnd(i, 4) - 0.5) * 2.6 * (1.1 - q); c.pen.put("drop", d[0], d[1] + off * 0.3 - 0.25 * (1 - q), 0.12, 0.06, heading(a, m) + off * 0.3, C.foam, 0.75 * min(1, v * 4), 0.6); }
      const p = run(0.94);
      c.pen.put("orb", p[0], p[1], 0.34, 0.34, 0, C.foam, 0.8 * min(1, u * 3), 0.6);
      shine(c, p, 1.6, 0.6, C.moon);
      ripple(c, p[0], 240, 0.7);
    },
    land(c, ms) {
      const p = ms / 460, m = mark(c);
      // It breaks on Pip and goes by on both sides.
      for (let i = 0; i < 9; i++) { const a = Math.PI + (i - 4) * 0.36, far = (0.8 + 0.9 * c.power) * out(p) * (0.6 + 0.6 * rnd(i, 5)); c.pen.band(trail(9, (q) => [m[0] + cos(a) * far * q, m[1] + sin(a) * far * q - 0.5 * p * q * q]), (q) => 0.11 * sin(Math.PI * min(1, 0.12 + q)) ** 0.8, i % 2 ? C.moon : C.foam, (q) => fade(p) * (0.9 - 0.5 * q), "light", 0.5); }
      scatter(c, "drop", m, ms, { n: 26, far: 1.2, size: 0.11, tint: C.foam, up: 1.2, fall: 4.2, life: 620, way: Math.PI, spread: 3.4 });
      splash(c, c.to.x - 0.2, ms, 0.9 + 0.7 * c.power, C.moon);
      struck(c, ms, 0.9 + 0.5 * c.power, C.moon);
    },
    lasts: 900,
  },
  // All of it let fall: its shadow comes over Pip, and the sea stands up on both sides.
  topple: {
    come(c, u) {
      const g = c.spots.ground, x = c.to.x, dark = into(u * 1.1);
      for (let i = 0; i < 5; i++) c.pen.put("smoke", x + 1.1 - 0.5 * i + 1.4 * (1 - u), mix(3.1, 1.5, dark) + 0.12 * sin(i * 2), 2.6, 1.5, i, C.night, 0.75 * dark, 0, i, 2.8);
      c.pen.put("dot", x + 0.3, g - 0.05, 2.2 + 2.4 * u, 0.45, 0, C.night, 0.7 * u, 0, 0, 2.6);
      c.sky.dark = max(c.sky.dark, 0.42 * dark);
      ripple(c, x + 0.4, 200, 0.6 * u);
    },
    land(c, ms) {
      const p = ms / 760, g = c.spots.ground, x = c.to.x + 0.35, h = (1.2 + 1.5 * c.power) * (1 - soft(p));
      c.sky.dark = max(c.sky.dark, 0.42 * (1 - soft(ms / 200)));
      if (p < 1) for (const way of [-1, 1]) crest(c, x + way * (0.5 + 2.2 * out(p)), h, 2.3, fade(p * 0.8), C.sea, C.foam, 3, way);
      for (let i = 0; i < 9; i++) { const q = clamp(ms / 620 - 0.03 * i), far = (i - 4) * 0.3; if (q > 0 && q < 1) c.pen.band(trail(8, (v) => [x + far * (0.5 + 1.3 * v), g + v * (1.3 + 1.5 * c.power) * (1 - 0.13 * abs(i - 4)) * sin(Math.PI * min(1, q * 1.05))]), (v) => 0.2 * (1 - 0.75 * v), i % 2 ? C.foam : C.moon, (v) => 0.75 * fade(q * 0.9) * (1 - 0.6 * v), "water", 0.5); }
      scatter(c, "drop", [x, g + 0.5], ms, { n: 34, far: 1.6, size: 0.13, tint: C.foam, up: 3.6, fall: 5.4, life: 760 });
      splash(c, x, ms, 1.5 + 0.9 * c.power, C.foam);
      struck(c, ms, 1.2 + 0.7 * c.power, C.moon);
      for (const late of [0, 140, 300]) ripple(c, x, ms - late, 1);
      c.sky.knock = max(c.sky.knock, 0.13 * fade(ms / 340));
    },
    lasts: 960,
  },
  // Ribs of it close on Pip from both sides, and let go.
  ribs: {
    come: (c, u) => cage(c, 1.25 * (1 - into(u)), 0.25 + 0.75 * soft(u * 1.4)),
    land(c, ms) {
      const p = ms / 460;
      if (p < 1) cage(c, 0.5 * soft(part(p, 0.2, 1)), 1 - soft(part(p, 0.2, 1)));
      struck(c, ms, 0.85 + 0.6 * c.power, C.silk);
      scatter(c, "shard", mark(c), ms, { n: 8, far: 0.9, size: 0.07, tint: C.silk, up: 1.2, fall: 4.4, add: 0.2, life: 520 });
    },
    lasts: 700,
  },
  // What a lamp draws: they come off it all at once, and out at the other light.
  moths: {
    come(c, u) {
      const m = mark(c), a: P = [c.from[0] - 0.5, c.from[1]];
      for (let i = 0; i < 16; i++) {
        const v = clamp(u * 1.45 - 0.45 * rnd(i, 3 + c.k)), p = over(a, [m[0] + 0.7 * (rnd(i, 4) - 0.5), m[1] + 0.9 * (rnd(i, 5) - 0.5)], v, 1.1 * (rnd(i, 6) - 0.4)), beat = abs(sin(u * 26 + i * 1.9));
        if (v <= 0 || v >= 1) continue;
        c.pen.put("moth", p[0] + 0.09 * sin(u * 19 + i), p[1] + 0.12 * sin(u * 15 + i * 2), 0.32 * (0.35 + 0.65 * beat), 0.3, 0.4 * sin(u * 9 + i), i % 3 ? C.silk : C.gold, 0.95, 0.75);
      }
      shine(c, over(a, m, soft(u), 0.2), 1.3, 0.5, C.warm);
    },
    land(c, ms) {
      const m = mark(c), p = ms / 520;
      for (let i = 0; i < 10; i++) { const a = rnd(i, 8 + c.k) * TAU, r = 0.2 + 0.9 * out(p) * (0.4 + 0.6 * rnd(i, 9)); c.pen.put("moth", m[0] + cos(a) * r, m[1] + sin(a) * r + 0.35 * p, 0.26 * (0.3 + 0.7 * abs(sin(ms / 32 + i))), 0.24, a, C.silk, fade(p) * 0.9, 0.75); }
      struck(c, ms, 0.6 + 0.4 * c.power, C.warm);
    },
    lasts: 620,
  },
  // Three of its arms at a time: they uncurl across the water, slap, and are gone back.
  arms: {
    come(c, u) { for (let i = 0; i < 3; i++) arm(c, i, into(u * 1.05 - 0.05 * i), 1); },
    land(c, ms) {
      const m = mark(c), p = ms / 300;
      if (p < 1) for (let i = 0; i < 3; i++) arm(c, i, 1 - soft(p), 1 - p);
      slash(c, m, 0.95 + 0.4 * c.power, c.k % 2 ? 2.7 : 0.4, ms, eyes(c));
      struck(c, ms, 0.7 + 0.4 * c.power, eyes(c));
    },
    lasts: 620,
  },
  // Its beak is there itself: what is seen is the snap, one cut from over and one from under, and what it breaks off.
  beak: {
    land(c, ms) {
      const m = mark(c), size = 1.4 + 0.5 * c.power, shut = out(ms / 110);
      for (const way of [1, -1]) slash(c, [m[0], m[1] + way * 0.62 * (1 - shut)], size, way * 0.9 + (way < 0 ? 0 : Math.PI / 2), ms, way > 0 ? C.white : eyes(c));
      struck(c, ms, 1.2 + 0.7 * c.power, eyes(c));
      scatter(c, "shard", m, ms, { n: 14, far: 1.1, size: 0.11, tint: C.silk, up: 1.4, fall: 4, add: 0.3, life: 600 });
      splash(c, c.to.x + 0.3, ms, 0.7 + 0.5 * c.power, C.sea);
    },
    lasts: 900,
  },
  // A long white whisker laid across Pip, and drawn back into the fog.
  whisk: {
    come(c, u) { whisker(c, into(u * 1.03), 1); },
    land(c, ms) {
      const p = ms / 280;
      if (p < 1) whisker(c, 1 - soft(p), 1 - p * p);
      slash(c, mark(c), 1.15 + 0.4 * c.power, c.k % 2 ? 0.5 : 2.6, ms, C.foam);
      struck(c, ms, 0.7 + 0.4 * c.power, C.moon);
    },
    lasts: 620,
  },
  // It comes down on its side, and the water it was in gets up and goes for Pip.
  roll: {
    come(c, u) {
      const g = c.spots.ground, v = part(u, 0.12, 1), x = mix(c.from[0] - 0.7, c.to.x + 0.35, soft(v) * 0.45 + into(v) * 0.55), h = (1 + 1.2 * c.power) * out(v * 2.4);
      splash(c, c.from[0] - 0.45, u * 340, 1.5 + c.power, C.moon);
      crest(c, x + 0.55, h * 0.7, 2.3, 0.8, SWELL, C.moon, -1, -1);
      crest(c, x, h, 2.5, 1.1, SWELL, C.foam, 3, -1);
      for (let i = 0; i < 12; i++) { const q = (u * 3 + rnd(i, 3)) % 1; c.pen.put("drop", x - 0.2 + 0.9 * q + 0.3 * rnd(i, 4), g + h * (0.95 + 0.4 * sin(q * Math.PI)) - 0.2 * rnd(i, 5), 0.11, 0.06, 0.4 - q, C.foam, 0.85 * (1 - q) * v); }
      shine(c, [x, g + h], 1.9, 0.6, C.moon);
      ripple(c, x, 240, 1);
    },
    land(c, ms) {
      const p = ms / 480;
      if (p < 1) crest(c, c.to.x + 0.2 - 1.1 * out(p), (1 + 1.2 * c.power) * (1 - soft(p)), 2.5, 1.1 * fade(p * 0.8), SWELL, C.foam, 3, -1);
      splash(c, c.to.x - 0.1, ms, 1.2 + c.power, C.moon);
      splash(c, c.to.x + 0.7, ms - 70, 0.7 + 0.6 * c.power, C.deep);
      struck(c, ms, 1 + 0.6 * c.power, C.moon);
    },
    lasts: 950,
  },
  // What lay on the bottom, stirred: it rolls along the water and comes up round Pip.
  mud: {
    come(c, u) {
      const g = c.spots.ground, v = into(u) * 0.5 + u * 0.5;
      for (let i = 0; i < 9; i++) {
        const q = v - i * 0.075;
        if (q > 0) smoke(c, mix(c.from[0] - 0.55, c.to.x + 0.1, q), g + 0.1 + 0.34 * rnd(i, 3) * sin(q * Math.PI), 0.75 + 0.75 * rnd(i, 5) * v, 0.95 * (1 - i / 12), i, i % 2 ? SILT_LIT : SILT);
      }
      ripple(c, mix(c.from[0] - 0.55, c.to.x, v), 220, 0.8);
    },
    land(c, ms) {
      const p = ms / 760, g = c.spots.ground, m = mark(c);
      for (let i = 0; i < 9 && p < 1; i++) { const f = (i - 4) / 4; smoke(c, c.to.x + f * (0.35 + 0.65 * out(p)), g + 0.1 + (0.35 + 0.75 * rnd(i, 7)) * (1 - 0.5 * abs(f)) * out(p), 0.85 + 0.6 * p, 0.95 * (1 - p), i, i % 2 ? SILT_LIT : SILT); }
      scatter(c, "dot", m, ms, { n: 16, far: 0.9, size: 0.1, tint: SILT, up: 1.6, fall: 5, add: 0, life: 640 });
      scatter(c, "drop", m, ms, { n: 10, far: 0.8, size: 0.08, tint: SILT_LIT, up: 1.4, fall: 4.6, life: 560, salt: 9 });
      struck(c, ms, 0.75 + 0.4 * c.power, C.moon);
    },
    lasts: 950,
  },
  // The spine at the edge of its fin: in, held for a moment, and torn out again.
  barb: {
    come(c, u) { const a = upon(c, -0.4, -0.3), m = mark(c); thorn(c, over(a, m, into(u), 0.12), heading(a, m), min(1, u * 5)); },
    land(c, ms) {
      const a = upon(c, -0.4, -0.3), m = mark(c), p = ms / 440, back = part(p, 0.32, 1);
      if (p < 1) thorn(c, lerp(m, a, 0.6 * back * back), heading(a, m) + 0.05 * sin(ms / 14) * (1 - part(p, 0, 0.3)), 1 - part(p, 0.55, 1));
      slash(c, m, 1.2 + 0.4 * c.power, heading(a, m), ms, C.white);
      struck(c, ms, 0.8 + 0.5 * c.power, C.moon);
      drip(c, ms - 140, 8, C.brine);
    },
    lasts: 950,
  },
  // Two hooves come down, and leave their shoes in the air.
  hooves: {
    come(c, u) { for (let i = 0; i < 2; i++) crest(c, mix(c.from[0] - 0.2, c.to.x + 0.5, into(u)) + 0.4 * i, (0.35 + 0.5 * c.power) * out(u * 2), 1.8, 0.75, SWELL, C.foam, -1, -1); },
    land(c, ms) {
      const m = mark(c), g = c.spots.ground;
      for (const [i, way] of [-1, 1].entries()) shoe(c, [m[0] + way * 0.26, m[1] - 0.12 * way + 0.1], (0.5 + 0.34 * c.power) * (1 - 0.12 * i), way * 0.32 + (c.k % 2 ? 0.3 : -0.2), ms - 45 * i);
      struck(c, ms, 0.9 + 0.7 * c.power, C.foam);
      scatter(c, "drop", [m[0], g + 0.3], ms, { n: 18, far: 1.2, size: 0.11, tint: C.foam, up: 2.6, fall: 5, life: 620, way: Math.PI / 2, spread: 3 });
      splash(c, c.to.x + 0.1, ms, 0.7 + 0.9 * c.power, C.sea);
      c.sky.knock = max(c.sky.knock, 0.08 * c.power * fade(ms / 260));
    },
    lasts: 900,
  },
  // Foam off its mane, thrown in long locks that curl as they come.
  mane: {
    come(c, u) {
      const a = upon(c, -0.12, 0.26), m = mark(c);
      for (let i = 0; i < 6; i++) tress(c, a, m, clamp(u * 1.12 - 0.02 * i), i, 1);
      for (let i = 0; i < 14; i++) { const q = clamp(u * 1.2 - 0.3 * rnd(i, 3)), p = over(a, m, into(q), 0.9 * (rnd(i, 4) - 0.35)); if (q > 0 && q < 1) c.pen.put("drop", p[0], p[1], 0.13, 0.07, heading(a, m) + 0.6 * (rnd(i, 5) - 0.5), C.foam, 0.85, 0.5); }
    },
    land(c, ms) {
      const p = ms / 520, m = mark(c), a = upon(c, -0.12, 0.26);
      if (p < 0.5) for (let i = 0; i < 6; i++) tress(c, lerp(a, m, 0.55 + 0.9 * p), [m[0] - 0.5 * p, m[1]], 1, i, 1 - 2 * p);
      for (let i = 0; i < 7; i++) { const w = rnd(i, 6) * TAU, far = 0.75 * out(p); smoke(c, m[0] + cos(w) * far, m[1] + sin(w) * far * 0.8 - 0.3 * p * p, 0.5 + 0.5 * p, 0.7 * fade(p), i, C.foam); }
      slash(c, m, 1.2 + 0.5 * c.power, 2.7, ms, C.foam);
      struck(c, ms, 0.7 + 0.4 * c.power, C.foam);
      drip(c, ms, 9, C.foam);
    },
    lasts: 900,
  },
  // The sea goes out from under Pip, and comes in again.
  ebb: {
    come(c, u) {
      const g = c.spots.ground, goes = part(u, 0, 0.62), comes = part(u, 0.5, 1);
      for (let i = 0; i < 7; i++) {
        const v = clamp(goes * 1.3 - 0.05 * i), x = mix(c.to.x - 0.7 + 0.2 * i, c.from[0] - 0.5, soft(v)), wide = 0.9 * sin(Math.PI * min(1, v * 1.02));
        if (v > 0 && v < 1) c.pen.band(trail(9, (q) => [x + (q - 0.5) * wide * 1.7, g - 0.16 + 0.055 * i + 0.03 * sin(q * 8 + i)]), (q) => 0.045 * sin(Math.PI * q), i % 2 ? C.foam : eyes(c), () => 0.8 * (1 - 0.6 * comes), "water", 0.5);
      }
      if (comes > 0) { const x = mix(c.from[0] - 0.5, c.to.x + 0.35, into(comes) * 0.6 + comes * 0.4), h = (0.7 + 0.8 * c.power) * out(comes * 2.4); crest(c, x + 0.45, h * 0.7, 2, 0.8, SWELL, C.moon, -1, -1); crest(c, x, h, 2.2, 1.1, SWELL, C.foam, 3, -1); ripple(c, x, 240, 0.9); }
    },
    land(c, ms) {
      const p = ms / 460;
      if (p < 1) crest(c, c.to.x + 0.2 - 0.7 * out(p), (0.7 + 0.8 * c.power) * (1 - soft(p)), 2.2, 1.1 * fade(p * 0.8), SWELL, C.foam, 3, -1);
      splash(c, c.to.x + 0.1, ms, 0.8 + 0.7 * c.power, C.moon);
      struck(c, ms, 0.7 + 0.4 * c.power, C.foam);
    },
    lasts: 900,
  },
  // Beak and wing, about the head.
  mob: {
    land(c, ms) {
      const m = mark(c), way = c.k % 2 ? 1 : -1;
      slash(c, [m[0], m[1] + 0.15], 1.35 + 0.4 * c.power, c.k % 2 ? 0.7 : 2.4, ms, C.white);
      slash(c, [m[0] + 0.12, m[1] - 0.05], 1 + 0.3 * c.power, c.k % 2 ? 1 : 2.1, ms - 30, C.warm);
      struck(c, ms, 0.75 + 0.5 * c.power, C.warm);
      plumes(c, m, ms, 6, way);
    },
    lasts: 1100,
  },
  swoop: {
    come(c, u) {
      const m = mark(c), a: P = [mix(c.from[0], m[0], 0.35), 2.2];
      for (let i = 0; i < 4; i++) { const v = into(u); c.pen.band(trail(9, (q) => over([a[0] + 0.24 * i, a[1]], [m[0] + 0.16 * (i - 1.5), m[1]], v * (0.45 + 0.55 * q), -0.35)), (q) => 0.015 + 0.05 * q, i % 2 ? C.warm : C.white, (q) => 0.6 * q * v); }
    },
    land(c, ms) {
      const m = mark(c);
      slash(c, m, 1.8 + 0.6 * c.power, 2.3, ms, C.white);
      slash(c, [m[0] + 0.16, m[1] - 0.1], 1.4 + 0.5 * c.power, 2.05, ms - 24, C.warm);
      struck(c, ms, 1 + 0.7 * c.power, C.warm);
      splash(c, c.to.x - 0.2, ms, 0.7 + 0.7 * c.power, C.sea);
      plumes(c, m, ms, 9, -1);
    },
    lasts: 1100,
  },
  // Out of the top of the sky, wings shut.
  stoop: {
    come(c, u) {
      const m = mark(c), v = into(u);
      for (let i = 0; i < 7; i++) { const x = m[0] + 1.3 * (1 - v) + 0.17 * (i - 3); c.pen.band(trail(8, (q) => [x + (0.9 - 0.12 * abs(i - 3)) * (1 - q), mix(2.6, m[1], v) + 1.7 * (1 - q)]), (q) => 0.012 + (i === 3 ? 0.1 : 0.04) * q, i % 2 ? eyes(c) : C.white, (q) => 0.75 * q * v); }
      c.sky.dark = max(c.sky.dark, 0.2 * v);
    },
    land(c, ms) {
      const m = mark(c), p = ms / 520, [x, y] = at(c.to), g = c.spots.ground;
      slash(c, m, 2.1 + 0.8 * c.power, 2.15, ms, C.white);
      slash(c, m, 1.8 + 0.7 * c.power, 0.95, ms - 35, eyes(c));
      for (let i = 0; i < 3; i++) { const q = clamp(p * 1.3 - 0.13 * i), s = 1 + (2.2 + c.power) * out(q); if (q > 0) c.pen.put("ring", x, g + 0.02, s, s * 0.24, 0, i % 2 ? eyes(c) : C.white, 0.85 * fade(q), 1, 0.1); }
      struck(c, ms, 1.3 + 0.8 * c.power, eyes(c));
      splash(c, x, ms, 1.3 + 0.9 * c.power, C.moon);
      plumes(c, [m[0], y + 0.2], ms, 12, -1);
      c.sky.dark = max(c.sky.dark, 0.2 * (1 - soft(ms / 260)));
      c.sky.knock = max(c.sky.knock, 0.11 * fade(ms / 320));
    },
    lasts: 1200,
  },
  // One wing in the water all the way, and the water stands up behind it.
  glide: {
    come(c, u) {
      const g = c.spots.ground, x = mix(c.from[0], c.to.x, into(u)), back = mix(c.from[0], x, 0.15);
      for (let i = 0; i < 3; i++) c.pen.band(trail(16, (q) => [mix(back, x, q), g + 0.03 + 0.05 * i + (0.34 - 0.08 * i) * sin(Math.PI * q) * out(u)]), (q) => 0.1 * sin(Math.PI * min(1, q + 0.05)), i % 2 ? eyes(c) : C.foam, (q) => (0.25 + 0.6 * q) * min(1, u * 3), "water", 0.4);
      for (let i = 0; i < 12; i++) { const q = rnd(i, 3), px = mix(back, x, q); c.pen.put("drop", px, g + 0.2 + 0.7 * rnd(i, 4) * sin(Math.PI * q), 0.12, 0.06, 2.6, C.foam, 0.8 * u, 0.5); }
    },
    land(c, ms) {
      const m = mark(c), g = c.spots.ground, p = ms / 560;
      slash(c, m, 2 + 0.7 * c.power, 2.95, ms, C.white);
      // A sheet of it from side to side, falling.
      for (let i = 0; i < 11 && p < 1; i++) { const f = (i - 5) / 5, x = c.to.x + 1.7 * f - 0.3 * out(p), h = (0.6 + 0.9 * c.power) * (1 - 0.5 * f * f) * sin(Math.PI * min(1, 0.12 + p * 1.05 - 0.05 * abs(f))) * (0.75 + 0.4 * rnd(i, 5)); if (h > 0) c.pen.band(trail(7, (q) => [x - 0.3 * q * q, g + h * q]), (q) => 0.17 * (1 - 0.7 * q), i % 2 ? C.moon : C.foam, (q) => (1 - p) * (0.75 - 0.5 * q), "water", 0.3); }
      struck(c, ms, 1 + 0.5 * c.power, eyes(c));
      splash(c, c.to.x, ms, 0.6 + 0.5 * c.power, C.moon);
      plumes(c, m, ms, 5, -1);
    },
    lasts: 1100,
  },
  // Air, beaten off a wing: bent like the wing that sent it.
  gust: {
    come(c, u) { const a = upon(c, -0.2, 0.1), m = mark(c); for (let i = 0; i < 3; i++) gale(c, over(a, m, clamp(soft(u) * 0.4 + into(u) * 0.6 - 0.07 * i), 0.1), (0.7 + 0.5 * u) * (1 - 0.16 * i), min(1, u * 3) * (1 - 0.25 * i), i % 2 ? eyes(c) : C.white); },
    land(c, ms) {
      const p = ms / 420, m = mark(c);
      if (p < 1) for (let i = 0; i < 3; i++) gale(c, [m[0] - 1.5 * out(p) + 0.25 * i, m[1]], 1.25 + 0.5 * p, fade(p) * (1 - 0.25 * i), i % 2 ? eyes(c) : C.white);
      for (let i = 0; i < 6 && p < 1; i++) { const y = m[1] + 1.5 * (rnd(i, 4 + c.k) - 0.5); c.pen.put("streak", m[0] + 0.5 - 2 * out(p) * (0.6 + 0.6 * rnd(i, 5)), y, 0.9, 0.05, 0, C.white, 0.7 * fade(p)); }
      struck(c, ms, 0.7 + 0.35 * c.power, eyes(c));
      plumes(c, m, ms, 3, -1);
    },
    lasts: 900,
  },
  // A wind from no quarter: it winds itself round Pip, and there is no light in it.
  illwind: {
    come(c, u) {
      const a = upon(c, -0.2, 0.15), m = mark(c), v = soft(u) * 0.5 + into(u) * 0.5, time = c.spots.time;
      for (let i = 0; i < 6; i++) { const q = clamp(v - 0.06 * i), p = over(a, m, q, 0.5); smoke(c, p[0], p[1], 0.9 + 0.8 * q, 0.75 * min(1, u * 3) * (1 - i / 8), i, C.night); }
      for (let i = 0; i < 4; i++) c.pen.band(trail(30, (k) => { const q = v * (0.35 + 0.65 * k), p = over(a, m, q, 0.5), w = q * 17 - time * 9 + (i * TAU) / 4, r = 0.18 + 0.42 * k; return [p[0] + 0.45 * r * cos(w), p[1] + r * sin(w)]; }), (k) => 0.012 + 0.032 * k, i % 2 ? eyes(c) : C.white, (k) => 0.7 * k * min(1, u * 3));
      c.sky.dark = max(c.sky.dark, 0.3 * soft(u));
    },
    land(c, ms) {
      const p = ms / 760, [x, y] = at(c.to);
      c.sky.dark = max(c.sky.dark, 0.3 * (1 - soft(ms / 420)));
      if (p < 1) for (let i = 0; i < 5; i++) { const y0 = y - 0.75 + 0.36 * i, r = (0.95 - 0.09 * i) * (1.25 - 0.35 * out(p)); c.pen.band(trail(22, (k) => { const w = k * 4.4 + ms / 70 + i * 1.3; return [x + r * cos(w), y0 + 0.17 * r * sin(w) + 0.3 * p]; }), (k) => 0.04 * sin(Math.PI * k), i % 2 ? eyes(c) : C.white, (k) => 0.85 * fade(p) * k); smoke(c, x + 0.5 * cos(i * 2.4 + ms / 200), y0, 1.1, 0.6 * fade(p), i, C.night); }
      struck(c, ms, 1 + 0.5 * c.power, eyes(c));
      plumes(c, [x, y + 0.3], ms, 6, 1);
    },
    lasts: 1000,
  },
  // One note held till the church hums: a stave drawn out from him to Pip, with the note riding at its head.
  hold: {
    come(c, u) {
      const m = mark(c), a: P = [c.from[0] - 0.3, c.from[1] + 0.3], v = into(u) * 0.6 + u * 0.4, time = c.spots.time;
      for (let i = 0; i < 5; i++) c.pen.band(trail(22, (q) => { const p = over(a, m, v * q, 0.35); return [p[0], p[1] + (i - 2) * 0.1 * (0.5 + q) + (0.05 + 0.1 * c.power) * sin(q * 15 - time * 30) * sin(Math.PI * q)]; }), (q) => 0.022 + 0.03 * q, i % 2 ? C.white : eyes(c), (q) => 0.25 + 0.6 * q);
      const p = over(a, m, v, 0.35);
      note(c, p, 0.75 + 0.5 * c.power, 0.12 * sin(time * 20), 1, C.white);
      shine(c, p, 1.8, 0.8, eyes(c));
      ripple(c, p[0], 220, 0.7);
    },
    land(c, ms) {
      const p = ms / 620, m = mark(c), [x, y] = at(c.to);
      for (let i = 0; i < 4; i++) { const q = clamp(p * 1.5 - i * 0.13), s = 0.7 + (2 + 1.6 * c.power) * out(q); c.pen.put("ring", x, y, s * 0.8, s, 0, i % 2 ? C.white : eyes(c), q > 0 ? 0.85 * fade(q) : 0, 1, 0.07); }
      struck(c, ms, 1 + 0.6 * c.power, eyes(c));
      for (let i = 0; i < 5; i++) { const w = 2.2 + 0.36 * i, far = 1.3 * out(p); note(c, [m[0] + cos(w) * far, m[1] + sin(w) * far - 0.4 * p * p], 0.26, (rnd(i, 3) - 0.5) * 2 * p, fade(p), i % 2 ? eyes(c) : C.white); }
      splash(c, c.to.x, ms, 0.7 + 0.5 * c.power, C.moon);
    },
    lasts: 900,
  },
  // Too low to hear: it comes under the water, which stands up in ridges as it passes.
  low: {
    come(c, u) {
      const g = c.spots.ground, v = into(u) * 0.4 + u * 0.6;
      for (let i = 0; i < 6; i++) {
        const q = clamp(v * 1.2 - i * 0.055), x = mix(c.from[0], c.to.x, q), h = 0.5 * (1 - i / 9) * sin(Math.PI * min(1, q * 1.05)) ** 0.5;
        c.pen.band(trail(11, (k) => [x + 0.1 * h * sin(k * 9), g + (k - 0.12) * h * 1.9]), (k) => 0.12 * sin(Math.PI * min(1, k + 0.08)) * (1 - 0.5 * k), i % 2 ? C.deep : eyes(c), (k) => 0.8 * (1 - k), "water", 0.6);
        if (i % 2 === 0) ripple(c, x, 260, 1);
      }
      c.sky.dark = max(c.sky.dark, 0.24 * sin(Math.PI * clamp(u) * 0.7));
      shine(c, [mix(c.from[0], c.to.x, v), g], 1.6, 0.5, eyes(c));
    },
    land(c, ms) {
      const p = ms / 620, [x, y] = at(c.to), g = c.spots.ground, shake = 0.09 * sin(ms / 13) * (1 - clamp(p));
      c.sky.dark = max(c.sky.dark, 0.24 * fade(p)); c.sky.knock = max(c.sky.knock, 0.05 * fade(ms / 300));
      for (let i = 0; i < 5; i++) { const s = 1.5 + 0.32 * i; c.pen.put("ring", x + shake * (i % 2 ? 1 : -1), mix(g, y + 0.5, i / 4), s, s * 0.26, 0, i % 2 ? C.white : eyes(c), 0.8 * fade(p), 1, 0.12); }
      struck(c, ms, 0.8 + 0.4 * c.power, eyes(c));
      splash(c, x, ms, 0.9, C.moon);
    },
    lasts: 900,
  },
  // Up the scale, a note to a blow.
  notes: {
    come(c, u) {
      const m = mark(c), step = -0.35 + 0.34 * c.k, a: P = [c.from[0] - 0.3, c.from[1] + 0.35], lift = 0.3 + step, v = into(u) * 0.35 + u * 0.65, p = over(a, m, v, lift);
      for (let i = 0; i < 3; i++) c.pen.band(trail(12, (q) => { const w = over(a, m, max(0, v - 0.45 * (1 - q)), lift); return [w[0], w[1] + (i - 1) * 0.1]; }), (q) => 0.03 * q, i === 1 ? C.white : C.gold, (q) => 0.7 * q);
      note(c, p, 0.72, 0.5 * sin(u * 9 + c.k), 1, C.gold, c.k % 2 === 1);
      shine(c, p, 1.4, 0.8, C.warm);
    },
    land(c, ms) {
      const p = ms / 420, m = mark(c), s = 0.4 + 1.1 * out(p);
      c.pen.put("ring", m[0], m[1], s, s, 0, C.gold, 0.85 * fade(p), 1, 0.09);
      struck(c, ms, 0.7 + 0.4 * c.power, C.gold);
      scatter(c, "star", m, ms, { n: 6, far: 0.8, size: 0.13, tint: C.gold, up: 1.6, fall: 3, life: 480 });
    },
    lasts: 520,
  },
  // Straight up out of him, and out of the roof again: thin, bright, and it breaks glass.
  high: {
    come(c, u) {
      const m = mark(c), a: P = [c.from[0] - 0.25, c.from[1] + 0.5], top: P = [mix(a[0], m[0], 0.62), 2.3], up = out(part(u, 0, 0.45)), down = into(part(u, 0.45, 1));
      beam(c, a, lerp(a, top, up), 0.035, C.gold, 0.9 * (1 - down));
      if (up > 0.9) c.pen.put("star", top[0], top[1], 1.3 * (1 - 0.6 * down), 1.3 * (1 - 0.6 * down), u * 4, C.white, 1);
      if (down > 0) for (let i = 0; i < 3; i++) beam(c, lerp(top, [m[0] + (i - 1) * 0.18, m[1]], max(0, down - 0.4)), lerp(top, [m[0] + (i - 1) * 0.18, m[1]], down), 0.04 + 0.03 * c.power, i === 1 ? C.white : C.gold, 0.95);
      shine(c, down > 0 ? lerp(top, m, down) : top, 2, up, C.gold);
    },
    land(c, ms) {
      const p = ms / 560, m = mark(c);
      for (let i = 0; i < 9; i++) { const w = rnd(i, 4) * TAU, far = (0.4 + 0.9 * rnd(i, 6)) * out(p); pane(c, m[0] + cos(w) * far, m[1] + sin(w) * far + 0.5 * p - 1.7 * p * p, 0.2 + 0.2 * rnd(i, 7), w + p * 5, fade(p), p * 2, i % 2 ? C.gold : C.moon); }
      struck(c, ms, 1 + 0.6 * c.power, C.gold);
    },
    lasts: 700,
  },
  // All the air in him, seen by the cold: it goes over Pip, and some of it stays about him.
  breath: {
    come(c, u) {
      const m = at(c.to), a: P = [c.from[0] - 0.35, c.from[1] + 0.35];
      gather(c, a, part(u, 0, 0.45), 14, 1.1, C.moon);
      for (let i = 0; i < 11; i++) {
        const v = clamp(part(u, 0.25, 1) * 1.35 - rnd(i, 3) * 0.35), p = lerp(a, [m[0], m[1] + (rnd(i, 5) - 0.5) * 1.1], v);
        if (v > 0) c.pen.put("smoke", p[0], p[1] + 0.1 * sin(v * 6 + i), 0.35 + 1.1 * v, 0.3 + 0.8 * v, i + v, i % 3 ? C.moon : C.white, 0.42 * sin(Math.PI * min(1, v + 0.1)), 0.4, i + v * 2);
      }
    },
    land(c, ms) {
      const p = ms / 700, [x, y] = at(c.to);
      for (let i = 0; i < 7; i++) c.pen.put("smoke", x - 1.2 * out(p) * rnd(i, 4), y + (i - 3) * 0.24, 1.1 + 0.6 * p, 0.8, i + p, C.moon, 0.4 * fade(p), 0.4, i + p);
      struck(c, ms, 0.6 + 0.4 * c.power, C.moon);
      own(c, ms, eyes(c));
    },
    lasts: 800,
  },
  // The crook grows out of his hand till it reaches over Pip, and comes down.
  crook: {
    come(c, u) { const up = soft(part(u, 0, 0.5)), fall = into(part(u, 0.45, 1)); crozier(c, up, fall, up); if (fall > 0) shine(c, at(c.to), 2.4, fall, C.gold); },
    land(c, ms) {
      const p = ms / 620, [x] = at(c.to);
      crozier(c, 1, 1 - 0.05 * sin(min(1, p * 4) * Math.PI), 1 - soft(part(p, 0.2, 0.9)));
      c.sky.knock = max(c.sky.knock, 0.1 * fade(ms / 280));
      struck(c, ms, 1.4 + 0.7 * c.power, C.gold);
      splash(c, x, ms, 1.2 + 0.8 * c.power, C.moon);
      scatter(c, "shard", mark(c), ms, { n: 10, far: 1, size: 0.1, tint: C.silk, up: 1.6, fall: 4.4, add: 0.4, life: 620 });
    },
    lasts: 900,
  },
  // The string of them goes out like a whip, and the last bead is the heavy one.
  beads: {
    come(c, u) {
      const m = mark(c), a: P = [c.from[0] - 0.55, c.from[1] - 0.35], v = into(u) * 0.5 + u * 0.5, way = c.k % 2 ? -1 : 1, n = 13;
      const run = (q: number): P => { const p = over(a, m, v * q, 0.55 * way); return [p[0], p[1] + 0.32 * way * sin(q * 7 - u * 7) * (1 - u) * q]; };
      c.pen.band(trail(24, run), () => 0.022, C.gold, () => 0.8);
      for (let i = 1; i <= n; i++) { const p = run(i / n), big = i % 5 === 3; c.pen.put("orb", p[0], p[1], big ? 0.24 : 0.17, big ? 0.24 : 0.17, 0, big ? C.gold : C.pale, 1, 0.35); }
      const p = run(1);
      c.pen.put("star", p[0], p[1], 0.75, 0.75, 0, C.gold, 1);
      shine(c, p, 1.3, 0.6, C.gold);
    },
    land(c, ms) {
      const m = mark(c);
      struck(c, ms, 0.75 + 0.4 * c.power, C.gold);
      slash(c, m, 1 + 0.4 * c.power, c.k % 2 ? 2.5 : 0.6, ms, C.white);
      for (let i = 0; i < 9; i++) { const p = ms / (420 + 160 * rnd(i, 8)), w = 1.3 + 2.4 * rnd(i, c.k + 3), far = 1.1 * out(p); if (p < 1) c.pen.put("orb", m[0] + cos(w) * far, m[1] + sin(w) * far - 1.3 * p * p, 0.15, 0.15, 0, i % 4 ? C.pale : C.gold, fade(p), 0.35); }
    },
    lasts: 620,
  },
  // The candles on his back burn up, and what is over leans across the water to Pip.
  kneel: {
    come(c, u) {
      const m = mark(c);
      for (let i = 0; i < 7; i++) {
        const a: P = [c.from[0] + (i - 3) * 0.24, c.from[1] + 0.5 + 0.12 * (i % 3)], rise = soft(part(u, 0, 0.4)), go = into(part(u, 0.34 + 0.03 * i, 0.9 + 0.016 * i)), p = over([a[0], a[1] + 0.3 * rise], m, go, 0.35 + 0.06 * i);
        if (go >= 1) continue;
        c.pen.band(trail(7, (q) => over([a[0], a[1] + 0.3 * rise], m, max(0, go - 0.22 * (1 - q)), 0.35 + 0.06 * i)), (q) => 0.08 * q, C.warm, (q) => 0.7 * q * min(1, go * 8));
        c.pen.put("flame", p[0], p[1], 0.26, 0.5 * (0.4 + 0.6 * rise), 0, C.gold, rise, 0.7, c.spots.time * 2 + i);
        if (i % 3 === 0) shine(c, p, 1.4, 0.7 * rise, C.warm);
      }
    },
    land(c, ms) { struck(c, ms, 1 + 0.4 * c.power, C.warm); scatter(c, "ember", mark(c), ms, { n: 16, far: 0.9, size: 0.06, tint: C.gold, up: 1.4, fall: 1.8, life: 620 }); own(c, ms, C.warm); },
    lasts: 800,
  },
  // A cold light opens over Pip, and has weight.
  penance: {
    come(c, u) {
      const [x, y] = at(c.to), g = c.spots.ground, k = soft(u * 1.7), down = into(part(u, 0.3, 1)), wide = mix(1.5, 0.75, soft(u)) * c.to.size * 0.5;
      c.sky.dark = max(c.sky.dark, 0.5 * k);
      c.pen.band([[x, 3.4], [x, mix(2.6, g, soft(part(u, 0, 0.5)))]], () => wide, C.moon, (q) => 0.34 * k * (1 - 0.4 * q), "light", 1, 2.6);
      for (let i = 0; i < 3; i++) { const h = mix(2.1 + 0.3 * i, y + 0.62 * c.to.size + 0.3 * i, down), s = wide * (2.1 - 0.35 * i); c.pen.put("ring", x, h, s, s * 0.3, 0, i ? C.moon : C.white, k, 1, 0.1); }
      for (let i = 0; i < 9; i++) { const q = (rnd(i, 2) + u * (1.2 + rnd(i, 3))) % 1; c.pen.put("dot", x + (rnd(i, 4) - 0.5) * wide * 1.5, mix(2.8, g, q), 0.06, 0.06, 0, C.white, 0.8 * k * sin(Math.PI * q)); }
      shine(c, [x, y + 0.8], 2.2, 0.9 * k, C.moon);
    },
    land(c, ms) {
      const p = ms / 640, [x, y] = at(c.to), g = c.spots.ground, wide = 0.38 * c.to.size;
      c.sky.dark = max(c.sky.dark, 0.5 * (1 - soft(p)));
      c.sky.knock = max(c.sky.knock, 0.08 * fade(ms / 260));
      c.pen.band([[x, 3.4], [x, g]], (q) => wide * (0.7 + 0.5 * q) * (1 - 0.6 * clamp(p)), C.white, (q) => fade(p) * (0.35 + 0.6 * q), "light", 1, 3.1);
      for (let i = 0; i < 3; i++) { const s = 1 + (2.2 + i) * out(p); c.pen.put("ring", x, g + 0.05, s, s * 0.2, 0, i ? C.moon : C.white, 0.85 * fade(p), 1, 0.08); }
      burst(c, [x, y + 0.2], ms, 1.3 + 0.6 * c.power, C.moon);
      struck(c, ms, 1 + 0.5 * c.power, C.moon);
      splash(c, x, ms, 0.8 + 0.6 * c.power, C.moon);
    },
    lasts: 900,
  },
  // Hot wax off its lip: a long string of it, that parts, and a drop on the end.
  drips: {
    come(c, u) {
      const a: P = c.from, m = mark(c), v = into(u) * 0.55 + u * 0.45, lift = 0.75 - 0.3 * (c.k % 2), at = (q: number) => over(a, m, q, lift), tail = max(0, v - mix(0.5, 0.16, u)), p = at(v), turn = heading(at(max(0, v - 0.03)), at(v + 0.01));
      c.pen.band(trail(14, (q) => at(mix(tail, v, q))), (q) => 0.025 + 0.085 * q ** 3 * Math.sqrt(1 - q ** 8), WAX, (q) => 0.4 + 0.6 * q, "solid", 0.15);
      c.pen.band(trail(14, (q) => at(mix(tail, v, q))), (q) => 0.02 + 0.05 * q ** 3 * Math.sqrt(1 - q ** 8), C.warm, (q) => 0.7 * q, "light", 0.8);
      c.pen.put("orb", p[0], p[1], 0.62, 0.42, turn, WAX, 1, 0.25);
      c.pen.put("dot", p[0], p[1], 0.9, 0.7, turn, C.warm, 0.6);
      for (let i = 1; i < 5; i++) { const q = at(max(0, v - 0.07 * i - 0.04 * rnd(i, c.k))); c.pen.put("orb", q[0] + 0.12 * (rnd(i, 3) - 0.5), q[1] - 0.1 * rnd(i, 4) - 0.3 * u * rnd(i, 5), 0.13, 0.15, 0, WAX, 0.9, 0.3); }
      shine(c, p, 1.4, 0.6, C.warm);
    },
    land(c, ms) {
      const m = mark(c), p = ms / 640, set = part(p, 0.15, 0.6);
      // It spatters, runs a little way down, and is hard.
      for (let i = 0; i < 7 && p < 1; i++) {
        const a = -0.4 + rnd(i, 3 + c.k) * TAU, far = (0.12 + 0.42 * rnd(i, 4)) * out(p * 3), x = m[0] + cos(a) * far, y = m[1] + sin(a) * far * 0.8, run = 0.34 * rnd(i, 6) * soft(p * 1.6), t: Tint = [mix(C.warm[0], WAX[0], set), mix(C.warm[1], WAX[1], set), mix(C.warm[2], WAX[2], set)];
        c.pen.band([[x, y], [x, y - run * 0.5], [x, y - run]], (q) => 0.03 + 0.03 * q, t, () => 1 - into(p), "solid", 0.2);
        c.pen.put("orb", x, y - run, 0.2 + 0.12 * rnd(i, 7), 0.2 + 0.12 * rnd(i, 7), 0, t, 1 - into(p), 0.25);
      }
      scatter(c, "drop", m, ms, { n: 14, far: 0.95, size: 0.1, tint: C.warm, up: 1.8, fall: 5, life: 560, add: 0.4 });
      struck(c, ms, 0.7 + 0.4 * c.power, C.warm);
    },
  },
  // The flame goes down to nothing, and what comes off the wick finds the lantern.
  gutter: {
    come(c, u) {
      const lamp: P = [c.spots.lamp.x, c.spots.lamp.y], v = into(u) * 0.35 + u * 0.65;
      c.sky.dark = max(c.sky.dark, 0.5 * soft(u * 1.5));
      for (const side of [-1, 1]) {
        const line = trail(18, (q): P => { const p = over(c.from, lamp, v * q, 0.5); return [p[0], p[1] + side * (0.05 + 0.24 * sin(q * Math.PI)) * sin(q * 8 - u * 9 + side)]; });
        c.pen.band(line, (q) => 0.07 + 0.24 * sin(min(1, q * 1.1) * Math.PI), SOOT, (q) => min(1, q * 5), "smoke", 0);
      }
      for (let i = 0; i < 8; i++) { const q = v - i * 0.09; if (q > 0) { const p = over(c.from, lamp, q, 0.5); smoke(c, p[0], p[1] + 0.12 * sin(i * 2 + u * 6), 0.7 + 0.8 * q, 0.95 * (1 - i / 11), i, i % 3 ? SOOT : C.smoke); } }
      const tip = over(c.from, lamp, v, 0.5);
      c.pen.put("star", tip[0], tip[1], 0.34, 0.34, u * 5, C.ember, 0.95);
    },
    land(c, ms) {
      const p = ms / 780, lamp: P = [c.spots.lamp.x, c.spots.lamp.y], m = at(c.to);
      c.sky.dark = max(c.sky.dark, 0.5 * (1 - soft(p)));
      // Round it once, and up.
      for (let i = 0; i < 9 && p < 1; i++) { const a = i * 0.7 + p * 5, r = (0.3 + 0.55 * (i % 3) / 2) * (0.7 + 0.5 * p); smoke(c, mix(lamp[0], m[0], (i % 3) / 2) + cos(a) * r, mix(lamp[1], m[1], (i % 3) / 2) + sin(a) * r * 0.7 + 0.5 * p * p, 0.9 + 0.7 * p, (1 - p) ** 0.7, i, i % 3 ? SOOT : C.smoke); }
      for (let i = 0; i < 2; i++) c.pen.put("slash", m[0], m[1], 1.5 + 0.4 * p, 1.1, 0.5 + i * 2.7 + p * 2, SOOT, 0.9 * fade(p), 0.3, 0.3 + 0.7 * out(p * 2));
      scatter(c, "ember", lamp, ms, { n: 12, far: 0.7, size: 0.055, tint: C.ember, up: 0.9, fall: 0.8, life: 700 });
      struck(c, ms, 0.8 + 0.4 * c.power, C.ember);
    },
    lasts: 820,
  },
  // All it has, over the water in one tongue.
  flare: {
    come(c, u) {
      const a = c.from, m = mark(c), v = into(part(u, 0.18, 1)), at = (q: number): P => { const p = over(a, m, q, 0.55); return [p[0], p[1] + 0.07 * sin(q * 15 - c.spots.time * 26) * q]; };
      gather(c, a, part(u, 0, 0.45), 18, 1.5, C.warm);
      c.pen.put("burst", a[0], a[1], 2 * sin(clamp(u * 1.6) * Math.PI), 2 * sin(clamp(u * 1.6) * Math.PI), u * 2, C.warm, 0.7);
      if (v > 0.02) {
        const line = trail(20, (q) => at(q * v)), wide = (0.24 + 0.3 * c.power);
        c.pen.band(line, (q) => wide * 1.7 * (0.3 + q) * (1 - 0.5 * q ** 6), C.ember, (q) => 0.6 * min(1, q * 4), "light", 1);
        c.pen.band(line, (q) => wide * (0.35 + 0.75 * q) * (1 - 0.7 * q ** 6), C.fire, (q) => 0.95 * min(1, q * 5), "light", 0.8);
        c.pen.band(line, (q) => wide * 0.36 * (0.3 + q), C.white, (q) => q, "light", 1);
        for (let i = 0; i < 7; i++) { const q = v * (0.25 + 0.75 * (i / 6)), p = at(q); c.pen.put("flame", p[0], p[1] + 0.16 + 0.2 * rnd(i, 3), 0.42 * (0.5 + q), 0.7 * (0.5 + q), 0.7 + 0.5 * (rnd(i, 4) - 0.5), i % 2 ? C.fire : C.ember, 0.9, 0.4, c.spots.time * 2 + i); }
        shine(c, at(v), 2.6, 1.2, C.fire);
        ripple(c, at(v)[0], 240, 0.7);
      }
    },
    land(c, ms) {
      const p = ms / 760, m = mark(c), { x, size } = c.to, k = 1 - soft(p);
      if (p < 1) { flames(c, x, c.spots.ground - 0.05, size * (0.62 + 0.3 * out(p)), size * (0.75 + 0.5 * c.power) * k ** 0.7, k, 3); flames(c, x - 0.3 * size, c.spots.ground - 0.05, size * 0.3, size * 0.5 * k, 0.8 * k, 8); }
      burst(c, m, ms, 1.4 + 0.8 * c.power, C.fire);
      scatter(c, "ember", m, ms, { n: 30, far: 1.6, size: 0.07, tint: C.fire, up: 1.8, fall: 0.9, life: 880 });
      for (let i = 0; i < 4; i++) smoke(c, x + (i - 1.5) * 0.3, c.to.y + 0.4 * size + 0.9 * p, 0.6 + 0.9 * p, 0.45 * sin(clamp(p) * Math.PI), i);
      shine(c, m, 3.4, 1.7 * fade(ms / 520), C.fire);
      struck(c, ms, 0.9 + 0.5 * c.power, C.warm);
      ripple(c, x, ms, 1);
    },
    lasts: 900,
  },
  // His spade goes through the water as through a churchyard, and turns up what it finds.
  spade: {
    come(c, u) {
      const g = c.spots.ground, from = c.from[0] - 0.2, till = c.to.x + 0.12, v = into(part(u, 0.06, 1)) * 0.6 + part(u, 0.06, 1) * 0.4, x = mix(from, till, v), high = (0.6 + 0.6 * c.power) * out(u * 4);
      // The furrow, heaped on both sides, and settling behind it.
      for (let i = 0; i < 15; i++) {
        const q = i / 14, at = mix(from, till, q), since = (v - q) * 3;
        if (since > 0) { const up = sin(min(1, since * 2.4) * Math.PI * 0.62) * (1 - 0.6 * clamp(since - 0.5)); c.pen.put("clod", at + 0.1 * rnd(i, 2), g + 0.02 + 0.1 * up, 0.34 + 0.2 * rnd(i, 4), 0.36 * up, 0, i % 3 ? EARTH : LOAM, 1, 0, rnd(i, 9), i % 2 ? 3 : 2.8); c.pen.put("dot", at, g + 0.3 * since, 0.09, 0.09, 0, EARTH, 0.9 * (1 - clamp(since)), 0); }
      }
      const blade = (wide: number, t: Tint, alpha: number, off: number) => c.pen.band(trail(12, (q) => [x + off + 0.24 * (1 - q) * high, g - 0.12 + q * high * 1.25]), (q) => wide * high * Math.sqrt(max(0, 1 - (1 - q) ** 4)) * (0.8 + 0.2 * q) * (q > 0.93 ? 0.75 : 1), t, () => alpha, "solid", 0.1);
      blade(0.31, C.night, 0.9, 0.03);
      blade(0.26, STEEL, 1, 0);
      blade(0.1, IRON, 0.8, -0.14 * high);
      blade(0.03, C.white, 0.9, -0.2 * high);
      blade(0.03, C.night, 0.5, 0.02 * high);
      c.pen.band([[x + 0.03, g + high * 1.1], [x + 0.12 * high, g + high * 2]], () => 0.055, EARTH, (q) => 1 - q, "solid", 0);
      splash(c, x + 0.1, 170, 0.6 + 0.3 * c.power, C.moon);
      scatter(c, "drop", [x + 0.1, g + 0.2], 60 + 200 * (u % 0.5), { n: 9, far: 0.6, size: 0.08, tint: EARTH, up: 2, fall: 4, add: 0, way: 0.9, spread: 1.1 });
      ripple(c, x, 200, 1);
    },
    land(c, ms) {
      const g = c.spots.ground, m = mark(c), p = ms / 820, x = c.to.x;
      slash(c, [m[0] + 0.1, m[1] - 0.1], 1.9 + 0.7 * c.power, 1.9, ms, C.white);
      slash(c, [m[0] + 0.02, m[1] - 0.16], 1.6 + 0.7 * c.power, 1.9, ms - 26, IRON);
      for (let i = 0; i < 9 && p < 1; i++) { const f = (i - 4) / 4, up = sin(min(1, p * 1.3) * Math.PI) ** 0.7; c.pen.put("clod", x + f * 0.75, g + 0.04 + 0.2 * up * (1 - f * f), 0.5, 0.55 * up * (1.1 - 0.7 * abs(f)), 0, i % 2 ? EARTH : LOAM, 1, 0, rnd(i, 9), 3); }
      scatter(c, "clod", [x, g + 0.2], ms, { n: 20, far: 1.2, size: 0.17, tint: EARTH, up: 3.4, fall: 7, add: 0, way: Math.PI / 2, spread: 2, life: 760 });
      scatter(c, "clod", [x, g + 0.2], ms, { n: 12, far: 0.9, size: 0.22, tint: LOAM, up: 2.9, fall: 7, add: 0, way: Math.PI / 2, spread: 2.4, life: 700, salt: 5 });
      splash(c, x + 0.3, ms, 0.7 + 0.6 * c.power, C.sea);
      struck(c, ms, 0.9 + 0.6 * c.power, IRON);
    },
    lasts: 950,
  },
  // A load of it over his shoulder: it hangs, and comes down on top of Pip.
  fills: {
    come(c, u) {
      const m: P = [c.to.x, c.to.y + 0.55 * c.to.size], v = u * 0.7 + into(u) * 0.3;
      for (let i = 0; i < 20; i++) {
        const q = clamp(v * 1.12 - 0.13 * rnd(i, 1)), p = over(c.from, m, q, 1.15 + 0.35 * rnd(i, 2)), size = (0.16 + 0.26 * rnd(i, 3)) * (0.7 + 0.5 * c.power);
        if (q > 0) c.pen.put("clod", p[0] + 0.34 * (rnd(i, 4) - 0.5) * (0.4 + q), p[1] + 0.3 * (rnd(i, 5) - 0.5), size, size * 0.85, u * 6 + i, i % 3 ? EARTH : LOAM, 1, 0, rnd(i, 9));
      }
      for (let i = 0; i < 7; i++) { const q = v - 0.07 * i; if (q > 0) { const p = over(c.from, m, q, 1.3); smoke(c, p[0], p[1], 0.5 + 0.5 * q, 0.6 * (1 - i / 8), i, i % 2 ? EARTH : LOAM); } }
      c.pen.put("dot", mix(c.from[0], c.to.x, v), c.spots.ground, 1.1 * v, 0.2, 0, C.night, 0.6 * v, 0);
    },
    land(c, ms) {
      const p = ms / 900, g = c.spots.ground, { x, y, size } = c.to, top = y + 0.45 * size;
      // What strikes his hat runs down him on both sides and lies round his feet.
      for (let i = 0; i < 22; i++) {
        const t = (ms - 14 * i) / 420, side = i % 2 ? 1 : -1, far = side * (0.2 + 0.5 * rnd(i, 3)) * size * 0.5;
        if (t > 0 && t < 1) c.pen.put("clod", x + far * out(t * 1.5), mix(top, g + 0.05, t * t) + 0.22 * sin(min(1, t * 2) * Math.PI) * rnd(i, 4), 0.14 + 0.16 * rnd(i, 5), 0.13 + 0.14 * rnd(i, 5), i + t * 5, i % 3 ? EARTH : LOAM, 1, 0, rnd(i, 9));
      }
      for (let i = 0; i < 9 && p < 1; i++) { const f = (i - 4) / 4, up = soft(p * 5) * (1 - soft(part(p, 0.45, 1))); c.pen.put("clod", x + f * 0.8, g + 0.02, 0.5, 0.62 * up * (1.1 - 0.7 * abs(f)), 0, i % 2 ? EARTH : LOAM, 1, 0, rnd(i, 9)); }
      for (let i = 0; i < 7 && p < 1; i++) { const f = (i - 3) / 3; smoke(c, x + f * (0.4 + 0.7 * out(p)), g + 0.15 + 0.4 * out(p) * (1 - abs(f) * 0.6), 0.7 + 0.7 * p, 0.7 * (1 - p), i, i % 2 ? EARTH : LOAM); }
      struck(c, ms, 0.8 + 0.4 * c.power, C.dust);
      ripple(c, x, ms, 1);
    },
    lasts: 1000,
  },
  // The passing-bell: each stroke of it crosses the water as a curve of brass, and hangs over Pip as a bell.
  knell: {
    come(c, u) {
      const bell: P = [c.from[0] + 1.02, c.from[1] + 0.52], m = mark(c), v = into(u) * 0.3 + u * 0.7, far = Math.hypot(m[0] - bell[0], m[1] - bell[1]), way = heading(bell, m);
      c.pen.put("burst", bell[0], bell[1] - 0.1, 1.5 * fade(u * 0.8), 1.5 * fade(u * 0.8), c.k * 0.7, BRASS, 0.8 * fade(u * 0.8));
      for (let i = 0; i < 4; i++) {
        const r = far * v - 0.24 * i;
        if (r > 0.1) c.pen.band(trail(18, (q) => { const a = way + (q - 0.5) * (1.5 - 0.62 * v); return [bell[0] + cos(a) * r, bell[1] + sin(a) * r]; }), (q) => (0.085 - 0.018 * i) * sin(q * Math.PI) ** 0.6, i ? BRASS : C.gold, (q) => (0.95 - 0.23 * i) * sin(q * Math.PI) ** 0.5);
      }
      const p = lerp(bell, m, v);
      shine(c, p, 1.5, 0.7, BRASS);
      ripple(c, p[0], 260, 0.5);
    },
    land(c, ms) {
      const m = mark(c), p = ms / 520, swing = (c.k % 2 ? -1 : 1) * 0.3 * Math.cos(p * 5) * (1 - p), size = 0.85 + 0.35 * c.power + 0.12 * out(p * 3), top: P = [m[0], m[1] + size * 0.95];
      if (p < 1) {
        const hung = (x: number, y: number): P => [top[0] + cos(swing) * x - sin(swing) * y, top[1] + sin(swing) * x + cos(swing) * y];
        const side = (s: number) => trail(16, (q) => hung(s * size * (0.12 + 0.36 * soft(q * 3) + 0.34 * max(0, q - 0.55) ** 1.5 * 3), -size * (0.05 + 1.25 * q)));
        for (const s of [-1, 1]) c.pen.band(side(s), () => 0.05, BRASS, (q) => fade(p) * min(1, 0.25 + q));
        c.pen.band(trail(12, (q) => hung(size * (q * 2 - 1) * 0.79, -size * (1.3 + 0.07 * sin(q * Math.PI)))), () => 0.07, C.white, () => fade(p));
        c.pen.put("orb", ...hung(-swing * 0.9, -size * 1.42), 0.26, 0.26, 0, BRASS, fade(p));
      }
      c.pen.put("ring", m[0], m[1], 1.2 + 1.6 * out(p), 1.2 + 1.6 * out(p), 0, BRASS, 0.8 * fade(p), 1, 0.1 + 0.3 * p);
      // It shakes the dust down.
      for (let i = 0; i < 8; i++) { const t = (ms - 30 * i) / 520; if (t > 0 && t < 1) c.pen.put("dot", m[0] + (rnd(i, c.k + 2) - 0.5) * 1.3, m[1] + 0.9 - 1.1 * t * t, 0.07, 0.07, 0, C.silk, 0.7 * (1 - t), 0.4); }
      struck(c, ms, 0.6 + 0.4 * c.power, BRASS);
    },
    lasts: 760,
  },
  // The sea itself, drawn up: it stands higher and higher on its way, smooth as glass, the moon's lane lying up its face.
  springs: {
    come(c, u) {
      const g = c.spots.ground, v = into(u) * 0.55 + u * 0.45, x = mix(c.from[0] - 0.4, c.to.x + 0.35, v), high = (0.7 + 1.5 * c.power) * out(u * 1.6);
      crest(c, x + 0.95, high * 0.6, 3, 0.75, SWELL, C.moon, -1, -1);
      crest(c, x, high, 3.2, 1.05, SWELL, C.foam, 3, -1);
      for (let i = 0; i < 9; i++) { const q = (i + 0.5) / 9, y = g + high * q * 0.86; c.pen.put("streak", x + 0.42 - 0.2 * q + 0.05 * sin(i * 2.7 + c.spots.time * 9), y, (0.5 - 0.3 * q) * (0.7 + 0.5 * rnd(i, 3)), 0.07, 0, C.pale, 0.75 * v); }
      // What it lets go of falls up.
      for (let i = 0; i < 12; i++) { const q = (u * 2.4 + rnd(i, 5)) % 1; c.pen.put("drop", x + 1.3 * (rnd(i, 6) - 0.35), g + high * 0.9 + 0.9 * q, 0.12, 0.06, 1.57, C.foam, 0.8 * (1 - q) * v); }
      shine(c, [x, g + high], 2.2, 0.8, C.moon);
      ripple(c, x, 240, 1);
    },
    land(c, ms) {
      const p = ms / 620, g = c.spots.ground, x = c.to.x;
      if (p < 1) crest(c, x + 0.1 - 1.3 * out(p), (0.7 + 1.5 * c.power) * (1 - soft(p)), 3.1, 1.05 * fade(p * 0.7), SWELL, C.foam, 3, -1);
      splash(c, x + (c.k % 2 ? 0.25 : -0.15), ms, 1.5 + 1.1 * c.power, C.moon);
      splash(c, x + (c.k % 2 ? -0.5 : 0.6), ms - 80, 0.9 + 0.8 * c.power, SWELL);
      for (let i = 0; i < 14; i++) { const t = (ms - 26 * i) / 700; if (t > 0 && t < 1) c.pen.put("drop", x + 1.9 * (rnd(i, c.k + 3) - 0.5), g + 0.3 + 2.4 * t * t + rnd(i, 4), 0.2, 0.085, 1.57, i % 3 ? C.foam : C.moon, 0.9 * (1 - t)); }
      struck(c, ms, 1 + 0.6 * c.power, C.moon);
    },
    lasts: 1100,
  },
  // It turns its face full on you, and that is all it does.
  coldface: {
    come(c, u) {
      const m = mark(c), a: P = [c.from[0] + 0.1, c.from[1] + 0.12], v = into(u) * 0.45 + u * 0.55, wide = (q: number) => (0.2 + 1.05 * q) * (0.35 + 0.65 * soft(u * 1.4));
      c.sky.dark = max(c.sky.dark, 0.62 * soft(u * 1.6));
      gather(c, a, part(u, 0, 0.5), 22, 2, C.moon);
      c.pen.put("orb", a[0], a[1], 1.1 * soft(u * 2), 1.1 * soft(u * 2), 0, C.moon, 0.7);
      if (v > 0.03) {
        const line = trail(12, (q) => lerp(a, m, q * v));
        c.pen.band(line, (q) => wide(q * v), C.deep, (q) => 0.5 * min(1, q * 5), "light", 1);
        c.pen.band(line, (q) => wide(q * v) * 0.6, C.moon, (q) => 0.62 * min(1, q * 5), "light", 1);
        c.pen.band(line, (q) => wide(q * v) * 0.2, C.white, (q) => 0.8 * min(1, q * 5), "light", 1);
        // The air in it freezes.
        for (let i = 0; i < 26; i++) { const q = rnd(i, 2) * v, p = lerp(a, m, q), off = (rnd(i, 3) - 0.5) * 1.7 * wide(q), glints = sin(c.spots.time * 21 + i * 2.1); c.pen.put(i % 4 ? "star" : "shard", p[0], p[1] + off, 0.2 + 0.16 * rnd(i, 4), 0.2 + 0.16 * rnd(i, 4), i, i % 3 ? C.white : C.moon, 0.5 + 0.5 * glints); }
        shine(c, lerp(a, m, v), 3, 1.3, C.moon);
        shine(c, a, 2.4, 1, C.moon);
      }
    },
    land(c, ms) {
      const m = mark(c), p = ms / 980, { x, y, size } = c.to, a: P = [c.from[0] + 0.1, c.from[1] + 0.12], g = c.spots.ground;
      c.sky.dark = max(c.sky.dark, 0.62 * (1 - soft(p * 1.3)));
      const line = trail(10, (q) => lerp(a, m, q)), holds = fade(ms / 420);
      c.pen.band(line, (q) => 0.2 + 1.05 * q, C.deep, () => 0.5 * holds, "light", 1);
      c.pen.band(line, (q) => (0.2 + 1.05 * q) * 0.55, C.moon, () => 0.75 * holds, "light", 1);
      // Rime runs out over the water from where he stands, and up round him in spines; then they break.
      const grown = out(ms / 170), gone = part(p, 0.42, 0.95);
      for (let i = 0; i < 15 && gone < 1; i++) {
        const f = (i - 7) / 7, h = size * (0.34 + 0.5 * rnd(i, 7)) * (1.15 - 0.7 * abs(f)) * grown, lean = f * 0.75, foot: P = [x + f * 0.62 * size, g - 0.04], tip: P = [foot[0] + sin(lean) * h, foot[1] + cos(lean) * h];
        c.pen.band([foot, lerp(foot, tip, 0.5), tip], (q) => 0.13 * (1 - q * 0.96) * (0.7 + 0.6 * rnd(i, 8)), i % 2 ? C.moon : C.pale, (q) => (0.62 + 0.3 * q) * (1 - gone), "solid", 0.35);
        c.pen.band([foot, tip], (q) => 0.03 * (1 - q), C.white, () => 0.9 * (1 - gone), "light", 0.8);
      }
      c.pen.put("ring", x, y, 1.4 + 2.6 * out(p * 1.6), 1.4 + 2.6 * out(p * 1.6), 0, C.pale, 0.9 * fade(p * 1.2), 1, 0.2);
      scatter(c, "shard", [x, g + 0.5 * size], ms - 400, { n: 26, far: 1.5, size: 0.17, tint: C.moon, up: 1.3, fall: 4.4, life: 640, add: 0.4 });
      scatter(c, "star", m, ms, { n: 18, far: 1.5, size: 0.22, tint: C.white, up: 0.5, fall: 0.4, life: 900 });
      burst(c, m, ms, 1.5 + 0.7 * c.power, C.moon);
      shine(c, m, 3.6, 1.8 * fade(ms / 620), C.moon);
      struck(c, ms, 1.1 + 0.6 * c.power, C.moon);
      ripple(c, x, ms, 1);
    },
    lasts: 1100,
  },
  // What is left of it, thrown: a sickle, its bright edge forward.
  sickle: {
    come(c, u) {
      const m = mark(c), v = into(u) * 0.6 + u * 0.4, p = over([c.from[0] - 0.1, c.from[1] + 0.2], m, v, 0.5), size = 0.95 + 0.5 * c.power, turn = Math.PI + 0.5 - 1.1 * v;
      c.sky.dark = max(c.sky.dark, 0.4 * soft(u * 1.5));
      moonblade(c, p, size, turn, 1);
      for (let i = 1; i < 5; i++) { const q = over([c.from[0] - 0.1, c.from[1] + 0.2], m, max(0, v - 0.06 * i), 0.5); moonblade(c, q, size, turn + 0.09 * i, 0.3 - 0.06 * i); }
      shine(c, p, 1.9, 0.9, C.moon);
      ripple(c, p[0], 260, 0.5);
    },
    land(c, ms) {
      const m = mark(c), p = ms / 520;
      c.sky.dark = max(c.sky.dark, 0.4 * (1 - soft(p)));
      if (p < 0.6) moonblade(c, [m[0] - 0.9 * out(p * 2), m[1] - 0.25 * out(p * 2)], 1.1 + 0.5 * c.power, Math.PI - 0.6 - 0.9 * out(p * 2), 1 - p / 0.6);
      slash(c, m, 2 + 0.7 * c.power, 2.5, ms, C.white);
      slash(c, [m[0] + 0.1, m[1] - 0.12], 1.7 + 0.6 * c.power, 2.5, ms - 34, C.moon);
      scatter(c, "shard", m, ms, { n: 14, far: 1.1, size: 0.13, tint: C.moon, up: 1, fall: 3.4, life: 600, add: 0.6 });
      for (let i = 0; i < 5 && p < 1; i++) smoke(c, m[0] + (i - 2) * 0.28, m[1] - 0.2 + 0.5 * p, 0.8 + 0.6 * p, 0.6 * (1 - p), i, SHADOW);
      struck(c, ms, 0.9 + 0.5 * c.power, C.moon);
    },
    lasts: 850,
  },
  // Its other side has never had a light on it. What lies in the hollow there comes over the water in lumps.
  farside: {
    come(c, u) {
      const from: P = [c.from[0] + 0.35, c.from[1] + 0.1];
      c.sky.dark = max(c.sky.dark, 0.7 * soft(u * 1.5));
      for (let i = 0; i < 6; i++) smoke(c, from[0] + 0.5 * cos(i + u * 5), from[1] + 0.4 * sin(i * 1.7 + u * 4), 1.1 * soft(u * 2), 0.85, i, SHADOW);
      for (let i = 0; i < 13; i++) {
        const to: P = [c.to.x + 1.1 * (rnd(i, 2) - 0.5), c.to.y + 0.9 * (rnd(i, 3) - 0.45) * c.to.size], q = clamp(u * 1.3 - 0.3 * rnd(i, 4)), v = into(q) * 0.5 + q * 0.5, lift = 0.5 + 1.1 * rnd(i, 5), p = over(from, to, v, lift), size = 0.24 + 0.34 * rnd(i, 6);
        if (q <= 0) continue;
        c.pen.band(trail(7, (w) => over(from, to, max(0, v - 0.16 * (1 - w)), lift)), (w) => size * 0.42 * w, SHADOW, (w) => 0.8 * w, "smoke", 0);
        c.pen.put("clod", p[0], p[1], size, size * 0.92, u * 7 + i, i % 3 ? SHADOW : VIOLET, 1, 0, rnd(i, 9));
        c.pen.put("ring", p[0], p[1], size * 1.02, size * 0.95, 0, eyes(c), 0.5, 1, 0.12);
      }
      shine(c, over(from, mark(c), u, 0.9), 1.4, 0.5, eyes(c));
    },
    land(c, ms) {
      const p = ms / 860, m = mark(c), g = c.spots.ground;
      c.sky.dark = max(c.sky.dark, 0.7 * (1 - soft(p)));
      for (let i = 0; i < 13; i++) { const t = (ms - 18 * i) / 420, x = c.to.x + 1.1 * (rnd(i, 2) - 0.5), y = c.to.y + 0.9 * (rnd(i, 3) - 0.45) * c.to.size; if (t > 0 && t < 1) { c.pen.put("clod", x + (rnd(i, 8) - 0.6) * 0.8 * t, mix(y, g, t * t), (0.3 + 0.24 * rnd(i, 6)) * (1 - 0.5 * t), 0.3 * (1 - 0.5 * t), i + t * 6, i % 3 ? SHADOW : VIOLET, 1, 0, rnd(i, 9)); c.pen.put("ring", x, y, 0.3 + 1.1 * out(t), 0.3 + 1.1 * out(t), 0, eyes(c), 0.55 * (1 - t), 1, 0.1); } }
      for (let i = 0; i < 8 && p < 1; i++) { const a = i * 0.8 + p * 2; smoke(c, m[0] + cos(a) * (0.4 + 0.5 * p), m[1] + sin(a) * 0.45 + 0.3 * p, 1 + 0.6 * p, 0.85 * (1 - p), i, SHADOW); }
      struck(c, ms, 1 + 0.6 * c.power, eyes(c));
      splash(c, c.to.x + 0.1, ms - 40, 0.8 + 0.6 * c.power, VIOLET);
    },
    lasts: 950,
  },
};
/** The last of a moon, `turn` the way its edge looks. */
function moonblade(c: Cut, [x, y]: P, size: number, turn: number, alpha: number) {
  const on = (a: number, r: number, back: number): P => { const px = cos(a) * r - back, py = sin(a) * r; return [x + px * cos(turn) - py * sin(turn), y + px * sin(turn) + py * cos(turn)]; };
  const edge = trail(24, (q) => on((q - 0.5) * 2.7, size * 0.62, 0.34 * size));
  c.pen.band(edge, (q) => size * 0.34 * sin(q * Math.PI) ** 0.8, C.deep, () => 0.4 * alpha, "light", 1);
  c.pen.sheet(trail(24, (q) => on((q - 0.5) * 2.7, size * (0.62 - 0.2 * sin(q * Math.PI)), 0.34 * size)), edge, C.moon, () => alpha, "solid", 0.2);
  c.pen.band(edge, (q) => 0.045 * size * sin(q * Math.PI) ** 0.5, C.white, () => alpha, "light", 0.9);
}
const SWELL = tint("#24598c"), SILT = tint("#1f3f4b"), SILT_LIT = tint("#7fa9b4"), BONE = tint("#efe6d2"), HAIR = tint("#dcebf2"), WAX = tint("#f3d9a0"), SOOT = tint("#77739a"), EARTH = tint("#a8653f"), LOAM = tint("#6b3f3a"), STEEL = tint("#6f83a6"), BRASS = tint("#ffb54a"), SHADOW = tint("#221a44"), VIOLET = tint("#5a4a9a");
/** A place on Grey Whiskers, out from its middle by so much of its size. */
const upon = (c: Cut, dx: number, dy: number): P => { const size = c.spots.list.find((s) => s.foe && s.x === c.from[0])?.size ?? 2.1; return [c.from[0] + dx * size, c.from[1] + dy * size]; };
/** Grey Whiskers' long whisker, `v` of the way to Pip, from over and from under by turns; its end curls till it is there. */
function whisker(c: Cut, v: number, alpha: number) {
  if (v <= 0.02) return;
  const way = c.k % 2 ? -1 : 1, a = upon(c, -0.7, -0.36), m = mark(c), curl = 1 - v;
  const line = trail(28, (q): P => {
    const p = over(a, [m[0] - 0.25, m[1]], v * q, way * (0.35 + 0.55 * v)), t = max(0, q - 0.55) / 0.45, r = 0.42 * curl * t, w = t * 4.6;
    return [p[0] + r * sin(w), p[1] + way * r * (1 - cos(w)) + 0.035 * sin(q * 9 - c.spots.time * 14)];
  });
  const thick = (q: number) => 0.075 * (1 - 0.84 * q) * min(1, 0.5 + q * 6) + 0.012;
  c.pen.band(line, (q) => thick(q) + 0.024, C.night, () => 0.75 * alpha, "solid", 0);
  c.pen.band(line, thick, HAIR, () => alpha, "solid", 0);
  c.pen.band(line, (q) => 0.45 * thick(q), C.foam, (q) => alpha * (0.2 + 0.8 * q), "light", 0.4);
}
/** The barbed spine of its fin, its point at `p`. */
function thorn(c: Cut, p: P, turn: number, alpha: number) {
  if (alpha < 0.02) return;
  const along = (d: number, side = 0): P => [p[0] - cos(turn) * d - sin(turn) * side, p[1] - sin(turn) * d + cos(turn) * side];
  // Thickest a third of the way along, and lost at its root in the fog it came out of.
  const line = trail(14, (q) => along(1.6 * (1 - q), 0.2 * (1 - q) ** 2)), thick = (q: number) => 0.115 * (1 - q) ** 0.8 * min(1, 0.45 + 2 * q) + 0.012, seen = (q: number) => alpha * min(1, q * 4);
  c.pen.band(line, (q) => thick(q) + 0.024, C.night, (q) => 0.8 * seen(q), "solid", 0);
  for (let i = 0; i < 4; i++) c.pen.band([along(0.24 + i * 0.22, 0.02), along(0.33 + i * 0.22, 0.1), along(0.47 + i * 0.22, 0.14)], (q) => 0.06 * (1 - q) + 0.005, BONE, () => alpha, "solid", 0);
  c.pen.band(line, thick, BONE, seen, "solid", 0);
  c.pen.band(line, (q) => 0.4 * thick(q), C.foam, (q) => alpha * q * q, "light", 0.5);
}
/** A note of light, its head at `p`; `two`: a pair under one bar. */
function note(c: Cut, [x, y]: P, size: number, turn: number, alpha: number, t: Tint, two = false) {
  if (alpha < 0.02) return;
  const from = (dx: number, dy: number): P => [x + (cos(turn) * dx - sin(turn) * dy) * size, y + (sin(turn) * dx + cos(turn) * dy) * size];
  for (const side of two ? [0, 0.52] : [0]) {
    const head = from(side, side * 0.16);
    c.pen.put("orb", head[0], head[1], 0.62 * size, 0.46 * size, turn + 0.4, t, alpha, 0.5);
    c.pen.band([from(side + 0.17, side * 0.16), from(side + 0.18, 0.36 + side * 0.16), from(side + 0.18, 0.72 + side * 0.16)], () => 0.035 * size, t, () => alpha, "solid", 0.6);
  }
  c.pen.band(trail(9, (u) => (two ? from(0.16 + 0.55 * u, 0.7 + 0.17 * u) : from(0.19 + 0.3 * sin(u * 2.3), 0.72 - 0.42 * u))), (u) => (two ? 0.06 : 0.07 * (1 - 0.8 * u)) * size, t, () => alpha, "solid", 0.6);
}
/** The Abbot's crook of light, grown `long` of the way to Pip out of where he stands and `down` of its way over onto him. */
function crozier(c: Cut, long: number, down: number, alpha: number) {
  if (alpha < 0.02) return;
  const foot: P = [c.from[0] - 0.75, c.spots.ground + 0.25], m = at(c.to), far = Math.hypot(m[0] - foot[0], m[1] + 0.35 - foot[1]) * mix(0.55, 1, long), a = mix(Math.PI * 0.46, heading(foot, [m[0], m[1] + 0.35]) + (m[1] + 0.35 < foot[1] ? TAU : 0), down), r = 0.62;
  const on = (d: number, side: number): P => [foot[0] + cos(a) * d - sin(a) * side, foot[1] + sin(a) * d + cos(a) * side];
  // From the top of its staff it curls over to the side it falls to.
  const curl = (u: number): P => { const w = Math.PI - u * TAU * 1.25, k = r * mix(1, 0.2, u ** 0.8); return on(far - r * 0.5 + k * sin(w), r + k * cos(w)); };
  c.pen.band(trail(14, (u) => on(u * (far - r * 0.5), 0)), (u) => 0.05 + 0.05 * u, C.gold, (u) => alpha * (0.25 + 0.75 * u), "light", 0.7);
  c.pen.band(trail(26, curl), (u) => 0.12 * (1 - 0.55 * u), C.gold, () => alpha, "light", 0.7);
  for (let i = 1; i < 4; i++) { const p = on(far * (0.3 + 0.18 * i), 0); c.pen.put("orb", p[0], p[1], 0.24, 0.24, 0, C.warm, alpha, 0.5); }
  const gem = on(far - r * 0.5, r);
  c.pen.put("star", gem[0], gem[1], 0.9, 0.9, 0, C.white, alpha);
  shine(c, gem, 1.8, 0.8 * alpha, C.gold);
  if (down > 0 && down < 1) for (let i = 1; i < 5; i++) { const b = mix(Math.PI * 0.46, a, 1 - 0.09 * i * down); c.pen.put("streak", foot[0] + cos(b) * far, foot[1] + sin(b) * far, 1.1, 0.1, b + Math.PI / 2, C.gold, 0.5 * alpha * down * (1 - i / 5)); }
}
/** A key of light, its bow at `p` and its bit at the end `turn` points to; `flat`: how much of the bit is seen, for one that turns in a lock. */
function key(c: Cut, [x, y]: P, size: number, turn: number, alpha: number, t: Tint, flat = 1) {
  if (alpha < 0.02) return;
  const along = (d: number, side = 0): P => [x + (cos(turn) * d - sin(turn) * side) * size, y + (sin(turn) * d + cos(turn) * side) * size];
  c.pen.put("ring", x, y, 0.5 * size, 0.5 * size, 0, t, alpha, 0.7, 0.62);
  c.pen.band([along(0.24), along(0.6), along(1)], () => 0.075 * size, t, () => alpha, "light", 0.7);
  for (const d of [0.74, 0.94]) c.pen.band([along(d), along(d, 0.13 * flat), along(d, 0.26 * flat)], () => 0.085 * size, C.white, () => alpha, "light", 0.7);
}
/** Three ribs to a side, bowed about whom they close on, `open` in glass units. */
function cage(c: Cut, open: number, alpha: number) {
  const { x, y, size } = c.to, g = c.spots.ground - 0.1, high = size * 0.98;
  for (const side of [-1, 1]) for (let i = 0; i < 3; i++) {
    const wide = size * (0.46 + 0.1 * i) + open * (1 + 0.25 * i), lean = 0.16 * (i - 1), line = trail(14, (u) => { const a = -0.5 + u * 1.95; return [x + lean + side * wide * cos(a), mix(g, y, 0.4) + high * 0.72 * sin(a) + 0.35 * open * u]; });
    c.pen.band(line, (u) => 0.135 * (1 - 0.72 * u), C.silk, () => alpha * (0.92 - 0.16 * i), "solid", 0.12, 1.4 + 0.2 * i);
    c.pen.band(line, (u) => 0.05 * (1 - 0.7 * u), C.white, () => 0.5 * alpha, "light", 1, 1.5 + 0.2 * i);
  }
}
/** The Verger's door of light about whom it closes on, each leaf `open` in radians. */
function leaves(c: Cut, open: number, alpha: number) {
  const g = c.spots.ground - 0.05, wide = c.to.size * 0.62, high = c.to.size * 1.5, t = eyes(c);
  for (const side of [-1, 1]) {
    // Opening toward you, a leaf comes nearer at its free edge, and so stands taller there.
    const reach = cos(open), near = 1 + 0.16 * sin(open), hinge = c.to.x + side * wide, top = (u: number) => high * (0.6 + 0.4 * Math.sqrt((4 - (2 - u) ** 2) / 3));
    const x = (u: number) => hinge - side * wide * u * reach, grow = (u: number) => mix(1, near, u);
    c.pen.sheet(trail(9, (u) => [x(u), g - 0.1 * (grow(u) - 1)]), trail(9, (u) => [x(u), g + top(u) * grow(u)]), shade(c), () => alpha * 0.8, "solid", 0, 2.6);
    c.pen.sheet(trail(9, (u) => [x(u), g]), trail(9, (u) => [x(u), g + top(u) * grow(u)]), t, (u) => alpha * (0.16 + 0.2 * u), "light", 1, 2.7);
    c.pen.band(trail(9, (u) => [x(u), g + top(u) * grow(u)]), () => 0.07, C.gold, () => alpha, "light", 0.8);
    c.pen.band([[x(1), g], [x(1), g + top(1) * near * 0.5], [x(1), g + top(1) * near]], () => 0.06, t, () => alpha, "light", 1);
    for (const h of [0.2, 0.52]) c.pen.band([0, 0.4, 0.8].map((u): P => [x(u), g + high * h * grow(u)]), (u) => 0.09 * (1 - 0.6 * u), C.warm, () => alpha * 0.9, "light", 0.6);
  }
}
/** A bolt of brass, as thick at its head as along its length, from `a` to its head at `b`. */
function bar(c: Cut, a: P, b: P, alpha: number) {
  const far = (u: number) => alpha * clamp(u * 2.5), line = (y: number): P[] => [[a[0], a[1] + y], [mix(a[0], b[0], 0.5), mix(a[1], b[1], 0.5) + y], [b[0], b[1] + y]];
  c.pen.band(line(0), () => 0.125, shade(c), far, "solid", 0, 2.6);
  c.pen.band(line(0), () => 0.09, tint("#b87732"), far, "solid", 0, 2.7);
  c.pen.band(line(0.035), () => 0.035, tint("#ffd98a"), far, "solid", 0, 2.8);
  // The collar behind its head, as on the bolts of his door.
  for (const back of [0, 0.42]) if (Math.abs(b[0] - a[0]) > back + 0.1) c.pen.band([[b[0] + back + 0.07, b[1]], [b[0] + back - 0.07, b[1]]], () => 0.16, back ? tint("#8a5524") : C.gold, () => alpha, "solid", 0, 2.9);
  shine(c, b, 1, 0.4 * alpha, C.warm);
}
const HIDE = tint("#8d4688"), PALE_HIDE = tint("#ffc9e2");
/** One long arm out of the dark, `v` of the way to Pip, its end still curled till it is there. */
function arm(c: Cut, i: number, v: number, alpha: number) {
  if (v <= 0.02) return;
  const a: P = [c.from[0] - 0.75, c.from[1] - 0.2 + 0.14 * (i - 1)], m = mark(c), b: P = [m[0] - 0.12 * i, m[1] + 0.3 * (i - 1)], lift = (i - 1) * 0.55 + 0.5 * (rnd(c.k, 6) - 0.5), curl = 1 - v;
  const line = trail(26, (q): P => {
    const p = over(a, b, v * q, lift * (0.4 + 0.6 * v)), t = max(0, q - 0.62) / 0.38, r = 0.34 * curl * t, w = t * 5.2;
    return [p[0] + r * sin(w), p[1] + r * (1 - cos(w)) * (i === 0 ? -1 : 1) + 0.05 * sin(q * 11 + c.spots.time * 9 + i)];
  });
  // Skin and not light: dark at its edge, ringed, paler to the tip.
  const thick = (q: number) => 0.115 * (1 - 0.8 * q) + 0.012;
  c.pen.band(line, (q) => thick(q) + 0.03, C.night, () => 0.8 * alpha, "solid", 0);
  c.pen.band(line, (q) => thick(q) * (1 + 0.12 * sin(q * 60)), HIDE, () => alpha, "solid", 0);
  c.pen.band(line, (q) => thick(q) * (0.5 + 0.2 * sin(q * 60)), PALE_HIDE, (q) => alpha * (0.35 + 0.65 * q), "light", 0.1);
}
/** A horseshoe, struck in brass on the air. */
function shoe(c: Cut, [x, y]: P, size: number, turn: number, ms: number) {
  const p = ms / 460;
  if (p < 0 || p >= 1) return;
  const s = size * (1.25 - 0.25 * out(p * 3)), round = trail(18, (q) => { const a = mix(-0.32, Math.PI + 0.32, q), px = s * 0.5 * cos(a), py = s * 0.62 * sin(a) - 0.16 * s; return [x + px * cos(turn) - py * sin(turn), y + px * sin(turn) + py * cos(turn)]; });
  c.pen.band(round, () => 0.2 * s, C.warm, () => 0.5 * fade(p), "light", 0.4);
  c.pen.band(round, () => 0.11 * s, C.gold, () => fade(p * 0.9), "light", 1);
}
/** A lock of foam, `v` of the way from a to b, curled at its end till it is there. */
function tress(c: Cut, a: P, b: P, v: number, i: number, alpha: number) {
  if (v <= 0.02 || alpha <= 0) return;
  const lift = 0.75 * (rnd(i, 31) - 0.3), tail = max(0, v - 0.6), curl = 0.3 * (1 - 0.7 * v);
  const line = trail(20, (q): P => { const p = over(a, b, mix(tail, into(v) * 0.4 + v * 0.6, q), lift), t = max(0, q - 0.6) / 0.4, w = t * 4.6; return [p[0] + curl * t * sin(w), p[1] + curl * t * (1 - cos(w)) * (i % 2 ? 1 : -1) + 0.12 * (i / 5 - 0.5)]; });
  const thick = (q: number) => 0.13 * sin(Math.PI * min(1, 0.1 + q * 0.86)) ** 0.8;
  c.pen.band(line, (q) => 1.5 * thick(q), C.sea, () => 0.4 * alpha, "solid", 0);
  c.pen.band(line, thick, C.foam, (q) => alpha * (0.4 + 0.6 * q), "solid", 0.1);
}
/** Feathers off a wing, white and dark, that come down slower than anything else does. */
function plumes(c: Cut, [x, y]: P, ms: number, n: number, way: number) {
  for (let i = 0; i < n; i++) {
    const p = ms / (900 + 260 * rnd(i, 41 + c.k));
    if (p < 0 || p >= 1) continue;
    const a = way * (0.2 + 1.3 * rnd(i, 42 + c.k)) + Math.PI / 2, far = (0.5 + 0.8 * rnd(i, 43 + c.k)) * out(p * 1.6), sways = sin(p * 9 + i * 2), px = x + cos(a) * far + 0.12 * sways, py = y + sin(a) * far - 0.9 * p * p, turn = 0.9 * sways + i, long = 0.13 + 0.09 * rnd(i, 44);
    c.pen.band(trail(6, (q) => { const u = (q - 0.5) * 2 * long, bow = 0.05 * (1 - 4 * (q - 0.5) ** 2); return [px + u * cos(turn) - bow * sin(turn), py + u * sin(turn) + bow * cos(turn)]; }), (q) => 0.075 * sin(Math.PI * min(1, q * 0.9 + 0.08)), i % 3 === 2 ? C.night : C.white, () => min(1, 3 * (1 - p)), "solid", 0);
  }
}
/** A breath of wind seen side on: three bowed lines, the middle one ahead. */
function gale(c: Cut, [x, y]: P, size: number, alpha: number, t: Tint) {
  for (let i = 0; i < 3; i++) c.pen.band(trail(14, (q) => { const f = q * 2 - 1; return [x - size * (0.36 * (1 - f * f) - 0.14 * i), y + f * size * (0.86 - 0.16 * i)]; }), (q) => (0.075 - 0.018 * i) * size * sin(Math.PI * q), t, (q) => alpha * (0.85 - 0.2 * i) * sin(Math.PI * q) ** 0.5);
}
/** A foe that braces: a shell of its own light. */
function own(c: Cut, ms: number, t: Tint) {
  const p = ms / 620, [x, y] = c.from;
  c.pen.put("bubble", x, y, 1.9 * (0.8 + 0.25 * out(p)), 1.9 * (0.8 + 0.25 * out(p)), 0, t, fade(p), 0.9, p);
  for (let i = 0; i < 5; i++) { const a = (i / 4 - 0.5) * 2 + Math.PI; c.pen.put("pane", x + cos(a) * 0.9, y + sin(a) * 0.8, 0.28, 0.42, a, t, 0.8 * fade(p), 0.6, p * 1.4); }
}

export { at as middle, front, mark, wedge, flames, smoke, splash, moth, slash, pane, drip, burning };
