// The measures of the fight's water (the owner, 2026-12-21: "all the kin should be below the hunter, unless they are
// defending it ... I see a single box, I place my guys in the box"): where Maren, the attack zone, the water behind her,
// the seabed, the hunter and its kin stand, in units of the stage's own, and the small geometry the rest is built with.
// One measure for the stage that draws it and the page that stands its numbers on it. Pure.

import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { PlateNumbers } from "../../mechanics/fall/observe.ts";
import { lineW, cornerRoom } from "../frame.ts";

export type Pt = { readonly x: number; readonly y: number };
export const TAU = Math.PI * 2;
export const clamp = (x: number, a = 0, b = 1): number => Math.max(a, Math.min(b, x));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

/** The least the stage is laid out for, in its units: one to a pixel in a window 1728 by 934. */
const LEAST = { w: 1728, h: 694 } as const;
/** Where the water behind Maren begins, from the top. */
export const TOP = 14;

export type Measure = {
  /** Design pixels to a unit. */
  readonly k: number;
  readonly W: number;
  readonly H: number;
  readonly phone: boolean;
  readonly maren: Pt;
  readonly marenBar: Pt;
  readonly hunter: Pt;
  readonly hunterBar: Pt;
  /** Where the run's signs begin across the water, and how far down it they come: nothing of a hunter lies past the one and over the other. */
  readonly roof: Pt;
  /** By how much he and his life lie lower than the water alone would have them, for the run's signs over him. */
  readonly low: number;
  readonly zone: { readonly l: number; readonly t: number; readonly r: number; readonly b: number; readonly cx: number; readonly cy: number };
  readonly food: Pt;
  readonly bed: { readonly t: number; readonly l: number; readonly r: number };
  readonly wait: Pt & { readonly rx: number; readonly ry: number };
  /** How wide each of the two columns behind Maren is, where her six have their places. */
  readonly col: number;
  /** Where the first of them begins: past the sounding line, which hangs in this water (client/line.tsx). */
  readonly left: number;
  /** Over the hand, across: where the empty place at its end is, for the follower held over it to rise into (water.tsx has it from the hand's own layout); null while none is held that may. */
  readonly slot: number | null;
  /** Where the kin that will strike stand, at the front of their side. */
  readonly front: number;
  /** Where a kin that defends stands, before the hunter. */
  readonly meet: number;
  /** A height given for the least stage, on this one. */
  readonly y: (v: number) => number;
};

/**
 * Nothing of a hunter lies under the run's four signs (client/corner.tsx), whatever it does; on a phone the water has no room
 * for that, and only its face does not. `clear`: how far under them the highest of it stays, in units. `slope`: before their
 * row it may come up, by so much for each unit it is further off, so that nothing jumps as it swims in under them.
 */
export const ROOF = { clear: 8, slope: 1.2 } as const;
/** How high whoever hunts here comes over its own middle (stand.ts `tallOf`), in units: what of it is past `from` across from there, and its face. `phone`: on a phone it lies no lower than this for the signs, but for its face. */
export type Tall = { readonly top: (from: number) => number; readonly face: number; readonly phone: number };
const NOBODY: Tall = { top: () => 98, face: 0, phone: 80 };

/** How far down a hunter lies at the least, as many times as large as it was, for the signs over it. */
export function lowest(m: Pick<Measure, "roof" | "phone" | "W">, tall: Tall, s = 1): number {
  const top = s * tall.top((m.roof.x - (m.W - 236)) / s);
  return m.roof.y + ROOF.clear + (m.phone ? Math.max(s * tall.face, Math.min(top, tall.phone)) : top);
}

/** `tall`: how high whoever hunts here comes: he and his life lie lower for it. */
export function measureOf(stage: Pick<Rect, "w" | "h">, phone: boolean, tall: Tall = NOBODY): Measure {
  const k = Math.max(0.05, Math.min(stage.w / LEAST.w, stage.h / LEAST.h));
  const W = stage.w / k;
  const H = stage.h / k;
  const y = (v: number): number => (v * H) / LEAST.h;
  // Behind Maren are two columns, each as wide as the widest line of numbers: her six each keep a place there, with room
  // over each for the two guests it may carry. She stands past them, and the attack zone and the seabed begin past them.
  const col = phone ? 170 : 138;
  const left = lineW(phone) / k;
  const wide = left + 2 * col;
  const front = W - 498;
  const corner = cornerRoom(phone);
  const roof = { x: W - corner.wide / k, y: corner.foot / k };
  const hunter = { x: W - 236, y: Math.max(y(158), lowest({ roof, phone, W }, tall)) };
  const l = wide + 10;
  const zone = { l, t: y(24), r: Math.min(l + (phone ? 744 : 614), front - 200), b: y(262) };
  const life = Math.max(320 * k, letterOf(k, 27, 15) * 9.4) / 2 / k;
  const foot = H - 4;
  return {
    k, W, H, phone, y, col, left,
    maren: { x: wide + 134, y: y(396) },
    marenBar: { x: wide + 8 + life, y: y(534) },
    hunter, roof,
    hunterBar: { x: W - 200, y: y(292) + hunter.y - y(158) },
    low: hunter.y - y(158),
    zone: { ...zone, cx: (zone.l + zone.r) / 2, cy: (zone.t + zone.b) / 2 },
    food: { x: Math.max(614, wide + (phone ? 390 : 408)), y: y(650) - (phone ? 14 : 0) },
    bed: { t: y(582), l: wide, r: Math.max(940, W * 0.55) },
    wait: { x: left + col, y: (TOP + foot) / 2, rx: col - 3, ry: (foot - TOP) / 2 },
    front,
    // On a phone nearer to hers: the number of the hunter's own strike is written large there and lies right behind it.
    meet: lerp(zone.r, hunter.x - 190, phone ? 0.15 : 0.6),
    slot: null,
  };
}

