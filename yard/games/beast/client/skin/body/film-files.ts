// The photographs of whoever has some, as he stands in a place (film-figure.ts; the files: ../photo-files.ts). Whose are not made yet stands
// there in what he had before.

import type { Shots } from "./film-figure.ts";
import { personPhoto, placeIn, shotsOf as shotsIn } from "../photo-files.ts";
import { pictureOf, type Picture } from "../photo.ts";

let place = "";
/** The place on the stage from here on, by its backdrop's key: told before whoever stands there is built (../world.ts). */
export function filmedIn(backdrop: string): void {
  place = placeIn(backdrop);
}
/** His photographs, by the kind of figure he is and which of several he is (../prisoners.ts); null for one who has none. */
export const shotsOf = (kind: string, who: number): Shots | null => shotsIn(place, kind, who);

const pictures = new Map<string, Picture>();
/** One of them, fetched once. `now`: he is in it as he comes. */
export function photograph(file: string, now: boolean): Picture {
  const had = pictures.get(file) ?? pictureOf(personPhoto(file), now);
  pictures.set(file, had);
  return had;
}
