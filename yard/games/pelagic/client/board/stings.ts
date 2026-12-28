// Which corner of a creature's numbers what its Sting will take hangs over: the one where it covers no other number. In
// a crowd on a phone the upper right one, where it hangs else, lies over the next creature's numbers or a life. In design pixels.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Board, Fish, Kin } from "./board.ts";
import { slotsBox } from "./ink/skin-arms.ts";
import type { Measure } from "./measure.ts";
import { along, letter, plateH, plateWide, ruleLetter, lifeBox, lifeLeft, stagesAt } from "./measure.ts";
import type { Pin } from "./pins.ts";
import type { Rest } from "./stand.ts";
import { byHunter, hangs, hunterTag, ruleFoot, statusesOn } from "./stand.ts";

/** `reach`: how far the mark reaches in over its plate, in its own letters. */
export type Corner = { readonly up: boolean; readonly right: boolean; readonly reach: number };
export type Box = { readonly l: number; readonly t: number; readonly r: number; readonly b: number };

const CORNERS: readonly Corner[] = [1.6, 2.3].flatMap((reach) => [true, false].flatMap((up) => [true, false].map((right) => ({ up, right, reach }))));

/** Where it hangs while there is room. */
export const FIRST_CORNER = CORNERS[0]!;
/** The mark's letters. */
export const markSize = (m: Measure): number => letter(m, 16, 11.5);
/** How tall the row is of what its guests give it, which hangs under a creature's numbers (lent.tsx). */
export const lentTall = (size: number): number => Math.round(size * 1.6);

/** The mark at a corner of the numbers `p` (water.tsx `corner` puts it there). */
function markAt(p: Box, c: Corner, size: number): Box {
  const w = size * 2.7 + 5;
  const h = size * 1.3;
  const l = c.right ? p.r - size * c.reach : p.l + size * c.reach - w;
  const t = c.up ? p.t - h + 1 : p.b - 1;
  return { l, t, r: l + w, b: t + h };
}

/** How far numbers that say what comes of a card step aside, so that the water's edge does not cut them and the sounding line does not hang over them. In screen pixels. */
export function stepAside(m: Measure, at: Pin | undefined, x: Fish | Kin): number {
  if (x.then === null || at === undefined) return 0;
  const px = letter(m, 20, 13);
  const half = (plateWide(px, x.plate, x.then) + ("doubt" in x && x.doubt ? 3 + px * 0.8 : 0)) / 2 + 6;
  return Math.max(0, half - (at.x - m.left) * m.k) - Math.max(0, at.x * m.k + half - m.W * m.k);
}

/** Whether a phone, which has no room for both, writes only what the turn makes of one of hers. */
export const saysOnlyThen = (m: Measure, f: Pick<Fish, "then" | "order">): boolean => m.phone && f.then !== null && (f.order.kind === "e" || f.order.kind === "w");

/** Where the price of the ink stands under the places in her arms (ink.tsx `InkPrice`), in screen pixels. */
function priceAt(b: Board, m: Measure): Box {
  const [box, size] = [slotsBox(Math.max(1, b.maren.arms), m), Math.round(letter(m, 24, 15))];
  const t = (box.b - 4) * m.k;
  const mid = ((box.l + box.r) / 2) * m.k;
  return { l: mid - size * 4, r: mid + size * 4, t, b: t + size * 1.42 };
}

/**
 * Where the numbers of hers stand off their places, in screen pixels: clear of the edges (`stepAside`) and of the price of the
 * ink; and of two side by side that have no room beside each other, those of the left one step under the other's, or over them.
 * Played, 2026-12-24: "16/16 → 18/18" lay over the "4/4 → 10/4" of the one beside it.
 */
export function stepsOf(b: Board, m: Measure, pins: ReadonlyMap<string, Pin>): ReadonlyMap<number, { readonly aside: number; readonly under: number }> {
  const px = letter(m, 20, 13);
  const high = plateH(m) * m.k;
  const price = priceAt(b, m);
  const all = b.fish.flatMap((f) => {
    const p = pins.get(`plate:${f.fig}`);
    if (p === undefined || p.fade === 0) return [];
    const more = (f.view.young === null ? 0 : 5 + f.view.young * (px * 0.46 + 2)) + (f.adds > 0 ? px * 2.4 : 0) + (f.goes === "in" || f.eaten !== null ? 4 + px : 0) + (f.view.both ? 7 + px * 1.6 : 0);
    const half = (plateWide(px, f.plate, f.then) - (saysOnlyThen(m, f) ? plateWide(px, f.plate, null) - px * 0.9 : 0) + more) / 2;
    const [x, y] = [p.x * m.k + stepAside(m, p, f), p.y * m.k];
    // A few pixels, or as much as the signs beside the numbers of one that does two things take: whoever is out at her side stays where it is.
    const past = x + half + 2 - price.l;
    const beside = y + high / 2 > price.t && y - high / 2 < price.b;
    // One that strikes from right by it and can still guard says so in signs, and has the water ahead of it to write them in.
    const on = f.view.both && beside && x > (price.l + price.r) / 2 ? Math.max(0, price.r + half + 2 - x) : 0;
    const back = on > 0 ? -on : past > 0 && beside && ((f.then !== null && past < px) || (f.view.both && past < px * 2)) ? past : 0;
    // What its guests give it hangs under its numbers (lent.tsx).
    return [{ f, half, x: x - back, y, aside: x - back - p.x * m.k, foot: high + (f.lent.length > 0 ? lentTall(markSize(m)) : 1) }];
  });
  // From the right, each clear of those that have their place: where it is, else under them, else over them, for under the
  // water's foot nobody reads it (seen, 2026-12-28: "5/8 → 9/12" of the middle one of five at the food).
  const foot = m.H * m.k - px * 0.73;
  const put: { readonly x: number; readonly y: number; readonly half: number; readonly foot: number }[] = [];
  return new Map([...all].sort((a, c) => c.x - a.x).map((a) => {
    const beside = put.filter((c) => Math.abs(a.x - c.x) < a.half + c.half);
    const clear = (y: number): boolean => beside.every((c) => Math.abs(y - c.y) >= high);
    const y = [a.y, Math.max(...beside.map((c) => c.y + c.foot)), Math.min(...beside.map((c) => c.y)) - a.foot].find((y, i) => (i !== 1 || y <= foot) && clear(y)) ?? a.y;
    put.push({ ...a, y });
    return [a.f.id, { aside: a.aside, under: y - a.y }];
  }));
}

