// The one light a place has (index.ts): laid over what is painted, in the light's own colour, a few steps of it, broken at
// its edges as all light on this stone is. The lamps on the floor are the stage's own (land.ts `lamps`).

import { moving, noise, type Raster } from "../voxels.ts";

/** How strong a light is where it is strongest, in steps. */
const STEPS = 20;
/** Over how many cells it is gone toward the stage's foot, since what lies before the stage has none of it. */
const GONE = 12;
/** Each ink as it is under a light, by the light's own ink and by step. There are as many as the inks of a picture that a light falls on. */
const lit = new Map<string, Map<string, string[]>>();
const rgb = (ink: string) => { const n = parseInt(ink.slice(1), 16); return [n>>16, n>>8&255, n&255] as const; };
function mixed(ink: string, to: string, step: number): string {
  const [a, b] = [rgb(ink), rgb(to)];
  return "#"+(a.reduce((n, v, i) => n<<8|Math.round(v+(b[i]!-v)*step/STEPS), 1)).toString(16).slice(1).toUpperCase();
}

/** Brings each cell nearer to `ink` by as much as `much` says of it, 0 to 1, told from the stage's left and up from its foot: a light in its own colour, or with a dark ink the shade beside it. `long`: how long the flecks at its edges are, as a power of two. */
export function shine(r: Raster, ink: string, much: (x: number, up: number) => number, long = 1) {
  const under = lit.get(ink) ?? new Map<string, string[]>();
  lit.set(ink, under);
  /** How many steps of it fall on a cell, and an ink under so many. */
  const falls = (x: number, y: number): number => {
    const up = r.h-1-y, k = much(x, up)*Math.min(1, up/GONE);
    return k <= 0 ? 0 : Math.min(STEPS, Math.floor(k*STEPS+(noise((x+(long > 1 ? noise(y>>1, 9)%64 : 0))>>long, y>>1, 7)%100)/100));
  };
  const seen = (was: string, step: number): string => {
    if (step === 0 || was === "") return was;
    let steps = under.get(was);
    if (steps === undefined) under.set(was, steps = []);
    return steps[step] ??= mixed(was, ink, step);
  };
  // A lamp it falls on burns on in another ink.
  for (const o of r.living) if (!moving(o)) for (let y = Math.max(0, o.y); y < Math.min(r.h, o.y+o.h); y++) for (let x = Math.max(0, o.x); x < Math.min(r.w, o.x+o.w); x++) {
    const was = r.pixels[y*r.w+x]!, now = seen(was, falls(x, y));
    if (now !== was) (o.under ??= {})[now] = o.under[was] ?? was;
  }
  for (let y = 0, at = 0; y < r.h; y++) for (let x = 0; x < r.w; x++, at++) r.pixels[at] = seen(r.pixels[at]!, falls(x, y));
  // It falls as well on what is behind a thing that moves.
  for (const o of r.living) if (moving(o)) for (let i = 0; i < o.seen.length; i++) {
    const step = falls(o.x+i%o.w, o.y+Math.floor(i/o.w));
    o.seen[i] = seen(o.seen[i]!, step);
    if ("bare" in o) o.bare[i] = seen(o.bare[i]!, step);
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
