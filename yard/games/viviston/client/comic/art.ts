// The comic's paintings: what lies in `art/` under a picture's name is shown for it, and until then its stand-in. Nothing
// is shown before all of a page is here, so there is never a hole in one; and a page is only fetched, never shown, before
// its turn has come.

import type { Art } from "./draw.ts";
import type { Page } from "./page.ts";
import { CITY, cityOf } from "./chapter/city.ts";
import { laden, skyOf } from "./chapter/sky.ts";
import { madeOf, thing } from "./chapter/things.ts";
import { STANDS, stand } from "./stand/pictures.ts";

const FILES = import.meta.glob<string>("./art/*.webp", { eager: true, query: "?url", import: "default" });
/** A picture that is asked for by the hour (`-lit`, `-dim`, `-black`) or by what is in it (`:4`) is shown without that where there is only one of it. */
const plainly = (name: string): string => name.replace(/-(?:lit|dim|black)$|:\d+$/, ""), fileOf = (name: string): string | undefined => FILES[`./art/${name}.webp`] ?? FILES[`./art/${plainly(name)}.webp`];
/** Pictures by their address, with their size, once they can be shown. */
const here = new Map<string, { readonly w: number; readonly h: number }>(), coming = new Map<string, Promise<void>>();
/** What is put together out of several paintings on one canvas, once all of them are painted: the city with as many quarters lit (`city:12`), a sky with as many containers in her ribs (`sky-1:4`). */
function made(name: string): { readonly of: readonly string[]; readonly drawn: () => Art | null } | null {
  const all = (names: readonly string[]): readonly string[] | null => { const of = names.flatMap((x) => FILES[`./art/${x}.webp`] ?? []); return of.length < names.length ? null : of; };
  const city = /^(?:city|quarters):(-?\d+)$/.exec(name), sky = /^sky-(\d):(\d+)$/.exec(name), of = city !== null ? all(CITY) : sky !== null ? all(skyOf(sky[1]!)) : null;
  return of === null ? null : { of, drawn: () => (city !== null ? cityOf(Number(city[1]), of) : laden(sky![1]!, Number(sky![2]), of)) };
}
/** The addresses of all that something is made of: a painting, or what the game sets in (`chapter/things.ts`). */
const partsOf = (name: string): readonly string[] => { const several = made(name), own = fileOf(name); return several !== null ? several.of : own !== undefined ? [own] : name in STANDS || plainly(name) in STANDS ? [] : madeOf(name); };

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
const namesOf = (page: Page | undefined): readonly string[] => [...new Set(page?.panels.flatMap(({ picture: { of, lays = [] } }) => [of, ...lays.map((l) => l.put)]) ?? [])];
/** Settles when all of a page can be shown. */
export const ready = (page: Page | undefined): Promise<unknown> => Promise.all(namesOf(page).flatMap(partsOf).map(fetched));
export const isReady = (page: Page | undefined): boolean => namesOf(page).flatMap(partsOf).every((url) => here.has(url));
export function artOf(name: string): Art | null {
  const own = fileOf(name), size = own === undefined ? undefined : here.get(own);
  const several = made(name);
  if (several !== null && several.of.every((url) => here.has(url))) return several.drawn();
  return own !== undefined && size !== undefined ? { url: own, ...size } : (stand(name) ?? stand(plainly(name)) ?? thing(name, (src) => here.get(src) ?? null));
}
