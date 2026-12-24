// How high the hands of a dock stand and where along the row, and where she lies under them: reckoned from the page's size, the longest words and the outlines of the pictures.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import { STEP } from './beside.ts';
import { HER, JIBS, rests, stance } from './cranes.ts';
import { FLANK, SITS } from './flank.ts';
import type { Handed } from './parts.ts';
import { outlineOf, partIn } from './parts.ts';
import { lies } from './stand.ts';

/** How high a hand stands with what it holds, at the most, as a rule at the least, and where there is no room at all. */
const HIGH = { most: 268, least: 188, low: 150 } as const;
/** The bar above; and all that stands under a hand but its sentence: the station, the name. */
const BAR = 54, UNDER = 58;
/** How far she and what is hers go from the middle of the room a page gives her, for her length: up over her back with arms that rest there, and down to her belly. */
export const OVER_HER = FLANK.bays === undefined ? 0.075 : 0.096, UNDER_HER = 0.234;
/** Her cranes at a dock, as they stand on their posts with nothing to do: from where to where along her and how high their upper edge is, in dots of her picture. */
export const CRANES: readonly { readonly from: number; readonly to: number; readonly top: number }[] = FLANK.bays === undefined ? [] : JIBS.map(({ post }, i) => { const { wrist, top } = stance(i, rests(i)); return { from: HER.x + (post.x - 14) * HER.k, to: HER.x + (wrist.x + 32) * HER.k, top: HER.y + top * HER.k }; });
/** The words of a place at a dock: from where to where on the page, and how high they are. */
export type Words = { readonly from: number; readonly to: number; readonly deep: number };
/** The highest of her under these words, her arms with her, as far under the middle of her place, for her length. */
const topUnder = ({ from, to }: Words, { x, w }: Pick<Stand, 'x' | 'w'>): number => {
  const dot = (at: number): number => ((at - x) / w - SITS.x + 0.5) * FLANK.w, [a, b] = [dot(from), dot(to)], line = FLANK.back, at = (d: number): number => { const i = line.findIndex(([q]) => q >= d); if (i <= 0) return line.at(i === 0 ? 0 : -1)![1]; const [p, q] = [line[i - 1]!, line[i]!]; return p[1] + ((q[1] - p[1]) * (d - p[0])) / (q[0] - p[0]); };
  const back = Math.min(at(a), at(b), ...line.filter(([d]) => d > a && d < b).map(([, y]) => y)) / FLANK.w, arms = CRANES.filter((q) => b > q.from && a < q.to).map((q) => q.top / FLANK.w);
  return SITS.y - FLANK.h / FLANK.w / 2 + Math.min(back, ...arms);
};
/** At a dock her arms stand on her back as cranes do, over her open bays, and all the words end over them: the hands of the station are as high as that leaves them room, and then she is as long as she can be (asked for so, 2026-12-23). */
export function clear(box: DesignBox, words: readonly Words[]): { readonly high: number; readonly stand: Stand } {
  const at = lies(box), { w, h } = box.size, stands = (long: number): Stand => ({ ...at, w: long, y: h - 6 - UNDER_HER * long });
  const fits = (high: number, long: number): boolean => { const stand = stands(long); return words.every((q) => BAR + 6 + high + UNDER + q.deep + 8 <= stand.y + topUnder(q, stand) * long); };
  const most = (from: number, to: number, is: (x: number) => boolean): number => { let x = from; while (x > to && !is(x)) x -= 4; return Math.max(x, to); };
  // She is at least so much of the page long, before a hand gets smaller than it is as a rule.
  let high: number = HIGH.low; for (const share of [0.7, 0.64]) { const x = most(HIGH.most, HIGH.least, (q) => fits(q, share * w)); if (fits(x, share * w)) { high = x; break; } }
  return { high, stand: stands(most(at.w, 0.5 * w, (long) => fits(high, long))) };
}

