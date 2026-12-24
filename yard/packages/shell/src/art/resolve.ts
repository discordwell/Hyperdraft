// The picture for an art key (SPEC §10; game.ts `ArtTable`): the game's own picture when it has one, else the drawing
// made in code that stands in for it, the same for a key every time. Every image a shell page shows comes through
// `resolveArt`; nothing else builds an art path. A picture is loaded before it shows (`preloadArt`), so nothing pops in
// (the owner, BRIEF 5.13).

import type { ArtTable, Size } from "../game.ts";
import { askFor, hasLanded } from "./coming.ts";
import { holding, namedIn } from "./held.ts";
import { svgUrl } from "./seed.ts";

export type ArtStatus = "real" | "drawn";

export type Resolved = { readonly key: string; readonly status: ArtStatus; readonly url: string };

/** Failed loads, for `__yard.errors()`. */
export const artErrors: string[] = [];

/** A stand-in as drawn: its address, and the files its drawing names that are not here yet (held.ts), kept with what it was made of until they are. */
type Drawn = { readonly url: string; readonly waits: readonly string[]; readonly svg: string | null };

const drawn = new Map<string, Drawn>();

/** The image for a key: the game's picture, or its stand-in drawn at `size`. */
export function resolveArt(art: ArtTable, key: string, size: Size): Resolved {
  const real = art.picture(key);
  return real !== null ? { key, status: "real", url: real } : { key, status: "drawn", url: standInUrl(art, key, size) };
}

function drawnAt(art: ArtTable, key: string, size: Size): Drawn {
  const cacheKey = `${key}@${Math.round(size.w)}x${Math.round(size.h)}`;
  let d = drawn.get(cacheKey);
  if (d === undefined || d.svg !== null) {
    const svg = d?.svg ?? art.standIn(key)(size);
    const h = holding(svg);
    d = { url: svgUrl(h.svg), waits: h.waits, svg: h.waits.length === 0 ? null : svg };
    drawn.set(cacheKey, d);
  }
  return d;
}

/** A key's stand-in drawn at `size` (cached by key and size): what its frame shows until its picture is here, or for good when it has none. */
export function standInUrl(art: ArtTable, key: string, size: Size): string {
  return drawnAt(art, key, size).url;
}

/** The game's pictures a key's stand-in stands in its scene that are not here yet (held.ts): it is drawn without them until they are. */
export function standInWaits(art: ArtTable, key: string, size: Size): readonly string[] {
  return drawnAt(art, key, size).waits;
}

/** The files a key is drawn from: its own picture, or, where it has none, the pictures its stand-in stands in its scene. */
export function filesOf(art: Pick<ArtTable, "picture" | "standIn">, key: string): readonly string[] {
  const real = art.picture(key);
  return real !== null ? [real] : namedIn(art.standIn(key)({ w: 160, h: 90 }));
}

const loads = new Map<string, Promise<void>>();

/** Loads and decodes each URL once; a failed load is counted and resolves, so the page never waits on it. Not `shown`: for a page further on, and no page stands without it (`askFor`). */
export function preloadArt(urls: readonly string[], shown = true): Promise<void> {
  if (typeof Image === "undefined") return Promise.resolve();
  return Promise.all(
    urls.map((url) => {
      let p = loads.get(url);
      if (p === undefined) {
        const img = new Image();
        img.decoding = "async";
        const over = askFor(url, shown);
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
