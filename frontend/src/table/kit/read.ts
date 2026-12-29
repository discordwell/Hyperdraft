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
 * middle of the hand. Which card is read is asked of the row at rest and of nothing else (`overRow`), so what one sees of another beside the
 * one that is up lies at that one's own place: those before it do not move, and of those after it the first that looks out goes
 * so far that its own left edge is seen, where its numbers are. The one that is up stands over the middle of its place.
 * (2026-12-24: the others made way, and whoever went to one of them had another come up under the mouse, twice in a row.)
 * `box`: how wide the hand is; `step`: from one card to the next while none is up, or `lies`: the middle of each where they are not all as far apart.
 */
export function makesWay({ n, up, wide, card, box, step = 0, lies = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step) }: { n: number; up: number; wide: number; card: number; box: number; step?: number; lies?: readonly number[] }): { at: number[]; middle: number } {
  const end = Math.max(box / 2, lies[n - 1] + card / 2), place = (i: number) => (i < n - 1 ? Math.min(lies[i + 1] - lies[i], card) : card);
  const middle = within(lies[up] - card / 2 + place(up) / 2, wide / 2 - end, end - wide / 2), right = middle + wide / 2;
  const at = lies.map((x, i) => (i > up && x - card / 2 + place(i) > right ? Math.max(x, Math.min(right, end - card) + card / 2) : x));
  return { at, middle };
}

/** So much of a card is to be seen beside the large one, of its width: there its numbers are ("1400" on Yu-Gi-Oh!'s, the widest). */
const NUMBER = 0.7;
/**
 * How far each card before the one that is up steps aside once the pointer has rested on that, in px: until its number looks out, and no further than half the way to the one
 * before it. (The large one lay on the number of its left neighbour: five who filmed four games, 2026-12-29.) It would take the pointer that goes there to the wrong card, for
 * what is meant is asked of the row at rest; so for as long as they stand aside that row is this one (`useStepsAside`): what one sees of a card is that card.
 */
export function stepsAside({ up, wide, card, middle, lies, box }: { up: number; wide: number; card: number; middle: number; lies: readonly number[]; box: number }): number[] {
  const by = lies.map(() => 0);
  let edge = middle - wide / 2;
  for (let i = up - 1; i >= 0; i--) {
    const at = lies[i] - card / 2, room = i ? (lies[i] - lies[i - 1]) / 2 : Math.max(0, at + box / 2);
    by[i] = Math.max(0, Math.min(room, card / 2, at - (edge - NUMBER * card)));
    edge = at - by[i];
  }
  return by;
}

/** The card that lies at `x` in a row at rest, where each lies over the one to its left: `lies` are the middles, all from the middle of the hand. */
export const overRow = (lies: readonly number[], card: number, x: number): number => Math.max(0, lies.filter((middle) => middle - card / 2 <= x).length - 1);

const KEEPS = 14; // a number is small, and weighs so much more than its size
/** Beside a thing on the table, wholly in `room`, never over the thing itself, and over as little else as may be: least of all over a life or another number (`numbers`). */
export function besideOf(at: Box, own: { width: number; height: number }, others: readonly Box[], room: Box, numbers: readonly Box[] = []): Box & { side: Side } {
  const { width: w, height: h } = own, right = at.left + at.width, foot = at.top + at.height;
  // Level with its middle, its head or its foot; or a little further along where something else lies in the way.
  const along = (from: number, size: number, much: number, of: (o: Box) => [number, number]) => {
    const past = [...others, ...numbers].flatMap((o) => [of(o)[0] - GAP / 2 - much, of(o)[0] + of(o)[1] + GAP / 2]).filter((v) => v < from + size - GAP && v + much > from + GAP);
    return [from + size / 2 - much / 2, from, from + size - much, ...past];
  };
  const across = along(at.left, at.width, w, (o) => [o.left, o.width]), down = along(at.top, at.height, h, (o) => [o.top, o.height]);
  const sides: [Side, { left: number; top: number }[]][] = [
    ['right', down.map((top) => ({ left: right + GAP, top }))], ['left', down.map((top) => ({ left: at.left - GAP - w, top }))],
    ['above', across.map((left) => ({ left, top: at.top - GAP - h }))], ['below', across.map((left) => ({ left, top: foot + GAP }))],
  ];
  const weighed = sides.flatMap(([side, places], n) => places.map((p, i) => {
    const box = { side, width: w, height: h, left: within(p.left, room.left, room.left + room.width - w), top: within(p.top, room.top, room.top + room.height - h) };
    return { box, bad: covered(box, [at]) * 100 + covered(box, others) + covered(box, numbers) * KEEPS + (n * 3 + Math.min(i, 3)) * w * h * 0.004 }; // the first of two that are as good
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
