// The photographs of whoever has some, as he stands in a fight (film-figure.ts; the files: ../photo-files.ts). Whose are not made yet stands
// there in what he had before.

import type { Shots } from "./film-figure.ts";
import { personPhoto, shotsOf as shotsIn } from "../photo-files.ts";
import { pictureOf, type Picture } from "../photo.ts";

let fight = "";
/** The fight on the stage from here on, by its case: told before whoever stands there is built (../theatre.tsx). */
export function filmedIn(at: string): void {
  fight = at;
}
/** His photographs, by the kind of figure he is and which of several he is (../prisoners.ts); null for one who has none. `alone`: for a picture of him by himself, whatever fight is on. */
export const shotsOf = (kind: string, who: number, alone = false): Shots | null => shotsIn(alone ? "" : fight, kind, who);

const pictures = new Map<string, Picture>();
/** One of them, fetched once. `now`: he is in it as he comes. */
export function photograph(file: string, now: boolean): Picture {
  const had = pictures.get(file) ?? pictureOf(personPhoto(file), now);
  pictures.set(file, had);
  return had;
}
/**
 * Every photograph of his, large and here: for a picture of him that is taken once and kept (../stills.ts). Regression (seen on the page, 2026-12-29):
 * the gorilla on DUCK, a card of every deck, stayed the blur that stands in for him until he comes, for as long as the page was open.
 */
export async function photographsHere(kind: string, who = 0): Promise<void> {
  const his = shotsOf(kind, who, true);
  if (his !== null) await Promise.all([his.stands, his.strikes, his.frightened, ...(his.more ?? [])].map(({ file }) => photograph(file, true).hurry()));
}
