// A place's painting as a few hundred bytes, inside the build (tiny.gen.ts): shown blurred until the painting itself has
// come, so no room ever stands empty. A new run's first places come with the page's first scripts, and the others with the
// screens between fights (rest.ts).

import { nameOf } from "./carried.ts";
import { resolveAsset } from "./resolve.ts";

declare const __TINY__: Readonly<Record<string, string>> | undefined;
const TINY: Record<string, string> = typeof __TINY__ === "undefined" ? {} : { ...__TINY__ };
export const addTiny = (more: Readonly<Record<string, string>>): void => void Object.assign(TINY, more);

/** The tiny copy of the painting at a URL in the art folder, as a data URL, or null for one that has none. */
export function tinyAt(url: string | null): string | null {
  if (url === null || url.startsWith("data:")) return null;
  const t = TINY[nameOf(url)];
  return t === undefined ? null : `data:image/webp;base64,${t}`;
}

/** A place's small copy, or null for a place drawn in code. */
export function tinyOf(key: string, act: number): string | null {
  const r = resolveAsset(key, act);
  return r?.status === "real" ? tinyAt(r.url) : null;
}
