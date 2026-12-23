// What goes on in the corridor while nobody does anything (2026-12-23, as asked): a lamp over a cell stutters, and somebody
// goes by behind a cell's bars. The stage's wall (world.ts) and the picture of it behind a page (alive.tsx) both read it
// here, so it is one corridor. Each is a function of the seconds alone; at none of them does anything happen in the rules.

import { PLACES, placeInks } from "./brush.ts";

/** A number from 0 to 1 for a place and a count, the same one each time. */
export function chance(a: number, b: number, c = 0): number {
  let n = Math.imul(a + 1, 374761393) ^ Math.imul(b + 1, 668265263) ^ Math.imul(c + 1, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

/** Changes of a lamp in a second, while it stutters. */
const BEATS = 12;

/**
 * How bright a lamp is against how it was painted, from 1 down. It sways a little; a `bad` one also stutters, for half a
 * second to a second and a half, once in every seven seconds and at no even distance.
 */
export function lampAt(seed: number, t: number, bad: boolean): number {
  const sways = 0.96 + 0.04 * Math.sin(t * (0.7 + chance(seed, 1) * 0.5) + seed * 2.1) * Math.sin(t * 0.31 + seed);
  if (!bad) return sways;
  const every = 7, own = t + chance(seed, 2) * every, round = Math.floor(own / every), at = own - round * every;
  const from = chance(seed, round, 3) * (every - 1.6), lasts = 0.5 + chance(seed, round, 4);
  if (at < from || at > from + lasts) return sways;
  return [0.12, 0.3, 0.55, 0.8, 1][Math.floor(chance(seed, Math.floor(own * BEATS), 5) * 5)]!;
}

/** Somebody goes by about so often, and takes so long to go across a cell. */
const PASSES = { every: 13, takes: 7 } as const;

/** Who goes by behind the bars of one of `cells` cells: which, how far across from 0 to 1, and how far up a step lifts him; null while nobody does. */
export function passerAt(seed: number, t: number, cells: number): { readonly cell: number; readonly across: number; readonly up: number } | null {
  const own = t + PASSES.every - 2, round = Math.floor(own / PASSES.every);
  const u = (own - round * PASSES.every - chance(seed, round, 1) * (PASSES.every - PASSES.takes)) / PASSES.takes;
  if (u <= 0 || u >= 1) return null;
  // He stops for a moment on his way, and looks out.
  const stops = 0.35 + 0.3 * chance(seed, round, 2), wide = 0.16;
  const goes = u < stops ? u / (1 - wide) : u < stops + wide ? stops / (1 - wide) : (u - wide) / (1 - wide);
  const across = chance(seed, round, 3) < 0.5 ? goes : 1 - goes;
  return { cell: Math.floor(chance(seed, round, 4) * cells) % cells, across, up: u >= stops && u < stops + wide ? 0 : Math.abs(Math.sin(goes * 16)) };
}

/** A box on the painted wall (world.ts `paintedWall`): px from its middle, and down from its top. */
export type OnWall = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };

/** Where one can see into the wall's cell `bay` on a side: between its bars, or in the offices through its windows. */
export function openingOf(backdrop: string, side: -1 | 1, bay: number): OnWall {
  const inks = placeInks(backdrop), edge = side * (565 + bay * 430) - 198;
  return inks === PLACES[1] ? { x: edge + 23, y: 277, w: 349, h: 305 } : { x: edge + 40, y: inks === PLACES[2] ? 488 : 318, w: 323, h: 330 };
}

/** How wide and high whoever goes by is, against the opening's height. */
export const PASSER = { w: 0.46, h: 0.86 } as const;
/** His outline in a box `w` by `h`: a head on a neck and two shoulders, and nobody one knows. */
export const passerPath = (w: number, h: number): string => {
  const at = (x: number, y: number): string => `${(w * x).toFixed(1)} ${(h * y).toFixed(1)}`;
  return `M${at(0.1, 1)}C${at(0.12, 0.7)} ${at(0, 0.36)} ${at(0.26, 0.31)}C${at(0.42, 0.28)} ${at(0.42, 0.26)} ${at(0.4, 0.22)}C${at(0.26, 0.15)} ${at(0.3, 0.02)} ${at(0.5, 0.02)}C${at(0.7, 0.02)} ${at(0.74, 0.15)} ${at(0.6, 0.22)}C${at(0.58, 0.26)} ${at(0.58, 0.28)} ${at(0.74, 0.31)}C${at(1, 0.36)} ${at(0.88, 0.7)} ${at(0.9, 1)}Z`;
};
