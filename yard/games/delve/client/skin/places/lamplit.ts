// A Lamp on the Stair: the stair itself, seen from its foot. Somebody has set his lamp down on a step, and it still burns.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease, level } from "./level.ts";
import { glow, shine } from "./light.ts";

/** Where the lowest step ends, in shares of the stage, and how far up the stage the stair stands. */
const FOOT = .525, UP = 36;
/** The step the lamp is on, from the lowest. */
const HIS = 5;

function behind(r: Raster) {
  level(r, 0, r.h, GROUND.salt.sky, (x, up) => -1-6*ease(x, .3, .62)-2*up, 26, 4);
  const high = (r.h-UP-15)/HIS, wide = Math.round(r.w*.045);
  r.layer();
  for (let n = 30; n >= 1; n--) {
    const u = r.w*FOOT-n*wide, { x, z } = groundAt(r, u, UP, 1), top = Math.round(n*high), seed = noise(n, 71), dim = n > HIS+1 ? 2 : 0;
    if (u < -wide*2) continue;
    r.box(x, -12, z, wide, top+9, 26, GROUND.salt.far, "rock", -3-seed%2-dim, seed);
    r.box(x-1, top-3, z-2, wide+1, 3, 28, I.slate, "bed", (n < 3 ? -5 : n < 4 ? -3 : 0)-dim, seed);
    if (n === HIS) lamp(r, x+Math.round(wide*.45), top, z+4);
  }
}

/** A tin lamp with a hood, one side open: not the brass ones that stand on the floor. Its light ends on its step. */
function lamp(r: Raster, x: number, y: number, z: number) {
  const about = [Math.round(r.w/2+x+z*5/8)+3, Math.round(y-x/4+z/2)+3] as const, lit = glow(about, 17, 1.3);
  shine(r, I.gold, (a, up) => .75*lit(a, up));
  r.box(x, y, z, 6, 1, 5, I.iron, "steel", -2);
  r.box(x+1, y+1, z+1, 4, 5, 3, I.flame, "bed", 2);
  r.box(x, y+6, z, 6, 2, 5, I.iron, "steel", -3);
  r.box(x+2, y+8, z+1, 2, 2, 2, I.iron, "steel", -4);
  r.stirs({ what: "dims", most: 3, about, reach: 17, flat: 1.3 }, about[0]-17, about[1]-13, 34, 26);
}

export const lamplit: PlaceArt = { behind, paving: (seed) => (seed%4 ? tone(GROUND.salt.top, -2) : I.slateDeep) };
