// The book's pictures for the pages, under the keys of today's, which they take the place of as they come; and the grounds,
// which stand on a field of their own (Leaf.tsx) and are cut clear where the sky would be. The figures are the stage's
// (stage/bestiary.ts).

import { PLATES } from "../pages/pictures.ts";
import { MANNER } from "./manner.ts";

const at = (name: string): string => new URL(`./pic/${name}.webp`, import.meta.url).href;
const PAGES: Readonly<Record<string, string>> = {};
export const GROUNDS: Readonly<Record<string, string>> = Object.fromEntries(["hanger-wood", "hollow-beech", "fallen-oak", "sand-pit", "chalk-hole"].map((g) => [`ground/${g}`, at("hanger-wood")]));

export function installPictures(): void {
  if (MANNER.book === null) return;
  // A card not painted yet shows its sign on its kind's ground, not a picture of another manner.
  for (const key of Object.keys(PLATES)) if (key.startsWith("card/")) delete (PLATES as Record<string, string>)[key];
  Object.assign(PLATES as Record<string, string>, PAGES);
}
