// How a hand is laid in its row, and which face each card wears there. Cards stand side by side as wide as the row lets
// them: whole, with their rules, while a whole face still reads (`whole`); else by the face drawn for a narrow card
// (NarrowFace.tsx: its cost, its picture, its name on a line of its own and what it gives as marks), at the same height,
// its rules read in the look. Past the narrowest that names itself the row fans, each card laid over the one before.

import type { Rect } from "../../game.ts";

/** A card's place in the row, from the row's top left. */
export type HandSpot = Rect & {
  /** Its rules are left to the look (NarrowFace.tsx). */
  readonly narrow: boolean;
  /** How much of its width, from its left edge, the next card leaves in sight. */
  readonly inSight: number;
  /** How many degrees it leans in the row, for cards that stand in something (Pelagic's sand). It stands straight while it is pointed at, read, up or on its way. */
  readonly lean?: number;
};

export type HandLay = {
  /** A card's height in the row, and the widest it is drawn. */
  readonly h: number;
  readonly w: number;
  /** The narrowest card that is drawn whole: the narrowest every card of the game reads at with its words at 14 px. */
  readonly whole: number;
  readonly gap?: number;
};

/** The narrowest a card stands side by side before the row fans: its name still reads at 14 px. */
export const NARROW_LEAST = 72;
/** The least of a fanned card in sight: its cost and what it gives. */
const SIGHT_LEAST = 34;
const TIGHT_GAP = 4;

/** The places of `n` cards in a row `room` wide, centred. */
export function layHand(n: number, room: number, lay: HandLay): readonly HandSpot[] {
  if (n <= 0) return [];
  const row = (w: number, step: number, narrow: boolean): readonly HandSpot[] => {
    const x0 = (room - (step * (n - 1) + w)) / 2;
    return Array.from({ length: n }, (_, i) => ({ x: Math.round(x0 + i * step), y: 0, w: Math.round(w), h: lay.h, narrow, inSight: Math.round(i < n - 1 ? Math.min(step, w) : w) }));
  };
  const gap = lay.gap ?? 10;
  const eased = Math.min(lay.w, Math.floor((room - gap * (n - 1)) / n));
  if (eased >= lay.whole) return row(eased, eased + gap, false);
  const tight = Math.min(lay.w, Math.floor((room - TIGHT_GAP * (n - 1)) / n));
  if (tight >= NARROW_LEAST) return row(tight, tight + TIGHT_GAP, true);
  const w = Math.min(lay.w, Math.max(NARROW_LEAST, room - SIGHT_LEAST * (n - 1)), NARROW_LEAST * 1.4);
  return row(w, (room - w) / (n - 1), true);
}
