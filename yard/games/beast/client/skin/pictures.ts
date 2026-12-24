// The cards' drawn pictures by name (stills.ts draws them, in the part of the script that comes behind the title).

import { keyOf } from "./acts.ts";
import { shots } from "./site.tsx";

/** What a card's picture is called in the game's art table (art.tsx `picture`). */
const NAMED = "act/";
export const pictureOf = (card: string): string => NAMED + keyOf(card);
/** The address of a drawn picture by that name; null where the name is no card's or it is not drawn. */
export function drawnPicture(name: string): string | null {
  const still = name.startsWith(NAMED) ? shots.of(name.slice(NAMED.length)) : "none";
  return typeof still === "string" ? null : still.url;
}
/** Where across a drawn picture the middle of his face is, 0 to 1 from the left; its own middle until it is drawn. */
export function faceAcross(name: string): number {
  const still = name.startsWith(NAMED) ? shots.of(name.slice(NAMED.length)) : "none";
  return typeof still === "string" ? 0.5 : (still.face ?? 0.5);
}
/** Whether a card's picture is there or on its way; never where the page draws no 3D. */
export const pictureComes = (card: string): boolean => shots.of(keyOf(card)) !== "none";
/** The card a picture's name is for, by its key in the pool, or null for another name. */
export const cardPictured = (name: string): string | null => (name.startsWith(NAMED) ? name.slice(NAMED.length) : null);
