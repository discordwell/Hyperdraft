// Where the four pieces of the park are at the Deep End as Lord Alabaster has them hung over it (skin/spots/hung.ts draws
// them, hung.tsx says what each is worth), as shares of the stage: the ring a piece hangs by, over the pool and, once it
// has come loose, over her; and how far across it stands once it has come down. Left to right in the order of the kinds.

import type { Kind } from "../mechanics/types.ts";
import type { Share } from "./shape.tsx";

export type PieceAt = { readonly hangs: Share; readonly over: Share; readonly stands: number };
export const PIECES: Readonly<Record<Kind, PieceAt>> = {
  spin: { hangs: { x: 0.372, y: 0.2 }, over: { x: 0.08, y: 0.06 }, stands: 0.36 },
  grind: { hangs: { x: 0.492, y: 0.24 }, over: { x: 0.135, y: 0.045 }, stands: 0.487 },
  hands: { hangs: { x: 0.612, y: 0.2 }, over: { x: 0.19, y: 0.06 }, stands: 0.614 },
  flip: { hangs: { x: 0.732, y: 0.24 }, over: { x: 0.245, y: 0.045 }, stands: 0.741 },
};
/** How far under its ring a piece's foot is, how high it stands in the pool, and where the pool's bottom is, as shares of the stage's height. */
export const TALL = 0.236;
/** How far under its ring what it says stands while it is over her: on the piece, clear of her face. */
export const SAYS = 0.14;
export const STANDS_TALL = 0.15;
export const FLOOR = 0.746;
/** A piece's fall, ms at Normal: from the jerk on its chain until it stands in the pool, and when in it it is on her, as his blow is. */
export const FALL = { ms: 1500, strikes: 790 } as const;
/** What stands in the pool hauled back up as he gets up, ms at Normal. */
export const HAULS_MS = 1100;
/** The cart of sand that hangs over her at the Deep Pool (skin/spots/deep.ts), ms at Normal: from its tipping until it hangs level again, and when in it the sand is on her, as the health it costs goes. */
export const SAND_CART = { ms: 1900, strikes: 665 } as const;
