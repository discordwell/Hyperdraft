// How her hand lies in its row, on the desk and on a phone. Cards stand side by side as wide as the row lets them, their
// words whole; past that they overlap, all by the same width, and each shows its cost, its name and its picture in what is
// in sight of it (hand-slim.tsx). Either way the row keeps the room one card needs to come up large, so nobody beside it
// ever loses more of itself than it had covered.
//
// Whose place the pointer is on, who goes aside for the card come up and how far, and the row while cards come and go under
// a resting pointer are the shell's (ui/hand/row.ts), asked here of her rows. Nothing here reads a page.

import type { Aside, Row, Strip } from "../../../packages/shell/src/ui/hand/row.ts";
import { goAside, inSight, placeAt, stays } from "../../../packages/shell/src/ui/hand/row.ts";

/**
 * A card's place: from where, how wide it is drawn, how much of that is in sight, from its left edge, and whether it shows
 * no words. `whole`: how wide it has its words, where it is covered only while the row lies round the card under the pointer: it still comes up as large as that makes it.
 */
export type HandPlace = Strip & { readonly inSight: number; readonly narrow: boolean; readonly whole?: number };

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
  /** The row is laid for this many at least, so that it stands the same each turn. */
  readonly least: number;
};

export type HandRow = Row<HandPlace> & { readonly room: number; readonly rules: HandRules };

/** What is left of a gap while a card comes up beside it: the shell's own (`goAside`). */
const TIGHT = 4;

/** How `k` cards lie evenly in `room` px that also holds one of them large: how wide each is, and from one to the next. */
function evenly(k: number, room: number, r: HandRules): { readonly w: number; readonly step: number; readonly narrow: boolean } {
  const w = Math.min(r.most, Math.floor((room - (k - 1) * TIGHT) / (k + r.grows - 1)));
  if (w >= r.whole) return { w, step: w + (k === 1 ? 0 : Math.min(r.gap, Math.floor((room - k * w) / (k - 1)))), narrow: false };
  const step = Math.floor((room - r.large - r.lap) / (k - 1));
  return step >= r.most + r.gap ? { w: r.most, step: r.most + r.gap, narrow: true } : { w: Math.min(r.most, step + r.lap), step, narrow: true };
}

/** A hand lying evenly in the middle of its row. */
export function handRowOf(uids: readonly number[], room: number, rules: HandRules): HandRow {
  const k = Math.max(rules.least, uids.length, 1), { w, step, narrow } = evenly(k, room, rules);
  const x0 = Math.round((room - step * (k - 1) - w) / 2);
  return { uids, room, rules, spots: uids.map((_, i) => ({ x: x0 + i * step, w, inSight: i < uids.length - 1 ? Math.min(step, w) : w, narrow })) };
}

/** Which card the pointer is on at `x` of the row, by its place, or -1. */
export const onAt = (row: HandRow, x: number): number => placeAt(row.spots, x + (row.off ?? 0)) ?? -1;

/** How wide a card is laid out to be looked at, before it grows: as in its place, or, where that shows no words, as wide as has them whole. */
export const laidW = (p: HandPlace, r: HandRules): number => (p.narrow ? (p.whole ?? Math.round(r.large / r.grows)) : p.w);
/** How wide it is once it is looked at, where there is room. */
const largeOf = (p: HandPlace, r: HandRules): number => (p.narrow && p.whole === undefined ? r.large : Math.round(laidW(p, r) * r.grows));

/** The card at `at` come up large: where it stands and how wide, and how far each of the others goes aside for it. */
export const madeWay = (row: HandRow, at: number): Aside | null => (row.spots[at] === undefined ? null : goAside(row.spots, at, largeOf(row.spots[at], row.rules), { left: 0, right: row.room }));

/** How much wider than its place the shell makes a card that is covered in the row, at the least (`goAside`). */
const AT_LEAST = 1.2;
/** The least of a card in sight while the row lies round another, and how narrow one that comes may stand there till the pointer has gone. */
const SIGHT_LEAST = 40;
const COMES = [Number.POSITIVE_INFINITY, 96, 76, 58, 44] as const;

/**
 * The row after cards came and went under a pointer that rests at `x` of it: the card it is on stays there. Where the ones
 * that come have no room beside it as wide as the others, they stand as narrow as they must; past that the row gives way.
 */
export function rowAfter(was: HandRow, uids: readonly number[], x: number): HandRow {
  const { room, rules } = was, now = handRowOf(uids, room, rules), [a, b] = now.spots;
  const keeps = { room: { left: 0, right: room }, wide: Math.max(...was.spots.map((p) => Math.max(largeOf(p, rules), p.w * AT_LEAST))), gives: a === undefined || b === undefined ? 1 : Math.min(1, SIGHT_LEAST / (b.x - a.x)) };
  const lies = COMES.map((most) => {
    const spots = now.spots.map((p, i) => (p.w <= most || was.uids.includes(uids[i]!) ? p : { ...p, w: most, inSight: Math.min(p.inSight, most), narrow: true }));
    return stays(was, { uids, spots }, x, keeps);
  });
  /** How far that row has gone from under the pointer, and how far a card of it reaches past the row's end, even one that lies under a narrower. */
  const gave = (row: Row<HandPlace>): number => {
    const at = placeAt(was.spots, x + (was.off ?? 0)), i = at === null ? -1 : row.uids.indexOf(was.uids[at]!);
    const large = i < 0 ? null : madeWay({ ...row, room, rules }, i), ends = row.spots.map((p, j) => (j === i ? 0 : p.x + p.w + (large?.by[j] ?? 0)));
    return (i < 0 ? 0 : Math.abs(row.spots[i]!.x - was.spots[at!]!.x)) + room * Math.max(0, Math.max(...ends) - room - 1);
  };
  const best = lies.reduce((least, row) => (gave(row) < gave(least) ? row : least));
  const whole = new Map(was.uids.flatMap((uid, i) => { const p = was.spots[i]; return p === undefined || (p.narrow && p.whole === undefined) ? [] : [[uid, p.whole ?? p.w] as const]; }));
  // None reaches out from under a last one that stands narrower.
  const last = best.spots.at(-1), end = last === undefined ? 0 : last.x + last.w;
  const spots = best.spots.map((p, i) => ({ ...p, w: Math.max(p.inSight, Math.min(p.w, end - p.x)), ...(p.narrow && whole.has(best.uids[i]!) ? { whole: whole.get(best.uids[i]!)! } : {}) }));
  return { room, rules, ...best, spots };
}

/** How far inside a card the pointer counts as on it, where it came onto one that had gone aside. */
const IN = 4;
/** The row for a pointer come onto the card at `at` where that one is seen, not where its place is: it is on that card until it leaves the row. */
export function seenOn(row: HandRow, at: number, x: number): HandRow {
  const p = row.spots[at]!, to = p.x + inSight(row.spots, at) - IN;
  return onAt(row, x) === at ? row : { ...row, off: Math.max(p.x + IN, Math.min(to, x)) - x };
}