/** Where the places of a row stand along it. `ends`: whoever comes in over a side of the page stands at that very edge. */
function along(wide: readonly number[], ends: { readonly first: boolean; readonly last: boolean }, { w, gap, side }: { readonly w: number; readonly gap: number; readonly side: number }): readonly { readonly left: number; readonly wide: number }[] {
  const from = ends.first ? 0 : side, to = ends.last ? w : w - side, all = wide.reduce((a, b) => a + b, 0), spare = to - from - all;
  // They stand in the middle; but from an edge of the page on they are spread evenly.
  const between = wide.length > 1 && (ends.first || ends.last) ? spare / (wide.length - 1) : gap; let left = ends.first ? 0 : ends.last ? w - all - between * (wide.length - 1) : (w - all - gap * (wide.length - 1)) / 2;
  return wide.map((x) => { const at = { left, wide: x }; left += x + between; return at; });
}
/** A place is no wider than this, unless what is held out there is. */
const WIDEST = 260;

/** Where in its room the wrist of a hand is, if nothing it holds wants it elsewhere. */
export const WRIST = 0.45;
/** How far something that is held out goes to the left and to the right of the wrist, in pixels. */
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
/** The numbers of the hands stand on one line at the top of the row, so high: nothing that is held out goes up into that. */
const NUMBERS = 34;
export const dotOf = (knuckles: number, high: number): number => (HAND * high) / knuckles;
/** So large is a dot of a painted hand in a row so high: a thing that is longer than that makes its hand smaller too. */
export const sizeOf = (hand: Handed, high: number): number => Math.min(dotOf(hand.knuckles, high), (high - (high > 120 ? NUMBERS : 0)) / (hand.wrist.y + 8));
/** How far something held out goes to both sides of its wrist: all of it, for the height of the row, and its outline as it is painted, `size` pixels for a dot of that in a row so high. */
export type Shape = { readonly reach: (high: number) => Reach; readonly outline: { readonly of: Outline; readonly size: (high: number) => number } | null };
export function shapeOf(find: string): Shape | null {
  const hand = partIn(find)?.hand, sides = outlineOf(find); if (hand === undefined || sides === null) return null;
  const size = (high: number): number => sizeOf(hand, high); return { reach: (high) => ({ left: hand.wrist.x * size(high), right: (hand.w - hand.wrist.x) * size(high) }), outline: { of: { step: STEP, left: sides[0], right: sides[1] }, size } };
}
/** What it costs stands beside the hand and its thing, never before it and never under it, or it is taken for a part of that: to the right, or to the left (asked for so, 2026-12-23). `high`: how high the hands are. Where the outline is not known it stands beside all of it. */
export function needOf({ reach, outline }: Shape, high: number, /** So many containers. */ n: number, side: 'left' | 'right'): (less: number) => Need {
  const all = reach(high);
  return (less) => {
    const s = (outline?.size(high) ?? 1) * less, steps = outline === null ? 0 : Math.ceil((n * BOX.h + DARK.over * high) / (outline.of.step * s)), out = outline === null ? all[side] * less : Math.max(0, ...outline.of[side].slice(0, steps)) * s, from = Math.max(COLLAR * high, out + DARK.beside), to = from + BOX.w;
    return { left: Math.max(all.left * less, COLLAR * high, side === 'left' ? to : 0), right: Math.max(all.right * less, COLLAR * high, side === 'right' ? to : 0), cost: side === 'right' ? from : -to };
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
/** The hands of a full row are all smaller by the same, down to `even`; from there on only the broadest get smaller, down to `least`. */
const FULL = { even: 0.66, least: 0.36 } as const;
const longOf = (need: (less: number) => Need, less: number): number => { const { left, right } = need(less); return left + right; };
/** How much smaller something has to be that there is `room` for it and for what it costs. */
function fits(need: (less: number) => Need, room: number, most = 1): number { for (let less = most; less > FULL.least; less -= 0.01) if (longOf(need, less) <= room) return less; return FULL.least; }
/** The same for all of a row, where they have so much room together: one size of hand as long as that goes (asked for so, 2026-12-23). `words`: a place is never narrower than what is said there. */
function sizes(all: readonly { readonly need: (less: number) => Need; readonly words: number }[], room: number): readonly number[] {
  const full = (less: readonly number[]): boolean => all.reduce((n, { need, words }, i) => n + Math.max(words, longOf(need, less[i]!)), 0) > room;
  for (let less = 1; less >= FULL.even; less -= 0.01) { const same = all.map(() => less); if (!full(same)) return same; }
  for (let most = Math.max(...all.map(({ need }) => longOf(need, FULL.even))); most > 0; most -= 4) { const each = all.map(({ need }) => fits(need, most, FULL.even)); if (!full(each) || each.every((x) => x === FULL.least)) return each; }
  return all.map(() => FULL.least);
}
type InRow = { readonly room: number } | { readonly ways: readonly ((less: number) => Need)[]; /** So wide is what is said of it, at the least. */ readonly words: number };
/** The places of a row. What is broad in its picture has a broader place, and where there is no more room it is smaller: nothing that is held out, and no price, lies on what is beside it, stands over the words of that, or goes over the edge of the page (2026-12-23). `room`: somebody has one of their own. `ways`: what a hand needs, for each side on which its price may stand. `beside`: the words stand beside each hand, and not under it. */
export function standing(row: readonly InRow[], ends: { readonly first: boolean; readonly last: boolean }, { w, gap, side, beside }: { readonly w: number; readonly gap: number; readonly side: number; readonly beside: { readonly hand: number; readonly most: number; /** How wide the words of each stand, who have so much room together. */ readonly words: (room: number) => readonly number[] } | null }): readonly At[] {
  const over = beside === null ? 0 : 3, chosen = sides(row.map((r) => ('ways' in r ? r.ways : [() => ({ left: 0, right: 0, cost: null })]))), rooms = row.map((r) => ('room' in r ? r.room : null)), sum = (all: readonly (number | null)[]): number => all.reduce<number>((n, x) => n + (x ?? 0), 0), free = w - 2 * side - gap * (row.length - 1) - sum(rooms);
  const those = row.flatMap((r, i) => ('ways' in r ? [{ i, need: chosen[i]!, words: r.words }] : [])), hands: number[] = rooms.map((x) => x ?? 0), less = row.map(() => 1);
  if (beside !== null) for (const { i, need } of those) { hands[i] = Math.max(beside.hand, Math.min(longOf(need, 1) - 2 * over, beside.most)); less[i] = fits(need, hands[i]! + 2 * over); }
  else {
    sizes(those, free).forEach((x, n) => { const { i, need, words } = those[n]!; less[i] = x; hands[i] = Math.max(words, longOf(need, x)); });
    // What is left all have, the narrow ones first.
    let spare = free - those.reduce((n, { i }) => n + hands[i]!, 0); const narrow = those.map(({ i }) => i).sort((a, b) => hands[a]! - hands[b]!);
    for (let n = 1; n <= narrow.length && spare > 0; n++) { const up = Math.min(WIDEST, n < narrow.length ? hands[narrow[n]!]! : Infinity), each = Math.min(spare / n, Math.max(0, up - hands[narrow[n - 1]!]!)); for (const i of narrow.slice(0, n)) hands[i]! += each; spare -= each * n; }
  }
  const words = beside?.words(free + sum(rooms) - sum(hands));
  // The wrist is where all wrists are, but so that nothing goes further than `over` out of the room of its hand.
  return along(hands.map((x, i) => x + (words?.[i] ?? 0)), ends, { w, gap, side }).map((at, i) => {
    const hand = hands[i]!; if (rooms[i] !== null) return { ...at, hand, wrist: WRIST * hand, less: 1, cost: null };
    const { left, right, cost } = chosen[i]!(less[i]!), wrist = Math.max(left - over, Math.min(hand + over - right, WRIST * hand)); return { ...at, hand, wrist, less: less[i]!, cost: cost === null ? null : wrist + cost };
  });
}
