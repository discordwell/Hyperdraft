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
