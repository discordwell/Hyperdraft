// The manners of a hand of cards, as arithmetic, for a hand of any look. Asked for so by the owner, 2026-12-23, of every
// game ("how cards display in the hand"): a raised card comes up whole and its neighbours go aside for it; what answers to
// the pointer is a card's place in the row, never the raised card; and while cards are drawn and played, the card under
// the pointer stays under the pointer. How the cards lie at rest is lay.ts.
//
//   placeAt   whose place the pointer is on
//   goAside   where the raised card stands, and how far each of the others goes aside for it
//   stays     the row after cards came and went, the card under the pointer still under it
//
// A row is its places from left to right, in px of the row: each with its card's left edge and width, of one width or of
// many. Where a card reaches past the next one's edge it is covered from there on. Nothing here reads a page.

/** A card's place across the row. */
export type Strip = { readonly x: number; readonly w: number };
/** From where to where a row may spread, in the row's px. */
export type Room = { readonly left: number; readonly right: number };

/** What is left between two cards that stood side by side when one of them has to go aside. */
const TIGHT = 4;
/** How much wider than in the row a raised card is at the least. */
const LARGER = 1.2;

/** How much of a card, from its left edge, the next one leaves in sight. */
export const inSight = (row: readonly Strip[], i: number): number => {
  const [own, next] = [row[i]!, row[i + 1]];
  return next === undefined ? own.w : Math.max(0, Math.min(own.w, next.x - own.x));
};
const end = (row: readonly Strip[], i: number): number => row[i]!.x + inSight(row, i);
/** What stands between a card and the one after it: nothing where they overlap. */
const between = (row: readonly Strip[], i: number): number => Math.max(0, row[i + 1]!.x - end(row, i));

/**
 * Whose place the pointer is on at `x`, by its number in the row; null past the row's ends. Between two cards each place
 * answers to half way, so along the hand there is no gap and none is skipped, there and back. Ask it of the row at rest,
 * whichever card is raised: then nothing that moves changes the answer.
 */
export function placeAt(row: readonly Strip[], x: number): number | null {
  if (row.length === 0 || x < row[0]!.x || x >= end(row, row.length - 1)) return null;
  for (let i = 0; i < row.length - 1; i++) if (x < end(row, i) + between(row, i) / 2) return i;
  return row.length - 1;
}

/** Where a raised card stands across the row and how wide it can be there, and how far each card goes aside for it (left is less than 0; its own is 0). */
export type Aside = { readonly x: number; readonly w: number; readonly by: readonly number[] };

/**
 * The row while the card at `at` is raised, `wide` px wide: it stands about the middle of its place and always over all of
 * it, so the pointer that raised it is on it. The others go aside as far as they must and no more: none shows less of
 * itself than it did, and the raised card lies over none of what they show. A raised card is made narrower where the others
 * need the room, but stays larger than in the row (`layHand` keeps that much free); in a row that kept none, all the others
 * show less, by the same share.
 */
export function goAside(row: readonly Strip[], at: number, wide: number, room: Room): Aside {
  const n = row.length;
  const own = row[at];
  if (own === undefined) return { x: 0, w: wide, by: row.map(() => 0) };
  /** What the cards beside it need, from `from` up to `to`, each shown as at rest and close to the next. */
  const gap = (i: number): number => Math.min(TIGHT, between(row, i));
  const need = (from: number, to: number): number => {
    let sum = 0;
    for (let i = from; i < to; i++) sum += inSight(row, i) + (i < n - 1 ? gap(i) : 0);
    return sum;
  };
  // The gap before the first card after it is the raised card's own.
  const [left, right] = [need(0, at), need(at + 1, n) + (at < n - 1 ? gap(at) : 0)];
  const free = room.right - room.left - left - right;
  const w = Math.min(wide, Math.max(own.w * LARGER, free));
  // No room even so: the others give of what they show.
  const share = free >= w || left + right === 0 ? 1 : Math.max(0, room.right - room.left - w) / (left + right);
  const [least, most] = [room.left + left * share, room.right - right * share - w];
  const place = { from: own.x, to: end(row, at) };
  const middle = (place.from + place.to - w) / 2;
  // Over all of its place first, then clear of the ends.
  const x = Math.max(Math.min(least, place.from), Math.min(Math.max(most, place.to - w), middle));
  const by = row.map(() => 0);
  for (let i = at - 1, edge = x; i >= 0; i--) {
    const to = Math.min(row[i]!.x, edge - (gap(i) + inSight(row, i)) * share);
    by[i] = to - row[i]!.x;
    edge = to;
  }
  for (let i = at + 1, edge = x + w; i < n; i++) {
    const to = Math.max(row[i]!.x, edge + gap(i - 1) * share);
    by[i] = to - row[i]!.x;
    edge = to + inSight(row, i) * share;
  }
  return { x, w, by };
}

/**
 * The cards of a hand by who they are, and their places; places more than there are cards are kept for cards on their way.
 * `off`: how far the row had to move from under a pointer that rests in it. Whose place that pointer is on is
 * `placeAt(spots, x + off)`, until it leaves the row.
 */
export type Row<S extends Strip> = { readonly uids: readonly number[]; readonly spots: readonly S[]; readonly off?: number };

/** Where a row is kept: how far it may spread, how wide a raised card is, and the least share of what a card would show in the row laid anew that it can be covered down to (`GIVES`; 1 in a hand whose cards cannot be covered). */
export type Keeps = { readonly room: Room; readonly wide: number; readonly gives?: number };
const GIVES = 0.65;
/** How far inside its place the pointer is taken to be where the place had to move from under it. */
const IN = 4;

