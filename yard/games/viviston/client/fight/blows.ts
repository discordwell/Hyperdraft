// How each weapon of theirs strikes: a small piece of theatre of its own, 0.4 to 0.9 seconds. Nothing is shot: the ship comes in, does its thing to that rib, and backs
// off to its place (asked for by the lead, 2026-12-23). A weapon is one entry here; who has which is in client/weapons.ts. Their outlines are those of the nine
// that were modelled; their parts are cast in the metal of the hull they belong to (castings.ts, metal.ts).
import type { People } from "../peoples.ts";
import type { Weapon } from "../weapons.ts";
import type { G, P, Part, Shape } from "./castings.ts";
import { bar, outline, put } from "./castings.ts";
import { FALLS, HAMMER, PRESS } from "./forms.ts";
import type { Metal } from "./metal.ts";
/** How things stand at one moment of a blow. */
export type Pose = {
  /** How far the ship has come in: 0 its own place, 1 where it strikes from; less than 0: it draws back. */ readonly near: number;
  /** How far it has turned its bow to where it goes, 0 to 1, if not as far as it has come. */ readonly leans?: number;
  /** How far the ship is along her from where it strikes, in points. */ readonly aside?: number;
  /** How far above all that it still is, in points: a long one needs the room to turn its point down. */ readonly up?: number;
  /** How far the weapon is raised or has swung, in radians. */ readonly turn?: number;
  /** How far it stands open, or is lifted, 1 to 0; `late`: its other half. */ readonly open?: number; readonly late?: number;
  /** How far it is out, 0 drawn back to 1, and a little more where it goes in. */ readonly out?: number;
  /** It is at work, 0 to 1. */ readonly bite?: number;
  /** How far its bow is raised over how it lies as it strikes, in radians. */ readonly tilt?: number;
  /** What it sent out is lost, 0 to 1. */ readonly gone?: number;
  /** How far the dark has it, 0 to 1: from its stern to its bow. And how many times as large as in its place it is, its bow where it was. */ readonly dark?: number; readonly large?: number;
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
  /** Before it comes and after it has gone home this is how it is held: drawn back, for all to see, from the turn before. */
  /** `on`: of all the bays it strikes with this one blow, how far through them it is: 0 as it touches the first, 1 at the last. */
  pose(t: number, on?: number): Pose;
  draw(g: G, p: Pose, now: number, m: Metal): void;
  /** `ship`: the ship itself is the weapon, and only one that cannot move sends something out. `flies`: it leaves the ship and creeps in by itself. */ readonly by?: "ship" | "flies";
  /** It lies so as it strikes, in radians from how it hangs, whatever its way is. */ readonly lies?: number;
  /** So many seconds longer than any other it comes, the first time in a turn; and how it strikes again in the same turn. */ readonly longer?: number; readonly again?: Way;
  /** How it goes for a hand of hers, if not as for all else. */ readonly cuts?: Way;
  /** Half gone it tears itself out of every hand: so many seconds of a turn are that alone. And how it strikes the turn after. */ readonly tears?: number; readonly rams?: Way;
  /** So many seconds more its end has, before anything that was won goes home. */ readonly ends?: number;
  /** It is as wide as all that it strikes: it comes down over the middle of that, or beside the first of it, and stays there, and what of it lands where is told by its picture (asked for so, 2026-12-23). */ readonly wide?: 'middle' | 'first';
  /** It strikes from afar: so much of its way down to her it goes itself. */ readonly dips?: number;
  /** It is blunt: it keeps its bow shut. */ readonly blunt?: true;
  /** It strikes with a great weight that comes down in its own place: whatever stands near feels that (asked for so, 2026-12-24). */ readonly heavy?: true;
  /** Until it strikes it hangs a little higher than the others and does not drift. */ readonly still?: true;
  /** As a boss it comes out of the picture along its keel: so many times as far from the right as from above. */ readonly slant?: number;
  /** Its mark beside the number: outlines in a square of 24 round the middle. */ readonly mark: readonly Shape[];
};
/** How a ship moves that is painted striking: its weapon is a part of its picture (asked for so, 2026-12-23). */
export type Way = Omit<Blow, "draw" | "mark">;

