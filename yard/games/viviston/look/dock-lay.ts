// How high the hands of a dock stand, and where she lies under them: reckoned from the page's size and the longest words alone.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import { BACK, FLANK } from './flank.ts';
import { lies } from './stand.ts';

/** How high a hand stands with what it holds, at the most, as a rule at the least, and where there is no room at all; and how much lower than in a fight she lies. */
const HIGH = { most: 268, least: 188, low: 150, lower: 42 } as const;
/** The bar above; and all that stands under a hand but its sentence: the station, the name. */
const BAR = 54, UNDER = 58;
/** So far her arms reach up over the middle of her place, and so far she hangs under it, for her length. */
export const OVER_HER = FLANK.bays === undefined ? 0.075 : 0.069 - BACK, UNDER_HER = 0.234;
/** The words stand clear of her arms: where they are long the hands of the station get smaller, and then she lies lower and is smaller, by as much as the longest need (asked for so, 2026-12-23). */
export function clear(box: DesignBox, words: number): { readonly high: number; readonly stand: Stand } {
  const at = lies(box), { w, h } = box.size, others = BAR + 6 + UNDER + words + 8, long = (high: number): number => (h - 6 - others - high) / (OVER_HER + UNDER_HER), put = (high: number, w: number): { readonly high: number; readonly stand: Stand } => ({ high: Math.round(high), stand: { ...at, w, y: Math.max(Math.min(at.y + HIGH.lower, h - 6 - UNDER_HER * w), others + high + OVER_HER * w) } });
  const high = Math.max(HIGH.least, Math.min(HIGH.most, h - 6 - others - (OVER_HER + UNDER_HER) * at.w)), wide = Math.min(at.w, long(high));
  return wide >= 0.66 * w ? put(high, wide) : put(HIGH.low, Math.max(0.5 * w, Math.min(0.66 * w, long(HIGH.low))));
}

/** Where the hands of a row stand along it: those with a room of their own have it, and the others share what is left, no wider than `most` (asked for so, 2026-12-23). `ends`: whoever comes in over a side of the page stands at that very edge. */
export function along(own: readonly (number | null)[], ends: { readonly first: boolean; readonly last: boolean }, { w, gap, side, most }: { readonly w: number; readonly gap: number; readonly side: number; readonly most: number }): readonly { readonly left: number; readonly wide: number }[] {
  const from = ends.first ? 0 : side, to = ends.last ? w : w - side, others = own.filter((x) => x === null).length, taken = own.reduce<number>((n, x) => n + (x ?? 0), 0);
  const share = others === 0 ? 0 : Math.min(most, (to - from - taken - gap * (own.length - 1)) / others), all = taken + share * others, spare = to - from - all;
  // They stand in the middle; but from an edge of the page on they are spread evenly.
  const between = own.length > 1 && (ends.first || ends.last) ? spare / (own.length - 1) : gap; let left = ends.first ? 0 : ends.last ? w - all - between * (own.length - 1) : (w - all - gap * (own.length - 1)) / 2;
  return own.map((x) => { const at = { left, wide: x ?? share }; left += at.wide + between; return at; });
}

