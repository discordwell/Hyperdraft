// Where what opens by a card stands on the page.

export type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
const MARGIN = 8, GAP = 7;
const within = (x: number, size: number, page: number): number => Math.max(MARGIN, Math.min(page - size - MARGIN, x));
/** Where something of this size stands beside a card: over it, where no other card lies, or at a side, or under it; whole on the page. */
export function beside(at: Box, w: number, h: number, page: { readonly w: number; readonly h: number }): { readonly x: number; readonly y: number } {
  const mid = within((at.left + at.right - w) / 2, w, page.w), level = within(at.top, h, page.h);
  const fits = (p: { readonly x: number; readonly y: number }): boolean => p.x >= MARGIN && p.y >= MARGIN && p.x + w <= page.w - MARGIN && p.y + h <= page.h - MARGIN;
  return [{ x: mid, y: at.top - h - GAP }, { x: at.right + GAP, y: level }, { x: at.left - w - GAP, y: level }, { x: mid, y: at.bottom + GAP }].find(fits) ?? { x: mid, y: within(at.bottom + GAP, h, page.h) };
}
/** On a card's own picture, where that is nearly as tall as this: there it covers nobody's words. */
export function onPicture(pic: Box, w: number, h: number, page: { readonly w: number; readonly h: number }): { readonly x: number; readonly y: number } | null {
  return pic.right - pic.left < w * 0.6 || pic.bottom - pic.top < h * 0.85 ? null : { x: within((pic.left + pic.right - w) / 2, w, page.w), y: within(Math.min(pic.top, pic.bottom - h), h, page.h) };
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
