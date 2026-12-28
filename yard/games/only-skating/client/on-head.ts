// What of the kerb the card that is up would lie over on a phone stands on that card's head, over its own place: what her line
// comes to, and what a foe is left with, is what the card is lifted for. One rule for every place in the hand.
// Regression (played by thumb, 2026-12-24): the third card of five lay on the line's total, those after it on the first foe's
// health and on half his bar; and LAND's strip lay across the picture of the card itself.

import type { CSSProperties } from "react";
import type { Rect } from "../../../packages/shell/src/game.ts";

/** On whatever may go there: how far up it is, in px. */
export const ON_HEAD = "data-on-head";
/** The same on the landing on him, which goes with his health. */
export const STRIP_ON_HEAD = "data-strip-on-head";
/** Between its foot and the card. */
const CLEAR = 2;

/**
 * How far up what stands there with its foot at `foot` goes from under `card`; over the signs at the kerb's right end too,
 * which begin at `signs`. Regression (played by thumb, 2026-12-28): the second foe's LAND went up onto the card's head and
 * its number lay under what she owes.
 */
export const onItsHead = (card: Rect | null, at: { readonly x: number; readonly w: number; readonly foot: number }, signs?: { readonly x: number; readonly y: number }): number =>
  card === null || at.foot <= card.y || at.x + at.w <= card.x || at.x >= card.x + card.w ? 0 : at.foot - (signs !== undefined && at.x + at.w > signs.x ? Math.min(card.y, signs.y) : card.y) + CLEAR;

/** So far up, and the way there and back as the card's. */
export const hopped = (by: number): CSSProperties["translate"] => (by === 0 ? "none" : `0 ${-by}px`);
export const GOES_UP = "translate var(--short) var(--ride-ease)";
