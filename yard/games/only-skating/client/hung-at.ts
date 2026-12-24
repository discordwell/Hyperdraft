// Where the four pieces of the park are at the Deep End as Lord Alabaster has them hung over it (skin/spots/hung.ts draws
// them, hung.tsx says what each is worth), as shares of the stage: the ring a piece hangs by, over the pool and, once it
// has come loose, over her; and how far across it stands once it has come down. Left to right in the order of the kinds.

import type { Kind } from "../mechanics/types.ts";
import type { Share } from "./shape.tsx";

export type PieceAt = { readonly hangs: Share; /** How far across the stage it hangs over her. */ readonly over: number; readonly stands: number };
export const PIECES: Readonly<Record<Kind, PieceAt>> = {
  spin: { hangs: { x: 0.372, y: 0.2 }, over: 0.05, stands: 0.36 },
  grind: { hangs: { x: 0.492, y: 0.24 }, over: 0.125, stands: 0.487 },
  hands: { hangs: { x: 0.612, y: 0.2 }, over: 0.2, stands: 0.614 },
  flip: { hangs: { x: 0.732, y: 0.24 }, over: 0.275, stands: 0.741 },
};
/** How far under its ring a piece's foot is, how high it stands in the pool, and where the pool's bottom is, as shares of the stage's height. */
export const TALL = 0.236;
export const STANDS_TALL = 0.15;
export const FLOOR = 0.746;
/**
 * Where the feet of those that hang over her are, on a stage `aspect` times as wide as it is high: all in one row between
 * the place's sign and her head, with room under them for what each will hit her for. Only a phone's stage is wider than
 * three times its height: she is smaller on it, and what is written is not.
 */
export const overHer = (aspect: number): number => (aspect < 3 ? 0.283 : 0.33 - 0.022 * Math.max(0, aspect - 3.9));
/** How wide a piece is, as a share of the stage's height. */
const WIDE = 0.33;
/**
 * How large they hang there, on a stage `aspect` times as wide as it is high: so that all four at once hang side by side.
 * Regression (2026-12-24): three of them over her were one dark heap at the page's edge, behind the sign.
 */
export const overScale = (aspect: number): number => Math.min(0.85, ((PIECES.grind.over - PIECES.spin.over) * aspect) / WIDE);
/**
 * A piece's fall, ms at Normal: from the jerk on its chain until it lies still in the pool; when in it it is on her,
 * as his blow is for the first of them (beats.tsx `BLOW_COMES`).
 */
export const FALL = { ms: 1900, strikes: 790 } as const;
/** Where in the pool each comes down first and when, and when it lies flat: those that stand far from her go over once on the way there. In ms of its fall. */
export const COMES_DOWN: Readonly<Record<Kind, { readonly x: number; readonly lands: number; readonly flat: number; readonly over: boolean }>> = {
  spin: { x: 0.338, lands: 1130, flat: 1300, over: false },
  grind: { x: 0.42, lands: 1160, flat: 1290, over: false },
  hands: { x: 0.44, lands: 1150, flat: 1700, over: true },
  flip: { x: 0.57, lands: 1180, flat: 1780, over: true },
};
/**
 * What stands in the pool hauled back up as he gets up, ms at Normal: until all of it hangs again, from when on he may
 * act; how much longer it swings; and, for one piece, until its chain has it, and until that is taut and it leaves the ground.
 */
export const HAULS_MS = 1100, SWINGS_ON = 900;
export const HAUL = { hooks: 260, lifts: 420, takes: 580, apart: 45 } as const;
/** The cart of sand that hangs over her at the Deep End (skin/spots/deep.ts), ms at Normal: from its tipping until it hangs level again, and when in it the sand is on her, as the health it costs goes. */
export const SAND_CART = { ms: 1900, strikes: 665 } as const;
