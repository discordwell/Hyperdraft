// How high the hands of a dock stand and where along the row, and where she lies under them: reckoned from the page's size, the longest words and the outlines of the pictures.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import { BACK, FLANK } from './flank.ts';
import { STEP } from './beside.ts';
import type { Handed } from './parts.ts';
import { outlineOf, partIn } from './parts.ts';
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
/** What a hand has to have free to the left and to the right of its wrist, in pixels: with what it holds and what that costs beside it. `cost`: from the wrist to the left edge of that; null: it stands elsewhere. */
export type Need = { readonly left: number; readonly right: number; readonly cost: number | null };
/** So far a collar goes from the wrist, for the height of a hand; and how wide a container is there and how high with the gap over it (`.lk-cost` in dock-css.ts). */
const COLLAR = 0.2, BOX = { w: 58, h: 25 } as const;
/** So much is dark over what it costs, for the height of a hand, and so much beside it. */
const DARK = { over: 0.22, beside: 9 } as const;
/** How far a painted hand with its part goes out to both sides, in dots of its picture, in steps of so many upwards from the wrist (`beside.ts`). */
export type Outline = { readonly step: number; readonly left: readonly number[]; readonly right: readonly number[] };
/** One size of hand for all the station: as wide over the knuckles, for the height of a row, whatever it holds (asked for so, 2026-12-23). How large a dot of its picture is. */
const HAND = 0.25;
export const dotOf = (knuckles: number, high: number): number => (HAND * high) / knuckles;
/** So large is a dot of a painted hand in a row so high: a thing that is longer than that row makes its hand smaller too. */
export const sizeOf = (hand: Handed, high: number): number => Math.min(dotOf(hand.knuckles, high), high / (hand.wrist.y + 8));
/** How far its picture goes to both sides of its wrist, for the height of a row, and its outline there. */
export function reachOf(find: string): { readonly reach?: Reach; readonly outline?: { readonly of: Outline; readonly size: (high: number) => number } } {
  const hand = partIn(find)?.hand; if (hand === undefined) return {};
  const [left, right] = outlineOf(find)!, size = (high: number): number => sizeOf(hand, high); return { reach: { left: hand.wrist.x * size(1), right: (hand.w - hand.wrist.x) * size(1) }, outline: { of: { step: STEP, left, right }, size } };
}
/** What it costs stands beside the hand and its thing, never before it and never under it, or it is taken for a part of that: to the right, or to the left (asked for so, 2026-12-23). `high`: how high the hands are; `size`: pixels for a dot of the outline, where the thing is as large as it can be. */
export function needOf({ reach, outline, size, high, n }: { readonly reach: Reach; /** Null: not known, and it stands beside all of it. */ readonly outline: Outline | null; readonly size: number; readonly high: number; /** So many containers. */ readonly n: number }, side: 'left' | 'right'): (less: number) => Need {
  return (less) => {
    const s = size * less, steps = outline === null ? 0 : Math.ceil((n * BOX.h + DARK.over * high) / (outline.step * s)), out = outline === null ? reach[side] * high * less : Math.max(0, ...outline[side].slice(0, steps)) * s, from = Math.max(COLLAR * high, out + DARK.beside), to = from + BOX.w;
    const left = reach.left * high * less, right = reach.right * high * less;
    return { left: Math.max(left, COLLAR * high, side === 'left' ? to : 0), right: Math.max(right, COLLAR * high, side === 'right' ? to : 0), cost: side === 'right' ? from : -to };
  };
}
/** On which side of each what it costs stands: where the row gets shortest, and to the right if that is about the same. Between two hands there is never the price of both: nobody would know whose is whose. */
function sides(ways: readonly (readonly ((less: number) => Need)[])[]): readonly ((less: number) => Need)[] {
  const LEFT = 16, BOTH = 90; let best: { readonly long: number; readonly take: readonly number[] }[] = [{ long: 0, take: [] }];
  for (const way of ways) best = way.map((need, i) => { const { left, right } = need(1), own = left + right + (i > 0 ? LEFT : 0); return best.map(({ long, take }) => ({ long: long + own + (i > 0 && take.at(-1) === 0 ? BOTH : 0), take: [...take, i] })).reduce((a, b) => (b.long < a.long ? b : a)); });
  const { take } = best.reduce((a, b) => (b.long < a.long ? b : a)); return ways.map((way, i) => way[take[i]!]!);
}
/** A place of a row, from the left edge of the page. */
export type At = { readonly left: number; readonly wide: number; /** So wide is the room of the hand by itself: on a phone the words stand beside it. */ readonly hand: number; /** The middle of the collar in it. */ readonly wrist: number; /** So much smaller is what it holds, that would lie on what is beside it. */ readonly less: number; /** Where what it costs begins in it; null: that has its place already. */ readonly cost: number | null };
/** So wide may each of these be at the most, that all together have `room`: the broadest give way first. */
function cap(wide: readonly number[], room: number): number {
  let left = room, most = Infinity; const up = [...wide].sort((a, b) => a - b);
  for (const [i, x] of up.entries()) { most = left / (up.length - i); if (x > most) return Math.max(0, most); left -= x; } return Infinity;
}
/** Hands beside each other are all smaller by the same in a full row, down to `even`; from there on only the broadest get smaller, down to `least`. So much is dark between two of them. */
const FULL = { even: 0.75, least: 0.4, dark: 12 } as const;
const longOf = (need: (less: number) => Need, less: number): number => { const { left, right } = need(less); return left + right; };
/** How much smaller something has to be that there is `room` for it and for what it costs. */
function fits(need: (less: number) => Need, room: number, most = 1): number { for (let less = most; less > FULL.least; less -= 0.01) if (longOf(need, less) <= room) return less; return FULL.least; }
/** The same for all of a run of hands that has so much room: one size of hand as long as that goes (asked for so, 2026-12-23). */
function sizes(needs: readonly ((less: number) => Need)[], room: number): readonly number[] {
  const free = room - FULL.dark * (needs.length - 1), full = (all: readonly number[]): boolean => needs.reduce((n, need, i) => n + longOf(need, all[i]!), 0) > free;
  for (let less = 1; less >= FULL.even; less -= 0.01) { const all = needs.map(() => less); if (!full(all)) return all; }
  for (let most = Math.max(...needs.map((need) => longOf(need, FULL.even))); most > 0; most -= 4) { const all = needs.map((need) => fits(need, most, FULL.even)); if (!full(all) || all.every((x) => x === FULL.least)) return all; }
  return needs.map(() => FULL.least);
}
type InRow = { readonly room: number } | { readonly ways: readonly ((less: number) => Need)[] };
/** The places of a row. What is broad in its picture has a broader place, and where there is no more room it is smaller: nothing that is held out, and no price, lies on what is beside it or goes over the edge of the page (2026-12-23). `room`: somebody has one of their own. `ways`: what a hand needs, for each side on which its price may stand. `beside`: the words stand beside each hand, and not under it. */
export function standing(row: readonly InRow[], ends: { readonly first: boolean; readonly last: boolean }, { w, gap, side, beside }: { readonly w: number; readonly gap: number; readonly side: number; readonly beside: { readonly hand: number; readonly most: number; readonly words: number } | null }): readonly At[] {
  const over = beside === null ? 0 : 3, chosen = sides(row.map((r) => ('ways' in r ? r.ways : [() => ({ left: 0, right: 0, cost: null })]))), rooms = row.map((r) => ('room' in r ? r.room : null)), sum = (all: readonly (number | null)[]): number => all.reduce<number>((n, x) => n + (x ?? 0), 0);
  const needs = chosen.map((need) => Math.max(0, longOf(need, 1) - 2 * over)), free = w - 2 * side - gap * (row.length - 1) - sum(rooms), others = rooms.filter((r) => r === null).length, equal = Math.min(260, free / Math.max(1, others)), broad = needs.filter((n) => n > equal);
  // Under each hand its words: what needs more than an equal place takes it from the others, but never more than a sixteenth of theirs.
  const most = beside?.most ?? cap(broad, free - 0.94 * equal * (others - broad.length)), hands = rooms.map((room, i) => room ?? (beside !== null ? Math.max(beside.hand, Math.min(needs[i]!, most)) : needs[i]! > equal ? Math.min(needs[i]!, most) : null));
  const words = beside === null ? 0 : Math.min(beside.words, (free + sum(rooms) - sum(hands)) / row.length), at = along(hands.map((x) => (x === null ? null : x + words)), ends, { w, gap, side, most: 260 });
  // The wrist is where all wrists are, but so that nothing goes further than `over` out of the room of its hand.
  const put = (i: number, less: number): At => { const hand = beside === null ? at[i]!.wide : hands[i]!, { left, right, cost } = chosen[i]!(less), wrist = Math.max(left - over, Math.min(hand + over - right, WRIST * hand)); return { ...at[i]!, hand, wrist, less, cost: cost === null ? null : wrist + cost }; };
  const all = row.map((_, i) => put(i, beside === null || rooms[i] !== null ? 1 : fits(chosen[i]!, hands[i]! + 2 * over))); if (beside !== null) return all;
  // Over its words a hand stands freer: hands that are beside each other share all the room of theirs, and one gives way to the next.
  for (let from = 0; from < row.length; from++) {
    if (rooms[from] !== null) continue; let to = from; while (to + 1 < row.length && rooms[to + 1] === null) to++;
    const lo = from === 0 ? side : at[from - 1]!.left + at[from - 1]!.wide + gap, hi = to === row.length - 1 ? w - side : at[to + 1]!.left - gap, run = chosen.slice(from, to + 1), less = sizes(run, hi - lo), of = run.map((need, i) => need(less[i]!)), stands = run.map((_, i) => { const { left, wrist } = put(from + i, less[i]!); return left + wrist; });
    of.forEach(({ left }, i) => { stands[i] = Math.max(stands[i]!, left + (i === 0 ? lo : stands[i - 1]! + of[i - 1]!.right + FULL.dark)); });
    for (let i = run.length - 1; i >= 0; i--) stands[i] = Math.min(stands[i]!, (i === run.length - 1 ? hi : stands[i + 1]! - of[i + 1]!.left - FULL.dark) - of[i]!.right);
    stands.forEach((x, i) => { const wrist = x - at[from + i]!.left, { cost } = of[i]!; all[from + i] = { ...at[from + i]!, hand: at[from + i]!.wide, wrist, less: less[i]!, cost: cost === null ? null : wrist + cost }; }); from = to;
  }
  return all;
}
