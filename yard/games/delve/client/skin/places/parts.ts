// The parts of houses that the Old Country is put together from (index.ts), each a few boxes on the stage's lattice, its foot
// at `y` and its left edge at `x`. `light`: how many steps lighter or darker all of it is.

import { INK as I } from "../../skin.tsx";
import { noise, type Raster } from "../voxels.ts";

type At = readonly [x: number, y: number, z: number];

/** What front doors are painted in. No two that stand side by side are of one ink (`ink`). */
const PAINTS = [I.scarf, I.copper, I.coat, I.azure, I.wine, I.turf, I.oak, I.shell, I.slateDeep, I.wood, I.hill, I.shellDeep, I.paperDim, I.bark] as const;
export const doorInk = (n: number) => PAINTS[((n%PAINTS.length)+PAINTS.length)%PAINTS.length]!;

/** A front door in its frame, `w` by `h` with it: of planks or with panels, with a round head or a square one, a pane or none, a knocker or a slot for letters. */
export function door(r: Raster, [x, y, z]: At, w: number, h: number, ink: string, light: number, seed: number) {
  const kind = seed%5, frame = [I.stone, I.wood, I.greyHair, I.oak, I.granite][(seed>>>3)%5]!, a = x+2, wide = w-4, high = h-2;
  r.box(x, y, z, w, h, 3, frame, "grain", light-2, seed);
  r.box(a, y, z-1, wide, high, 2, ink, "grain", light, seed);
  if (kind === 1) for (let i = 2; i < wide; i += 3) r.box(a+i, y, z-1.5, 1, high, 1, ink, "grain", light-3, i);
  else if (kind !== 4) for (const [from, to] of [[.1, .42], [.5, .88]] as const) r.box(a+2, y+Math.round(high*from), z-1.5, wide-4, Math.round(high*(to-from)), 1, ink, "grain", light-2, seed);
  // A round head: its corners are the frame's.
  if (kind === 2 || kind === 4) for (const [i, much] of [[0, 3], [1, 1]] as const) for (const at of [a+i, a+wide-1-i]) r.box(at, y+high-much, z-2, 1, much, 1, frame, "grain", light-2);
  if (kind === 3) r.box(a+2, y+Math.round(high*.66), z-2, wide-4, Math.max(2, Math.round(high*.18)), 1, I.slateDeep, "glass", light-3);
  if (kind === 0 || kind === 4) r.box(a+Math.floor(wide/2)-1, y+Math.round(high*.6), z-2.5, 2, 2, 1, I.brass, "steel", light);
  if (kind === 2) r.box(a+2, y+Math.round(high*.44), z-2.5, wide-4, 1, 1, I.brass, "steel", light);
  r.box(a+wide-2, y+Math.round(high*.4), z-2.5, 1, 2, 1, I.brass, "steel", light);
}

/** A ladder, leaning away from us by a quarter of its height. */
export function ladder(r: Raster, [x, y, z]: At, high: number, light: number) {
  for (let i = 0; i < high; i += 4) {
    for (const a of [0, 6]) r.box(x+a, y+i, z+i/4, 1, 4, 1, I.wood, "grain", light, a);
    r.box(x+1, y+i+2, z+i/4, 5, 1, 1, I.wood, "grain", light-1, i);
  }
}

/** A pair of boots side by side, their toes to us; `u`: how large. */
export function boots(r: Raster, [x, y, z]: At, u: number) {
  for (const a of [0, 4*u]) {
    r.box(x+a, y, z, 3*u, u, 4*u, I.bark, "hide", 1);
    r.box(x+a, y+u, z+2*u, 3*u, 3*u, 2*u, I.oak, "hide", 1);
    r.box(x+a, y+4*u, z+2*u, 3*u, 1, 2*u, I.wood, "hide", 1);
  }
}

/** One of so many, by a seed. */
export const pick = <T>(of: readonly T[], x: number, y = 0, seed = 0): T => of[noise(x, y, seed)%of.length]!;
