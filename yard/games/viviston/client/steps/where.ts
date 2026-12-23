// Where what opens by a card stands on the page.

export type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
type Corner = { readonly x: number; readonly y: number };
const MARGIN = 8, GAP = 7;
const within = (x: number, size: number, page: number): number => Math.max(MARGIN, Math.min(page - size - MARGIN, x));
/** How much of a box, laid with its corner here, lies on these. */
const covers = ({ x, y }: Corner, w: number, h: number, on: readonly Box[]): number => on.reduce((n, b) => n + Math.max(0, Math.min(x + w, b.right) - Math.max(x, b.left)) * Math.max(0, Math.min(y + h, b.bottom) - Math.max(y, b.top)), 0);
/** From this height on, up (-1) or down (1), the first one at which nothing that is read lies under it. */
function onward({ x, y }: Corner, w: number, h: number, way: 1 | -1, read: readonly Box[]): Corner {
  let at = y;
  for (const b of read.filter((b) => b.right > x && b.left < x + w).sort((a, b) => (way < 0 ? b.bottom - a.bottom : a.top - b.top))) if (b.bottom > at && b.top < at + h) at = way < 0 ? b.top - h - GAP : b.bottom + GAP;
  return { x, y: at };
}
/** Farther than this from its word or its card nothing is read as theirs; past something that is read it may be a little more, and past a heading right at the card's edge so much from the card. */
export const NEAR = 140;
const PAST = 175, OVER = 60;
/**
 * Where something of this size stands beside a card: over it, where no other card lies, or at a side, or under it; whole on the page.
 * `large`: the same card, large enough to read, that stands beside a small one. Both stay clear, or at the least the one that is read.
 * `read`: faces, headings, words and other cards. It covers none of them, or as little as can be, and `covers` says how much (asked for so by the lead, 2026-12-23).
 * `onIt`: rather than those it may cover what it stands by, somebody who is shown in it by their own face.
 */
export function beside(at: Box, w: number, h: number, page: { readonly w: number; readonly h: number }, large: Box | null = null, read: readonly Box[] = [], onIt = false): Corner & { readonly covers: number } {
  const fits = (p: Corner): boolean => p.x >= MARGIN && p.y >= MARGIN && p.x + w <= page.w - MARGIN && p.y + h <= page.h - MARGIN;
  const round = (b: Box): readonly Corner[] => {
    const mid = within((b.left + b.right - w) / 2, w, page.w), level = within(b.top, h, page.h), foot = within(b.bottom - h, h, page.h);
    const over = [mid, within(b.left, w, page.w), within(b.right - w, w, page.w)].map((x) => ({ x, y: b.top - h - GAP })), under = over.map(({ x }) => ({ x, y: b.bottom + GAP }));
    return [...over.slice(0, 1), { x: b.right + GAP, y: level }, { x: b.left - w - GAP, y: level }, ...under.slice(0, 1), { x: b.right + GAP, y: foot }, { x: b.left - w - GAP, y: foot }, ...over.slice(1), ...under.slice(1), ...over.map((p) => onward(p, w, h, -1, read)).filter((p) => b.top - p.y - h < PAST / 2)];
  };
  const all = large === null ? round(at) : [...round({ left: Math.min(at.left, large.left), top: Math.min(at.top, large.top), right: Math.max(at.right, large.right), bottom: Math.max(at.bottom, large.bottom) }), ...round(large)], last = large ?? at;
  const free = [...all, ...(onIt ? [at.bottom - h, at.top].map((y) => ({ x: within((at.left + at.right - w) / 2, w, page.w), y: within(y, h, page.h) })) : [])].filter(fits), corner = free.length > 0 ? free : [{ x: within((last.left + last.right - w) / 2, w, page.w), y: within(last.bottom + GAP, h, page.h) }];
  return corner.map((p) => ({ ...p, covers: covers(p, w, h, read) })).reduce((a, b) => (b.covers < a.covers ? b : a));
}
/** On a card's own picture, where that is nearly as tall as this: there it covers nobody's words. */
export function onPicture(pic: Box, w: number, h: number, page: { readonly w: number; readonly h: number }): { readonly x: number; readonly y: number } | null {
  return pic.right - pic.left < w * 0.6 || pic.bottom - pic.top < h * 0.85 ? null : { x: within((pic.left + pic.right - w) / 2, w, page.w), y: within((pic.top + pic.bottom - h) / 2, h, page.h) };
}
/**
 * Where the meaning of a word stands: past the nearer edge of the card the word is on, so that nothing of the card is
 * covered; on a tall card under the line it is in. Asked for so by the lead, 2026-12-23: it lay over the card's own name and grip.
 * Where something else is `read` right there, it goes past that too, or on the card's own picture (`pic`), or beside the card.
 * `all`: every piece of a word that is broken over two lines. It lies on none of them, wherever on the page the word is (asked for so, 2026-12-23).
 */
