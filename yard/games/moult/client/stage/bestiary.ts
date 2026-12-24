// The painter's figures (tools/figures.mjs --book) stand under the names the first drawn ones had. Whoever has one there has
// none of the drawn ones left: a pose that is not in the book yet is its nearest that is. The others keep what they have.

import { LEAVES } from "./leaves.ts";
import type { Pic } from "./pictures.ts";
import { PICTURES } from "./pictures.ts";

const all = PICTURES as Record<string, Pic>, dir = (key: string): string => key.slice(0, key.lastIndexOf("/") + 1), have = new Set(Object.keys(LEAVES).map(dir));
for (const key of Object.keys(all)) if (have.has(dir(key))) delete all[key];
Object.assign(all, LEAVES);

/** The jars she throws, as they stand on her page. */
const THROWN: Readonly<Record<string, string>> = {
  "jar/lime": new URL("../pages/pictures/jar/lime.webp", import.meta.url).href,
  "jar/meat": new URL("../pages/pictures/jar/meat.webp", import.meta.url).href,
  "jar/vinegar": new URL("../pages/pictures/jar/vinegar.webp", import.meta.url).href,
};
export const JARS = Object.keys(THROWN);
for (const [key, url] of Object.entries(THROWN)) (LEAVES as Record<string, Pic>)[key] = all[key] = { url, w: 312, h: 312, foot: [0.5, 0.98], tall: 0.16 };