const letterOf = (k: number, u: number, px: number): number => Math.max(u * k, px);
/** On a desk nothing one has to read stands under this many design pixels (2026-12-23; letters.ts). */
const DESK_LETTER = 16;
/** In a window narrower than 1280 it is less: at 16 the numbers of a seventh kin stood under the hunter's rule at 1024 by 768. */
const NARROW = { under: 1280, letter: 13 } as const;
/** A size for words and numbers: `u` units, but never under `px` design pixels on a phone nor `DESK_LETTER` on a desk. */
export const letter = (m: Measure, u: number, px: number): number => letterOf(m.k, u, m.phone ? px : Math.max(px, m.W * m.k < NARROW.under ? NARROW.letter : DESK_LETTER));

/** The height of a creature's numbers, in the stage's units. */
export const plateH = (m: Measure): number => (letter(m, 20, 13) / m.k) * 1.46;

/** How wide a creature's numbers are, "2/3" or "2/3 → 4/5", in letters of `px`. */
export const plateWide = (px: number, p: PlateNumbers, then: PlateNumbers | null): number => px * (`${p.power}/${p.toughness}`.length * 0.56 + 0.9) + (then === null ? 0 : 4 + px * (`${then.power}/${then.toughness}`.length * 0.56 + 1.2));

/** Food counted out over the heap for the card that takes it: how many in a row, and from one to the next (Paid in Fish). */
export const COUNTED = { n: 8, step: 27 } as const;
/** Where the longest such row ends at the right, in the stage's units. */
export const countedEnd = (m: Pick<Measure, "food">): number => m.food.x + (COUNTED.n / 2) * COUNTED.step + 6;

/** The size of a rule written under a hunter's life. */
export const ruleLetter = (m: Measure): number => letter(m, 15.2, 11);
/** The foot of the row a phone writes a hunter's rule in, along the top of the water (water.tsx), in px. */
export const rowFoot = (m: Measure): number => cornerRoom(true).foot + 2 + ruleLetter(m) * 1.7;

/**
 * How big a life stands, in design pixels: as wide as its numbers and its bar, and wider, toward the open water, by what a
 * small screen has no room for in that: a promise, what the dark hides, each status.
 */
export function lifeBox(m: Measure, o: { readonly moves: boolean; readonly doubt: boolean; readonly marks: number }): { readonly w: number; readonly h: number; readonly more: number } {
  const size = letter(m, 27, 15);
  const base = Math.max(Math.round(320 * m.k), Math.round(size * 9.4));
  const more = Math.max(0, Math.round(size * ((o.moves ? 7.8 : 5.4) + (o.doubt ? 1.5 : 0) + 1.5 * o.marks)) + 24 - base);
  return { w: base + more, h: Math.round(size * 1.5), more };
}

/** Where the hunter's life begins, in design pixels down the water: `named`, a boss's name stands on it on a desk. */
export const lifeTop = (m: Measure, named: boolean): number => m.hunterBar.y * m.k - lifeBox(m, { moves: true, doubt: false, marks: 0 }).h / 2 - (named && !m.phone ? 1.25 * letter(m, 17, 11) : 0) - 4;

/** The row of its hunt's turns: under its life on a desk; on a phone over it, at the page's edge, since its kin crowd up to the life; `top`: there at the top of the water, over a hunter whose rule is told by what hangs under it (stand.ts `hangs`). */
export function stagesAt(m: Measure, top = false): { readonly l: number; readonly t: number; readonly r: number; readonly b: number } {
  const size = letter(m, 16, 11.5);
  const wide = size * 11.7;
  const high = size * 1.6 + 3;
  const y = m.hunterBar.y * m.k;
  if (!m.phone) return { l: m.hunterBar.x * m.k - wide / 2, r: m.hunterBar.x * m.k + wide / 2, t: y + letter(m, 27, 15) * 0.95, b: y + letter(m, 27, 15) * 0.95 + high };
  const b = top ? cornerRoom(true).foot + 2 + high : y - lifeBox(m, { moves: true, doubt: false, marks: 0 }).h / 2 - 1;
  return { l: m.W * m.k - 4 - wide, r: m.W * m.k - 4, t: b - high, b };
}