/** A creature's numbers as wide as they are written. */
function platesAt(b: Board, m: Measure, pins: ReadonlyMap<string, Pin>): ReadonlyMap<FigureId, Box> {
  const px = letter(m, 20, 13);
  const half = (plateH(m) * m.k) / 2;
  return new Map([...b.fish, ...b.kin].flatMap((x: Fish | Kin): [FigureId, Box][] => {
    const p = pins.get(`plate:${x.fig}`);
    const wide = plateWide(px, x.plate, null) / 2;
    return p === undefined ? [] : [[x.fig, { l: p.x * m.k - wide, r: p.x * m.k + wide, t: p.y * m.k - half, b: p.y * m.k + half }]];
  }));
}

/** The rule of the hunter's own under its life on a desk: as low as it is ever written, and what it does later with it. */
function ruleAt(b: Pick<Board, "hunter">, m: Measure): Box | null {
  if (m.phone || b.hunter === null || b.hunter.own === null) return null;
  const wide = lifeBox(m, { moves: false, doubt: false, marks: 0 }).w / 2;
  const t = stagesAt(m).b;
  return { l: m.hunterBar.x * m.k - wide, r: m.hunterBar.x * m.k + wide, t, b: Math.max(t + ruleLetter(m) * 5, ruleFoot(b, m) * m.k) };
}

/** Both lives, the hunter's stages and its rule, and the number of each strike of its. */
function others(b: Board, m: Measure, rest: Rest): readonly Box[] {
  const px = letter(m, 20, 13);
  const life = (at: { readonly x: number; readonly y: number }, hers: boolean, moves: boolean, marks: number): Box => {
    const box = lifeBox(m, { moves, doubt: hers && b.doubt, marks });
    const l = lifeLeft(m, at.x, box, hers);
    return { l, r: l + box.w, t: at.y * m.k - box.h / 2, b: at.y * m.k + box.h / 2 };
  };
  return [
    life(m.marenBar, true, true, 1),
    // As wide as it comes to be written, so that no mark changes corners as her plan changes that.
    ...(b.hunter === null ? [] : [life(m.hunterBar, false, true, Math.max(1, statusesOn(b.hunter.foe))), stagesAt(m, hangs(b.hunter))]),
    ...[ruleAt(b, m)].filter((x) => x !== null),
    ...[...rest.ways.values()].filter((w) => byHunter(w.lane.ref)).map((w): Box => {
      const p = along(w.way, hunterTag(b, m, w.lane));
      const wide = (px * (m.phone ? 2.4 : 1.16 * (2 + w.lane.flags.length))) / 2;
      return { l: p.x * m.k - wide, r: p.x * m.k + wide, t: p.y * m.k - px * 0.8, b: p.y * m.k + px * 0.8 };
    }),
  ];
}

const over = (a: Box, z: Box): number => Math.max(0, Math.min(a.r, z.r) - Math.max(a.l, z.l) - 2) * Math.max(0, Math.min(a.b, z.b) - Math.max(a.t, z.t) - 2);

/** The corner for each creature of `stung`: the first that covers nothing, else the one that covers least. */
export function stingCorners(b: Board, m: Measure, rest: Rest, pins: ReadonlyMap<string, Pin>, stung: readonly FigureId[]): ReadonlyMap<FigureId, Corner> {
  const out = new Map<FigureId, Corner>();
  if (stung.length === 0) return out;
  const plates = platesAt(b, m, pins);
  const size = markSize(m);
  const fixed = others(b, m, rest);
  const marks: Box[] = [];
  for (const fig of stung) {
    const p = plates.get(fig);
    if (p === undefined) continue;
    const near = [...[...plates].flatMap(([id, x]) => (id === fig ? [] : [x])), ...fixed, ...marks];
    const past = (x: Box): number => (x.l < 0 || x.t < 0 || x.r > m.W * m.k || x.b > m.H * m.k ? 1e4 : 0);
    const best = CORNERS.map((c) => ({ c, box: markAt(p, c, size) })).map((x) => ({ ...x, n: past(x.box) + near.reduce((n, z) => n + over(x.box, z), 0) })).reduce((a, z) => (z.n < a.n ? z : a));
    out.set(fig, best.c);
    marks.push(best.box);
  }
  return out;
}
