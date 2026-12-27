// The parts of houses that the King's Country is put together from (index.ts), each a few boxes on the stage's lattice, its foot
// at `y` and its left edge at `x`. `light`: how many steps lighter or darker all of it is.

import { INK as I } from "../../skin.tsx";
import { noise, type Raster } from "../voxels.ts";

type At = readonly [x: number, y: number, z: number];

/** What front doors are painted in. No two that stand side by side are of one ink (`ink`). */
const PAINTS = [I.scarf, I.copper, I.coat, I.azure, I.wine, I.turf, I.oak, I.shell, I.slateDeep, I.wood, I.hill, I.shellDeep, I.paperDim, I.bark] as const;
export const doorInk = (n: number) => PAINTS[((n%PAINTS.length)+PAINTS.length)%PAINTS.length]!;

/** How a front door is made: of planks, or with panels, a pane, a slot for letters or a round head. */
export type Made = "planks" | "panels" | "pane" | "slot" | "round";
const MAKES: readonly Made[] = ["planks", "panels", "pane", "slot", "round"];
/** A front door in its frame, `w` by `h` with it. In the `dark` its brass is not seen. */
export function door(r: Raster, [x, y, z]: At, w: number, h: number, ink: string, light: number, seed: number, dark = false) {
  const made = MAKES[seed%5]!, frame = [I.stone, I.wood, I.greyHair, I.oak][(seed>>>3)%4]!, a = x+2, wide = w-4, high = h-2;
  const on = (u: number, v: number, wd: number, hg: number, inks: string, by: number, out = 1) => r.box(a+u, y+v, z-1-out, wd, hg, 1, inks, inks === I.brass ? "steel" : "grain", by, seed);
  r.box(x, y, z, w, h, 3, frame, "grain", light-1, seed);
  r.box(a, y, z-1, wide, high, 2, ink, "grain", light, seed);
  if (made === "planks") for (let i = 3; i < wide-1; i += 4) on(i, 0, 1, high, ink, light-3, .5);
  if (made === "panels" || made === "slot") for (const u of [2, Math.ceil(wide/2)+1]) for (const [v, t] of [[2, .34], [Math.round(high*.52), .36]] as const) on(u, v, Math.floor(wide/2)-3, Math.round(high*t), ink, light-2, .5);
  if (made === "pane") {
    on(2, Math.round(high*.52), wide-4, Math.round(high*.36), I.slateDeep, light-3, .5);
    on(Math.floor(wide/2), Math.round(high*.52), 1, Math.round(high*.36), frame, light-1);
  }
  if (made === "round") {
    for (const [i, much] of [[0, 4], [1, 2], [2, 1]] as const) for (const u of [i, wide-1-i]) on(u, high-much, 1, much, frame, light-1);
    on(2, 3, wide-4, Math.round(high*.3), ink, light-2, .5);
  }
  if (dark) return;
  if (made === "slot") on(Math.round(wide*.28), Math.round(high*.45), Math.round(wide*.45), 1, I.brass, light);
  if (made === "panels" || made === "round") on(Math.floor(wide/2)-1, Math.round(high*.62), 2, 2, I.brass, light);
  on(wide-2, Math.round(high*.42), 1, 2, I.brass, light);
}

/** A window as it was in its wall, `w` by `h` with its frame and its sill, of `across` panes by `up`; `glass`: what is seen in them, and how much lighter it is. */
export function sash(r: Raster, [x, y, z]: At, w: number, h: number, frame: string, light: number, [across, up]: readonly [number, number], glass: string, lit = 0) {
  r.box(x, y+2, z, w, h-2, 3, frame, "grain", light, w);
  r.box(x+2, y+4, z-.5, w-4, h-6, 1, glass, "rock", lit, h);
  for (let i = 1; i < across; i++) r.box(x+Math.round(i*w/across), y+4, z-1, 1, h-6, 1, frame, "grain", light);
  for (let j = 1; j < up; j++) r.box(x+2, y+2+Math.round(j*(h-2)/up), z-1, w-4, 1, 1, frame, "grain", light);
  r.box(x-1, y, z-3, w+2, 2, 5, I.stone, "bed", light, w);
}

/** A ladder, leaning away from us by a quarter of its height. */
export function ladder(r: Raster, [x, y, z]: At, high: number, light: number) {
  for (let i = 0; i < high; i += 4) {
    for (const a of [0, 6]) r.box(x+a, y+i, z+i/4, 1, 4, 1, I.wood, "grain", light, a);
    r.box(x+1, y+i+2, z+i/4, 5, 1, 1, I.wood, "grain", light-1, i);
  }
}

/** A pair of boots side by side, their toes to us and to the left. */
export function boots(r: Raster, [x, y, z]: At, light: number) {
  for (const a of [0, 6]) {
    r.box(x+a, y, z, 4, 1, 7, I.soot, "hide", light);
    r.box(x+a, y+1, z, 4, 2, 7, I.bark, "hide", light+1);
    r.box(x+a, y+3, z+4, 4, 5, 3, I.bark, "hide", light+1);
    r.box(x+a, y+7, z+4, 4, 1, 3, I.wood, "hide", light);
  }
}

/** One of so many, by a seed. */
export const pick = <T>(of: readonly T[], x: number, y = 0, seed = 0): T => of[noise(x, y, seed)%of.length]!;
