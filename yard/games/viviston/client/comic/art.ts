// The comic's paintings: what lies in `art/` under a picture's name is shown for it. One that is still on its way stands there as its own very small copy, soft, or as an empty panel, and is laid over that as it comes. Never as the drawing that
// stood there before it was painted: that is only for a picture that has no painting (asked for so, 2026-12-26). A page is fetched and not shown before its turn has come, and nothing of a page further on in the game is fetched beside it.

import type { SmallSheet } from "../../../../packages/shell/src/art/small.ts";
import { askFor, hasLanded } from "../../../../packages/shell/src/art/coming.ts";
import SHEETS from "./small.ts?sheets";
import { styleA } from "../../look/dress.ts";
import { type Art, bodyOf, nameOf } from "./draw.ts";
import type { Page } from "./page.ts";
import { CITY, cityOf } from "./chapter/city.ts";
import { madeOf, thing } from "./chapter/things.ts";
import { filesOfShot, shotArt, shotOf } from "./saga/shot.ts";
import { HER } from "./stand/kit.ts";
import { STANDS, stand } from "./stand/pictures.ts";

const FILES = import.meta.glob<string>("./art/*.webp", { eager: true, query: "?url", import: "default" });
/** A picture that is asked for by the hour (`-lit`, `-dim`, `-black`) is shown without it where there is only one of it. */
const plainly = (name: string): string => name.replace(/-(?:lit|dim|black)$/, ""), fileOf = (name: string): string | undefined => /* the hand that is on trial (`look/dress.ts`) */ (styleA ? (FILES[`./art/${name}.a.webp`] ?? FILES[`./art/${plainly(name)}.a.webp`]) : undefined) ?? FILES[`./art/${name}.webp`] ?? FILES[`./art/${plainly(name)}.webp`];
/** Pictures by their address, with their size, once they can be shown. */
const here = new Map<string, { readonly w: number; readonly h: number }>(), coming = new Map<string, Promise<void>>();
/** The city is put together out of three paintings on one canvas, once all of them are there: with as many quarters lit as its name asks for (`city:12`). */
const TOWN = CITY.flatMap((x) => FILES[`./art/${x}.webp`] ?? []);
function litIn(name: string): number | null { const m = /^(?:city|quarters):(-?\d+)$/.exec(name); return m === null || TOWN.length < CITY.length ? null : Number(m[1]); }
/** The addresses of all that something is made of: a painting, or what the game sets in (`chapter/things.ts`). */
/** A drawing, with her own cut-out in it where it shows her. */
const HERS = new RegExp(`href="${HER}([\\w-]+)"`, "g"), drawing = (name: string): Art | null => { const it = stand(name) ?? stand(plainly(name)); return it === null ? null : { ...it, svg: it.svg.replace(HERS, (_, x: string) => `href="${FILES[`./art/${x}.webp`] ?? ""}"`) }; };
const inDrawing = (name: string): readonly string[] => [...(stand(name) ?? stand(plainly(name)))?.svg.matchAll(HERS) ?? []].flatMap((m) => FILES[`./art/${m[1]}.webp`] ?? []);
const partsOf = (name: string): readonly string[] => { const shot = shotOf(name); if (shot !== null) return filesOfShot(shot); const own = fileOf(name); return litIn(name) !== null ? TOWN : own !== undefined ? [own] : name in STANDS || plainly(name) in STANDS ? inDrawing(name) : madeOf(name); };