const clamp = (x: number, a = 0, b = 1): number => (x < a ? a : x > b ? b : x);
const up = (a: number, b: number, t: number): number => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };
/** Slowly first, then all its weight. */
const fall = (a: number, b: number, t: number, weight = 2.4): number => clamp((t - a) / (b - a)) ** weight;
/** It comes, stands there, and goes home. */
const comes = (t: number, sets: number, stays: number, home: number): number => (t < 0 ? up(-sets, -sets * 0.36, t) : 1 - up(stays, stays + home, t));

const trace = (g: G, pts: Shape): void => { g.beginPath(); pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); };
export const box = (x: number, y: number, w: number, h: number): Shape => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const wheel = (r: number, n = 26, x = 0, y = 0, turn = 0): Shape => Array.from({ length: n }, (_, i): P => { const a = turn + (i / n) * Math.PI * 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; });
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
const disc = (r: number, n = 26, bevel = 3): Part => ({ pts: wheel(r, n), bevel }), PIN = disc(5, 16, 2.4);
const SAW = {
  y: -34, disc: { pts: TEETH, holes: Array.from({ length: 7 }, (_, i): Shape => turned([[23, -1.6], [33, 1.6], [33, 3.4], [22, 0.2]], (i / 7) * Math.PI * 2)), keen: [[0, 88]], ground: 6.5, bevel: 1.4, spins: true, relief: (x, y) => { const r = Math.hypot(x, y); return r > 36 ? 0 : r > 19 ? 0.9 : 2.2; } },
  arm: { pts: turned([[-10, -9], [8, -12], [68, -1], [68, 30], [6, 11], [-10, 9]], -0.86) }, foot: { pts: turned(box(66, -13, 13, 54), -0.86) }, hub: disc(11, 22),
} as const satisfies Readonly<Record<string, number | Part>>;
const BEAK = 7.6, RAM = {
  beak: { pts: laid(BEAK, -13.2, [[-12.7, -3.3], [-13.2, -2.9], [-13.2, -1.5], [-9.4, 0.3], [-6.9, 2.6], [-6, 4.4], [-4.4, 4.4], [-4.1, 3.3], [-2.9, 3], [-2.9, -3], [-4.1, -3.3], [-4.4, -4.6], [-7.4, -4.6]]), bevel: 5, keen: [[0, 3]], ground: 10 },
  neck: { pts: box(-15.2, 0, 30.4, 90), length: true }, rail: { pts: box(-3.8, 0, 7.6, 90), length: true, bevel: 2 },
} as const satisfies Readonly<Record<string, Part>>;
const BALL: Part = { pts: [[-13, -34], [13, -34], [31, -21], [41, 0], [36, 22], [18, 38], [-14, 39], [-34, 24], [-41, 2], [-31, -21]], body: "ball", bevel: 5 }, STRAP: Part = { pts: turned(box(-42, -7, 84, 11), 0.25), bevel: 2 };
const LANCE: Part = { pts: round(6.2, -19, [[-19, 0.04], [-14, 0.5], [-6, 1], [-2, 1.25], [-1.9, 1.5], [-1.3, 1.5], [-1.2, 1.3], [0.9, 1.4], [1, 1.7], [1.5, 1.7], [1.6, 1.45], [5, 1.8], [6.5, 2.5], [7.9, 3.6], [8.8, 4.9], [9.2, 4.9], [8.6, 1.5], [12.6, 1.5], [12.6, 2.3], [15.6, 2.3], [16.1, 1.8]]), body: "turned", bevel: 1.6, keen: [[0, 2], [39, 42]], ground: 3 }, POLE: Part = { pts: box(-8, 0, 16, 90), length: true, body: "turned" };
const DRILL = { ring: { pts: round(6, -12.4, [[-1, 5.1], [-0.7, 5.35], [0.8, 5.35], [1.1, 5.1], [1.1, 0]]), body: "turned", bevel: 1.6 }, body: { pts: round(6, -12.4, [[1, 3.4], [2.5, 3.4], [2.5, 5.3], [3.6, 5.3], [3.6, 3.4], [8.4, 4], [8.4, 4.5], [10.2, 4.5], [10.6, 4.1], [10.6, 2.2], [12.4, 1.9]]), body: "turned", bevel: 1.6 } } as const satisfies Readonly<Record<string, Part>>;
/** Its lips climb along the cone as it runs: so many pictures from one to the next. */
const BITS: readonly Part[] = Array.from({ length: 12 }, (_, turn): Part => {
  const n = 44, lip = (s: number, half: number): number => ((half + 9.2 * Math.max(0, s) ** 0.72 + turn / 12) % 1 + 1) % 1, r = (i: number, half: number): P => { const s = i / n, u = lip(s, half); return [-12.4 + 11.6 * s, (0.1 + 4.7 * s ** 0.86) * (0.72 + 0.36 * u ** 0.75 * clamp((1 - u) / 0.10) ** 0.7)]; };
  return { pts: laid(6, -12.4, [...Array.from({ length: n + 1 }, (_, i) => r(i, 0)), ...Array.from({ length: n + 1 }, (_, i): P => { const [x, y] = r(n - i, 0.5); return [x, -y]; })]), body: "turned", bevel: 1.4, worn: -0.3, crest: 2.05, relief: (x, y) => { const s = -y / 69.6, wide = 6 * (0.1 + 4.7 * Math.max(0, s) ** 0.86); const u = lip(s, 0.25 - 0.25 * clamp(x / Math.max(1, wide), -1, 1)); return 2.2 * (u < 0.75 ? u / 0.75 : (1 - u) / 0.25); } };
});
const MISSILE = { body: { pts: round(5.4, -10.6, [[-10.6, 1.9], [-10, 3], [-8.6, 4.1], [-6.6, 4.65], [-5.9, 4.7], ...Array.from({ length: 8 }, (_, k) => { const x = -5.6 + 1.45 * k, r = 4.8 - 0.05 * k; return [[x, 4.1], [x + 0.45, 4.1], [x + 0.55, r], [x + 1.25, r]] as const; }).flat(), [6.4, 4], [7.6, 3.2], [7.8, 2.4]]), body: "turned", bevel: 1.4 }, bell: { pts: round(5.4, -10.6, [[7.4, 1.3], [8, 2.2], [9.6, 2.7]]), body: "turned", bevel: 1.2, worn: 0.5 } } as const satisfies Readonly<Record<string, Part>>;
const EDGE = { arm: { pts: [[6, -44], [34, -44], [44, -92], [18, -92]] }, blade: { pts: [[-132, -52], [-60, -60], [60, -56], [118, -44], [118, -22], [70, -4], [20, 5], [-34, 1], [-88, -18]], keen: [[4, 9]], ground: 12 }, back: { pts: [[-40, -48], [70, -44], [84, -32], [-30, -34]] } } as const satisfies Readonly<Record<string, Part>>;
const SHEARS = { neck: { pts: box(-13, -178, 26, 74) }, blade: { pts: [[-8, -26], [14, -32], [26, 4], [25, 70], [9, 116], [-2, 122], [-3, 40]], keen: [[4, 6]], ground: 8 }, pin: disc(11, 18) } as const satisfies Readonly<Record<string, Part>>;
const ring = (a: number, b: number): Shape => Array.from({ length: 20 }, (_, i): P => { const t = (i / 20) * Math.PI * 2; return [Math.cos(t) * a, Math.sin(t) * b]; });
const LINK = { flat: { pts: ring(8.4, 11.8), holes: [ring(4.4, 7.8)], bevel: 2.4 }, side: { pts: ring(2.9, 11.8), body: "turned", bevel: 1.6 } } as const satisfies Readonly<Record<string, Part>>;
/** A chain from y = `from` to `to`: every second link is seen from its side, and lies under its neighbours. */
export function chain(g: G, m: Metal, from: number, to: number): void { for (const flat of [true, false]) for (let y = from + (flat ? 0 : 15); y < to; y += 30) { g.save(); g.translate(0, y); put(g, m, flat ? LINK.flat : LINK.side); g.restore(); } }
/** What holds it at the bow of its ship: a sleeve round the nose, y = 0 where the weapon hangs and the ship behind it at y < 0. The hull lies over the middle of it. */
const SLEEVES: Readonly<Record<People, Part>> = {
  melk: { pts: round(1, 0, [[-9, 8], [-7, 12], [-1, 13], [0, 11], [9, 13.5], [10, 17], [17, 18.5], [18, 16], [34, 20], [35, 23], [42, 24], [44, 20]]), body: "turned", bevel: 1.8 },
  bitaxi: { pts: round(1, 0, [[-10, 3], [-8, 6], [-2, 7], [-1, 5], [16, 6.5], [17, 9], [23, 9.5], [24, 7], [44, 7], [48, 4]]), body: "turned", bevel: 1.6 },
  court: { pts: box(-16, -46, 32, 56), bevel: 4 },
};
export const sleeve = (g: G, m: Metal): void => { if (m !== null) put(g, m, SLEEVES[m.people]); };
/** Two of these hold a missile under its hull, from there, x = 0, to its side. */
const STRUT: Part = { pts: [[0, -7], [22, -5], [38, -4], [38, 4], [22, 5], [0, 7]] };
export const struts = (g: G, m: Metal, side: number): void => { for (const y of [-38, -76]) at(g, -side * 50, y, () => put(g, m, STRUT), side); };
/** Something of a weapon at another place, or mirrored. */
const at = (g: G, x: number, y: number, draw: () => void, side = 1): void => { g.save(); g.translate(x, y); if (side < 0) g.scale(-1, 1); draw(); g.restore(); };

