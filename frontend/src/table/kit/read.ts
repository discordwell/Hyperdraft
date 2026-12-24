/**
 * Where a card stands that is read: pure sums, so that it is the same in every game. `Inspect.tsx` draws it, `Hand.tsx` makes
 * way for it.
 */
import { clearOf, covered, type Box } from './clear';

/** Which card is read: one of the hand, which comes up itself; one of several to compare, which stays where it lies; or a thing on the table. */
export type Way = 'hand' | 'row' | 'table';
/** Which side of the thing its words stand on. */
export type Side = 'left' | 'right' | 'above' | 'below';

const GAP = 12;
/** Smaller than this (the side of a square as large, px) a thing's picture tells more held up than where it stands. */
const SMALL = 84;
export const small = (r: { width: number; height: number }): boolean => Math.sqrt(r.width * r.height) < SMALL;

const within = (v: number, from: number, to: number) => (from > to ? (from + to) / 2 : Math.max(from, Math.min(to, v)));

/**
 * A hand whose card `up` has come up, `wide` px wide: where each card lies and the middle of the one that is up, in px from the
 * middle of the hand. What comes up covers the place it came from, and of every other card its own strip is still seen, so that
 * the mouse goes from one to the next: each lies over the one to its left.
 * `box`: how wide the hand is; `step`: from one card to the next while none is up; `mid`: which of them lies in the middle, where that is not the middle one.
 */
export function makesWay({ n, up, wide, card, box, step, mid = (n - 1) / 2 }: { n: number; up: number; wide: number; card: number; box: number; step: number; mid?: number }): { at: number[]; middle: number } {
  const lies = Array.from({ length: n }, (_, i) => (i - mid) * step), end = Math.max(box / 2, lies[n - 1] + card / 2), over = Math.max(0, (wide - card) / 2);
  const before = up, after = n - 1 - up, bit = Math.max(0, Math.min(step * 0.8, card * 0.4, (2 * end - wide - card) / Math.max(1, n - 2)));
  // As near to its own place as leaves the others their strips; but always over what was seen of it, where the mouse is.
  const wants = within(lies[up], before * bit + wide / 2 - end, end - wide / 2 - (after ? (after - 1) * bit + (after > 1 ? card : bit) : 0));
  const least = lies[up] - card / 2 + (after ? Math.min(card, step * 1.1) : card) - wide / 2;
  const middle = Math.max(Math.min(least, lies[up]), Math.min(lies[up] + over, wants)), left = middle - wide / 2, right = middle + wide / 2;
  const at = lies.slice();
  const one = Math.min(step, (left + end) / Math.max(1, before)), next = Math.min(step, (end - card - right) / Math.max(1, after - 1));
  for (let k = 1; k <= before; k++) at[up - k] = Math.min(lies[up - k], left - k * one + card / 2);
  for (let k = 1; k <= after; k++) at[up + k] = Math.max(lies[up + k], Math.min(right + (k - 1) * next, end - card) + card / 2);
  return { at, middle };
}

/** The card that lies at `x` in a row at rest, where each lies over the one to its left: `lies` are the middles, all from the middle of the hand. */
export const overRow = (lies: readonly number[], card: number, x: number): number => Math.max(0, lies.filter((middle) => middle - card / 2 <= x).length - 1);

/**
 * The card whose own place in the row at rest the mouse has come to, while card `up` covers it: `lies` are the middles of the cards at
 * rest, `x` where the mouse is and `from` where it was as `up` came up, all from the middle of the hand. What is up is wider than its
 * place, so whoever went along the row had to go to its far edge first, 264 px for one card and 60 for the next (SCP, 2026-12-24).
 * One that was pointed at where it had made way does not lie at its place: only a mouse that goes on, half a card's step or more, means the next.
 */
