// Where what opens by a card stands on the page.

export type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
const MARGIN = 8, GAP = 7;
const within = (x: number, size: number, page: number): number => Math.max(MARGIN, Math.min(page - size - MARGIN, x));
/**
 * Where something of this size stands beside a card: over it, where no other card lies, or at a side, or under it; whole on the page.
 * `large`: the same card, large enough to read, that stands beside a small one. Both stay clear, or at the least the one that is read.
 */
export function beside(at: Box, w: number, h: number, page: { readonly w: number; readonly h: number }, large: Box | null = null): { readonly x: number; readonly y: number } {
  const fits = (p: { readonly x: number; readonly y: number }): boolean => p.x >= MARGIN && p.y >= MARGIN && p.x + w <= page.w - MARGIN && p.y + h <= page.h - MARGIN;
  const round = (b: Box) => { const mid = within((b.left + b.right - w) / 2, w, page.w), level = within(b.top, h, page.h); return [{ x: mid, y: b.top - h - GAP }, { x: b.right + GAP, y: level }, { x: b.left - w - GAP, y: level }, { x: mid, y: b.bottom + GAP }]; };
  const all = large === null ? round(at) : [...round({ left: Math.min(at.left, large.left), top: Math.min(at.top, large.top), right: Math.max(at.right, large.right), bottom: Math.max(at.bottom, large.bottom) }), ...round(large)], last = large ?? at;
  return all.find(fits) ?? { x: within((last.left + last.right - w) / 2, w, page.w), y: within(last.bottom + GAP, h, page.h) };
}
/** On a card's own picture, where that is nearly as tall as this: there it covers nobody's words. */
export function onPicture(pic: Box, w: number, h: number, page: { readonly w: number; readonly h: number }): { readonly x: number; readonly y: number } | null {
  return pic.right - pic.left < w * 0.6 || pic.bottom - pic.top < h * 0.85 ? null : { x: within((pic.left + pic.right - w) / 2, w, page.w), y: within((pic.top + pic.bottom - h) / 2, h, page.h) };
}
/** Farther than this from its word, a meaning is no longer read as the word's. */
const NEAR = 140;
/**
 * Where the meaning of a word stands: past the nearer edge of the card the word is on, so that nothing of the card is
 * covered; on a tall card under the line it is in. Asked for so by the lead, 2026-12-23: it lay over the card's own name and grip.
 */
export function past(word: Box, card: Box | null, w: number, h: number, page: { readonly w: number; readonly h: number }): { readonly x: number; readonly y: number } {
  const x = within((word.left + word.right - w) / 2, w, page.w), over = (card ?? word).top - h - GAP, under = (card ?? word).bottom + GAP;
  const ways = [{ y: over, far: word.top - (card ?? word).top }, { y: under, far: (card ?? word).bottom - word.bottom }].sort((a, b) => a.far - b.far);
  return { x, y: ways.find((q) => q.far <= NEAR && q.y >= MARGIN && q.y + h <= page.h - MARGIN)?.y ?? within(word.bottom + GAP, h, page.h) };
}
