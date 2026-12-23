// How each weapon of theirs strikes: a small piece of theatre of its own, 0.4 to 0.9 seconds. Nothing quick gets through a shield, so nothing is shot: the ship comes in, does its thing to that rib, and backs
// off to its place (asked for by the lead, 2026-12-23). A weapon is one entry here; who has which is in client/weapons.ts. Their outlines are those of the nine
// that were modelled, and their metal is that of the hull they belong to (metal.ts).
import type { Weapon } from "../weapons.ts";
import type { Metal } from "./metal.ts";

export type G = CanvasRenderingContext2D;
export type P = readonly [number, number];
export type Shape = readonly P[];
/** How things stand at one moment of a blow. */
export type Pose = {
  /** How far the ship has come in: 0 its own place, 1 where it strikes from; less than 0: it draws back. */ readonly near: number;
  /** How far the ship is along her from where it strikes, in points. */ readonly aside?: number;
  /** How far the weapon is raised or has swung, in radians. */ readonly turn?: number;
  /** How far it stands open, or is lifted, 1 to 0; `late`: its other half. */ readonly open?: number; readonly late?: number;
  /** How far it is out, 0 drawn back to 1, and a little more where it goes in. */ readonly out?: number;
  /** It is at work, 0 to 1. */ readonly bite?: number;
  /** Sent out by a ship that stays where it is: how far back that is, in points. */ readonly long?: number;
};
/** Places are in points from where it strikes, x along her, y down and into her; the ship comes from above, its bow to the left. Seconds are from the moment the blow falls: before that they are less than 0. */
export type Blow = {
  /** How long it takes to come, stays in, and goes home. `stays` is heard too: client/sound has the same numbers. */
  readonly sets: number; readonly stays: number; readonly home: number;
  /** Where the bow of the ship is as it strikes: the weapon is made fast there. */ readonly stand: P;
  /** It lies along the ship from bow to stern, and this far behind its point it is made fast: `stand` is not asked. */ readonly along?: number;
  /** Too large to be held ready as it is: until it comes it lies folded under the hull, turned so far from where the bow points, in radians. */ readonly folds?: number;
  /** How far the ship turns its bow to where it goes, in radians at most. */ readonly turns: number;
  /** Half how wide it is, for the hole it makes in her shield. */ readonly wide: number;
  /** Before it comes and after it has gone home this is how it is held: drawn back, for all to see, from the turn before. */
  pose(t: number): Pose;
  draw(g: G, p: Pose, now: number, m: Metal): void;
  /** `ship`: the ship itself is the weapon, and only one that cannot move sends something out. `flies`: it leaves the ship and creeps in by itself. */ readonly by?: "ship" | "flies";
  /** Its mark beside the number: outlines in a square of 24 round the middle. */ readonly mark: readonly Shape[];
};

const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
const up = (a: number, b: number, t: number): number => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Slowly first, then all its weight. */
const fall = (a: number, b: number, t: number, weight = 2.4): number => clamp((t - a) / (b - a)) ** weight;
/** It comes, stands there, and goes home. */
const comes = (t: number, sets: number, stays: number, home: number): number => (t < 0 ? up(-sets, -sets * 0.36, t) : 1 - up(stays, stays + home, t));