export const BLOWS: Readonly<Record<Weapon, Blow>> = {
  // It draws back, hangs a moment, and comes with the whole ship.
  ram: {
    sets: 0.75, stays: 0.55, home: 0.65, stand: [0, 0], turns: 0.5, by: "ship",
    pose: (t) => { const near = t < 0 ? -0.15 * up(-0.75, -0.5, t) + 0.55 * fall(-0.48, -0.27, t, 1.8) + 0.07 * clamp((t + 0.27) / 0.12) + 0.53 * fall(-0.15, 0, t, 1.3) : 1 - up(0.55, 1.2, t) + 0.02 * Math.sin(t * 46) * Math.exp(-t * 7); return { near }; },
    draw: (g, p, _now, m) => { const back = -Math.max(131, p.long ?? 160); for (const side of [-1, 1]) at(g, side * 3 * BEAK, 0, () => bar(g, m, RAM.rail, back, -80)); bar(g, m, RAM.neck, back, -76); put(g, m, RAM.beak); },
    mark: [[[-9, -11], [-2.5, -11], [-2.5, 6], [-9, -1]], [[9, -11], [2.5, -11], [2.5, 6], [9, -1]], [[-9, 2], [0, 12], [9, 2], [0, 8]]],
  },
  // It is raised, hangs, and falls.
  hammer: {
    sets: 0.7, stays: 0.25, home: 0.55, stand: [96, -50], turns: 0.1,
    pose: (t) => ({ near: comes(t, 0.7, 0.25, 0.55), turn: t < 0 ? (1.15 + 0.6 * up(-0.6, -0.32, t) + 0.12 * up(-0.32, -0.14, t)) * (1 - fall(-0.14, 0, t, 2)) : 0.07 * Math.sin(clamp(t / 0.25) * Math.PI) + 1.15 * up(0.25, 0.75, t) }),
    draw: (g, p, _now, m) => { g.save(); g.translate(96, -50); put(g, m, HAMMER.foot); g.rotate(p.turn ?? 0); for (const part of [HAMMER.haft, HAMMER.heavy, HAMMER.head, HAMMER.cheek, HAMMER.hub, HAMMER.pin]) put(g, m, part); g.restore(); },
    mark: [box(-11, 1, 22, 10), box(-2.5, -12, 5, 12)],
  },
  // It comes along her side running, and stays for a moment.
  saw: {
    sets: 0.6, stays: 0.55, home: 0.5, stand: [58, -76], turns: 0.1,
    pose: (t) => ({ near: comes(t, 0.6, 0.55, 0.5), aside: t < 0 ? -34 - 120 * (1 - up(-0.5, 0, t)) : -34 + 84 * clamp(t / 0.6), bite: up(-0.03, 0.05, t) * (1 - up(0.5, 0.6, t)) }),
    draw: (g, p, now, m) => { g.save(); g.translate(0, SAW.y); put(g, m, SAW.foot); g.save(); g.rotate(-now * 17); put(g, m, SAW.disc); g.restore(); put(g, m, SAW.arm); put(g, m, SAW.hub); put(g, m, PIN); g.restore(); g.save(); g.translate(0, 12); sparks(g, p.bite ?? 0, 0.35, now); g.restore(); },
    mark: [Array.from({ length: 40 }, (_, i): P => { const u = [0, 0.4, 0.8, 0.97][i % 4] as number, a = ((Math.floor(i / 4) + u) / 10) * Math.PI * 2, r = 8 + 4.2 * u; return [Math.cos(a) * r, Math.sin(a) * r]; }), wheel(3.4, 14)],
  },
  // It closes on the rib from two sides, one a little after the other.
  press: {
    sets: 0.7, stays: 0.55, home: 0.5, stand: [0, -108], folds: 0, turns: 0.6,
    pose: (t) => ({ near: comes(t, 0.7, 0.55, 0.5), open: 1 - fall(-0.24, 0, t, 1.8) + up(0.5, 0.75, t), late: 1 - fall(-0.12, 0.1, t, 1.8) + up(0.5, 0.75, t) }),
    draw: (g, p, _now, m) => { put(g, m, PRESS.yoke); for (const [side, how] of [[-1, p.open ?? 1], [1, p.late ?? p.open ?? 1]] as const) at(g, 0, 0, () => { const off = 29 * how; at(g, 0, -18, () => { g.rotate(-Math.PI / 2); bar(g, m, PRESS.rod, 36 + off, 74); g.translate(0, 50); put(g, m, PRESS.sleeve); }); at(g, off, 0, () => put(g, m, PRESS.jaw)); put(g, m, PRESS.heel); }, side); put(g, m, PRESS.crown); },
    mark: [box(-12, -9, 7, 18), box(5, -9, 7, 18), box(-2, -6, 4, 12)],
  },
  // Between its posts a slab drops, exactly straight.
  guillotine: {
    sets: 0.7, stays: 0.45, home: 0.5, stand: [0, -202], folds: 0, turns: 0.05,
    pose: (t) => ({ near: comes(t, 0.7, 0.55, 0.5), open: t < 0 ? 1 + 0.08 * up(-0.4, -0.18, t) - 1.08 * fall(-0.15, 0, t, 2.2) : up(0.45, 0.8, t) }),
    draw: (g, p, _now, m) => { put(g, m, FALLS.back); at(g, 0, 14 - 90 * (p.open ?? 1), () => { put(g, m, FALLS.slab); put(g, m, FALLS.load); }); for (const side of [1, -1]) at(g, 0, 0, () => put(g, m, FALLS.post), side); put(g, m, FALLS.crown); },
    mark: [box(-12, -12, 3.5, 24), box(8.5, -12, 3.5, 24), [[-6.5, -10], [6.5, -10], [6.5, 7], [-6.5, 0]]],
  },
  // It swings past once on its chain.
  weight: {
    sets: 0.75, stays: 0.35, home: 0.6, stand: [18, -186], turns: 0.05,
    pose: (t) => ({ near: comes(t, 0.75, 0.35, 0.6), turn: t < 0 ? 0.35 + (1.35 * Math.cos((clamp((t + 0.42) / 0.42) * Math.PI) / 2) - 0.35) * up(-0.75, -0.42, t) : -0.75 * Math.sin((Math.min(1, t / 0.4) * Math.PI) / 2) * (1 - up(0.4, 0.9, t)) + 0.35 * up(0.5, 0.95, t) }),
    draw: (g, p, _now, m) => { g.save(); g.translate(18, -186); g.rotate((p.turn ?? 0) + 0.12); chain(g, m, 6, 118); g.translate(0, 154); g.rotate((p.turn ?? 0) * 0.3); put(g, m, BALL); put(g, m, STRAP); g.restore(); },
    mark: [box(-1.6, -12, 3.2, 9), wheel(8, 20, 0, 4)],
  },
  // It goes in, and is drawn out.
  lance: {
    sets: 0.65, stays: 0.55, home: 0.5, stand: [0, 0], along: 150, turns: 0.6,
    pose: (t) => ({ near: comes(t, 0.65, 0.55, 0.5), out: t < 0 ? 0.35 - 0.25 * up(-0.5, -0.24, t) + 0.9 * fall(-0.2, 0, t, 2) : 1 + 0.2 * up(0, 0.2, t) - 0.85 * up(0.2, 0.6, t) }),
    draw: (g, p, _now, m) => { g.save(); if (p.long !== undefined) bar(g, m, POLE, -p.long, -180); else g.translate(0, -92 * (1 - (p.out ?? 0.35))); put(g, m, LANCE); g.restore(); },
    mark: [[[0, 12], [-4.5, 1], [-1.8, -1], [-1.8, -12], [1.8, -12], [1.8, -1], [4.5, 1]], box(-7, -8, 14, 2.6)],
  },
  // It leans in, and goes on leaning.
  drill: {
    sets: 0.6, stays: 0.7, home: 0.5, stand: [0, 0], along: 120, turns: 0.6,
    pose: (t) => ({ near: comes(t, 0.6, 0.7, 0.5), out: (t < 0 ? 0.5 + 0.5 * up(-0.3, 0, t) : 1 + 0.3 * up(0, 0.6, t)) - 0.5 * up(0.7, 0.95, t), bite: up(-0.02, 0.05, t) * (1 - up(0.62, 0.72, t)) }),
    draw: (g, p, now, m) => { g.save(); g.translate(0, -64 * (1 - (p.out ?? 0.5))); put(g, m, BITS[Math.floor((((now * 5) % 1) + 1) * 12) % 12] as Part); put(g, m, DRILL.body); put(g, m, DRILL.ring); g.restore(); sparks(g, p.bite ?? 0, 0.2, now); },
    mark: [box(-9, -12, 18, 5), [[-9, -5], [9, -5], [6.2, 0], [-6.2, 0]], [[-5, 2], [5, 2], [0, 12]]],
  },
  // One long edge goes over her.
  blade: {
    sets: 0.55, stays: 0.45, home: 0.5, stand: [30, -86], folds: -Math.PI / 2, turns: 0.1,
    pose: (t) => ({ near: comes(t, 0.55, 0.45, 0.5), aside: t < 0 ? -50 - 90 * (1 - up(-0.5, 0, t)) : -50 + 130 * clamp(t / 0.5), bite: 0.5 * up(-0.02, 0.05, t) * (1 - up(0.36, 0.46, t)) }),
    draw: (g, p, now, m) => { put(g, m, EDGE.arm); put(g, m, EDGE.blade); put(g, m, EDGE.back); sparks(g, p.bite ?? 0, 0.3, now); },
    mark: [[[-12, -5], [0, -1], [12, -5], [7.5, 4], [0, 7], [-7.5, 4]]],
  },
  // Two long blades, open, that close.
  shears: {
    sets: 0.65, stays: 0.35, home: 0.5, stand: [0, -172], folds: 0, turns: 0.05,
    pose: (t) => ({ near: comes(t, 0.65, 0.35, 0.5), open: t < 0 ? (0.45 + 0.55 * up(-0.55, -0.22, t)) * (1 - fall(-0.16, 0, t, 2)) : 0.45 * up(0.12, 0.35, t) }),
    draw: (g, p, _now, m) => { put(g, m, SHEARS.neck); g.save(); g.translate(0, -108); for (const side of [-1, 1]) { g.save(); g.rotate(side * -0.72 * (p.open ?? 0.45)); g.scale(side, 1); put(g, m, SHEARS.blade); g.restore(); } put(g, m, SHEARS.pin); g.restore(); },
    mark: [[[-10, -12], [-5, -12], [1.4, 3], [0.4, 12], [-2.4, 5]], [[10, -12], [5, -12], [2.4, -5.4], [4.6, -0.6]]],
  },
  // It is let go, and creeps in: `out` is how far on its way it is. At the end it is slower still.
  missile: {
    sets: 0.95, stays: 0.06, home: 0.1, stand: [16, -58], turns: 0.1, by: "flies",
    pose: (t) => ({ near: 0, out: t < -0.95 ? 0 : t < 0 ? 0.62 * up(-0.95, -0.42, t) + 0.38 * clamp((t + 0.42) / 0.42) : 1 }),
    draw: (g, p, now, m) => { const c = g.createRadialGradient(0, -112, 0, 0, -112, 30), on = (p.out ?? 0) > 0 ? 0.75 + 0.2 * Math.sin(now * 31) : 0.25; c.addColorStop(0, `rgba(170,214,255,${on})`); c.addColorStop(0.4, `rgba(96,150,220,${on * 0.4})`); c.addColorStop(1, "rgba(80,130,210,0)"); g.fillStyle = c; trace(g, box(-30, -142, 60, 60)); g.fill();
      if ((p.out ?? 0) > 0) { const long = 62 + 9 * Math.sin(now * 43), f = g.createLinearGradient(0, -108, 0, -108 - long); f.addColorStop(0, "rgba(232,246,255,.95)"); f.addColorStop(0.25, "rgba(150,204,255,.7)"); f.addColorStop(1, "rgba(80,130,210,0)"); g.fillStyle = f; trace(g, [[-11, -108], [11, -108], [6, -108 - long * 0.5], [0, -108 - long], [-6, -108 - long * 0.5]]); g.fill(); }
      put(g, m, MISSILE.bell); put(g, m, MISSILE.body); },
    mark: [[[0, 12], [-5, 5], [-5, -5], [-10, -12], [-3, -9], [3, -9], [10, -12], [5, -5], [5, 5]]],
  },
};
/** A ship that is a missile itself comes nearer and nearer, and is there. */
export const GOES: Blow = { ...BLOWS.missile, sets: 1, stays: 0, home: 0.05, stand: [0, 0], turns: 0.2, by: "ship", pose: (t) => ({ near: fall(-1, 0, t, 1.7) }) };

/** A missile that hangs before her or lies in a hand of hers, its middle here, its nose down. */
export function missile(g: G, long: number, burns: boolean, now: number, m: Metal): void { g.save(); g.scale(long / 109, long / 109); g.translate(0, 54); BLOWS.missile.draw(g, { near: 0, out: burns ? 0.5 : 0 }, now, m); g.restore(); }
/** Its mark, `size` high, in the colour of the number it stands by. */
export function mark(g: G, weapon: Weapon, x: number, y: number, size: number, color: string): void {
  g.save(); g.translate(x, y); g.scale(size / 24, size / 24); g.lineJoin = "round"; g.beginPath(); for (const pts of BLOWS[weapon].mark) outline(g, pts);
  g.lineWidth = 5; g.strokeStyle = "rgba(4,6,10,.86)"; g.stroke(); g.fillStyle = color; g.fill("evenodd"); g.restore();
}
