// A hand whose cards keep their places until the turn is over, for a game that asks for it: a card that leaves the hand
// leaves its place empty and nobody closes up, so that a place, its number key and the way a hand goes to it mean one card for
// the whole turn. Regression (a stranger's run, 2026-12-24): the hand had closed up after a card was played, and another
// card was taken for the one that had stood there.
//
//   seated    whose each place is, step by step
//   joinRow   where one more place stands among them, where more cards are drawn than places are empty (`makeRoom`)
//   byPlace   what the pointer says to such a row (use-row.ts), told in cards

import type { HandSpot } from "./lay.ts";
import type { Strip } from "./row.ts";
import type { ReadRow } from "./use-row.ts";

/**
 * A turn's hand by its places: whose each is, or whose it was last, by the number the place has for the whole turn, which is
 * its key's; and the cards that are in the hand. `beside`: for each place the turn did not begin with, the one it came
 * beside, since more cards were drawn than there were empty places: the last that was taken with it; null where none was.
 * `taken`: the place the last card to come took, while none has left the hand since: a play's cards may come one by one.
 */
type Stood = { readonly whose: readonly number[]; readonly hand: readonly number[]; readonly beside: readonly (number | null)[]; readonly taken: number | null };
export type Seated = Stood & {
  /** The turn they keep their places for, by any name the game has for it, and how many times the hand has been laid anew. */
  readonly turn: string;
  readonly nth: number;
  /** Whether a card has left the hand in this turn: until then all that come are the turn's own hand. */
  readonly begun: boolean;
  /** How the hand has stood before in this turn. */
  readonly were: readonly Stood[];
};

const same = (a: readonly number[], b: readonly number[]): boolean => a.length === b.length && a.every((uid) => b.includes(uid));

/**
 * The places after a step, for the cards in the hand now, in the game's own order. A new turn lays them out in that order. In
 * a turn nobody who stays moves: a card that comes back has its own place if that is still empty, and any other that comes
 * the first empty one, or a new one (`beside`). A hand taken back to what it was (UNDO) stands as it stood then: a card
 * comes back with it. One that is as it was before since the cards drawn meanwhile are played too stays where it is.
 */
export function seated(was: Seated | null, turn: string, hand: readonly number[]): Seated {
  if (was === null || was.turn !== turn) return { turn, nth: (was?.nth ?? 0) + 1, whose: [...hand], hand: [...hand], beside: [], begun: false, taken: null, were: [] };
  if (same(was.hand, hand)) return was;
  const were = [...was.were, { whose: was.whose, hand: was.hand, beside: was.beside, taken: was.taken }];
  const stay = was.hand.filter((uid) => hand.includes(uid)), left = stay.length < was.hand.length, begun = was.begun || left;
  const again = stay.length === hand.length ? undefined : was.were.findLast((w) => same(w.hand, hand) && stay.every((uid) => w.whose.indexOf(uid) === was.whose.indexOf(uid)));
  if (again !== undefined) return { ...was, ...again, begun, were };
  const [whose, beside] = [[...was.whose], [...was.beside]];
  let taken = left ? null : was.taken;
  for (const uid of hand) {
    if (whose.includes(uid)) continue;
    const empty = whose.findIndex((x) => !hand.includes(x));
    if (empty < 0 && begun) beside.push(taken);
    taken = empty < 0 ? whose.length : empty;
    whose[taken] = uid;
  }
  return { ...was, whose, hand: [...hand], beside, begun, taken, were };
}

/** The places from left to right with one more: at the right of the one it came beside, or at the row's end. */
export function putBeside(order: readonly number[], next: number | null, own: number): readonly number[] {
  const at = next === null ? order.length : order.indexOf(next) + 1;
  return [...order.slice(0, at), own, ...order.slice(at)];
}

/**
 * A place as room is made in its row, in whole px: the least of it that has to be seen, and all there is of it. `x`: where it
 * stands, null for a new one. `seen`: how much of it is seen there, where a hand may reach for the card in it; null where
 * nobody does yet: its card came with the new one, or it is empty.
 */
export type Seat = { readonly need: number; readonly wide: number; readonly x: number | null; readonly seen: number | null };
/** How a row's places stand: from 0 as far as `room`, `gap` px between two at the least, and `apart` where neither is in the other's way. */
export type Spacing = { readonly room: number; readonly gap: number; readonly apart: number };

/** What of a card stays under the hand that reaches for its middle, to each side of it, in px. */
const KEPT = 12;

/**
 * The places as they stand with room for all of them, each as wide as it is seen; null where there is none. A card somebody
 * may reach for moves only if it must, as little as it must, and never so far that the middle of where it stood is not on it any
 * more. The others share what is left between them.
 */
