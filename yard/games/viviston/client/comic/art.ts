// The comic's paintings: what lies in `art/` under a picture's name is shown for it, and until then its stand-in. Nothing
// is shown before all of a page is here, so there is never a hole in one; and a page is only fetched, never shown, before
// its turn has come.

import { type Art, nameOf } from "./draw.ts";
import type { Page } from "./page.ts";
import { CITY, cityOf } from "./chapter/city.ts";
import { madeOf, thing } from "./chapter/things.ts";
import { HER } from "./stand/kit.ts";
import { STANDS, stand } from "./stand/pictures.ts";

const FILES = import.meta.glob<string>("./art/*.webp", { eager: true, query: "?url", import: "default" });
/** A picture that is asked for by the hour (`-lit`, `-dim`, `-black`) is shown without it where there is only one of it. */
const plainly = (name: string): string => name.replace(/-(?:lit|dim|black)$/, ""), fileOf = (name: string): string | undefined => FILES[`./art/${name}.webp`] ?? FILES[`./art/${plainly(name)}.webp`];
/** Pictures by their address, with their size, once they can be shown. */
const here = new Map<string, { readonly w: number; readonly h: number }>(), coming = new Map<string, Promise<void>>();
/** The city is put together out of three paintings on one canvas, once all of them are there: with as many quarters lit as its name asks for (`city:12`). */
const TOWN = CITY.flatMap((x) => FILES[`./art/${x}.webp`] ?? []);
function litIn(name: string): number | null { const m = /^(?:city|quarters):(-?\d+)$/.exec(name); return m === null || TOWN.length < CITY.length ? null : Number(m[1]); }
/** The addresses of all that something is made of: a painting, or what the game sets in (`chapter/things.ts`). */
/** A drawing, with her own cut-out in it where it shows her. */
const HERS = new RegExp(`href="${HER}([\\w-]+)"`, "g"), drawing = (name: string): Art | null => { const it = stand(name) ?? stand(plainly(name)); return it === null ? null : { ...it, svg: it.svg.replace(HERS, (_, x: string) => `href="${FILES[`./art/${x}.webp`] ?? ""}"`) }; };
const inDrawing = (name: string): readonly string[] => [...(stand(name) ?? stand(plainly(name)))?.svg.matchAll(HERS) ?? []].flatMap((m) => FILES[`./art/${m[1]}.webp`] ?? []);
const partsOf = (name: string): readonly string[] => { const own = fileOf(name); return litIn(name) !== null ? TOWN : own !== undefined ? [own] : name in STANDS || plainly(name) in STANDS ? inDrawing(name) : madeOf(name); };

function fetched(url: string): Promise<void> {
  if (here.has(url)) return Promise.resolve();
  const it = coming.get(url) ?? (async () => {
    for (let i = 0; i < 3; i++) {
      const img = new Image();
      img.src = url;
      try { await img.decode(); here.set(url, { w: img.naturalWidth, h: img.naturalHeight }); return; } catch { await new Promise((done) => setTimeout(done, 400 * (i + 1))); }
    }
    // It does not come: what stands for it stays.
    coming.delete(url);
  })();
  coming.set(url, it);
  return it;
}
/** Every picture on a page by its name, once each. */
const namesOf = (page: Page | undefined): readonly string[] => [...new Set(page?.panels.flatMap(({ picture: { of, lays = [] } }) => [of, ...lays.map(nameOf)]) ?? [])];
/** Settles when all of a page can be shown. */
export const ready = (page: Page | undefined): Promise<unknown> => Promise.all(namesOf(page).flatMap(partsOf).map(fetched));
export const isReady = (page: Page | undefined): boolean => namesOf(page).flatMap(partsOf).every((url) => here.has(url));
export function artOf(name: string): Art | null {
  const own = fileOf(name), size = own === undefined ? undefined : here.get(own);
  const lights = litIn(name);
  if (lights !== null && TOWN.every((url) => here.has(url))) return cityOf(lights, TOWN);
  return own !== undefined && size !== undefined ? { url: own, ...size } : (drawing(name) ?? thing(name, (src) => here.get(src) ?? null));
}
