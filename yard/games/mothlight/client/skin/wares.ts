// Where the lanterns offered at the start of a run and the things found later stand on the sea, and how brightly each burns. The page lays them out as
// it lays out its words (pages/offers.tsx `data-modelled`), so they are read off it: they go where it goes, and the one
// taken flies up to the line of lights as its picture did (turning.ts). They come up out of the water one after another and
// catch; the one pointed at burns up and the others draw back.

import { CATCHES_AT, COMES, rising } from "../rising.ts";
import { bodyOf } from "./finds/all.ts";

/** One of them on the glass: the middle of its foot, its height, how far up its fire is, and how much of it is under the water still or again. */
export type Ware = { readonly art: string; readonly x: number; readonly foot: number; readonly size: number; readonly lit: number; readonly under: number };

const clamp = (x: number): number => Math.min(1, Math.max(0, x)), out = (x: number): number => 1 - (1 - clamp(x)) ** 3;
/** How far up the fire is of the one pointed at, of each while none is, and of the others. */
const FIRES = { on: 1.25, all: 0.95, off: 0.6 } as const;
/** Ms the picture of the one taken takes to be there. */
const DRAWN = 130;
/** What a drawn lantern fills of its square: its height, and the air under its foot. */
const FILLS = 0.92, FOOT = 0.055;

/** How far it is up, and its fire, `ms` after the page came, for the one at `n`. */
function comesUp(n: number, ms: number): { readonly under: number; readonly lit: number } {
  const age = ms - COMES.first - n * COMES.next, fire = (age - COMES.up * CATCHES_AT) / COMES.catches;
  return { under: 1 - out(age / COMES.up), lit: fire <= 0 ? 0 : fire >= 1 ? 1 + 0.35 * Math.exp((1 - fire) * 1.6) : 1.35 * out(fire) };
}

/** How much of a thing on a page that is being left can still be seen. */
function seen(el: HTMLElement): number {
  let k = 1;
  for (let on: HTMLElement | null = el; on !== null && on !== document.body; on = on.parentElement) k *= Number(getComputedStyle(on).opacity);
  return k;
}

export function makeWares() {
  const born = new Map<string, number>(), taken = new Map<string, number>(), fires = new Map<string, { lit: number; at: number }>();
  let last = 0;
  const forget = (): void => { born.clear(); taken.clear(); fires.clear(); };
  return {
    /** `glass`: the canvas on the page; one of its units is a fifth of its height, and 0 is its middle. */
    at(now: number, canvas: Element, still: boolean): readonly Ware[] {
      const things = [...document.querySelectorAll<HTMLElement>("[data-modelled] .thing")].filter((el) => getComputedStyle(el).visibility !== "hidden");
      // A play undone from this page begins the clock again: a fire read by the old one had no number, and the sea it stood on was black (a new player, 2026-12-28).
      if (things.length === 0 || now < last) forget();
      last = now;
      if (things.length === 0) return [];
      const glass = canvas.getBoundingClientRect(), k = glass.height / 5, hot = (el: HTMLElement): boolean => el.matches("[data-chosen], [data-picked], :hover, :focus-visible"), some = things.some(hot);
      return things.flatMap((el, n) => {
        const picture = el.querySelector<HTMLElement>(".thing-picture"), art = picture?.dataset["body"] ?? "";
        if (bodyOf(art) === null || picture === null) return [];
        const left = el.closest("[data-leaving]") !== null, there = left ? seen(el) : 1;
        if (!born.has(art)) {
          born.set(art, now);
          if (!left && !still) rising(n, el.closest("[data-of='lantern']") !== null);
        }
        // The map is over the sea before the one taken is on its way: it is a picture from then on (skin/pages.ts), and goes under that.
        if (!left) taken.delete(art);
        else if (el.matches("[data-chosen]") && !taken.has(art)) taken.set(art, now);
        const goes = taken.has(art) ? (now - taken.get(art)!) / DRAWN : 0;
        const comes = still || left ? { under: 0, lit: 1 } : comesUp(n, now - born.get(art)!), want = hot(el) ? FIRES.on : some ? FIRES.off : FIRES.all;
        const was = fires.get(art) ?? { lit: want, at: now }, lit = still ? want : was.lit + (want - was.lit) * (1 - Math.exp((was.at - now) / 90));
        fires.set(art, { lit, at: now });
        const r = picture.getBoundingClientRect();
        if (r.height === 0 || there < 0.02 || goes > 1) return [];
        return [{
          art, x: (r.left + r.width / 2 - glass.left - glass.width / 2) / k, foot: (glass.top + glass.height / 2 - r.bottom + FOOT * r.height) / k,
          size: (r.height * FILLS * (1 - 0.14 * goes)) / k, lit: lit * comes.lit, under: taken.has(art) ? 0 : Math.max(comes.under, 1 - there),
        }];
      });
    },
  };
}
