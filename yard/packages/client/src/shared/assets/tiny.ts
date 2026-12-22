// A place's painting as a few hundred bytes, inside the build (tiny.gen.ts): shown blurred until the painting itself has
// come, so no room ever stands empty.

import { nameOf } from "./carried.ts";
import { KNOWN } from "./known.ts";
import { resolveAsset } from "./resolve.ts";

/** The tiny copy of the painting at a URL in the art folder, as a data URL, or null for one that has none. */
export function tinyAt(url: string | null): string | null {
  if (url === null || url.startsWith("data:")) return null;
  const t = KNOWN.tiny[nameOf(url)];
  return t === undefined ? null : `data:image/webp;base64,${t}`;
}

/** A place's small copy, or null for a place drawn in code. */
export function tinyOf(key: string, act: number): string | null {
  const r = resolveAsset(key, act);
  return r?.status === "real" ? tinyAt(r.url) : null;
}
