// Where the four pieces of the park are at the Deep End as Lord Alabaster has them hung over it (skin/spots/hung.ts draws
// them, hung.tsx says what each is worth), as shares of the stage: the ring a piece hangs by, over the pool and, once it
// has come loose, over her; and how far across it stands once it has come down. Left to right in the order of the kinds.

import type { Kind } from "../mechanics/types.ts";
import type { Share } from "./shape.tsx";

export type PieceAt = { readonly hangs: Share; readonly over: Share; readonly stands: number };
export const PIECES: Readonly<Record<Kind, PieceAt>> = {
  spin: { hangs: { x: 0.372, y: 0.2 }, over: { x: 0.088, y: 0.075 }, stands: 0.36 },
  grind: { hangs: { x: 0.492, y: 0.24 }, over: { x: 0.168, y: 0.05 }, stands: 0.487 },
  hands: { hangs: { x: 0.612, y: 0.2 }, over: { x: 0.248, y: 0.075 }, stands: 0.614 },
  flip: { hangs: { x: 0.732, y: 0.24 }, over: { x: 0.328, y: 0.05 }, stands: 0.741 },
};
/** How far under its ring a piece's foot is, how high it stands in the pool, and where the pool's bottom is, as shares of the stage's height. */
export const TALL = 0.236;
export const STANDS_TALL = 0.15;
export const FLOOR = 0.746;