export function makeRoom(seats: readonly Seat[], { room, gap, apart }: Spacing): readonly Strip[] | null {
  const last = seats.length - 1;
  const middles = seats.map((s) => (s.seen === null || s.x === null ? null : Math.floor(s.x + s.seen / 2)));
  /** The least x of the place after this one, with this one at `x`. */
  const past = (i: number, x: number): number => Math.max(x + seats[i]!.need, (middles[i] ?? Number.NEGATIVE_INFINITY) + KEPT) + gap;
  /** The most x of this place, with the one after it at `x`. */
  const short = (i: number, x: number): number => Math.min(x - gap - seats[i]!.need, (middles[i] ?? Number.POSITIVE_INFINITY) - KEPT);
  const end = room + gap;
  // From where to where each can start.
  const [least, most]: [number[], number[]] = [[], []];
  for (let i = 0; i <= last; i++) least[i] = i === 0 ? 0 : past(i - 1, least[i - 1]!);
  for (let i = last; i >= 0; i--) most[i] = short(i, i === last ? end : most[i + 1]!);
  if (least.some((x, i) => x > most[i]!)) return null;
  // Those that are reached for where they stood, or as near as the others let them: once with all of these as far left as they
  // can be, once as far right, and then half way between, so that both sides give alike.
  const [left, right]: [number[], number[]] = [[], []];
  for (let i = 0; i <= last; i++) left[i] = Math.max(i === 0 ? 0 : past(i - 1, left[i - 1]!), middles[i] === null ? 0 : Math.min(most[i]!, seats[i]!.x!));
  for (let i = last; i >= 0; i--) right[i] = Math.min(short(i, i === last ? end : right[i + 1]!), middles[i] === null ? end : Math.max(least[i]!, seats[i]!.x!));
  const xs = left.map((x, i) => Math.floor((x + right[i]!) / 2));
  // The others between them: from where the first of them stood, or sharing with the card before.
  for (let from = 0, to = 0; from <= last; from = to + 1) {
    for (to = from; to <= last && middles[to] === null; ) to++;
    if (to === from) continue;
    const run = seats.slice(from, to), stop = to > last ? end : xs[to]!, before = from === 0 ? null : xs[from - 1]!;
    const free = stop - run.reduce((sum, s) => sum + s.need + gap, 0);
    const stood = run.flatMap((s) => s.x ?? []);
    const wants = stood.length > 0 ? Math.min(...stood) : before === null ? 0 : before + Math.min(seats[from - 1]!.wide + apart, Math.floor((stop - before) / (run.length + 1)));
    let x = Math.max(before === null ? 0 : past(from - 1, before), Math.min(wants, free));
    const more = Math.floor((free - x) / run.length);
    for (const [i, s] of run.entries()) {
      xs[from + i] = x;
      x += Math.min(s.wide + apart, s.need + more + gap);
    }
  }
  return xs.map((x, i) => ({ x, w: Math.min(seats[i]!.wide, (i === last ? end : xs[i + 1]!) - gap - x) }));
}

/**
 * Where among the places a new one stands best, and how all stand then; null where there is room for it nowhere. The cards
 * somebody may reach for move the least, then the least of them is covered, then the new ones are the widest; and where it
 * is all one, at `beside`.
 * Regression (a stranger's look, 2026-12-24): the first card played drew two, the second of them had a place at the end, and
 * the whole hand went aside for it: the pointer where one card had stood was on another.
 */
export function joinRow(seats: readonly Seat[], own: Seat, beside: number, spacing: Spacing): { readonly at: number; readonly strips: readonly Strip[] } | null {
  let best: { readonly at: number; readonly strips: readonly Strip[]; readonly costs: readonly number[] } | null = null;
  for (const at of [beside, seats.length, ...seats.keys()]) {
    const all = [...seats.slice(0, at), own, ...seats.slice(at)], strips = makeRoom(all, spacing);
    if (strips === null) continue;
    const costs = [0, 0, 0];
    all.forEach((s, i) => {
      if (s.seen === null || s.x === null) return void (costs[2]! += s.wide - strips[i]!.w);
      costs[0]! += Math.abs(strips[i]!.x - s.x);
      costs[1]! += Math.max(0, s.seen - strips[i]!.w);
    });
    const than = best?.costs, first = than === undefined ? -1 : costs.findIndex((c, i) => c !== than[i]);
    if (than === undefined || (first >= 0 && costs[first]! < than[first]!)) best = { at, strips, costs };
  }
  return best;
}

/** Where among the places from left to right (`order`) each card stands, for `HandProps.keeps`: the cards go to the hand in the order of these. */
export const placesOf = ({ whose, hand }: Pick<Stood, "whose" | "hand">, order: readonly number[]): readonly { readonly uid: number; readonly at: number }[] => order.flatMap((place, at) => (hand.includes(whose[place]!) ? [{ uid: whose[place]!, at }] : []));

/** What tells the places of a hand laid for the `nth` time from any others: it is they that a row keeps under a pointer, and not the cards. */
export const placeIds = (nth: number, order: readonly number[]): readonly number[] => order.map((place) => nth * 1000 + place);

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
