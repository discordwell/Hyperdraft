// Out of the Lake: the house has sunk to its eaves on its way over the water. One rope still holds it to the shore.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";
import { rope } from "./rig.ts";
import { HOUSE, leaning, rose } from "./rose.ts";

/** The middle of the house, and the post on the shore, in shares of the stage. */
const AT = .345, POST = .215;
/** How far down it has gone, and how far it has heeled over. */
const DEEP = 17, HEEL = -8;

const where = (r: Pick<Raster, "w" | "h">) => {
  const shore = Math.round(44+(r.h-75)*.2), { x, z } = groundAt(r, r.w*AT, shore, 1);
  return { shore, x: x-HOUSE.w/2, z };
};

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  const { x, z } = where(r), far = Math.round(r.h*.64);
  // The other shore: one low dark bank, and nothing to be seen over it.
  for (let a = -12; a <= r.w+12; a += 12) {
    const q = groundAt(r, a, 0, 2), seed = noise(a, 61), low = far+4+Math.round(9*Math.abs(a/r.w-.36)*2)+seed%4;
    r.box(q.x, 0, q.z+16, 16, r.h+12, 12, GROUND.salt.far, "rock", -6, seed);
    r.box(q.x, 0, q.z, 14, low, 14, GROUND.salt.far, "bed", -3-seed%2, seed);
  }
  r.layer();
  for (let i = -24; i < 26; i++) for (let j = -2; j < 12; j++) {
    const c = 12*(j+Math.floor(i/2)), seed = noise(i, j, 8);
    if (c/2-3*i < far) r.box(i*12, -12, c, 12, 12, 12, I.lake, "glass", -5-seed%2, seed);
  }
  rose(leaning(r, [x+HOUSE.w/2, 0], HEEL), [x, -DEEP, z], -1);
}

function stands(r: Raster) {
  const { x, z } = where(r), post = groundAt(r, r.w*POST, 31, 1);
  r.box(post.x-2, 0, post.z-2, 5, 13, 5, I.oak, "grain", -1);
  r.box(post.x-3, 8, post.z-3, 7, 3, 7, I.ash, "grain", -2);
  rope(r, [post.x, 10, post.z], [x+HOUSE.w-4, 34, z+HOUSE.d-7], 0);
}

export const sunk: PlaceArt = {
  behind, stands,
  paving: (seed) => (seed%4 ? GROUND.salt.top : I.mist),
  light: (r) => { const { shore } = where(r), lit = glow([r.w*(AT-.06), shore+4], r.w*.2, 3.4); shine(r, tone(I.jade, 2), (x, up) => (up < shore-9 ? 0 : .62*lit(x, up))); },
};
