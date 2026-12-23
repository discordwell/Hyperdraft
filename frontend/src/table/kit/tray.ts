/**
 * How an open pile lies: beside the pile it came from, its cards as large as there is room for. Pure sums, the same in every
 * game; `Sheet.tsx` measures and lays it.
 */
import type { Box } from './clear';

const GAP = 14;
/** A card this much narrower is still as good, if the panel is lower for it. */
const NEAR = 0.75;

/** The larger part of the page beside `pile`, which stays seen: left or right of it at a desk, over or under it on a phone. */
export function roomBeside(pile: Box, page: Box, phone: boolean): Box {
  const right = page.left + page.width, foot = page.top + page.height;
  if (!phone) {
    const before = pile.left - GAP - page.left, after = right - pile.left - pile.width - GAP;
    return before >= after ? { ...page, width: before } : { ...page, left: right - after, width: after };
  }
  const over = pile.top - GAP - page.top, under = foot - pile.top - pile.height - GAP;
  return over >= under ? { ...page, height: over } : { ...page, top: foot - under, height: under };
}

/** As near to the pile as may be, level with its middle. */
export function besidePile(own: { width: number; height: number }, pile: Box, room: Box, phone: boolean): { left: number; top: number } {
  const within = (v: number, from: number, size: number, much: number) => Math.max(from, Math.min(from + size - much, v));
  const x = pile.left + pile.width / 2, y = pile.top + pile.height / 2;
  return phone
    ? { left: within(x - own.width / 2, room.left, room.width, own.width), top: y > room.top ? room.top + Math.max(0, room.height - own.height) : room.top }
    : { left: x > room.left ? room.left + Math.max(0, room.width - own.width) : room.left, top: within(y - own.height / 2, room.top, room.height, own.height) };
}

/**
 * How many in a row and how wide each of `n` cards is, `tall` times as high as wide, for all of them to be seen at once in
 * `room`: about as wide as may be, at most `most`. Where they would have to be smaller than `least` they are that, and the rest is
 * below the edge.
 */
export function laid({ n, tall, room, gap, most, least }: { n: number; tall: number; room: { width: number; height: number }; gap: number; most: number; least: number }): { columns: number; width: number } {
  const wide = (columns: number) => {
    const rows = Math.ceil(n / columns);
    return Math.min(most, (room.width - (columns - 1) * gap) / columns, (room.height - (rows - 1) * gap) / rows / tall);
  };
  const ways = Array.from({ length: n }, (_, i) => ({ columns: i + 1, rows: Math.ceil(n / (i + 1)), width: wide(i + 1) })), widest = Math.max(0, ...ways.map((w) => w.width));
  // Of those that come near the widest the fewest rows: a low panel leaves the most of the board in sight. Then the widest, then the evenest.
  const best = ways.filter((w) => w.width >= Math.min(widest, Math.max(widest * NEAR, least))).sort((a, b) => a.rows - b.rows || b.width - a.width || a.columns - b.columns)[0] ?? { columns: 1, width: 0 };
  if (best.width >= least || n === 0) return { columns: best.columns, width: Math.floor(best.width) };
  const columns = Math.max(1, Math.min(n, Math.floor((room.width + gap) / (least + gap))));
  return { columns, width: Math.floor(Math.min(most, (room.width - (columns - 1) * gap) / columns)) };
}
