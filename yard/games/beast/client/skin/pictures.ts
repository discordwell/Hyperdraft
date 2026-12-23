// The cards' drawn pictures by name (stills.ts draws them, in the part of the script that comes behind the title).

import { keyOf } from "./acts.ts";
import { ACROSS, BY_FOOT, BY_TOP } from "./shots.ts";
import { shots } from "./site.tsx";

/** What a card's picture is called in the game's art table (art.tsx `picture`). */
const NAMED = "act/";
export const pictureOf = (card: string): string => NAMED + keyOf(card);
/** The address of a drawn picture by that name; null where the name is no card's or it is not drawn. */
export function drawnPicture(name: string): string | null {
  const still = name.startsWith(NAMED) ? shots.of(name.slice(NAMED.length)) : "none";
  return typeof still === "string" ? null : still.url;
}
/** Where across a drawn picture the thing is that a narrow window shows, 0 to 1 from the left; its own middle until it is drawn. */
export function faceAcross(name: string): number {
  const card = cardPictured(name), still = card === null ? "none" : shots.of(card);
  return (card === null ? undefined : ACROSS[card]) ?? (typeof still === "string" ? 0.5 : (still.face ?? 0.5));
}
/** Where a picture twice as wide as tall is laid in a window `w` by `h`, as `object-position`'s per cent across, so that what is `at` across it stands in the middle of the window's first `sight` px. */
export function faceInSight(at: number, sight: number, w: number, h: number): number {
  const wide = Math.max(w, 2 * h);
  if (wide <= w) return 50;
  return Math.round(1000 * Math.min(1, Math.max(0, (sight / 2 - at * wide) / (w - wide)))) / 10;
}
/** How far down a window lower than the picture is laid, as `object-position`'s per cent: at the end where the card's one thing stands, else about his face. */
export function downTo(name: string): number {
  const card = cardPictured(name);
  return card === null ? 50 : BY_TOP.includes(card) ? 0 : BY_FOOT.includes(card) ? 100 : 38;
}
/** The `object-position` of a picture in a window `w` by `h`, of which the first `sight` px are seen. */
export const liesIn = (name: string, w: number, h: number, sight = w): string => `${faceInSight(faceAcross(name), sight, w, h)}% ${downTo(name)}%`;
/** Whether a card's picture is there or on its way; never where the page draws no 3D. */
export const pictureComes = (card: string): boolean => shots.of(keyOf(card)) !== "none";
/** The card a picture's name is for, by its key in the pool, or null for another name. */
export const cardPictured = (name: string): string | null => (name.startsWith(NAMED) ? name.slice(NAMED.length) : null);
