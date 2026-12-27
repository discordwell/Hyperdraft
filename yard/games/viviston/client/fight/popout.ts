// Where several things can be done at one place, they come out beside it as small areas, and the pointer goes on to one of them.
// (The owner, 2026-12-27: "pop out like I hover over another hand and then 3 little areas appear, one to take it over one to grab
// onto the main ship one to hold it".) Here is where they lie and how long they stay; what they are the board says (`stage.ts`).

import type { Spot } from "./arms-types.ts";
import type { Move } from "./seam.ts";

/** `of`: what it speaks of, which lights up with it. `says`: the number that decides. */
export type Choice = { readonly move: Move; readonly title: string; readonly says: string; readonly of: string };
/** By its middle. */
export type Box = Spot & { readonly w: number; readonly h: number };
/** `of`: the thing they came out of, and `at` where that is. `now`: which of them it is as long as the pointer has gone to none; -1: none, and letting go does nothing. */
export type Popped = { readonly of: string; readonly at: Spot; readonly choices: readonly Choice[]; readonly boxes: readonly Box[]; readonly now: number };

/** So long the pointer is on a thing before they come out, so that a quick pull across it brings out nothing; and so long it rests on another thing on the way before that one's come instead, s. */
export const OPENS = 0.1, SWITCHES = 0.4;
/** Whoever goes further than this meanwhile is still on the way, px; with areas out it is a rest only where the pointer hardly moves, or those of the next hand came to whoever went slowly. */
export const PASSES = 20, RESTS = 4;
/** So long a hand rests on its own ship, never off it yet, before what it can do there comes out, s. */
export const RESTED = 0.6;
/** How far they stand off, and from one another, px. */
const OFF = { desk: 58, phone: 46 } as const, GAP = 8, EDGE = 6;

export const inside = (b: Box, { x, y }: Spot, by = 0): boolean => Math.abs(x - b.x) <= b.w / 2 + by && Math.abs(y - b.y) <= b.h / 2 + by;
type Mark = Spot & { readonly r: number };
const meets = (b: Box, m: Mark): boolean => Math.hypot(Math.max(0, Math.abs(m.x - b.x) - b.w / 2), Math.max(0, Math.abs(m.y - b.y) - b.h / 2)) < m.r;

/** So many areas of this size at the right of `at`, one over the other, always in the same order and a little bent: so the hand learns them (they came out where there was room, now left, now right, and nobody's could, 2026-12-27). At the left only where they would leave the page, and over or under it where neither side has room or they would lie under the pointer. */
export function lies(n: number, { w, h }: { readonly w: number; readonly h: number }, at: Spot, page: { readonly w: number; readonly h: number; readonly bar: number; readonly phone: boolean }, pointer: Mark): readonly Box[] {
  const off = OFF[page.phone ? "phone" : "desk"], tall = n * h + (n - 1) * GAP, wide = n * w + (n - 1) * GAP, hold = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v)), bend = (i: number): number => 12 * Math.abs(i - (n - 1) / 2);
  const y0 = hold(at.y - tall / 2, page.bar + EDGE, page.h - EDGE - tall), x0 = hold(at.x - wide / 2, EDGE, page.w - EDGE - wide);
  const ways = [1, -1].map((side) => Array.from({ length: n }, (_, i): Box => ({ x: at.x + side * (off + w / 2 - bend(i) + 12), y: y0 + h / 2 + i * (h + GAP), w, h }))).concat([-1, 1].map((side) => Array.from({ length: n }, (_, i): Box => ({ x: x0 + w / 2 + i * (w + GAP), y: at.y + side * (off + h / 2 - bend(i) + 12), w, h }))));
  const fits = (all: readonly Box[]): boolean => all.every((b) => b.x - b.w / 2 >= EDGE && b.x + b.w / 2 <= page.w - EDGE && b.y - b.h / 2 >= page.bar + EDGE - 1 && b.y + b.h / 2 <= page.h - EDGE + 1 && !meets(b, pointer)); return ways.find(fits) ?? ways[0]!;
}

/** Whether the pointer is still about them: on the thing, on one of them, or on the way from the one to the other. As good menus have it: whoever goes slantwise to one of them crosses what lies between, and loses none. */
export function keeps({ at, boxes }: Popped, p: Spot, near: number, /** So much further to every side: for whoever is on the way to them, slowly or in a bow (2026-12-27: whoever hesitated for 2.5 s lost them). */ wide = 0): boolean {
  if (Math.hypot(p.x - at.x, p.y - at.y) <= near || boxes.some((b) => inside(b, p, 10))) return true;
  if (wide > 0) return keeps({ at, boxes: boxes.map((b) => ({ ...b, w: b.w + 2 * wide, h: b.h + 2 * wide })), of: "", choices: [], now: -1 }, p, near + wide);
  return round([...[0, 1, 2, 3, 4, 5].map((i) => ({ x: at.x + near * Math.cos((i * Math.PI) / 3), y: at.y + near * Math.sin((i * Math.PI) / 3) })), ...boxes.flatMap((b) => [-1, 1].flatMap((i) => [-1, 1].map((j) => ({ x: b.x + (i * b.w) / 2, y: b.y + (j * b.h) / 2 }))))]).every((a, i, all) => { const b = all[(i + 1) % all.length]!; return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) >= 0; });
}
/** The line round all of these points, turning as a clock does on the page. */
function round(all: readonly Spot[]): readonly Spot[] {
  const by = all.toSorted((a, b) => a.x - b.x || a.y - b.y), half = (some: readonly Spot[]): Spot[] => { const line: Spot[] = []; for (const p of some) { while (line.length > 1) { const a = line.at(-2)!, b = line.at(-1)!; if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) > 0) break; line.pop(); } line.push(p); } line.pop(); return line; };
  return [...half(by), ...half(by.toReversed())];
}
