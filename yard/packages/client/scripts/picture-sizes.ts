// The largest each kind of picture is ever drawn, in the screen's own pixels, which is the size the build serves it at
// (pictures.ts). Read off the page by `node packages/client/gfx/drawn.ts` (every screen on a 1728 by 934 desk at 2 pixels
// a point and on the largest phone at 3, and the wiki). A kind not listed is drawn at or above its painting's own size (the
// places, panels, relics, the office) or is measured in its own pixels by the finals' manifest (figures, people), and is
// served as it is.

import { smallOf } from "../src/shared/assets/carried.ts";

/** WebP quality of a pressed picture. */
const QUALITY = 0.85;
/** And of whoever stands and waits (a fighter's other paintings are never shown): drawn below their own size, they look the same at this. */
const STANDING = 0.75;
export const qualityOf = (stem: string): number => (/^person\.|^char\.[^.]+\.idle$/.test(stem) ? STANDING : QUALITY);
/** Whether a painting already at its served width is still pressed. */
export const pressedAnyway = (stem: string): boolean => qualityOf(stem) < QUALITY;
/** A pressed picture is used only where it weighs at most this share of the painting: less is not worth a second encoding. */
export const LIGHTER = 0.85;

/** The largest frame, w by h, a kind fills (as CSS `cover` does, so a wide painting is drawn wider than its frame). */
const FRAMES: readonly (readonly [RegExp, readonly [number, number]])[] = [
  // The wiki's page of the card, 360 points wide on a desk; a reward on a phone fills 566 by 278, the largest in the game.
  [/^card\./, [720, 423]],
  // Whoever keeps the shop, by the counter.
  [/^bust\./, [448, 448]],
  // The whole desk.
  [/^map\.harrow$/, [2989, 1868]],
];

/** The widest a painting `w` by `h` is drawn, by its file's name without the ending: its own width where it is no wider. */
export function servedWidth(stem: string, w: number, h: number): number {
  const frame = FRAMES.find(([re]) => re.test(stem))?.[1];
  return frame === undefined ? w : Math.min(w, Math.ceil(Math.max(frame[0], (frame[1] * w) / h)));
}

/** A small copy of a place stands for a few seconds, under the painting that comes. */
const PASSING = 0.6;
export const smallQuality = (stem: string): number => (/^(?:card|bust)\./.test(stem) ? qualityOf(stem) : PASSING);

/** The width of a card's, a face's or a place's small copy (small-copy.ts), which covers its window; null for what has none. */
export function smallWidth(stem: string, w: number, h: number): number | null {
  const frame = smallOf(stem);
  if (frame === null) return null;
  const at = Math.ceil(Math.max(frame.w, (frame.h * w) / h));
  return at < w ? at : null;
}
