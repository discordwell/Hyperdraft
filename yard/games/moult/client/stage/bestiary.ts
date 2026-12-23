// The painter's figures (tools/figures.mjs --book) stand under the names the first drawn ones had. Whoever has one there has
// none of the drawn ones left: a pose that is not in the book yet is its nearest that is. The others keep what they have.

import { LEAVES } from "./leaves.ts";
import type { Pic } from "./pictures.ts";
import { PICTURES } from "./pictures.ts";

const all = PICTURES as Record<string, Pic>, dir = (key: string): string => key.slice(0, key.lastIndexOf("/") + 1), have = new Set(Object.keys(LEAVES).map(dir));
for (const key of Object.keys(all)) if (have.has(dir(key))) delete all[key];
Object.assign(all, LEAVES);