const trace = (g: G, pts: Shape): void => { g.beginPath(); pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); };
/** A shape cut out of the metal of its ship, `worn` darker than that is; the light stands at the upper left of the page, however the shape is turned, and catches its edge and a narrow bevel behind that. */
export function form(g: G, m: Metal, pts: Shape, worn = 0.34): void {
  const q = g.getTransform(), k = 1 / (q.a * q.d - q.b * q.c || 1), l = 1.3 * Math.min(2, Math.sqrt(Math.abs(q.a * q.d - q.b * q.c))) + 0.4, x = (q.d - q.c) * l * k, y = (q.a - q.b) * l * k;
  const fill = (style: string | CanvasPattern): void => { trace(g, pts); g.closePath(); g.fillStyle = style; g.fill(); };
  g.save(); trace(g, pts); g.closePath(); g.lineWidth = 2.4; g.strokeStyle = "rgba(4,6,9,.8)"; g.stroke(); fill("#d3dde4"); g.clip(); g.translate(x, y); fill(m ?? "#1b2127"); fill(`rgba(8,11,15,${worn})`); g.translate(2.6 * x, 2.6 * y); fill("rgba(5,7,10,.36)"); g.restore();
}
export const hole = (g: G, pts: Shape): void => { trace(g, pts); g.closePath(); g.fillStyle = "rgba(3,5,7,.92)"; g.fill(); };
/** The edge that does it. */
export const edge = (g: G, pts: Shape, wide = 2.2): void => { g.lineCap = "round"; g.lineJoin = "round"; for (const [w, c] of [[wide * 2.6, "rgba(214,230,242,.16)"], [wide, "#e4edf3"]] as const) { trace(g, pts); g.lineWidth = w; g.strokeStyle = c; g.stroke(); } };
export const box = (x: number, y: number, w: number, h: number): Shape => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const wheel = (r: number, n = 26, x = 0, y = 0, turn = 0): Shape => Array.from({ length: n }, (_, i): P => { const a = turn + (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
const flip = (pts: Shape): Shape => pts.map(([x, y]) => [-x, y] as const);
export const turned = (pts: Shape, a: number, x = 0, y = 0): Shape => { const c = Math.cos(a), s = Math.sin(a); return pts.map(([u, v]) => [x + c * u - s * v, y + s * u + c * v] as const); };
/** The models lie with the end that works to the left and up is up, a unit about ten metres: here that end points down, `k` points a unit, and `x0` of them is where it strikes. */
const laid = (k: number, x0: number, pts: Shape): Shape => pts.map(([x, z]) => [z * k, (x0 - x) * k] as const);
/** A round one, by its outline from the end that works. */
const round = (k: number, x0: number, half: Shape): Shape => laid(k, x0, [...half, ...half.toReversed().map(([x, r]) => [x, -r] as const)]);
/** What flies off where iron works in iron and bone: new lines thirty times a second. */
function sparks(g: G, how: number, way: number, now: number): void {
  if (how <= 0) return; const n = Math.floor(now * 30), rnd = (i: number): number => { const s = Math.sin((n * 7 + i) * 12.9898) * 43758.5453; return s - Math.floor(s); }; g.save(); g.lineCap = "round";
  for (let i = 0; i < 11; i++) { const a = way + (rnd(i) - 0.5) * 1.1, far = (16 + 62 * rnd(i + 40) ** 2) * how, was = far * (0.35 + 0.4 * rnd(i + 80)); g.strokeStyle = i % 3 === 0 ? "#fff0d8" : "#ffab6b"; g.lineWidth = how * (0.7 + 1.4 * rnd(i + 160)); trace(g, [[Math.cos(a) * was, Math.sin(a) * was], [Math.cos(a) * far, Math.sin(a) * far]]); g.stroke(); }
  g.restore();
}

/** Twenty-two swept teeth; some have broken off. */
const TEETH: Shape = Array.from({ length: 88 }, (_, i): P => { const tooth = Math.floor(i / 4), u = [0, 0.45, 0.85, 0.97][i % 4] as number, a = ((tooth + u) / 22) * Math.PI * 2, r = 7.6 - 1.75 * (1 - u) ** 1.25, k = Math.min(r, 7.6 - ({ 4: 1.1, 11: 0.6, 12: 1.2, 17: 0.8 }[tooth] ?? 0)) * 6.4; return [Math.cos(a) * k, Math.sin(a) * k]; });
const SLOTS = Array.from({ length: 7 }, (_, i): Shape => turned([[23, -1.6], [33, 1.6], [33, 3.4], [22, 0.2]], (i / 7) * Math.PI * 2));
const SAW = { y: -34, arm: turned([[-10, -9], [8, -12], [68, -1], [68, 30], [6, 11], [-10, 9]], -0.86, 0, -34), foot: turned(box(66, -13, 13, 54), -0.86, 0, -34) };
/** The beam lies level as it strikes, its pivot at 0. */
const HAMMER = {
  beam: [[-86, -8], [0, -12], [72, -9], [72, 9], [0, 12], [-86, 8]], heavy: [[62, -29], [78, -31], [94, -24], [106, -8], [107, 8], [96, 23], [78, 31], [62, 29]],
  head: [[-119, -50], [-73, -50], [-74, -34], [-78, -28], [-74, -22], [-74, 22], [-78, 28], [-74, 34], [-73, 50], [-119, 50], [-118, 34], [-114, 28], [-118, 22], [-118, -22], [-114, -28], [-118, -34]], face: [[-119, 41], [-119, 50], [-73, 50], [-73, 41]],
  foot: turned([[-9, 0], [9, 0], [44, 82], [56, 84], [56, 100], [-56, 100], [-56, 84], [-44, 82]], -2.3), gap: turned([[0, 26], [24, 80], [-24, 80]], -2.3),
} as const satisfies Readonly<Record<string, Shape>>;
const BEAK = 7.6, RAM = {
  beak: laid(BEAK, -13.2, [[-13.2, -2.9], [-13.2, -1.5], [-9.4, 0.3], [-6.9, 2.6], [-6, 4.4], [-4.4, 4.4], [-4.1, 3.3], [-2.9, 3], [-2.9, -3], [-4.1, -3.3], [-4.4, -4.6], [-7.4, -4.6], [-12.7, -3.3]]), neck: (long: number): Shape => laid(BEAK, -13.2, [[-3, 2], [long, 2], [long, -2], [-3, -2]]),
  rail: (long: number, side: number): Shape => laid(BEAK, -13.2, [[-2.6, side * 3 + 0.5], [long, side * 3 + 0.5], [long, side * 3 - 0.5], [-2.6, side * 3 - 0.5]]), edge: laid(BEAK, -13.2, [[-9.4, 0.3], [-13.2, -1.5], [-13.2, -2.9], [-12.7, -3.3]]),
};
const PRESS = {
  frame: laid(8.6, -4.4, [[-6.6, 9.6], [8.6, 9.6], [8.6, -9.6], [-6.6, -9.6], [-6.6, -7.6], [4, -7], [5.2, -6], [5.2, 6], [4, 7], [-6.6, 7.6]]),
  block: (off: number): Shape => laid(8.6, -4.4, [[-6.7, 0.2 + off], [1.9, 0.2 + off], [1.7, 1.2 + off], [1.7, 3.8 + off], [-6.4, 3.8 + off], [-6.4, 1.2 + off]]), rod: (x: number, off: number): Shape => laid(8.6, -4.4, [[x - 0.6, 3.6 + off], [x + 0.6, 3.6 + off], [x + 0.6, 7.8], [x - 0.6, 7.8]]),
};
const FALLS = { post: [[43, -206], [59, -206], [59, 8], [66, 24], [38, 24], [43, 8]] as Shape, beam: [[-74, -214], [74, -214], [74, -196], [58, -178], [-58, -178], [-74, -196]] as Shape, slab: [[-45, -96], [45, -96], [45, 0], [-45, -46]] as Shape, band: box(-45, -96, 90, 20), low: [[-45, -46], [45, 0]] as Shape };
const BALL: Shape = [[-13, -34], [13, -34], [31, -21], [41, 0], [36, 22], [18, 38], [-14, 39], [-34, 24], [-41, 2], [-31, -21]];
const LANCE = round(6.2, -19, [[-19, 0.04], [-14, 0.5], [-6, 1], [-2, 1.25], [-1.9, 1.5], [-1.3, 1.5], [-1.2, 1.3], [0.9, 1.4], [1, 1.7], [1.5, 1.7], [1.6, 1.45], [5, 1.8], [6.5, 2.5], [7.9, 3.6], [8.8, 4.9], [9.2, 4.9], [8.6, 1.5], [12.6, 1.5], [12.6, 2.3], [15.6, 2.3], [16.1, 1.8]]);
const DRILL = { ring: round(6, -12.4, [[-1, 5.1], [-0.7, 5.35], [0.8, 5.35], [1.1, 5.1], [1.1, 0]]), body: round(6, -12.4, [[1, 3.4], [2.5, 3.4], [2.5, 5.3], [3.6, 5.3], [3.6, 3.4], [8.4, 4], [8.4, 4.5], [10.2, 4.5], [10.6, 4.1], [10.6, 2.2], [12.4, 1.9]]) };
/** Its lips climb along the cone as it runs. */
const bit = (now: number): Shape => { const n = 44, r = (i: number, half: number): P => { const s = i / n, u = ((half + 9.2 * s ** 0.72 + now * 5) % 1 + 1) % 1, lip = clamp((1 - u) / 0.10); return [-12.4 + 11.6 * s, (0.1 + 4.7 * s ** 0.86) * (0.72 + 0.36 * u ** 0.75 * lip ** 0.7)]; }; return laid(6, -12.4, [...Array.from({ length: n + 1 }, (_, i) => r(i, 0)), ...Array.from({ length: n + 1 }, (_, i): P => { const [x, y] = r(n - i, 0.5); return [x, -y]; })]); };
const MISSILE = { body: round(5.4, -10.6, [[-10.6, 1.9], [-10, 3], [-8.6, 4.1], [-6.6, 4.65], [-5.9, 4.7], ...Array.from({ length: 8 }, (_, k) => { const x = -5.6 + 1.45 * k, r = 4.8 - 0.05 * k; return [[x, 4.1], [x + 0.45, 4.1], [x + 0.55, r], [x + 1.25, r]] as const; }).flat(), [6.4, 4], [7.6, 3.2], [7.8, 2.4]]), bell: round(5.4, -10.6, [[7.4, 1.3], [8, 2.2], [9.6, 2.7]]) };
export const link = (g: G, y: number, flat: boolean): void => { for (const [w, c] of [[5.6, "#0f1317"], [1.3, "#a9b8c4"]] as const) { g.lineWidth = w; g.strokeStyle = c; g.beginPath(); g.ellipse(flat ? -0.8 : 0, y, flat ? 6.5 : 1.2, 10, 0, 0, 7); g.stroke(); } };

export const BLOWS: Readonly<Record<Weapon, Blow>> = {
  // It draws back, hangs a moment, and comes with the whole ship: her shield holds it for a blink, gives, and it is in.
  ram: {
    sets: 0.75, stays: 0.55, home: 0.65, stand: [0, 0], turns: 0.5, wide: 34, by: "ship",
    pose: (t) => { const near = t < 0 ? -0.15 * up(-0.75, -0.5, t) + 0.55 * fall(-0.48, -0.27, t, 1.8) + 0.07 * clamp((t + 0.27) / 0.12) + 0.53 * fall(-0.15, 0, t, 1.3) : 1 - up(0.55, 1.2, t) + 0.02 * Math.sin(t * 46) * Math.exp(-t * 7); return { near }; },
    draw: (g, p, now, m) => { const long = Math.max(4, (p.long ?? 160) / BEAK - 13.2); for (const side of [-1, 1]) form(g, m, RAM.rail(long, side)); form(g, m, RAM.neck(long)); form(g, m, RAM.beak, 0.12); edge(g, RAM.edge); },
    mark: [[[-9, -11], [-2.5, -11], [-2.5, 6], [-9, -1]], [[9, -11], [2.5, -11], [2.5, 6], [9, -1]], [[-9, 2], [0, 12], [9, 2], [0, 8]]],
  },
  // It is raised, hangs, and falls.
  hammer: {
    sets: 0.7, stays: 0.25, home: 0.55, stand: [96, -50], turns: 0.1, wide: 34,
    pose: (t) => ({ near: comes(t, 0.7, 0.25, 0.55), turn: t < 0 ? (1.15 + 0.6 * up(-0.6, -0.32, t) + 0.12 * up(-0.32, -0.14, t)) * (1 - fall(-0.14, 0, t, 2)) : 0.07 * Math.sin(clamp(t / 0.25) * Math.PI) + 1.15 * up(0.25, 0.75, t) }),
    draw: (g, p, now, m) => { g.save(); g.translate(96, -50); form(g, m, HAMMER.foot); hole(g, HAMMER.gap); g.rotate(p.turn ?? 0); form(g, m, HAMMER.beam); form(g, m, HAMMER.heavy); form(g, m, HAMMER.head); form(g, m, box(-111, -14, 28, 28)); edge(g, HAMMER.face); form(g, m, wheel(16)); form(g, m, wheel(7)); g.restore(); },
    mark: [box(-11, 1, 22, 10), box(-2.5, -12, 5, 12)],
  },
  // It comes along her side running, and stays for a moment.
  saw: {
    sets: 0.6, stays: 0.55, home: 0.5, stand: [58, -76], turns: 0.1, wide: 40,
    pose: (t) => ({ near: comes(t, 0.6, 0.55, 0.5), aside: t < 0 ? -34 - 120 * (1 - up(-0.5, 0, t)) : -34 + 84 * clamp(t / 0.6), bite: up(-0.03, 0.05, t) * (1 - up(0.5, 0.6, t)) }),
    draw: (g, p, now, m) => { form(g, m, SAW.foot); g.save(); g.translate(0, SAW.y); g.rotate(-now * 17); form(g, m, TEETH, 0.12); for (const s of SLOTS) { trace(g, s); g.fillStyle = "#040506"; g.fill(); } edge(g, [...TEETH, TEETH[0] as P], 1); g.restore(); form(g, m, SAW.arm); form(g, m, wheel(11, 22, 0, SAW.y)); form(g, m, wheel(5, 14, 0, SAW.y)); g.save(); g.translate(0, 12); sparks(g, p.bite ?? 0, 0.35, now); g.restore(); },
    mark: [Array.from({ length: 40 }, (_, i): P => { const u = [0, 0.4, 0.8, 0.97][i % 4] as number, a = ((Math.floor(i / 4) + u) / 10) * Math.PI * 2, r = 8 + 4.2 * u; return [Math.cos(a) * r, Math.sin(a) * r]; }), wheel(3.4, 14)],
  },
  // It closes on the rib from two sides, one a little after the other.
  press: {
    sets: 0.7, stays: 0.55, home: 0.5, stand: [0, -108], folds: 0, turns: 0.6, wide: 44,
    pose: (t) => ({ near: comes(t, 0.7, 0.55, 0.5), open: 1 - fall(-0.24, 0, t, 1.8) + up(0.5, 0.75, t), late: 1 - fall(-0.12, 0.1, t, 1.8) + up(0.5, 0.75, t) }),
    draw: (g, p, now, m) => { for (const [side, how] of [[-1, p.open ?? 1], [1, p.late ?? p.open ?? 1]] as const) { const off = 3.4 * how, turn = (s: Shape): Shape => (side > 0 ? s : flip(s)), block = turn(PRESS.block(off)); for (const x of [-4.2, -0.6]) form(g, m, turn(PRESS.rod(x, off))); form(g, m, block); edge(g, block.slice(0, 2)); } form(g, m, PRESS.frame); },
    mark: [box(-12, -9, 7, 18), box(5, -9, 7, 18), box(-2, -6, 4, 12)],
  },
  // Between its posts a slab drops, exactly straight.
  guillotine: {
    sets: 0.7, stays: 0.45, home: 0.5, stand: [0, -202], folds: 0, turns: 0.05, wide: 44,
    pose: (t) => ({ near: comes(t, 0.7, 0.55, 0.5), open: t < 0 ? 1 + 0.08 * up(-0.4, -0.18, t) - 1.08 * fall(-0.15, 0, t, 2.2) : up(0.45, 0.8, t) }),
    draw: (g, p, now, m) => { const y = 14 - 90 * (p.open ?? 1), at = (s: Shape): Shape => s.map(([a, b]) => [a, b + y] as const); form(g, m, at(FALLS.slab), 0.12); form(g, m, at(FALLS.band)); edge(g, at(FALLS.low), 3); form(g, m, FALLS.post); form(g, m, flip(FALLS.post)); form(g, m, FALLS.beam); },
    mark: [box(-12, -12, 3.5, 24), box(8.5, -12, 3.5, 24), [[-6.5, -10], [6.5, -10], [6.5, 7], [-6.5, 0]]],
  },
  // It swings past once on its chain.
  weight: {
    sets: 0.75, stays: 0.35, home: 0.6, stand: [18, -186], turns: 0.05, wide: 36,
    pose: (t) => ({ near: comes(t, 0.75, 0.35, 0.6), turn: t < 0 ? 0.35 + (1.35 * Math.cos((clamp((t + 0.42) / 0.42) * Math.PI) / 2) - 0.35) * up(-0.75, -0.42, t) : -0.75 * Math.sin((Math.min(1, t / 0.4) * Math.PI) / 2) * (1 - up(0.4, 0.9, t)) + 0.35 * up(0.5, 0.95, t) }),
    draw: (g, p, now, m) => { g.save(); g.translate(18, -186); g.rotate((p.turn ?? 0) + 0.12); for (let y = 6, i = 0; y < 118; y += 15, i++) link(g, y, i % 2 === 0); g.translate(0, 154); g.rotate((p.turn ?? 0) * 0.3); form(g, m, BALL, 0.25); form(g, m, turned(box(-42, -7, 84, 11), 0.25)); g.restore(); },
    mark: [box(-1.6, -12, 3.2, 9), wheel(8, 20, 0, 4)],
  },
  // It goes in, and is drawn out.
  lance: {
    sets: 0.65, stays: 0.55, home: 0.5, stand: [0, 0], along: 150, turns: 0.6, wide: 16,
    pose: (t) => ({ near: comes(t, 0.65, 0.55, 0.5), out: t < 0 ? 0.35 - 0.25 * up(-0.5, -0.24, t) + 0.9 * fall(-0.2, 0, t, 2) : 1 + 0.2 * up(0, 0.2, t) - 0.85 * up(0.2, 0.6, t) }),
    draw: (g, p, now, m) => { g.save(); if (p.long !== undefined) form(g, m, box(-8, -p.long, 16, Math.max(1, p.long - 180))); else g.translate(0, -92 * (1 - (p.out ?? 0.35))); form(g, m, LANCE); edge(g, LANCE.slice(0, 3), 1.6); g.restore(); },
    mark: [[[0, 12], [-4.5, 1], [-1.8, -1], [-1.8, -12], [1.8, -12], [1.8, -1], [4.5, 1]], box(-7, -8, 14, 2.6)],
  },
  // It leans in, and goes on leaning.
  drill: {
    sets: 0.6, stays: 0.7, home: 0.5, stand: [0, 0], along: 120, turns: 0.6, wide: 26,
    pose: (t) => ({ near: comes(t, 0.6, 0.7, 0.5), out: (t < 0 ? 0.5 + 0.5 * up(-0.3, 0, t) : 1 + 0.3 * up(0, 0.6, t)) - 0.5 * up(0.7, 0.95, t), bite: up(-0.02, 0.05, t) * (1 - up(0.62, 0.72, t)) }),
    draw: (g, p, now, m) => { g.save(); g.translate(0, -64 * (1 - (p.out ?? 0.5))); const b = bit(now); form(g, m, b, 0.12); edge(g, b.slice(0, 45), 1); form(g, m, DRILL.body); form(g, m, DRILL.ring); g.restore(); sparks(g, p.bite ?? 0, 0.2, now); },
    mark: [box(-9, -12, 18, 5), [[-9, -5], [9, -5], [6.2, 0], [-6.2, 0]], [[-5, 2], [5, 2], [0, 12]]],
  },
  // One long edge goes over her.
  blade: {
    sets: 0.55, stays: 0.45, home: 0.5, stand: [30, -86], folds: -Math.PI / 2, turns: 0.1, wide: 50,
    pose: (t) => ({ near: comes(t, 0.55, 0.45, 0.5), aside: t < 0 ? -50 - 90 * (1 - up(-0.5, 0, t)) : -50 + 130 * clamp(t / 0.5), bite: 0.5 * up(-0.02, 0.05, t) * (1 - up(0.36, 0.46, t)) }),
    draw: (g, p, now, m) => { form(g, m, [[6, -44], [34, -44], [44, -92], [18, -92]]); const b: Shape = [[-132, -52], [-60, -60], [60, -56], [118, -44], [118, -22], [70, -4], [20, 5], [-34, 1], [-88, -18]]; form(g, m, b); form(g, m, [[-40, -48], [70, -44], [84, -32], [-30, -34]]); edge(g, [...b.slice(4), b[0] as P], 2.4); sparks(g, p.bite ?? 0, 0.3, now); },
    mark: [[[-12, -5], [0, -1], [12, -5], [7.5, 4], [0, 7], [-7.5, 4]]],
  },
  // Two long blades, open, that close.
  shears: {
    sets: 0.65, stays: 0.35, home: 0.5, stand: [0, -172], folds: 0, turns: 0.05, wide: 30,
    pose: (t) => ({ near: comes(t, 0.65, 0.35, 0.5), open: t < 0 ? (0.45 + 0.55 * up(-0.55, -0.22, t)) * (1 - fall(-0.16, 0, t, 2)) : 0.45 * up(0.12, 0.35, t) }),
    draw: (g, p, now, m) => { form(g, m, box(-13, -178, 26, 74)); for (const side of [-1, 1]) { g.save(); g.translate(0, -108); g.rotate(side * -0.72 * (p.open ?? 0.45)); g.scale(side, 1); form(g, m, [[-8, -26], [14, -32], [26, 4], [25, 70], [9, 116], [-2, 122], [-3, 40]]); edge(g, [[-3, 24], [-2, 122], [9, 116]]); g.restore(); } form(g, m, wheel(11, 18, 0, -108)); },
    mark: [[[-10, -12], [-5, -12], [1.4, 3], [0.4, 12], [-2.4, 5]], [[10, -12], [5, -12], [2.4, -5.4], [4.6, -0.6]]],
  },
  // It is let go, and creeps in: `out` is how far on its way it is. In her shield it is slower still.
  missile: {
    sets: 0.95, stays: 0.06, home: 0.1, stand: [16, -58], turns: 0.1, wide: 26, by: "flies",
    pose: (t) => ({ near: 0, out: t < -0.95 ? 0 : t < 0 ? 0.62 * up(-0.95, -0.42, t) + 0.38 * clamp((t + 0.42) / 0.42) : 1 }),
    draw: (g, p, now, m) => { const c = g.createRadialGradient(0, -112, 0, 0, -112, 30), on = (p.out ?? 0) > 0 ? 0.75 + 0.2 * Math.sin(now * 31) : 0.25; c.addColorStop(0, `rgba(170,214,255,${on})`); c.addColorStop(0.4, `rgba(96,150,220,${on * 0.4})`); c.addColorStop(1, "rgba(80,130,210,0)"); g.fillStyle = c; trace(g, box(-30, -142, 60, 60)); g.fill();
      if ((p.out ?? 0) > 0) { const long = 62 + 9 * Math.sin(now * 43), f = g.createLinearGradient(0, -108, 0, -108 - long); f.addColorStop(0, "rgba(232,246,255,.95)"); f.addColorStop(0.25, "rgba(150,204,255,.7)"); f.addColorStop(1, "rgba(80,130,210,0)"); g.fillStyle = f; trace(g, [[-11, -108], [11, -108], [6, -108 - long * 0.5], [0, -108 - long], [-6, -108 - long * 0.5]]); g.fill(); }
      form(g, m, MISSILE.bell); form(g, m, MISSILE.body); },
    mark: [[[0, 12], [-5, 5], [-5, -5], [-10, -12], [-3, -9], [3, -9], [10, -12], [5, -5], [5, 5]]],
  },
};
/** A ship that is a missile itself comes nearer and nearer, and is there. */
export const GOES: Blow = { ...BLOWS.missile, sets: 1, stays: 0, home: 0.05, stand: [0, 0], turns: 0.2, wide: 40, by: "ship", pose: (t) => ({ near: fall(-1, 0, t, 1.7) }) };

/** A missile that hangs in her shield or lies in a hand of hers, its middle here, its nose down. */
export function missile(g: G, long: number, burns: boolean, now: number, m: Metal): void { g.save(); g.scale(long / 109, long / 109); g.translate(0, 54); BLOWS.missile.draw(g, { near: 0, out: burns ? 0.5 : 0 }, now, m); g.restore(); }
/** Its mark, `size` high, in the colour of the number it stands by. */
export function mark(g: G, weapon: Weapon, x: number, y: number, size: number, color: string): void {
  g.save(); g.translate(x, y); g.scale(size / 24, size / 24); g.lineJoin = "round"; g.beginPath();
  for (const pts of BLOWS[weapon].mark) { pts.forEach(([a, b], i) => (i === 0 ? g.moveTo(a, b) : g.lineTo(a, b))); g.closePath(); }
  g.lineWidth = 5; g.strokeStyle = "rgba(4,6,10,.86)"; g.stroke(); g.fillStyle = color; g.fill("evenodd"); g.restore();
}
