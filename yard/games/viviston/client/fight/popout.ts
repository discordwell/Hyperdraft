// Where several things can be done at one place, they come out beside it as small rings, and the pointer goes on towards one of them.
// (The owner, 2026-12-27: "pop out like I hover over another hand and then 3 little areas appear, one to take it over one to grab
// onto the main ship one to hold it"; and on the same day: "I'd like the[m] to be circular rather than rectangular b/c everything else you grab is a circle".)
// They lie on a bow round the hand, each act always in the same direction, and which of them is meant is told by the direction the pointer has gone in: nobody has
// to hit one. Here is where they lie, which is meant and how long they stay; what they are the board says (`stage.ts`).

import type { Spot } from "./arms-types.ts";
import type { Move } from "./seam.ts";

/** `of`: what it speaks of, which lights up with it. `says`: the number that decides. `slot`: its place on the bow, from the top: 0 to have what is there, 1 to take it over or to do something to it, 2 to hold the hand there, 3, straight down to her, to let go. */
export type Choice = { readonly move: Move; readonly title: string; readonly says: string; readonly of: string; readonly slot: number };
export type Ring = Spot & { readonly r: number };
/** A sign that is a box, by its middle, and whether a point is on it. */
export type Box = Spot & { readonly w: number; readonly h: number };
export const inside = (b: Box, { x, y }: Spot, by = 0): boolean => Math.abs(x - b.x) <= b.w / 2 + by && Math.abs(y - b.y) <= b.h / 2 + by;
/** `of`: the thing they came out of, `hand` where that is, and `at` what they lie round: that, or the pointer where it is on the arm of it. `from`: where the pointer was as they came. `side`: 1 at its right, -1 at its left. `now`: which of them it is as long as the pointer has gone nowhere; -1: none, and letting go does nothing. */
export type Popped = { readonly of: string; readonly hand: Spot; readonly at: Spot; readonly from: Spot; readonly side: 1 | -1; readonly choices: readonly Choice[]; readonly rings: readonly Ring[]; readonly now: number; readonly near: number };

/** So long the pointer is on a thing before they come out, so that a quick pull across it brings out nothing, s; and so long none come there again once one has gone away from them. */
export const OPENS = 0.12, RESTS = 0.6;
/** Whoever goes further than this meanwhile is still on the way, px. */
export const PASSES = 20;
/** So long a hand rests on its own ship, never off it yet, before what it can do there comes out, s. */
export const RESTED = 0.6;
/** How large they are, how far off they lie, how far the pointer has to go before it means one, and how far off them they stay, px. */
export const SIZE = { desk: { r: 38, off: 124, goes: 26, first: -24, low: 72 }, phone: { r: 27, off: 90, goes: 22, first: -16, low: 0 } } as const;
const EDGE = 6, /** The first of them (`first`) lies a little over the level of the hand and the others under it, for the numbers of a ship stand at its top and its left; and where they have to lie at the left, all lie so much lower (`low`). So far it is from one to the next: the number of each stands clear of the one over it. */ STEP = 46, /** No direction this far off all of them means one, and this far off their middle it goes away from them. */ WIDE = 62, /** So far beside the way to a ring it is still on its way there. */ WAY = 36;
const rad = (deg: number): number => (deg * Math.PI) / 180, dir = (a: Spot, b: Spot): number => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI, apart = (a: number, b: number): number => Math.abs(((a - b + 540) % 360) - 180), far = (a: Spot, b: Spot): number => Math.hypot(a.x - b.x, a.y - b.y);

/** How far beside the way from one place to another this is. */
const aside = (p: Spot, a: Spot, b: Spot): number => { const x = b.x - a.x, y = b.y - a.y, u = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y || 1))); return Math.hypot(p.x - a.x - u * x, p.y - a.y - u * y); };

/** Each at the place its act always has; where two would have one, the later goes on to the next that is free. */
export function seated(all: readonly Omit<Choice, "slot">[], slots: readonly number[]): readonly Choice[] {
  const had = new Set<number>(); return all.map((c, i) => { let slot = slots[i]!; while (had.has(slot)) slot++; had.add(slot); return { ...c, slot }; });
}
/** The rings of these acts round `at`: at its right, and at its left where they and their words, so wide, have no room there, or would lie on what else this could go to. */
export function fan(slots: readonly number[], words: number, at: Spot, page: { readonly w: number; readonly h: number; readonly bar: number; readonly phone: boolean }, /** The middles of all else that this could go to. */ others: readonly Spot[] = []): { readonly side: 1 | -1; readonly rings: readonly Ring[] } {
  const { r, off, first, low: lower } = SIZE[page.phone ? "phone" : "desk"], lay = (side: 1 | -1): Ring[] => slots.map((s) => ({ x: at.x + side * off * Math.cos(rad(first + s * STEP)), y: at.y + (side === 1 ? 0 : lower) + off * Math.sin(rad(first + s * STEP)), r }));
  const right = lay(1), left = lay(-1), fits = Math.max(...right.map((q) => q.x)) + r + 8 + words <= page.w - EDGE, there = Math.min(...left.map((q) => q.x)) - r - 8 - words >= EDGE, hides = (all: readonly Ring[]): number => others.filter((o) => all.some((q) => far(q, o) < q.r + 6)).length, /* on the side where they lie on the middle of nothing else, if there is one: over the next ship a ring was taken for that ship */ side = !there || (fits && hides(right) <= hides(left)) ? 1 : -1, all = side === 1 ? right : left;
  const top = Math.min(...all.map((q) => q.y - 1.3 * r)), low = Math.max(...all.map((q) => q.y + r)), down = Math.max(0, page.bar + EDGE - top) || Math.min(0, page.h - EDGE - low); return { side, rings: all.map((q) => ({ ...q, y: q.y + down })) };
}
/** Which of them is meant: the one the pointer is on, else the one in whose direction it has gone. `now` before it has gone anywhere, right on the hand (`hand`: where that is now), or to where none of them is. */
export function meant({ from, rings, near, now }: Popped, p: Spot, hand: Spot): number {
  if (far(p, from) < near || far(p, hand) < SIZE.phone.goes) return now; const on = rings.findIndex((q) => far(p, q) <= q.r + 4); if (on >= 0) return on;
  const way = dir(from, p), all = rings.map((q, i) => ({ i, off: apart(way, dir(from, q)) })).toSorted((a, b) => a.off - b.off)[0]; return all === undefined || all.off > WIDE ? now : all.i;
}
/** Whether they stay: as long as the pointer is on what they came out of, on one of them, or on the way from the one to the other. Gone anywhere else, or on to something else behind them, it is out of them at once: they held on for 210 px, and a hand on its way over a wreck to a ship took the wreck (three players, 2026-12-27). */
export function stands({ at, hand, from, rings, near }: Popped, p: Spot, /** Nothing else is seen there that this could go to. */ bare: boolean): boolean {
  if (far(p, from) < 1.6 * near || far(p, hand) < 1.6 * near || rings.some((q) => far(p, q) <= q.r + 14)) return true;
  /* it begins where the pointer was as they came, at the palm or on the arm, and nobody pulls quite straight; pulled that way and a little too far, over nothing, it is still that ring */ return rings.some((q) => [at, from].some((a) => aside(p, a, q) <= q.r || (far(p, a) <= (bare ? 1.65 * far(q, a) : far(q, a) + q.r) && apart(dir(a, p), dir(a, q)) <= WAY)));
}
