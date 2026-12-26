// How her hand lies in its row, on the desk and on a phone. Cards stand side by side as wide as the row lets them, their
// words whole; past that they overlap, all by the same width, and each shows its cost, its name and its picture in what is
// in sight of it (hand-slim.tsx). Either way the row keeps the room one card needs to come up large, so nobody beside it
// ever loses more of itself than it had covered: on a phone, whose cards are small, no more than a fifth of what it shows.
// (The owner's look, 2026-12-23: a card pointed at grew over half of both its neighbours, the cards beside it lay unevenly,
// and a card drawn meanwhile took the one pointed at from under the pointer.)
//
// Whose place the pointer is on, who goes aside for the card come up and how far, and the row while cards come and go under
// a resting pointer are the shell's (ui/hand/row.ts), asked here of her rows. Nothing here reads a page.

import type { Aside, Row, Strip } from "../../../packages/shell/src/ui/hand/row.ts";
import { goAside, inSight, placeAt, standAside, stays } from "../../../packages/shell/src/ui/hand/row.ts";

/**
 * A card's place: from where, how wide it is drawn, how much of that is in sight, from its left edge, whether it shows no
 * words, and how wide it is laid out where it does not, to be looked at: as wide as it had them, where it is covered only
 * while the row lies round the card under the pointer.
 */
export type HandPlace = Strip & { readonly inSight: number; readonly narrow: boolean; readonly laid: number };

export type HandRules = {
  /** The widest a card stands, and the narrowest one is that has its words on it (a phone's never has: Infinity). */
  readonly most: number;
  readonly whole: number;
  readonly gap: number;
  /** How much of each is under the next, once they overlap. */
  readonly lap: number;
  /** How much larger one looked at is than its place, and how wide it is where its place shows no words. */
  readonly grows: number;
  readonly large: number;
  /** Where in its row the hand's middle lies, which is the page's; absent, it is the row's own. */
  readonly middle?: number;
  /** The least of a card in sight there: a hand too full for it, or for its words, takes the whole row. */
  readonly sight: number;
  /** The least share of what a card shows in the row that it still shows while another is large; absent, all of it. */
  readonly gives?: number;
};

export type HandRow = Row<HandPlace> & { readonly room: number; readonly rules: HandRules; /** Cards have gone out of it and nobody has closed up yet (`rowLeft`). */ readonly open?: true };

/** What is left of a gap while a card comes up beside it: the shell's own (`goAside`). */
const TIGHT = 4;

/** How `k` cards lie evenly in `room` px that also holds one of them large: how wide each is, and from one to the next. */
function evenly(k: number, room: number, r: HandRules): { readonly w: number; readonly step: number; readonly narrow: boolean } {
  const w = Math.min(r.most, Math.floor((room - (k - 1) * TIGHT) / (k + r.grows - 1)));
  if (w >= r.whole) return { w, step: w + (k === 1 ? 0 : Math.min(r.gap, Math.floor((room - k * w) / (k - 1)))), narrow: false };
  const step = Math.floor(Math.min((room - r.large - r.lap) / (1 + (r.gives ?? 1) * (k - 2)), (room - r.lap) / k));
  return step >= r.most + r.gap ? { w: r.most, step: r.most + r.gap, narrow: true } : { w: Math.min(r.most, step + r.lap), step, narrow: true };
}

/** A hand lying evenly about the page's middle however few it is (the owner's sheet, 2026-12-24: "centred on 864 for any number of cards"), or about its row's where it needs all of that. */
export function handRowOf(uids: readonly number[], room: number, rules: HandRules): HandRow {
  const k = Math.max(uids.length, 1), page = rules.middle ?? room / 2;
  const all = evenly(k, room, rules), about = evenly(k, 2 * Math.min(page, room - page), rules);
  const fits = about.narrow ? all.narrow && about.step >= rules.sight : true, { w, step, narrow } = fits ? about : all;
  const x0 = Math.round((fits ? page : room / 2) - (step * (k - 1) + w) / 2);
  return { uids, room, rules, spots: uids.map((_, i) => ({ x: x0 + i * step, w, inSight: i < uids.length - 1 ? Math.min(step, w) : w, narrow, laid: narrow ? Math.round(rules.large / rules.grows) : w })) };
}

/** Which card the pointer is on at `x` of the row, by its place, or -1. */
export const onAt = (row: HandRow, x: number): number => placeAt(row.spots, x + (row.off ?? 0)) ?? -1;

/** How wide a card is laid out to be looked at, before it grows: as in its place, or, where that shows no words, as wide as has them whole. */
export const laidW = (p: HandPlace): number => (p.narrow ? p.laid : p.w);
/** How wide it is once it is looked at, where there is room. */
const largeOf = (p: HandPlace, r: HandRules): number => Math.round(laidW(p) * r.grows);

