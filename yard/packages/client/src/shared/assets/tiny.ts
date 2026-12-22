// A place's painting as a few hundred bytes, inside the build (tiny.gen.ts): shown blurred until the painting itself has
// come, so no room ever stands empty.

import { nameOf } from "./carried.ts";
import { TINY } from "./tiny.gen.ts";

/** The tiny copy of the painting at a URL in the art folder, as a data URL, or null for one that has none. */
export function tinyAt(url: string | null): string | null {
  if (url === null || url.startsWith("data:")) return null;
  const t = TINY[nameOf(url)];
  return t === undefined ? null : `data:image/webp;base64,${t}`;
}
