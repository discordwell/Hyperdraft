// What a phone asks of the board: letters that are read at arm's length, and what is said of a ship on that ship.

import type { Spot } from "./arms-types.ts";
import { C, SMALL, font, grounded } from "./ink.ts";

/** The smallest writing on the board, in pixels of the window: on a phone, whose window is a third as high as a desk's, no smaller than this (asked for so, 2026-12-23). */
export const HAND = 12;
export const fine = (phone: boolean, z: number): number => (phone ? HAND : SMALL * z);

/** Where on a phone stands what a ship burns, and what it will fire: at its lower right, inside its ring, for its bow points down to the left and its number is over that. Between two ships they were read as the neighbour's (2026-12-23). `r`: how large it is. */
export const inRing = (p: Spot, r: number): { readonly burns: Spot; readonly loads: Spot } => ({ burns: { x: p.x + 0.62 * r, y: p.y + 0.4 * r }, loads: { x: p.x - 0.5 * r, y: p.y + 0.4 * r + 1.42 * HAND } });

/** The note at a number `px` high: under it, or, `after`, behind it in the same line. */
export function noted(t: CanvasRenderingContext2D, note: string, at: Spot, px: number, z: number, phone: boolean, after: boolean): void {
  const size = fine(phone, z);
  if (!phone || !after) return grounded(t, note, at.x, at.y + 0.5 * px + 10 * z, size, C.bone, 700);
  t.font = font(size, "sans", 700);
  grounded(t, note, at.x + 0.5 * px + 0.5 * (t.measureText(note).width + 0.8 * size), at.y, size, C.bone, 700);
}
