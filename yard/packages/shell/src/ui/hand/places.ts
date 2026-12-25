// A hand whose cards keep their places until the turn is over, for a game that asks for it: a card that leaves the hand
// leaves its place empty and nobody closes up, so that a place, its number key and the way a hand goes to it mean one card for
// the whole turn. Regression (a stranger's run, 2026-12-24): the hand had closed up after a card was played, and another
// card was taken for the one that had stood there.
//
//   seated   whose each place is, step by step
//   byPlace  what the pointer says to such a row (use-row.ts), told in cards

import type { HandSpot } from "./lay.ts";
import type { ReadRow } from "./use-row.ts";

/** A turn's hand by its places: whose each is, or whose it was last, and the cards that are in the hand. */
type Stood = { readonly whose: readonly number[]; readonly hand: readonly number[] };
export type Seated = Stood & {
  /** The turn they keep their places for, by any name the game has for it, and how many times the hand has been laid anew. */
  readonly turn: string;
  readonly nth: number;
  /** How the hand has stood before in this turn. */
  readonly were: readonly Stood[];
};

const same = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((uid) => b.includes(uid));

/**
 * The places after a step, for the cards in the hand now, in the game's own order. A new turn lays them out in that order. In
 * a turn nobody who stays moves: a card that comes back has its own place if that is still empty, and any other that comes
 * the first empty one, or a new one at the end. A hand taken back to what it was (UNDO) stands as it stood then.
 */
export function seated(was: Seated | null, turn: string, hand: readonly number[]): Seated {
  if (was === null || was.turn !== turn) return { turn, nth: (was?.nth ?? 0) + 1, whose: [...hand], hand: [...hand], were: [] };
  if (same(was.hand, hand)) return was;
  const were = [...was.were, { whose: was.whose, hand: was.hand }];
  const stay = was.hand.filter((uid) => hand.includes(uid));
  const again = was.were.findLast((w) => same(w.hand, hand) && stay.every((uid) => w.whose.indexOf(uid) === was.whose.indexOf(uid)));
  if (again !== undefined) return { ...was, ...again, were };
  const whose = [...was.whose];
  for (const uid of hand) {
    if (whose.includes(uid)) continue;
    const empty = whose.findIndex((x) => !hand.includes(x));
    whose[empty < 0 ? whose.length : empty] = uid;
  }
  return { ...was, whose, hand: [...hand], were };
}

/** The place of each card, for `HandProps.keeps`: the cards go to the hand in the order of these. */
export const placesOf = ({ whose, hand }: Stood): readonly { readonly uid: number; readonly at: number }[] => whose.flatMap((uid, at) => (hand.includes(uid) ? [{ uid, at }] : []));

/** What tells the places of a hand laid for the `nth` time from any others: it is they that a row keeps under a pointer, and not the cards. */
export const placeIds = (nth: number, n: number): readonly number[] => Array.from({ length: n }, (_, i) => nth * 1000 + i);

/** A row of places as its cards (`uids`, each in the place `at` has for it) are asked for and read. An empty place is nobody's. */
export function byPlace(row: ReadRow<HandSpot>, ids: readonly number[], uids: readonly number[], at: readonly number[]): ReadRow<HandSpot> {
  const cardIn = (id: number | null): number | null => (id === null ? null : (uids[at.indexOf(ids.indexOf(id))] ?? null));
  const placeOf = (uid: number): number => ids[at[uids.indexOf(uid)] ?? -1] ?? -1;
  return {
    ...row,
    on: cardIn(row.on),
    under: (x) => cardIn(row.under(x)),
    whose: (uid, x) => cardIn(row.whose(placeOf(uid), x)) ?? uid,
    reads: (uid, x, off) => row.reads(placeOf(uid), x, off),
  };
}

/**
 * The places of the cards alone, of all the row's: one with an empty place after it lies under nobody there, and is seen as
 * far as the next card.
 */
export const spotsAt = (spots: readonly HandSpot[], at: readonly number[]): readonly HandSpot[] =>
  at.map((place, i) => {
    const own = spots[place]!, next = at[i + 1];
    if (next === place + 1 || (next === undefined && place === spots.length - 1)) return own;
    return { ...own, inSight: next === undefined ? own.w : Math.min(own.w, spots[next]!.x - own.x) };
  });
