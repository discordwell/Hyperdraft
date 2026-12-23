// The Miners (delve_fight_15): "The King's miners come out of their doors to meet you." A wall of front doors up to the roof,
// from as many houses. One is open: its light falls on the floor, and somebody's boots stand before it.

import { INK as I, GROUND } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, glow, shine } from "./light.ts";
import { boots, door, doorInk, ladder } from "./parts.ts";

/** The open door: its middle across the stage, how wide and how high it is, and how far up the stage its foot stands. */
const OPEN = { at: .3, wide: 19, high: 31, foot: 41 } as const;
/** So many shares of the width to the right of it the wall is out of its light. */
const DIMS = .16;

export const doors: PlaceArt = {
  paving: seed => (seed%4 === 0 ? I.bark : seed%7 === 0 ? I.oak : GROUND.hall.far),
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.coal);
    let n = 0;
    for (let u = -10; u < r.w+20;) {
      const at = Math.round(r.w*OPEN.at), open = u <= at && u+OPEN.wide+4 > at, w = open ? OPEN.wide+4 : 14+noise(n, 3)%7;
      const f = (u+w/2)/r.w, off = Math.min(1, Math.abs(f-OPEN.at)/DIMS), light = -1-Math.round(4*off), { x, z } = groundAt(r, u, OPEN.foot, 1);
      r.box(x, -6, z+3, w+1, r.h+40, 12, GROUND.hall.far, "rock", light-2, n);
      let y = 0;
      for (let row = 0; y < r.h+20; row++) {
        const seed = noise(n, row, 5), h = open && row === 0 ? OPEN.high : 21+seed%6, less = open && row === 0 ? 0 : seed%3;
        if (open && row === 0) way(r, x+2, z);
        else door(r, [x+1+(less>>1), y, z], w-1-less, h-3, doorInk(n*5+row*3+seed%2), light, seed);
        // The landing of the row over it.
        r.box(x-1, y+h-2, z-7, w+2, 2, 9, I.oak, "grain", light-1, n);
        r.box(x+1, y+h-5, z-3, 2, 3, 4, I.bark, "grain", light-1);
        if (row > 0 && noise(n, row, 9)%4 === 0) ladder(r, [x+3, y, z-6], h, light+1);
        y += h;
      }
      u += w;
      n++;
    }
  },
  burns(r) {
    const { x, z } = groundAt(r, r.w*OPEN.at+8, OPEN.foot-10, 1);
    return [[x, 10, z, 46]];
  },
  stands(r) {
    const { x, z } = groundAt(r, r.w*OPEN.at+3, 33, 1);
    r.box(x-3, 0, z-1, 17, 1, 9, I.shellDeep, "weave", 2);
    r.box(x-2, .5, z, 15, 1, 7, I.scarf, "weave", 1);
    boots(r, [x+2, 1, z+1], 1);
  },
  light(r) {
    const at = r.w*OPEN.at+4, sill = OPEN.foot+2;
    shine(r, I.amber, (x, up) => .5*glow([at, sill+16], 62, .8)(x, up)+(up < sill+2 ? .5*beam([at-4, sill+4], [at+44, 2], [20, 62], .75)(x, up) : 0));
  },
};

/** The open way itself: lit from within, its door swung back against the wall beside it. */
function way(r: Raster, x: number, z: number) {
  const { wide, high } = OPEN;
  r.box(x, 0, z, wide, high-2, 3, I.wood, "grain", 2);
  for (const [i, ink] of [[2, I.amber], [3, I.flame], [5, I.lamp]] as const) r.box(x+i, 0, z-1-i/10, wide-2*i, high-3-i, 1, ink, "glass", -1);
  r.box(x+wide-3, 0, z-13, 2, high-4, 13, I.scarf, "grain", 1, 3);
  r.box(x+wide-4, 13, z-12, 1, 2, 2, I.brass, "steel", 3);
  r.lives("window", x+3, 0, z-1, wide-6, high-6, 1);
}
