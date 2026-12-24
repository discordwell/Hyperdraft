// How high the hands of a dock stand and where along the row, and where she lies under them: reckoned from the page's size, the longest words and the outlines of the pictures.
import type { DesignBox } from '../../../packages/shell/src/game.ts';
import type { Stand } from '../client/her-layer.tsx';
import { ITSELF, STEP } from './beside.ts';
import { HER, JIBS, rests, stance } from './cranes.ts';
import { FLANK, SITS } from './flank.ts';
import type { Handed } from './parts.ts';
import { outlineOf, partIn, partOf } from './parts.ts';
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
/** A place is no wider than this, unless what is held out there is; and for that it is no wider than this. */
const WIDEST = 260, THING = 340;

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
export const dotOf = (knuckles: number, high: number): number => (HAND * high) / knuckles;
/** Every hand stands as tall as the free one at the right end of the station, for the height of a row, and the thing it holds never makes it smaller (asked for so, 2026-12-24): one on a long arm stands deeper in its collar, a fist is up to so much larger than the others, and from there on its forearm is longer. Only an arm that lies along the row, or two of them, is smaller, so that it is not broader than this. */
const TALL = { least: 0.8, most: 0.9, fist: 1.25, broad: 0.9 } as const;
/** How a painted hand stands in its collar: `dot`: how large a dot of its picture is, `foot`: down to where that is seen, `longer`: so many pixels of forearm are put under it, `tips`: so high over the station its fingertips are. */
export type Drawn = { readonly dot: number; readonly foot: number; readonly longer: number; readonly tips: number };
export function drawnOf({ knuckles, wrist, heel }: Handed, /** How far the hand goes by itself (`beside.ts`). */ [left, right, up]: (typeof ITSELF)[string], high: number): Drawn {
  const one = Math.min(dotOf(knuckles, high), (TALL.broad * high) / (left + right)), tip = wrist.y - up, all = up * one;
  if (all > TALL.most * high) { const foot = Math.min(wrist.y, Math.max(heel, tip + (TALL.most * high) / one)); const dot = Math.min(one, (TALL.most * high) / (foot - tip)); return { dot, foot, longer: 0, tips: (foot - tip) * dot }; }
  // It only grows and rises while the thing stays in the row.
  const dot = one * Math.max(1, Math.min(TALL.fist, (TALL.least * high) / all, high / (wrist.y * one), (TALL.broad * high) / ((left + right) * one)));
  const longer = Math.max(0, Math.min(TALL.least * high - up * dot, high - wrist.y * dot)); return { dot, foot: wrist.y, longer, tips: up * dot + longer };
}
/** How far something held out goes to both sides of its wrist: the hand by itself, all of it with the thing, both for the height of the row, and its outline as it is painted. */
export type Shape = { readonly reach: (high: number) => Reach; readonly all: (high: number) => Reach; readonly outline: { readonly of: Outline; readonly wrist: number; readonly drawn: (high: number) => Drawn } | null };
export function shapeOf(find: string): Shape | null {
  const hand = partIn(find)?.hand, sides = outlineOf(find), own = ITSELF[partOf(find) ?? '']; if (hand === undefined || sides === null || own === undefined) return null;
  const drawn = (high: number): Drawn => drawnOf(hand, own, high), to = (left: number, right: number) => (high: number): Reach => { const { dot } = drawn(high); return { left: left * dot, right: right * dot }; };
  return { reach: to(own[0], own[1]), all: to(hand.wrist.x, hand.w - hand.wrist.x), outline: { of: { step: STEP, left: sides[0], right: sides[1] }, wrist: hand.wrist.y, drawn } };
}
/** How far it goes out to one side between two heights over the station, in pixels. */
export function outOf({ all, outline }: Shape, high: number, less: number, side: 'left' | 'right', from: number, to: number): number {
  if (outline === null) return all(high)[side] * less;
  const { dot, foot, longer } = outline.drawn(high), s = dot * less, under = outline.wrist - foot, at = (y: number): number => ((y - longer * less) / s + under) / outline.of.step;
  return Math.max(0, ...outline.of[side].slice(Math.max(0, Math.floor(at(from))), Math.max(0, Math.ceil(at(to))))) * s;
}
/** What it costs stands beside the hand and its thing, never before it and never under it, or it is taken for a part of that: to the right, or to the left (asked for so, 2026-12-23). `high`: how high the hands are. Where the outline is not known it stands beside all of it. The room is that of the hand and of what it costs: the thing goes out of that and ends where the next one begins (asked for so, 2026-12-24). */
export function needOf(shape: Shape, high: number, /** So many containers. */ n: number, side: 'left' | 'right'): (less: number) => Need {
  const own = shape.reach(high);
  return (less) => {
    const out = outOf(shape, high, less, side, 0, n * BOX.h + DARK.over * high), from = Math.max(COLLAR * high, out + DARK.beside), to = from + BOX.w;
    return { left: Math.max(own.left * less, COLLAR * high, side === 'left' ? to : 0), right: Math.max(own.right * less, COLLAR * high, side === 'right' ? to : 0), cost: side === 'right' ? from : -to };
  };
}
/** How large the number of a hand is, for the size of its letters. */
const DIGIT = { w: 0.56, h: 0.84, off: 8 } as const;
/** The number of a hand stands close beside its fingers, as high as their tips: to the left of them, or to the right where the thing goes out to the left; and only where both sides are taken, or free only far from the hand, it lies on the thing (asked for so, 2026-12-24). `x` from the left edge of that, `up` from the station to its upper edge. */
export function numberAt(shape: Shape, high: number, { less, wrist, hand, ends }: Pick<At, 'less' | 'wrist' | 'hand' | 'ends'>, /** So many digits, and so large. */ digits: number, size: number): { readonly x: number; readonly up: number } {
  const up = Math.min(TALL.most * high, Math.max((shape.outline?.drawn(high).tips ?? TALL.least * high) * less, DIGIT.h * size)), w = digits * DIGIT.w * size, out = (side: 'left' | 'right'): number => Math.min(outOf(shape, high, less, side, up - DIGIT.h * size, up), ends[side]), left = wrist - out('left') - DIGIT.off - w, right = wrist + out('right') + DIGIT.off;
  const own = shape.reach(high), near = 0.4 * high, at = wrist - own.left * less; return { x: left >= 0 && at - left - w < near ? left : right + w <= hand && right - wrist - own.right * less < near ? right : Math.max(2, at - DIGIT.off - w), up };
}
/** On which side of each what it costs stands: where the row gets shortest, and to the right if that is about the same. Between two hands there is never the price of both: nobody would know whose is whose. */
function sides(ways: readonly (readonly ((less: number) => Need)[])[], high: number): readonly ((less: number) => Need)[] {
  const /* for the height of the hands, so that a lower row has them on the same sides: with Burning Glass one that was lower was broader (2026-12-24) */ LEFT = 0.08 * high, BOTH = 0.45 * high; let best: { readonly long: number; readonly take: readonly number[] }[] = [{ long: 0, take: [] }];
  for (const way of ways) best = way.map((need, i) => { const { left, right } = need(1), own = left + right + (i > 0 ? LEFT : 0); return best.map(({ long, take }) => ({ long: long + own + (i > 0 && take.at(-1) === 0 ? BOTH : 0), take: [...take, i] })).reduce((a, b) => (b.long < a.long ? b : a)); });
  const { take } = best.reduce((a, b) => (b.long < a.long ? b : a)); return ways.map((way, i) => way[take[i]!]!);
}
/** A place of a row, from the left edge of the page. */
export type At = { readonly left: number; readonly wide: number; /** So wide is the room of the hand by itself: on a phone the words stand beside it. */ readonly hand: number; /** The middle of the collar in it. */ readonly wrist: number; /** So much smaller it is, where there is no room for it. */ readonly less: number; /** So far from the wrist its thing is seen: from there on it is what stands beside it. */ readonly ends: Reach; /** Where what it costs begins in it; null: that has its place already. */ readonly cost: number | null };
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
/** What it needs with all of the thing. */
const broadest = (need: (less: number) => Need, all: Reach) => (less: number): Need => { const { left, right, cost } = need(less); return { left: Math.max(left, all.left * less), right: Math.max(right, all.right * less), cost }; };
type InRow = { readonly room: number } | { readonly ways: readonly ((less: number) => Need)[]; /** With the thing, where that is not made smaller. */ readonly all: Reach; /** So wide is what is said of it, at the least. */ readonly words: number };
/** The places of a row. No hand and no price lies on what is beside it, stands over the words of that, or goes over the edge of the page (2026-12-23); a thing that is broad has a broader place while there is room, and else it ends where the next hand, price or picture begins (asked for so, 2026-12-24). `room`: somebody has one of their own. `ways`: what a hand needs, for each side on which its price may stand. `beside`: the words stand beside each hand, and not under it. */
export function standing(row: readonly InRow[], ends: { readonly first: boolean; readonly last: boolean }, { w, high, gap, side, beside }: { readonly w: number; /** So high the hands are. */ readonly high: number; readonly gap: number; readonly side: number; readonly beside: { readonly hand: number; readonly most: number; /** How wide the words of each stand, who have so much room together. */ readonly words: (room: number) => readonly number[] } | null }): readonly At[] {
  const over = beside === null ? 0 : 3, chosen = sides(row.map((r) => ('ways' in r ? r.ways : [() => ({ left: 0, right: 0, cost: null })])), high), rooms = row.map((r) => ('room' in r ? r.room : null)), sum = (all: readonly (number | null)[]): number => all.reduce<number>((n, x) => n + (x ?? 0), 0), free = w - 2 * side - gap * (row.length - 1) - sum(rooms);
  const those = row.flatMap((r, i) => ('ways' in r ? [{ i, need: chosen[i]!, words: r.words, all: r.all }] : [])), hands: number[] = rooms.map((x) => x ?? 0), less = row.map(() => 1);
  if (beside !== null) for (const { i, need } of those) { hands[i] = Math.max(beside.hand, Math.min(longOf(need, 1) - 2 * over, beside.most)); less[i] = fits(need, hands[i]! + 2 * over); }
  else {
    sizes(those, free).forEach((x, n) => { const { i, need, words } = those[n]!; less[i] = x; hands[i] = Math.max(words, longOf(need, x)); });
    // What is left the broad things have, and then all, the narrow ones first.
    let spare = free - those.reduce((n, { i }) => n + hands[i]!, 0); const lack = those.map(({ i, need, all }) => Math.max(0, Math.min(THING, longOf(broadest(need, all), less[i]!)) - hands[i]!)), lacks = lack.reduce((a, b) => a + b, 0), part = lacks === 0 ? 0 : Math.min(1, spare / lacks);
    if (part > 0) those.forEach(({ i }, n) => { hands[i]! += part * lack[n]!; spare -= part * lack[n]!; });
    const narrow = those.map(({ i }) => i).sort((a, b) => hands[a]! - hands[b]!);
    for (let n = 1; n <= narrow.length && spare > 0; n++) { const up = Math.min(WIDEST, n < narrow.length ? hands[narrow[n]!]! : Infinity), each = Math.min(spare / n, Math.max(0, up - hands[narrow[n - 1]!]!)); for (const i of narrow.slice(0, n)) hands[i]! += each; spare -= each * n; }
  }
  const words = beside?.words(free + sum(rooms) - sum(hands));
  const at = along(hands.map((x, i) => x + (words?.[i] ?? 0)), ends, { w, gap, side }).map((at, i) => {
    const hand = hands[i]!, r = row[i]!; if (!('ways' in r)) return { at: { ...at, hand, wrist: WRIST * hand, less: 1, cost: null }, from: at.left, to: at.left + at.wide, left: 0, right: 0 };
    // The wrist is where all wrists are, but so that nothing of the hand goes further than `over` out of its room, and that as much as can be is seen of the thing.
    const { left, right, cost } = chosen[i]!(less[i]!), all = broadest(chosen[i]!, r.all)(less[i]!), long = all.left + all.right, best = long > hand ? (all.left / long) * hand : Math.max(all.left, Math.min(hand - all.right, WRIST * hand)), wrist = Math.max(left - over, Math.min(hand + over - right, best)), x = at.left + wrist;
    return { at: { ...at, hand, wrist, less: less[i]!, cost: cost === null ? null : wrist + cost }, from: x - left, to: beside === null ? x + right : at.left + hand + over, left: all.left - left, right: beside === null ? all.right - right : 0 };
  });
  // Between two of them is what both things go out into: each has what it needs, or its share of that.
  const between = (a: (typeof at)[number] | undefined, b: (typeof at)[number] | undefined): { readonly to: number; readonly from: number } => { if (a === undefined) return { to: 0, from: 0 }; if (b === undefined) return { to: w, from: w }; const free = Math.max(0, b.from - a.to - gap), share = a.right + b.left === 0 ? 0 : a.right / (a.right + b.left), to = Math.min(a.right, Math.max(free - b.left, share * free)); return { to: a.to + to, from: b.from - Math.min(b.left, free - to) }; };
  return at.map((q, i) => { const x = q.at.left + q.at.wrist; return { ...q.at, ends: { left: x - (beside === null || i === 0 ? between(at[i - 1], q).from : /* its words */ at[i - 1]!.at.left + at[i - 1]!.at.wide + 2), right: (beside === null ? between(q, at[i + 1]).to : q.to) - x } }; });
}