export function goesTo({ lies, card, up, x, from }: { lies: readonly number[]; card: number; up: number; x: number; from: number }): number {
  const step = lies.length > 1 ? lies[1] - lies[0] : card, gone = x - from;
  if (Math.abs(gone) < step / 2) return up;
  const over = overRow(lies, card, x);
  return gone < 0 ? Math.min(up, over) : Math.max(up, over);
}

/** Beside a thing on the table, wholly in `room`, never over the thing itself, and over as little else as may be. */
export function besideOf(at: Box, own: { width: number; height: number }, others: readonly Box[], room: Box): Box & { side: Side } {
  const { width: w, height: h } = own, right = at.left + at.width, foot = at.top + at.height;
  // Level with its middle, its head or its foot; or a little further along where something else lies in the way.
  const along = (from: number, size: number, much: number, of: (o: Box) => [number, number]) => {
    const past = others.flatMap((o) => [of(o)[0] - GAP / 2 - much, of(o)[0] + of(o)[1] + GAP / 2]).filter((v) => v < from + size - GAP && v + much > from + GAP);
    return [from + size / 2 - much / 2, from, from + size - much, ...past];
  };
  const across = along(at.left, at.width, w, (o) => [o.left, o.width]), down = along(at.top, at.height, h, (o) => [o.top, o.height]);
  const sides: [Side, { left: number; top: number }[]][] = [
    ['right', down.map((top) => ({ left: right + GAP, top }))], ['left', down.map((top) => ({ left: at.left - GAP - w, top }))],
    ['above', across.map((left) => ({ left, top: at.top - GAP - h }))], ['below', across.map((left) => ({ left, top: foot + GAP }))],
  ];
  const weighed = sides.flatMap(([side, places], n) => places.map((p, i) => {
    const box = { side, width: w, height: h, left: within(p.left, room.left, room.left + room.width - w), top: within(p.top, room.top, room.top + room.height - h) };
    return { box, bad: covered(box, [at]) * 100 + covered(box, others) + (n * 3 + Math.min(i, 3)) * w * h * 0.004 }; // the first of two that are as good
  }));
  return weighed.reduce((best, one) => (one.bad < best.bad ? one : best)).box;
}

const TIP = { x: 34, up: 40, down: 34 }; // px round the point of a finger that it covers
/** The free room round a finger: over it, under it, and to its right and left where a window lies on its side. */
export function roomsBeside(finger: { x: number; y: number }, room: Box): Box[] {
  const right = room.left + room.width, foot = room.top + room.height, over = finger.y - TIP.up - room.top, under = finger.y + TIP.down;
  return [
    { ...room, height: over }, { ...room, top: under, height: foot - under },
    { ...room, left: finger.x + TIP.x, width: right - finger.x - TIP.x }, { ...room, width: finger.x - TIP.x - room.left },
  ].map((r) => ({ ...r, width: Math.max(0, r.width), height: Math.max(0, r.height) }));
}

/** What is told of one card among several: at its foot or over its head, and over none of the others that it is compared with. */
export function amongOf(at: Box, own: { width: number; height: number }, others: readonly Box[], room: Box, joined = 6): Box & { side: Side } {
  const { width: w, height: h } = own, left = within(at.left + at.width / 2 - w / 2, room.left, room.left + room.width - w);
  const all = [at, ...others], fits = (b: Box) => b.top >= room.top && b.top + h <= room.top + room.height && b.left >= room.left && b.left + w <= room.left + room.width;
  const close = ([['below', at.top + at.height + joined], ['above', at.top - joined - h]] as const).map(([side, top]) => ({ side, left, top, width: w, height: h }));
  const free = close.find((b) => fits(b) && !covered(b, all));
  if (free) return free;
  const to = clearOf({ ...close[0], top: within(close[0].top, room.top, room.top + room.height - h) }, all, room); // from a place that is in the window
  if (!covered(to, all)) return { ...to, side: to.top + h <= at.top ? 'above' : to.left >= at.left + at.width ? 'right' : to.left + w <= at.left ? 'left' : 'below' };
  return besideOf(at, own, others, room);
}
