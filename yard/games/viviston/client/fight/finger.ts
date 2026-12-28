// What a phone asks of the board, and a finger: letters that are read at arm's length, what is said of a ship on that ship, and nothing to read under the finger.

import type { Spot } from "./arms-types.ts";
import { C, DESK, SMALL, font, grounded } from "./ink.ts";
import type { Mark } from "./marks.ts";

/** The smallest writing on the board, in pixels of the window: on a phone, whose window is a third as high as a desk's, no smaller than this (asked for so, 2026-12-23). */
export const HAND = 12;
/** So large are words that would be `px` in a window 934 high: they shrink with the window, but on a desk never under `DESK`, nor under 16 at that height (asked for so, 2026-12-23). */
export const fine = (phone: boolean, z: number, px = SMALL): number => (phone ? HAND : Math.max(DESK, Math.max(16, px) * z));

/** Where on a phone stands what a ship burns, and what it will fire: at its lower right, inside its ring, for its bow points down to the left and its number is over that. Between two ships they were read as the neighbour's (2026-12-23). `r`: how large it is. */
export const inRing = (p: Spot, r: number): { readonly burns: Spot; readonly loads: Spot } => ({ burns: { x: p.x + 0.62 * r, y: p.y + 0.4 * r }, loads: { x: p.x - 0.5 * r, y: p.y + 0.4 * r + 1.42 * HAND } });

/** The note at a number `px` high: under it, or, `after`, behind it in the same line. */
export function noted(t: CanvasRenderingContext2D, note: string, at: Spot, px: number, z: number, phone: boolean, after: boolean): void {
  const size = fine(phone, z);
  if (!phone || !after) return grounded(t, note, at.x, at.y + 0.5 * px + 10 * z, size, C.bone, 700);
  t.font = font(size, "sans", 700);
  grounded(t, note, at.x + 0.5 * px + 0.5 * (t.measureText(note).width + 0.8 * size), at.y, size, C.bone, 700);
}

/** What nobody sees while a finger is down there: the finger, and the hand behind it. */
export const hidden = ({ x, y }: Spot): readonly Mark[] => [{ x, y, r: 40 }, { x: x + 6, y: y + 48, r: 36 }, { x: x + 10, y: y + 96, r: 42 }, { x: x + 14, y: y + 150, r: 50 }];
const under = (p: Spot, finger: Spot): boolean => hidden(finger).some((q) => Math.hypot(q.x - p.x, q.y - p.y) < q.r + 8);
/** Where a number stands that would be under the finger: over it, or at its side, beside the hand and not beside the number of the ship, as far as can be from all else that is `read`. */
export function fromUnder(p: Spot, finger: Spot, read: readonly Spot[], page: Spot & { readonly right: number }): Spot {
  if (!under(p, finger)) return p;
  const around = [[0, -62], [-62, 8], [64, 8], [-60, 34], [66, 34], [-50, -48], [50, -48], [-90, 20], [92, 20]].map(([x = 0, y = 0]) => ({ x: Math.max(page.x, Math.min(page.right, finger.x + x)), y: Math.max(page.y, finger.y + y) })).filter((q) => !under(q, finger));
  const room = (q: Spot): number => Math.min(28, ...read.map((n) => Math.hypot(n.x - q.x, n.y - q.y)));
  return around.reduce<Spot | null>((best, q) => (best === null || room(q) > room(best) + 1 ? q : best), null) ?? p;
}
