// What lies flat or stands too far off for blocks: still water, fog, the other side of a gulf. Level flecks of one ink.

import { tone } from "../../skin.tsx";
import { noise, type Raster } from "../voxels.ts";

/** Paints the rows `from` to `to`. `by`: how many steps lighter it is at a cell, told by how far across the stage and how far up the band that is, both 0 to 1. `long`: the length of a fleck. */
export function level(r: Raster, from: number, to: number, ink: string, by: (across: number, up: number) => number, long = 14, seed = 0) {
  const foot = Math.round(from), top = Math.min(r.h, Math.round(to));
  for (let up = foot; up < top; up++) for (let x = -(noise(up>>1, seed)%long), i = 0; x < r.w; x += long, i++) {
    const n = noise(i, up>>1, seed)%9;
    r.fill(x, up, long, 1, tone(ink, Math.round(by((x+long/2)/r.w, (up-foot)/(top-foot))+(n === 0 ? 1 : n < 3 ? -1 : 0))));
  }
}
/** A line of the page that goes from one height to another as it goes across, for `by`: 0 left of `from`, 1 right of `to`. */
export const ease = (x: number, from: number, to: number) => { const t = Math.max(0, Math.min(1, (x-from)/(to-from))); return t*t*(3-2*t); };
