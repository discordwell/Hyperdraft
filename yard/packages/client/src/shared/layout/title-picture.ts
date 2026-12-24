// Where the title's picture lies behind its cover: the first script's still of it, the street in 3D and the flat picture a
// browser with no 3D gets all lie by this, so one takes the other's place and nothing moves.

import type { Rect } from "./screens.ts";

/** The cover's width: a share of the page's, held between two sizes. */
const COVER = { least: 400, share: 0.36, most: 520 } as const;
export const COVER_WIDE = `clamp(${COVER.least}px, ${COVER.share * 100}%, ${COVER.most}px)`;
export const coverWide = (w: number): number => Math.min(COVER.most, Math.max(COVER.least, COVER.share * w));

/** The painting's width by its height; Augie in it: his feet across and down, and how tall he is, as shares of it. */
export const TITLE_SHAPE = 1672 / 941;
export const TITLE_AUGIE = { x: 0.665, feet: 0.863, tall: 0.64 } as const;

/** How much larger than the page the picture is, so that it can move with the eye and show no edge. */
const OVER = 1.035;
/** Where he stands on the page: across what the cover leaves, and down it. */
const STANDS = { across: 0.54, down: 0.888 } as const;

const held = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

/** The whole picture's place on a page `w` by `h`; its left edge may lie under the cover. */
export function titlePicture(w: number, h: number): Rect {
  const wide = Math.max(w, h * TITLE_SHAPE) * OVER;
  const high = wide / TITLE_SHAPE;
  const cover = coverWide(w);
  return { x: held(cover + STANDS.across * (w - cover) - TITLE_AUGIE.x * wide, w - wide, 0.2 * cover), y: held((STANDS.down - TITLE_AUGIE.feet * (high / h)) * h, h - high, 0), w: wide, h: high };
}
