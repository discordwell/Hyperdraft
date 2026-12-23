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
 * middle of the hand. What comes up covers the place it came from, and on either side something of the next card is still seen.
 * `box`: how wide the hand is; `lies`: where card i lies when none is up, `step` from one to the next.
 */
export function makesWay({ n, up, wide, card, box, step }: { n: number; up: number; wide: number; card: number; box: number; step: number }): { at: number[]; middle: number } {
  const lies = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * step), most = Math.max(0, (box - card) / 2), over = Math.max(0, (wide - card) / 2);
  const seen = Math.min(step, card * 0.55), half = box / 2 - wide / 2;
  const wants = within(lies[up], -half + (up > 0 ? seen : 0), half - (up < n - 1 ? seen : 0));
  const middle = Math.max(lies[up] - over, Math.min(lies[up] + over, wants));
  const at = lies.slice();
  for (const way of [-1, 1]) { // to the left of it, and to the right
    const first = up + way, last = way < 0 ? 0 : n - 1, many = Math.abs(last - first);
    if (first < 0 || first >= n) continue;
    const goes = Math.max(0, (middle * way + wide / 2 + seen) - (lies[first] * way + card / 2)), next = Math.min(most, lies[first] * way + goes);
    for (let k = 0; k <= many; k++) {
      const i = first + way * k;
      // They follow the first one less and less, and where the hand ends they lie closer.
      at[i] = way * Math.min(lies[i] * way + goes * 0.6 ** k, next + (many ? ((most - next) * k) / many : 0), Math.max(most, lies[i] * way));
    }
  }
  return { at, middle };
}

/** Beside a thing on the table, wholly in `room`, never over the thing itself nor under the `finger` that points at it, and over as little else as may be. */
export function besideOf(at: Box, own: { width: number; height: number }, others: readonly Box[], room: Box, finger?: { x: number; y: number }): Box & { side: Side } {
  const { width: w, height: h } = own, right = at.left + at.width, foot = at.top + at.height;
  const across = [at.left + at.width / 2 - w / 2, at.left, right - w], down = [at.top + at.height / 2 - h / 2, at.top, foot - h];
  const places: { side: Side; left: number; top: number }[] = [
    ...down.map((top) => ({ side: 'right' as const, left: right + GAP, top })), ...down.map((top) => ({ side: 'left' as const, left: at.left - GAP - w, top })),
    ...across.map((left) => ({ side: 'above' as const, left, top: at.top - GAP - h })), ...across.map((left) => ({ side: 'below' as const, left, top: foot + GAP })),
  ];
  const mine = finger ? [at, { left: finger.x - 40, top: finger.y - 60, width: 80, height: 110 }] : [at];
  const weighed = places.map((p, i) => {
    const box = { ...p, width: w, height: h, left: within(p.left, room.left, room.left + room.width - w), top: within(p.top, room.top, room.top + room.height - h) };
    return { box, bad: covered(box, mine) * 100 + covered(box, others) + i * w * h * 0.004 }; // the first of two that are as good
  });
  return weighed.reduce((best, one) => (one.bad < best.bad ? one : best)).box;
}

/** What is told of one card among several: at its foot or over its head, and over none of the others that it is compared with. */
export function amongOf(at: Box, own: { width: number; height: number }, others: readonly Box[], room: Box, joined = 6): Box & { side: Side } {
  const { width: w, height: h } = own, left = within(at.left + at.width / 2 - w / 2, room.left, room.left + room.width - w);
  const all = [at, ...others], fits = (b: Box) => b.top >= room.top && b.top + h <= room.top + room.height && b.left >= room.left && b.left + w <= room.left + room.width;
  const close = ([['below', at.top + at.height + joined], ['above', at.top - joined - h]] as const).map(([side, top]) => ({ side, left, top, width: w, height: h }));
  const free = close.find((b) => fits(b) && !covered(b, all));
  if (free) return free;
  const to = clearOf(close[0], all, room);
  if (!covered(to, all)) return { ...to, side: to.top + h <= at.top ? 'above' : to.left >= at.left + at.width ? 'right' : to.left + w <= at.left ? 'left' : 'below' };
  return besideOf(at, own, others, room);
}
