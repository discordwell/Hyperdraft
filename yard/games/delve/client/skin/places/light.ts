// The one light a place has (index.ts): laid over what is painted, in the light's own colour, a few steps of it, broken at
// its edges as all light on this stone is. The lamps on the floor are the stage's own (land.ts `lamps`).

import { cached, noise, type Raster } from "../voxels.ts";

/** How strong a light is where it is strongest, in steps. */
const STEPS = 8;
const mixed = cached(4000, key => {
  const [ink, to, step] = key.split(":") as [string, string, string], k = Number(step)/STEPS;
  return "#" + [1, 3, 5].map(i => {
    const a = parseInt(ink.slice(i, i+2), 16), b = parseInt(to.slice(i, i+2), 16);
    return Math.round(a+(b-a)*k).toString(16).padStart(2, "0");
  }).join("").toUpperCase();
});

/** Brings each cell nearer to `ink` by as much as `much` says of it, 0 to 1, told from the stage's left and up from its foot: a light in its own colour, or with a dark ink the shade beside it. */
export function shine(r: Raster, ink: string, much: (x: number, up: number) => number) {
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) {
    const at = y*r.w+x, was = r.pixels[at]!, k = much(x, r.h-1-y);
    if (k <= 0 || was === "") continue;
    const step = Math.min(STEPS, Math.floor(k*STEPS+(noise(x>>1, y>>1, 7)%100)/100));
    if (step > 0) r.pixels[at] = mixed(`${was}:${ink}:${step}`);
  }
}

type Point = readonly [x: number, up: number];
/** How much of a beam falls on a cell: it goes from `from` to `to`, as wide at each end as `wide` says, strongest along its middle and where it begins. */
export function beam(from: Point, to: Point, wide: readonly [number, number], fades = .5): (x: number, up: number) => number {
  const dx = to[0]-from[0], dy = to[1]-from[1], long = dx*dx+dy*dy;
  return (x, up) => {
    const t = ((x-from[0])*dx+(up-from[1])*dy)/long;
    if (t < 0 || t > 1) return 0;
    const off = Math.abs((x-from[0])*dy-(up-from[1])*dx)/Math.sqrt(long), half = (wide[0]+(wide[1]-wide[0])*t)/2;
    return off >= half ? 0 : Math.min(1, 2.4*(1-off/half))*(1-fades*t);
  };
}
/** How much of a glow about a point falls on a cell: all of it there, none so far away as `reach`; `flat`: so much less high than wide. */
export const glow = ([a, b]: Point, reach: number, flat = 1) => (x: number, up: number): number => Math.max(0, 1-Math.hypot(x-a, (up-b)*flat)/reach);