/** Who is told of each that has come. */
const told = new Set<() => void>();
export const onComing = (f: () => void): (() => void) => (told.add(f), () => void told.delete(f));
function fetched(url: string): Promise<void> {
  if (here.has(url)) return Promise.resolve();
  const it = coming.get(url) ?? (async () => {
    const over = askFor(url, false);
    try {
      for (let i = 0; i < 3; i++) {
        const img = Object.assign(new Image(), { fetchPriority: "high", src: url });
        try { await img.decode(); here.set(url, { w: img.naturalWidth, h: img.naturalHeight }); hasLanded(url); for (const f of [...told]) f(); return; } catch { await new Promise((done) => setTimeout(done, 400 * (i + 1))); }
      }
    } finally { over(); }
    // It does not come: what stands for it stays.
    coming.delete(url);
  })();
  coming.set(url, it);
  return it;
}
/** Where the small copy of a painting lies, by the painting's address, and how large that is itself. */
const COPIES: readonly SmallSheet[] = Array.isArray(SHEETS) ? SHEETS : [], places = new Map<string, { readonly sheet: string; readonly at: readonly number[] }>();
for (const { url, of } of COPIES) for (const one of of.split(";")) { const [name, ...at] = one.split(" "), src = FILES[`./art/${name}.webp`]; if (src !== undefined) places.set(src, { sheet: url, at: at.map(Number) }); }
/** Settles when the small copies of the intro are here. */
export const copiesCome = (): Promise<unknown> => (COPIES[0] === undefined ? Promise.resolve() : fetched(COPIES[0].url));
/** What stands for this painting while it comes: its copy, or nothing on the panel's ground. `comes`: whose place it is. */
function softly(url: string, comes: string): Art | null {
  const it = places.get(url); if (it === undefined) return null;
  const { sheet, at: [x = 0, y = 0, w = 1, h = 1, wide = 1, high = 1] } = it, size = here.get(sheet); if (size === undefined) void fetched(sheet);
  return { w: wide, h: high, comes, svg: size === undefined ? "" : `<svg width="${wide}" height="${high}" viewBox="${x + 0.5} ${y + 0.5} ${w - 1} ${h - 1}" preserveAspectRatio="none"><image href="${sheet}" width="${size.w}" height="${size.h}"/></svg>` };
}
/** Every picture on a page by its name, once each. */
const namesOf = (page: Page | undefined): readonly string[] => [...new Set(page?.panels.flatMap(({ picture: { of, lays = [] } }) => [of, ...lays.map(nameOf)]) ?? [])];
/** Settles when all of a page can be shown. */
export const ready = (page: Page | undefined): Promise<unknown> => Promise.all(namesOf(page).flatMap(partsOf).map(fetched));
export const isReady = (page: Page | undefined): boolean => namesOf(page).flatMap(partsOf).every((url) => here.has(url));
const isHere = (name: string): boolean => partsOf(name).every((url) => here.has(url));
/** It as it is, all of it being here. */
function painted(name: string): Art | null {
  const shot = shotOf(name); if (shot !== null) return shotArt(shot, (src) => here.get(src) ?? null);
  const own = fileOf(name), size = own === undefined ? undefined : here.get(own), lights = litIn(name);
  if (lights !== null) return cityOf(lights, TOWN);
  return own !== undefined && size !== undefined ? { url: own, ...size } : (drawing(name) ?? thing(name, (src) => here.get(src) ?? null));
}
export function artOf(name: string): Art | null {
  if (isHere(name)) return painted(name);
  const first = litIn(name) !== null ? TOWN[0] : fileOf(name);
  return first === undefined ? null : softly(first, name);
}
/** How long a painting takes to come over its small copy, ms. */
const COMES = 260;
/** Lays what has come since a page was drawn over what stood in its place. */
export function laysIn(el: Element, motion: number): void {
  for (const g of el.querySelectorAll<SVGGElement>("g[data-comes]")) {
    const name = g.dataset["comes"]!, is = isHere(name), it = is ? painted(name) : g.childElementCount > 0 ? null : artOf(name), svg = it === null ? "" : is ? bodyOf(it) : "svg" in it ? it.svg : "";
    if (svg === "") continue;
    const layer = document.createElementNS("http://www.w3.org/2000/svg", "g"); layer.innerHTML = svg; g.append(layer); if (is) delete g.dataset["comes"];
    if (motion > 0) layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: COMES * motion, easing: "ease-out" });
  }
}
/** Whether something of this page can have nothing in its place now: a thing of the game's that lies in a picture and is on its way. */
export const leavesOut = (page: Page): boolean => namesOf(page).some((name) => !isHere(name) && artOf(name) === null);
/** The addresses of all that these pages show, in their order: for whoever has them fetched ahead. */
export const filesOf = (pages: readonly Page[]): readonly string[] => pages.flatMap((page) => namesOf(page).flatMap(partsOf));