/** The card at `at` come up large: where it stands and how wide, and how far each of the others goes aside for it. */
export const madeWay = (row: HandRow, at: number): Aside | null => (row.spots[at] === undefined ? null : goAside(row.spots, at, largeOf(row.spots[at], row.rules), { left: 0, right: row.room }));

/** How much wider than its place the shell makes a card that is covered in the row, at the least (`goAside`). */
const AT_LEAST = 1.2;
/** The same for one the keys brought up beside a card that keeps its place: the row's spare room is on both its ends, and only one of them is that one's. */
const PAST_LEAST = 1.12;
/** The least of a card in sight while the row lies round another. */
const SIGHT_LEAST = 40;

/** How much of what a card shows in the row it still shows while the row opens past it: its name, set in the middle of that, stays whole. */
const KEEPS = 0.93;

/**
 * The same for one the keys brought up while the pointer rests on the one at `rest`: that one stays where it is, and so do
 * all on its side. The large one opens away from them, as large as the names of those there leave it room.
 */
export function madeWayPast(row: HandRow, at: number, rest: number): Aside | null {
  const { spots, room: right } = row, own = spots[at], next = spots[at + 1], before = spots[at - 1];
  if (own === undefined || rest === at || spots[rest] === undefined) return madeWay(row, at);
  const large = largeOf(own, row.rules), least = Math.min(large, own.w * PAST_LEAST), after = rest > at;
  /** Where it opens from, and the room to the row's other end that the cards there leave it. */
  const from = after ? next!.x - Math.min(TIGHT, Math.max(0, next!.x - own.x - own.w)) : own.x - Math.max(0, own.x - before!.x - before!.w - TIGHT);
  const beyond = (after ? spots.slice(0, at) : spots.slice(at + 1, -1)).reduce((sum, _, i) => sum + KEEPS * inSight(spots, after ? i : at + 1 + i), 0) + (after || next === undefined ? 0 : spots.at(-1)!.w);
  const w = Math.max(least, Math.min(large, (after ? from : right - from) - beyond));
  const x = after ? Math.max(0, from - w) : Math.min(right - w, from);
  return { x, w, by: standAside(spots, at, { x, w }, { left: 0, right }).map((by, i) => (after ? i > at : i < at) ? 0 : by) };
}

/**
 * Which card stands at `x` as the row lies with the one at `at` come up, by its place, or -1: that one, which lies over the
 * others, or one where it has gone aside to. Told by where each is to stand, so that none on its way there is mistaken for it.
 */
export function seenAt({ row, at, way }: { readonly row: HandRow; readonly at: number; readonly way: Aside | null }, x: number): number {
  if (way !== null && x >= way.x && x < way.x + way.w) return at;
  return row.spots.findLastIndex((p, i) => i !== at && x >= p.x + (way?.by[i] ?? 0) && x < p.x + (way?.by[i] ?? 0) + p.w);
}

/** The row after cards came and went under a pointer that rests at `x` of it: the card it is on stays there, by the shell's `stays`. */
export function rowAfter(was: HandRow, uids: readonly number[], x: number): HandRow {
  const { room, rules } = was, now = handRowOf(uids, room, rules), [a, b] = now.spots;
  const wide = Math.max(...was.spots.map((p) => Math.max(largeOf(p, rules), p.w * AT_LEAST)));
  return { room, rules, ...stays(was, now, x, { room: { left: 0, right: room }, wide, gives: a === undefined || b === undefined ? 1 : Math.min(1, SIGHT_LEAST / (b.x - a.x)) }) };
}

/**
 * The row once cards have gone out of it and nobody has moved: the others each where it was seen, `by` so far out of its
 * place, and more of it in sight where the one after it is gone.
 */
export function rowLeft(was: HandRow, uids: readonly number[], by: readonly number[] = []): HandRow {
  const spots = was.spots.map((p, i) => ({ ...p, x: p.x + (by[i] ?? 0) })).filter((_, i) => uids.includes(was.uids[i]!));
  return { uids, room: was.room, rules: was.rules, open: true, spots: spots.map((p, i) => ({ ...p, inSight: inSight(spots, i) })) };
}

/** How far inside a card the pointer counts as on it, where it came onto one that had gone aside. */
const IN = 4;
/** The row for a pointer come onto the card at `at` where that one is seen, not where its place is: it is on that card until it leaves the row. */
export function seenOn(row: HandRow, at: number, x: number): HandRow {
  const p = row.spots[at]!, to = p.x + inSight(row.spots, at) - IN;
  return onAt(row, x) === at ? row : { ...row, off: Math.max(p.x + IN, Math.min(to, x)) - x };
}
/** Where the pointer at `x`, seen on the card at `at`, would be on that one's place: a card come up large reaches out over its place. */
export const inPlace = (row: HandRow, at: number, x: number): number => (row.spots[at] === undefined ? x : x + (seenOn(row, at, x).off ?? 0) - (row.off ?? 0));
