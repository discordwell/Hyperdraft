// Out of the Lake: the house has sunk to its eaves on its way over the water. One rope still holds it to the shore.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { level } from "./level.ts";
import { glow, shine } from "./light.ts";
import { rope } from "./rig.ts";
import { HOUSE, leaning, rose } from "./rose.ts";

/** The middle of the house, and the post on the shore, in shares of the stage. */
const AT = .35, POST = .225;
/** How far down it has gone, and how far it has heeled over. */
const DEEP = 16, HEEL = 5;

const where = (r: Pick<Raster, "w" | "h">) => {
  const foot = Math.round(43+(r.h-75)*.25), { x, z } = groundAt(r, r.w*AT, foot, 1);
  return { foot, x: x-HOUSE.w/2, z };
};

function behind(r: Raster) {
  const { foot, x, z } = where(r), far = Math.round(r.h*.7), left = r.w*AT-HOUSE.w/2;
  level(r, far, r.h, I.deep, (_, up) => -5-3*up, 30, 1);
  level(r, 0, far, I.lake, (_, up) => -2-5*up, 18, 2);
  // The other shore, one low dark bank.
  for (let a = 0; a < r.w; a += 9) r.fill(a, far-1, 9, 2+noise(a>>4, 61)%3+noise(a, 62)%2, tone(I.deep, -8));
  const lit = glow([left+4, foot+1], r.w*.19, 2.6);
  shine(r, tone(I.jade, 3), (a, up) => (up < far-1 ? .8*lit(a, up) : 0));
  r.stirs({ what: "glints", long: 5, apart: 20, by: 3, each: 5 }, r.w*.2, FAR, r.w*.2, far-2-FAR);
  // What is under the water is not seen: the water is laid over it again, up to the line where it meets the walls.
  const water = r.pixels.slice(), right = left+HOUSE.w;
  r.layer();
  rose(leaning(r, [x+HOUSE.w/2, 0], HEEL), [x, -DEEP, z], 0);
  for (let a = 0; a < r.w; a++) {
    const line = Math.min(r.h, Math.round(a < right ? foot+(r.w*AT-a)/4 : foot-HOUSE.w/8+(a-right)*.8));
    for (let up = 0; up < line; up++) { const at = (r.h-1-up)*r.w+a; r.pixels[at] = water[at]!; }
    if (a > left-5 && a < right+HOUSE.d*5/8 && noise(a>>2, 63)%4) r.fill(a, line-1, 1, 1, tone(I.jade, 4));
  }
}

function stands(r: Raster) {
  const { x, z } = where(r), post = groundAt(r, r.w*POST, 32, 1);
  r.box(post.x-3, 0, post.z-3, 6, 14, 6, I.oak, "grain", 0);
  r.box(post.x-4, 8, post.z-4, 8, 3, 8, I.ash, "grain", -2);
  rope(r, [post.x, 10, post.z], [x+HOUSE.w-13, 35, z+HOUSE.d-7], 0, 1.4);
}

export const sunk: PlaceArt = { behind, stands, paving: (seed) => (seed%4 ? GROUND.salt.top : I.mist) };
