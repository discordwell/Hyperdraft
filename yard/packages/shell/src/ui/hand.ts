// A hand laid in a row (ask T3-hand-fan, the third game: a hand of half the deck, up to fifteen cards, on a 1024 by 768
// screen). The rule, in order, for any game:
//
// 1. While the cards stand side by side at their size, they are drawn whole.
// 2. Else they stand side by side smaller, each as wide as lays them all in the row, down to `WHOLE_LEAST`, the narrowest
//    a face's name and number still read (the two games' slices each wrote this, 2026-12-11: the second game's hand of
//    ten at 1024 by 768 drawn at 80 px rather than laid one over another, the third game's hand of six at 96 px rather
//    than fanned as spines, its lookers having read the hand only by hovering each card). A game may stop it at a count
//    (`wholeMost`): names at rest are words at rest, and a fight's word budget holds only so many.
// 3. Past that the row fans: each card is laid over the one before at the step that fills the row, and every card but
//    the last is drawn by its spine (Card `spine`: its cost and its glyph down its left edge), the part a fan leaves in
//    sight, so no word of a covered card is cut; where the step leaves `NAME_IN_SIGHT` or more in sight, the spine keeps
//    its name across the top of what is in sight (Card `inSight`; ask T7-fan-names: at 1024 by 768 a hand of seven showed
//    82 px of each card and six of seven only a glyph). The whole face of a card is shown when it is pointed at, focused
//    or picked (the hand's peek, drawn above the row). A fan too long for its row at full size draws its cards smaller,
//    down to `CARD_LEAST`, never a spine under `SPINE_LEAST` until the row is too short for that: the client template's
//    row at 1024 by 768 holds eighteen.
//
// A slot left by a card played stands empty: a table may keep at least `least` slots, so it stands the same each turn,
// and draws nothing in an empty one (ask T7-hand-wells: a dashed well read as a missing card).

import type { Rect } from "../page.ts";

/** The least of a fanned card a row leaves in sight: its cost and its glyph under it (Card's disc, 22 px, and its pad). */
export const SPINE_LEAST = 32;

/** The narrowest a fanned card is drawn: two spines. A row too short for its spines at this width has narrower spines. */
export const CARD_LEAST = 2 * SPINE_LEAST;

/**
 * The narrowest a card is drawn whole, side by side, before the row fans: its name and its number still read (the second
 * game's hand cards at 80 and 96 px at 1024 by 768, the third game's at 96).
 */
export const WHOLE_LEAST = 80;

/** The least gap between two cards laid side by side smaller than their size. */
const GAP_LEAST = 4;

/** What of a fanned card must be in sight for its spine to keep its name: a name of a word at the title's least size. */
export const NAME_IN_SIGHT = 72;

/**
 * A slot of the row: where its card stands, whether it is drawn by its spine (a later card lies over the rest), and how
 * much of its width, from its left edge, is in sight.
 */
export type HandSlot = Rect & { readonly spine: boolean; readonly inSight: number };

/** How a row is laid past its cards' size: `wholeLeast` and `wholeMost` of rule 2. */
export type RowRule = { readonly wholeLeast?: number; readonly wholeMost?: number };

/**
 * The slots of a hand of `n` cards of `card`'s size in a row `room` px wide: at least `least` of them, `gap` apart while
 * they stand side by side, centred in the row, the bottoms on one line.
 */
export function handRow(n: number, room: number, card: { readonly w: number; readonly h: number }, gap: number, least = 0, rule: RowRule = {}): readonly HandSlot[] {
  const k = Math.max(least, n, 1);
  const lay = (w: number, step: number, fanned: boolean): readonly HandSlot[] => {
    const h = Math.round((card.h * w) / card.w);
    const x0 = Math.round((room - (step * (k - 1) + w)) / 2);
    return Array.from({ length: k }, (_, i) => {
      const spine = fanned && step < w && i < k - 1;
      return { x: Math.round(x0 + i * step), y: card.h - h, w: Math.round(w), h, spine, inSight: Math.round(spine ? step : w) };
    });
  };
  // 1. Side by side at their size (with less gap than asked, if that is all the row has).
  if (k === 1 || (room - card.w) / (k - 1) >= card.w) return lay(card.w, k === 1 ? 0 : Math.min(card.w + gap, (room - card.w) / (k - 1)), false);
  // 2. Side by side smaller, down to the least that reads.
  const small = Math.floor((room - (k - 1) * Math.min(gap, GAP_LEAST)) / k);
  if (small >= (rule.wholeLeast ?? WHOLE_LEAST) && k <= (rule.wholeMost ?? Number.POSITIVE_INFINITY)) return lay(small, small + Math.min(gap, GAP_LEAST), false);
  // 3. A fan at the step that fills the row; a fan whose spines would be narrower than SPINE_LEAST draws its cards
  // narrower (and as much shorter) instead.
  const w = Math.min(card.w, Math.max(CARD_LEAST, room - (k - 1) * SPINE_LEAST));
  return lay(w, (room - w) / (k - 1), true);
}

/**
 * The slots of a hand in a row with room to spare (`handRow`): a card is as wide as stands the whole hand side by side,
 * from `card`'s width up to `most`'s, and as tall as `most` wherever it is wider than `card`; a hand past that is laid at
 * `card`'s size as before. The row is `most.h` tall, and every card stands on its foot. Regression (a hand of five at 1728
 * by 934, 2026-12-22): it stood as cards 124 px wide, words of 11 px, in a row 1330 px wide. Three games had each written
 * this by then, and two had not.
 */
export function roomyRow(n: number, room: number, card: { readonly w: number; readonly h: number }, most: { readonly w: number; readonly h: number }, gap: number, least = 0, rule: RowRule = {}): readonly HandSlot[] {
  const k = Math.max(least, n, 1);
  const w = Math.min(most.w, Math.floor((room - (k - 1) * gap) / k));
  if (w > card.w) return handRow(n, room, { w, h: most.h }, gap, least, rule);
  return handRow(n, room, card, gap, least, rule).map((s) => ({ ...s, y: s.y + most.h - card.h }));
}
