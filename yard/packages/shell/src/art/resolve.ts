// The picture for an art key (SPEC §10; game.ts `ArtTable`): the game's own picture when it has one, else the drawing
// made in code that stands in for it, the same for a key every time. Every image a shell page shows comes through
// `resolveArt`; nothing else builds an art path. A picture is loaded before it shows (`preloadArt`), so nothing pops in
// (the owner, BRIEF 5.13).

import type { ArtTable, Size } from "../game.ts";
import { askFor, hasLanded } from "./coming.ts";
import { svgUrl } from "./seed.ts";

export type ArtStatus = "real" | "drawn";

export type Resolved = { readonly key: string; readonly status: ArtStatus; readonly url: string };

/** Failed loads, for `__yard.errors()`. */
export const artErrors: string[] = [];

const drawn = new Map<string, string>();

/** The image for a key: the game's picture, or its stand-in drawn at `size`. */
export function resolveArt(art: ArtTable, key: string, size: Size): Resolved {
  const real = art.picture(key);
  return real !== null ? { key, status: "real", url: real } : { key, status: "drawn", url: standInUrl(art, key, size) };
}

/** A key's stand-in drawn at `size` (cached by key and size): what its frame shows until its picture is here, or for good when it has none. */
export function standInUrl(art: ArtTable, key: string, size: Size): string {
  const cacheKey = `${key}@${Math.round(size.w)}x${Math.round(size.h)}`;
  let url = drawn.get(cacheKey);
  if (url === undefined) {
    url = svgUrl(art.standIn(key)(size));
    drawn.set(cacheKey, url);
  }
  return url;
}

const loads = new Map<string, Promise<void>>();

/** Loads and decodes each URL once; a failed load is counted and resolves, so the page never waits on it. */
export function preloadArt(urls: readonly string[]): Promise<void> {
  if (typeof Image === "undefined") return Promise.resolve();
  return Promise.all(
    urls.map((url) => {
      let p = loads.get(url);
      if (p === undefined) {
        const img = new Image();
        img.decoding = "async";
        const over = askFor(url);
        img.src = url;
        p = img
          .decode()
          .then(
            () => hasLanded(url),
            () => void artErrors.push(`failed to load ${url.startsWith("data:") ? "a drawing" : url}`),
          )
          .finally(over);
        loads.set(url, p);
      }
      return p;
    }),
  ).then(() => undefined);
}
