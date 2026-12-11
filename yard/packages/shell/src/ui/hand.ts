// A hand laid in a row (ask T3-hand-fan, the third game: a hand of half the deck, up to fifteen cards, on a 1024 by 768
// screen). While the cards stand side by side they are drawn whole. Past that the row fans: each card is laid over the one
// before at the step that fills the row, and every card but the last is drawn by its spine (Card `spine`: its cost and its
// glyph down its left edge), the part a fan leaves in sight, so no name or text is cut and no word of a covered card is
// read at rest. The whole face of a card is shown when it is pointed at, focused or picked (the hand's peek, drawn above
// the row). A fan too long for its row at full size draws its cards smaller, down to `CARD_LEAST`, never a spine under
// `SPINE_LEAST` until the row is too short for that: the client template's row at 1024 by 768 holds eighteen.

import type { Rect } from "../page.ts";

/** The least of a fanned card a row leaves in sight: its cost and its glyph under it (Card's disc, 22 px, and its pad). */
export const SPINE_LEAST = 32;

/** The narrowest a fanned card is drawn: two spines. A row too short for its spines at this width has narrower spines. */
export const CARD_LEAST = 2 * SPINE_LEAST;

/** A slot of the row: where its card stands, and whether it is drawn by its spine (a later card lies over the rest). */
export type HandSlot = Rect & { readonly spine: boolean };

/**
 * The slots of a hand of `n` cards of `card`'s size in a row `room` px wide: at least `least` of them (an empty slot is
 * a well, so the table stands the same each turn), `gap` apart while they stand side by side, centred in the row.
 */
export function handRow(n: number, room: number, card: { readonly w: number; readonly h: number }, gap: number, least = 0): readonly HandSlot[] {
  const k = Math.max(least, n, 1);
  // Side by side (with less gap than asked, if that is all the row has), else fanned at the step that fills the row; a
  // fan whose spines would be narrower than SPINE_LEAST draws its cards narrower (and as much shorter) instead.
  const fanned = k > 1 && (room - card.w) / (k - 1) < card.w;
  const w = fanned ? Math.min(card.w, Math.max(CARD_LEAST, room - (k - 1) * SPINE_LEAST)) : card.w;
  const h = Math.round((card.h * w) / card.w);
  const step = k === 1 ? 0 : Math.min(w + gap, (room - w) / (k - 1));
  const x0 = Math.round((room - (step * (k - 1) + w)) / 2);
  return Array.from({ length: k }, (_, i) => ({ x: Math.round(x0 + i * step), y: card.h - h, w: Math.round(w), h, spine: step < w && i < k - 1 }));
}