export function past(word: Box, card: Box | null, w: number, h: number, page: { readonly w: number; readonly h: number }, read: readonly Box[] = [], pic: Box | null = null, all: readonly Box[] = [word]): Corner & { readonly covers: number; /** How far from its word. */ readonly far: number } {
  const by = card ?? word, mid = within((word.left + word.right - w) / 2, w, page.w), xs = [mid, within(by.left, w, page.w), within(by.right - w, w, page.w)];
  const plain = xs.flatMap((x) => [{ x, y: by.top - h - GAP }, { x, y: by.bottom + GAP }]), beyond = plain.map((p) => onward(p, w, h, p.y < word.top ? -1 : 1, read)), on = pic === null ? [] : xs.map((x) => ({ x, y: pic.bottom - h - GAP }));
  const whole = (p: Corner): boolean => p.x >= MARGIN && p.x + w <= page.w - MARGIN && p.y >= MARGIN && p.y + h <= page.h - MARGIN && covers(p, w, h, all) === 0;
  const rated = (places: readonly Corner[], most: number, off = -1) => places.map((p) => ({ ...p, far: p.y < word.top ? word.top - p.y - h - GAP : p.y - word.bottom - GAP, covers: covers(p, w, h, read) })).filter((p) => (p.far <= most || Math.max(by.top - p.y - h, p.y - by.bottom) <= off) && whole(p));
  const aside = (b: Box) => [b.right + GAP, b.left - w - GAP].map((x) => ({ x, y: within((word.top + word.bottom - h) / 2, h, page.h) })).map((p) => ({ ...p, far: p.x < word.left ? word.left - p.x - w - GAP : p.x - word.right - GAP, covers: covers(p, w, h, read) })).filter((p) => p.far <= NEAR && whole(p));
  const near = [...rated(plain, NEAR), ...rated([...beyond.filter((p, i) => p.y !== plain[i]?.y), ...on], PAST, OVER)];
  // On a card that leaves no room past its edges it stands under the line, or over it; and beside the word or its card only where it would else lie on something.
  const line = near.length > 0 ? near : [Math.max(...all.map((b) => b.bottom)) + GAP, word.top - h - GAP].map((y) => ({ x: mid, y })).filter(whole).map((p) => ({ ...p, far: 0, covers: covers(p, w, h, read) }));
  const ways = line.some((p) => p.covers === 0) ? line : [...line, ...aside(by), ...aside(word)], cost = (p: (typeof ways)[number]): number => p.far + Math.abs(p.x - mid) / 2;
  const best = ways.reduce<(typeof ways)[number] | null>((a, b) => (a === null || b.covers < a.covers || (b.covers === a.covers && cost(b) < cost(a)) ? b : a), null);
  const { x, y, far } = best ?? { x: mid, y: within(word.bottom + GAP, h, page.h), far: 0 };
  return { x, y, far, covers: covers({ x, y }, w, h, read) };
}