/** From a card's left edge to the next one's; of the last, as if one more came after it as the others do. */
function pitch(row: readonly Strip[], i: number): number {
  if (i < row.length - 1) return row[i + 1]!.x - row[i]!.x;
  if (row.length < 2) return row[i]!.w + TIGHT;
  const step = row[i]!.x - row[i - 1]!.x;
  return step < row[i - 1]!.w ? step : row[i]!.w + step - row[i - 1]!.w;
}
const sum = (of: readonly number[]): number => of.reduce((a, n) => a + n, 0);
/** What part of their steps the cards on one side take where there is so much room for them, and so much is the least of each. */
const fits = (steps: readonly number[], room: number, least: number): number => (steps.length === 0 ? 1 : Math.min(1, Math.max(room, steps.length * least) / sum(steps)));

/**
 * The row `was` after cards came and went, while the pointer rests in it at `x`; `now` is the same hand laid anew. The
 * order is `now`'s. The card under the pointer stays where it is, and so do those before it. One played from under it
 * gives its place to the one after it; after the last one nobody moves. Those after it close up where one went; where one
 * comes and there is no room for it they show less, all alike. Only where they can show no less does the whole row give
 * way, and it says how far (`off`), so that the pointer is still on the same card. The row opens no wider and nothing in it
 * changes its size while the pointer is in it. With the pointer on none, or none of its cards left, the row is `now`.
 */
export function stays<S extends Strip>(was: Row<S>, now: Row<S>, x: number, { room, wide, gives = GIVES }: Keeps): Row<S> {
  const at = x + (was.off ?? 0);
  const under = placeAt(was.spots, at);
  if (under === null || under >= was.uids.length || now.uids.length === 0) return now;
  const here = (uids: readonly number[]): number | undefined => uids.find((uid) => now.uids.includes(uid));
  const next = here(was.uids.slice(under));
  const kept = next ?? here(was.uids.slice(0, under).reverse());
  if (kept === undefined) return now;

  // In a hand of cards of one width one that comes is as they are; where each has its own, as it is laid anew.
  const alike = [was.spots, now.spots].every((row) => row.every((s) => s.w === row[0]!.w));
  const [last, end] = [now.spots.length - 1, was.spots.length - 1];
  const step = end === 0 && alike ? was.spots[0]!.w + Math.max(0, last === 0 ? 0 : pitch(now.spots, 0) - now.spots[0]!.w) : Math.max(...was.spots.map((_, i) => pitch(was.spots, i)));
  const a = now.uids.indexOf(kept);
  const cards = now.spots.map((fresh, i): { readonly spot: S; readonly step: number } => {
    const j = was.uids.indexOf(now.uids[i] ?? Number.NaN);
    const spot = j < 0 && !alike ? fresh : { ...fresh, ...shapeOf(was.spots[Math.max(0, j)]!) };
    return { spot, step: j >= 0 && i < a ? pitch(was.spots, j) : alike ? step : pitch(now.spots, i) };
  });
  const place = next === undefined ? was.uids.indexOf(kept) : under;
  const own = a === last ? cards[a]!.spot.w : alike ? pitch(was.spots, place) : cards[a]!.step;
  const whole = a === last ? 0 : cards[last]!.spot.w;
  const [before, after] = [cards.slice(0, a).map((c) => c.step), cards.slice(a + 1, last).map((c) => c.step)];

  // Both the row at rest has to have its room, and the one with this card raised in it.
  let from = was.spots[place]!.x;
  const least = last === 0 ? 0 : (gives * (now.spots[last]!.x - now.spots[0]!.x)) / last;
  const others = room.right - room.left - wide - whole;
  const right = fits(after, Math.min(room.right - whole - own - from, others - sum(before)), least);
  const left = fits(before, Math.min(from - room.left, others - sum(after) * right), least);
  const [first, width] = [from - sum(before) * left, sum(before) * left + own + sum(after) * right + whole];
  if (width <= room.right - room.left) from += Math.max(room.left, Math.min(room.right - width, first)) - first;

  const xs = cards.map(() => from);
  for (let i = a - 1; i >= 0; i--) xs[i] = xs[i + 1]! - cards[i]!.step * left;
  for (let i = a + 1; i <= last; i++) xs[i] = xs[i - 1]! + (i === a + 1 ? own : cards[i - 1]!.step * right);
  const spots = withSight(cards.map((c, i) => ({ ...c.spot, x: Math.round(xs[i]!) })));
  if (next === undefined || placeAt(spots, at) === a) return { uids: now.uids, spots, off: was.off ?? 0 };
  const [start, stop] = [spots[a]!.x, spots[a]!.x + inSight(spots, a)];
  return { uids: now.uids, spots, off: (at < start ? start + IN : stop - IN) - x };
}

/** What a place says of its card's shape, for one that comes to stand as the others do. */
function shapeOf<S extends Strip>(s: S): Partial<S> {
  const { x: _, ...shape } = s;
  return shape as unknown as Partial<S>;
}

/** The row with each place saying anew, where the places say so, how much of its card is in sight and that a covered one shows no words (lay.ts). */
function withSight<S extends Strip>(row: readonly S[]): readonly S[] {
  return row.map((s, i) => {
    const seen = inSight(row, i);
    return { ...s, ...("inSight" in s ? { inSight: seen } : {}), ...("narrow" in s && seen < s.w ? { narrow: true } : {}) };
  });
}
