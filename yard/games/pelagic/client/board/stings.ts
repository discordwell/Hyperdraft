// Which corner of a creature's numbers what its Sting will take hangs over: the one where it covers no other number. In
// a crowd on a phone the upper right one, where it hangs else, lies over the next creature's numbers or a life. In design pixels.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { PlateNumbers } from "../../mechanics/fall/observe.ts";
import type { Board, Fish, Kin } from "./board.ts";
import type { Measure } from "./measure.ts";
import { along, letter, lifeBox, lifeLeft } from "./measure.ts";
import type { Pin } from "./pins.ts";
import { plateH } from "./pins.ts";
import type { Rest } from "./stand.ts";
import { byHunter, hunterTag, statusesOn } from "./stand.ts";

/** `reach`: how far the mark reaches in over its plate, in its own letters. */
export type Corner = { readonly up: boolean; readonly right: boolean; readonly reach: number };
export type Box = { readonly l: number; readonly t: number; readonly r: number; readonly b: number };

const CORNERS: readonly Corner[] = [1.6, 2.3].flatMap((reach) => [true, false].flatMap((up) => [true, false].map((right) => ({ up, right, reach }))));

/** Where it hangs while there is room. */
export const FIRST_CORNER = CORNERS[0]!;
/** The mark's letters. */
export const markSize = (m: Measure): number => letter(m, 16, 11.5);

/** The mark at a corner of the numbers `p` (water.tsx `corner` puts it there). */
export function markAt(p: Box, c: Corner, size: number): Box {
  const w = size * 2.7 + 5;
  const h = size * 1.3;
  const l = c.right ? p.r - size * c.reach : p.l + size * c.reach - w;
  const t = c.up ? p.t - h + 1 : p.b - 1;
  return { l, t, r: l + w, b: t + h };
}

/** How wide a creature's numbers are, "2/3" or "2/3 → 4/5", in letters of `px`. */
const plateWide = (px: number, p: PlateNumbers, then: PlateNumbers | null): number => px * (`${p.power}/${p.toughness}`.length * 0.56 + 0.9) + (then === null ? 0 : 4 + px * (`${then.power}/${then.toughness}`.length * 0.56 + 1.2));

/** How far numbers that say what comes of a card step aside, so that the water's edge does not cut them. In screen pixels. */
export function stepAside(m: Measure, at: Pin | undefined, x: Fish | Kin): number {
  if (x.then === null || at === undefined) return 0;
  const px = letter(m, 20, 13);
  const half = (plateWide(px, x.plate, x.then) + ("doubt" in x && x.doubt ? 3 + px * 0.8 : 0)) / 2 + 6;
  return Math.max(0, half - at.x * m.k) - Math.max(0, at.x * m.k + half - m.W * m.k);
}

/** A creature's numbers as wide as they are written. */
export function platesAt(b: Board, m: Measure, pins: ReadonlyMap<string, Pin>): ReadonlyMap<FigureId, Box> {
  const px = letter(m, 20, 13);
  const half = (plateH(m) * m.k) / 2;
  return new Map([...b.fish, ...b.kin].flatMap((x: Fish | Kin): [FigureId, Box][] => {
    const p = pins.get(`plate:${x.fig}`);
    const wide = plateWide(px, x.plate, null) / 2;
    return p === undefined ? [] : [[x.fig, { l: p.x * m.k - wide, r: p.x * m.k + wide, t: p.y * m.k - half, b: p.y * m.k + half }]];
  }));
}

/** The row of the hunter's three stages: under its life on a desk; on a phone over it, at the page's edge, since its kin crowd up to the life. */
export function stagesAt(m: Measure): Box {
  const size = letter(m, 16, 11.5);
  const wide = size * 11.7;
  const high = size * 1.6 + 3;
  const y = m.hunterBar.y * m.k;
  if (!m.phone) return { l: m.hunterBar.x * m.k - wide / 2, r: m.hunterBar.x * m.k + wide / 2, t: y + letter(m, 27, 15) * 0.95, b: y + letter(m, 27, 15) * 0.95 + high };
  const b = y - lifeBox(m, { moves: true, doubt: false, marks: 0 }).h / 2 - 1;
  return { l: m.W * m.k - 4 - wide, r: m.W * m.k - 4, t: b - high, b };
}

/** Both lives, the hunter's stages, and the number of each strike of its. */
function others(b: Board, m: Measure, rest: Rest): readonly Box[] {
  const px = letter(m, 20, 13);
  const life = (at: { readonly x: number; readonly y: number }, hers: boolean, moves: boolean, marks: number): Box => {
    const box = lifeBox(m, { moves, doubt: hers && b.doubt, marks });
    const l = lifeLeft(m, at.x, box, hers);
    return { l, r: l + box.w, t: at.y * m.k - box.h / 2, b: at.y * m.k + box.h / 2 };
  };
  return [
    life(m.marenBar, true, true, 1),
    ...(b.hunter === null ? [] : [life(m.hunterBar, false, b.hunter.after !== b.hunter.hp, statusesOn(b.hunter.foe)), stagesAt(m)]),
    ...[...rest.ways.values()].filter((w) => byHunter(w.lane.ref)).map((w): Box => {
      const p = along(w.way, hunterTag(b, m));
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