/** Where a life's left edge stands, in design pixels: about its place, growing toward the open water, and whole on the page. */
export function lifeLeft(m: Measure, x: number, box: { readonly w: number; readonly more: number }, hers: boolean): number {
  const left = x * m.k - (box.w - box.more) / 2 - (hers ? 0 : box.more);
  return Math.max(3, Math.min(m.W * m.k - box.w - 3, left));
}

/** A place inside the attack zone, from 0 to 1 across and down, and back. */
export const inZone = (m: Measure, p: Pt): Pt => ({ x: lerp(m.zone.l + 78, m.zone.r - 74, clamp(p.x)), y: lerp(m.zone.t + 50, m.zone.b - 50, clamp(p.y)) });
export const ofZone = (m: Measure, p: Pt): Pt => ({ x: clamp((p.x - m.zone.l - 78) / (m.zone.r - m.zone.l - 152)), y: clamp((p.y - m.zone.t - 50) / (m.zone.b - m.zone.t - 100)) });

// ---- a way through the water -------------------------------------------------------------------------------------------

/** A point of a way: where it is, which way it goes there, and how far along it is. */
export type Step = Pt & { readonly dx: number; readonly dy: number; readonly s: number };
export type Way = { readonly pts: readonly Step[]; readonly len: number };

/** A curve from `S` to `E` by two handles, as points with their direction and their distance along it. */
export function swimway(S: Pt, a: Pt, b: Pt, E: Pt, n = 34): Way {
  return wayThrough(Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return { x: u * u * u * S.x + 3 * u * u * t * a.x + 3 * u * t * t * b.x + t * t * t * E.x, y: u * u * u * S.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * E.y };
  }));
}

/** The way through these places, one after another. */
export function wayThrough(at: readonly Pt[]): Way {
  let s = 0;
  const pts = at.map((p, i) => {
    const q = at[Math.min(at.length - 1, i + 1)]!;
    const o = at[Math.max(0, i - 1)]!;
    const d = Math.hypot(q.x - o.x, q.y - o.y) || 1;
    if (i > 0) s += Math.hypot(p.x - o.x, p.y - o.y);
    return { x: p.x, y: p.y, s, dx: (q.x - o.x) / d, dy: (q.y - o.y) / d };
  });
  return { pts, len: s };
}

/** The way straight from one place to another. */
export const straight = (S: Pt, E: Pt): Way => swimway(S, { x: lerp(S.x, E.x, 0.34), y: lerp(S.y, E.y, 0.34) }, { x: lerp(S.x, E.x, 0.67), y: lerp(S.y, E.y, 0.67) }, E, 6);

/** The point `s` along a way. */
export function along(way: Way, s: number): Step {
  const { pts, len } = way;
  const at = clamp(s, 0, len);
  let i = 1;
  while (i < pts.length - 1 && pts[i]!.s < at) i++;
  const a = pts[i - 1]!;
  const b = pts[i]!;
  const t = b.s === a.s ? 0 : (at - a.s) / (b.s - a.s);
  return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), dx: lerp(a.dx, b.dx, t), dy: lerp(a.dy, b.dy, t), s: at };
}

/** How far along a way that runs across the water `x` is. */
export function reachX(way: Way, x: number): number {
  const { pts } = way;
  const dir = pts[pts.length - 1]!.x < pts[0]!.x ? -1 : 1;
  for (let i = 1; i < pts.length; i++) {
    if ((pts[i]!.x - x) * dir < 0) continue;
    const a = pts[i - 1]!;
    const b = pts[i]!;
    return lerp(a.s, b.s, b.x === a.x ? 0 : clamp((x - a.x) / (b.x - a.x)));
  }
  return way.len;
}

export const nearWay = (way: Way, p: Pt): number => way.pts.reduce((best, q) => Math.min(best, Math.hypot(q.x - p.x, q.y - p.y)), Infinity);

/** What an animal strikes with, facing left, from its middle and in its own heights: its foremost point as it strikes, and the end of its tail. */
export type Fore = { readonly at: Pt; readonly tail: Pt; /** Its foremost once its jaws have shut (`SHUT`). */ readonly shut: Pt };
export const FORE: Fore = { at: { x: -0.8, y: 0 }, tail: { x: 0.8, y: 0 }, shut: { x: -0.8, y: 0 } };
export { SHUT } from "../../skin/jaws.ts";
