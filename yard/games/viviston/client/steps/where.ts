// Where what opens by a card stands on the page.

export type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
type Corner = { readonly x: number; readonly y: number };
const MARGIN = 8, GAP = 7;
const within = (x: number, size: number, page: number): number => Math.max(MARGIN, Math.min(page - size - MARGIN, x));
/** How much of a box, laid with its corner here, lies on these. */
const covers = ({ x, y }: Corner, w: number, h: number, on: readonly Box[]): number => on.reduce((n, b) => n + Math.max(0, Math.min(x + w, b.right) - Math.max(x, b.left)) * Math.max(0, Math.min(y + h, b.bottom) - Math.max(y, b.top)), 0);
/**
 * Where something of this size stands beside a card: over it, where no other card lies, or at a side, or under it; whole on the page.
 * `large`: the same card, large enough to read, that stands beside a small one. Both stay clear, or at the least the one that is read.
 * `read`: faces, headings, words and other cards. It covers none of them, or as little as can be, and `covers` says how much (asked for so by the lead, 2026-12-23).
 */
export function beside(at: Box, w: number, h: number, page: { readonly w: number; readonly h: number }, large: Box | null = null, read: readonly Box[] = []): Corner & { readonly covers: number } {
  const fits = (p: Corner): boolean => p.x >= MARGIN && p.y >= MARGIN && p.x + w <= page.w - MARGIN && p.y + h <= page.h - MARGIN;
  const round = (b: Box): readonly Corner[] => {
    const mid = within((b.left + b.right - w) / 2, w, page.w), level = within(b.top, h, page.h), foot = within(b.bottom - h, h, page.h);
    return [{ x: mid, y: b.top - h - GAP }, { x: b.right + GAP, y: level }, { x: b.left - w - GAP, y: level }, { x: mid, y: b.bottom + GAP }, { x: b.right + GAP, y: foot }, { x: b.left - w - GAP, y: foot }];
  };
  const all = large === null ? round(at) : [...round({ left: Math.min(at.left, large.left), top: Math.min(at.top, large.top), right: Math.max(at.right, large.right), bottom: Math.max(at.bottom, large.bottom) }), ...round(large)], last = large ?? at;
  const free = all.filter(fits), corner = free.length > 0 ? free : [{ x: within((last.left + last.right - w) / 2, w, page.w), y: within(last.bottom + GAP, h, page.h) }];
  return corner.map((p) => ({ ...p, covers: covers(p, w, h, read) })).reduce((a, b) => (b.covers < a.covers ? b : a));
}
/** On a card's own picture, where that is nearly as tall as this: there it covers nobody's words. */
export function onPicture(pic: Box, w: number, h: number, page: { readonly w: number; readonly h: number }): { readonly x: number; readonly y: number } | null {
  return pic.right - pic.left < w * 0.6 || pic.bottom - pic.top < h * 0.85 ? null : { x: within((pic.left + pic.right - w) / 2, w, page.w), y: within((pic.top + pic.bottom - h) / 2, h, page.h) };
}
/** Farther than this from its word, a meaning is no longer read as the word's; past something that is read it may be a little more. */
const NEAR = 140, PAST = 175;
/**
 * Where the meaning of a word stands: past the nearer edge of the card the word is on, so that nothing of the card is
 * covered; on a tall card under the line it is in. Asked for so by the lead, 2026-12-23: it lay over the card's own name and grip.
 * Where something else is `read` right there, it goes past that too.
 */
export function past(word: Box, card: Box | null, w: number, h: number, page: { readonly w: number; readonly h: number }, read: readonly Box[] = []): Corner {
  const x = within((word.left + word.right - w) / 2, w, page.w), by = card ?? word, here = read.filter((b) => b.right > x && b.left < x + w);
  let over = by.top - h - GAP, under = by.bottom + GAP;
  const plain = [over, under];
  for (const b of [...here].sort((a, b) => b.bottom - a.bottom)) if (b.bottom > over && b.top < over + h) over = b.top - h - GAP;
  for (const b of [...here].sort((a, b) => a.top - b.top)) if (b.bottom > under && b.top < under + h) under = b.bottom + GAP;
  const ways = [over, under, ...plain].map((y) => ({ y, far: y < word.top ? word.top - y - h - GAP : y - word.bottom - GAP, covers: covers({ x, y }, w, h, read) }));
  const best = ways.filter((q) => q.far <= (plain.includes(q.y) ? NEAR : PAST) && q.y >= MARGIN && q.y + h <= page.h - MARGIN).reduce<(typeof ways)[number] | null>((a, b) => (a === null || b.covers < a.covers || (b.covers === a.covers && b.far < a.far) ? b : a), null);
  return { x, y: best?.y ?? within(word.bottom + GAP, h, page.h) };
}