/** Where in its room the wrist of a hand is, if nothing it holds wants it elsewhere. */
export const WRIST = 0.45;
/** How far something that is held out goes to the left and to the right of the wrist, where it is 1 high. */
export type Reach = { readonly left: number; readonly right: number };
/** A place of a row, from the left edge of the page. */
export type At = { readonly left: number; readonly wide: number; /** So wide is the room of the hand by itself: on a phone the words stand beside it. */ readonly hand: number; /** The middle of the collar in it. */ readonly wrist: number; /** So much smaller is what it holds, that would lie on what is beside it. */ readonly less: number; /** What it costs stands to the left of the collar, under what is held out there. */ readonly under: boolean };
/** So wide may each of these be at the most, that all together have `room`: the broadest give way first. */
function cap(wide: readonly number[], room: number): number {
  let left = room, most = Infinity; const up = [...wide].sort((a, b) => a - b);
  for (const [i, x] of up.entries()) { most = left / (up.length - i); if (x > most) return Math.max(0, most); left -= x; } return Infinity;
}
/** In a row that is so full what is held out does not get smaller than this for a collar or a price: those stand before the next one then. */
const SMALL = 0.5;
/** How much smaller something has to be that goes so far out to both sides, where there is `room`, and its foot stays as large as it is. */
function fits(left: number, right: number, foot: Reach, room: number): number {
  const both = room / (left + right); if (both * left >= foot.left && both * right >= foot.right) return both;
  return Math.max(both * left < foot.left ? (room - foot.left) / right : (room - foot.right) / left, Math.min(both, SMALL));
}
/** The places of a row whose hands are `high`. What is broad in its picture has a broader place, and where there is no more room it is smaller: nothing that is held out lies on what is beside it, or goes over the edge of the page (2026-12-23). `room`: somebody has one of their own. `foot`: so far its collar goes to the left of the wrist, and to the right what it costs; that has its room too, for it stood before what the next hand holds (asked for so, 2026-12-23). `beside`: the words stand beside each hand, and not under it. */
export function standing(row: readonly { readonly room: number | null; readonly reach: Reach | null; readonly foot: Reach }[], ends: { readonly first: boolean; readonly last: boolean }, { w, gap, side, high, beside }: { readonly w: number; readonly gap: number; readonly side: number; readonly high: number; readonly beside: { readonly hand: number; readonly most: number; readonly words: number } | null }): readonly At[] {
  const over = beside === null ? /* between two of them it is dark: a drop touched the fingers of the next hand (asked for so, 2026-12-23) */ 1 : 3, under = (reach: Reach): boolean => /* what is held out far to the left has the dark under it */ reach.left > 0.6 && reach.right < 0.3, feet = row.map(({ reach, foot }) => ({ left: foot.left, right: reach === null || under(reach) ? foot.left : foot.right })), needs = row.map(({ reach }, i) => (reach === null ? 0 : Math.max(reach.left * high, feet[i]!.left) + Math.max(reach.right * high, feet[i]!.right) - 2 * over)), sum = (all: readonly (number | null)[]): number => all.reduce<number>((n, x) => n + (x ?? 0), 0);
  const free = w - 2 * side - gap * (row.length - 1) - sum(row.map((r) => r.room)), others = row.filter((r) => r.room === null).length, equal = Math.min(260, free / Math.max(1, others)), broad = needs.filter((n) => n > equal);
  // Under each hand its words: what needs more than an equal place takes it from the others, but never more than a sixteenth of theirs.
  const most = beside?.most ?? cap(broad, free - 0.94 * equal * (others - broad.length)), hands = row.map(({ room }, i) => room ?? (beside !== null ? Math.max(beside.hand, Math.min(needs[i]!, most)) : needs[i]! > equal ? Math.min(needs[i]!, most) : null));
  const words = beside === null ? 0 : Math.min(beside.words, (free + sum(row.map((r) => r.room)) - sum(hands)) / row.length);
  return along(hands.map((x) => (x === null ? null : x + words)), ends, { w, gap, side, most: 260 }).map((at, i) => {
    const { reach } = row[i]!, hand = beside === null ? at.wide : hands[i]!; if (reach === null) return { ...at, hand, wrist: WRIST * hand, less: 1, under: false };
    // The wrist is where all wrists are, but so that nothing goes further than `over` out of the room of its hand.
    const foot = feet[i]!, all = hand + 2 * over, [a, b] = [reach.left * high, reach.right * high], less = Math.min(1, fits(a, b, foot, all)), left = Math.max(a * less, foot.left) - over, right = hand + over - Math.max(b * less, foot.right);
    return { ...at, hand, wrist: Math.max(left, Math.min(right, WRIST * hand)), less, under: under(reach) };
  });
}
