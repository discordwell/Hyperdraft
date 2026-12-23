// In the bestiary (book/manner.ts) its own figures stand under the names the painted ones have. Whoever has one there has
// none of the painted ones left: a pose that is not in the book yet is its nearest that is. The others keep what they have.

import { MANNER } from "../book/manner.ts";
import { LEAVES } from "./leaves.ts";
import type { Pic } from "./pictures.ts";
import { PICTURES } from "./pictures.ts";

if (MANNER.book !== null) {
  const all = PICTURES as Record<string, Pic>, dir = (key: string): string => key.slice(0, key.lastIndexOf("/") + 1), have = new Set(Object.keys(LEAVES).map(dir));
  for (const key of Object.keys(all)) if (have.has(dir(key))) delete all[key];
  Object.assign(all, LEAVES);
}
/** Whether the stage is a leaf of the bestiary. */
export const BOOK = MANNER.book !== null;
