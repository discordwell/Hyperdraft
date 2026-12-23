// The Foreman: the floor where the houses are broken up. A stone hangs from three legs over it, and all that is stone lies sorted.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease, level } from "./level.ts";
import { shine } from "./light.ts";
import { rope, timber } from "./rig.ts";
import { ROSE } from "./rose.ts";

const AT = .335, UP = 41;

function behind(r: Raster) {
  // Dust, and a flat light in it from the right; it is thickest low down.
  level(r, 0, r.h, I.furDeep, (x, up) => -2-3*up-2*ease(x, .42, .6), 36, 13);
  shine(r, I.workDeep, (x, up) => .75*Math.max(0, 1-Math.max(0, up-UP)/34)*(.35+.65*ease(x/r.w, .1, .5))*(1-.45*ease(x/r.w, .5, .62)), 5);
  // Rows of what is sorted: steps, sills, lintels. Each row is one kind.
  for (const [n, [up, wide, high, on]] of ([[52, 26, 8, 30], [46, 17, 15, 21], [41, 34, 6, 38]] as const).entries()) {
    r.layer();
    for (let u = -30+n*7, i = 0; u < r.w+10; u += on, i++) {
      const { x, z } = groundAt(r, u, up, 1), dim = Math.round(3*ease(u/r.w, .42, .56));
      if (Math.abs(u/r.w-.72) < .03 || (n === 2 && Math.abs(u+wide/2-r.w*AT) < 34)) continue;
      for (let k = 0; k < 2+(noise(i, n, 87)%2); k++) r.box(x, k*(high+1), z, wide-(k%2)*2, high, 8, [I.granite, I.stone, I.greyHair][n]!, "bed", -5+n-dim, i+k);
    }
  }
}

function stands(r: Raster) {
  const { x, z } = groundAt(r, r.w*AT, UP-3, 1), high = r.h-UP-8, low = Math.round(high*.36);
  // It is the hearthstone's turn next: the stone has a flat black face from forty years of blows.
  timber(r, [x+16, 0, z+20], [x-1, high+3, z+1], 4.5, I.oak, -4);
  timber(r, [x-31, 0, z+3], [x+2, high+4, z], 5, I.wood, -2);
  timber(r, [x+30, 0, z-7], [x-2, high+4, z], 5, I.wood, 0);
  r.box(x-5, high-2, z-4, 9, 4, 8, I.ash, "weave", -2);
  for (const s of [-1, 1]) rope(r, [x+s, high, z], [x+s*4, low+17, z], 1, 1.4);
  r.box(x-9, low, z-8, 18, 18, 16, I.peat, "rock", 1, 3);
  r.box(x-10, low+7, z-9, 20, 3, 18, I.ash, "weave", -1, 4);
  // Under it one of the white sills, in two.
  r.turned([x-9, 3, z-2], [[.97, -.24, 0], [.24, .97, 0], [0, 0, 1]], [9, 2.5, 5], ROSE.frame, "bed", -1);
  r.turned([x+10, 3, z-2], [[.97, .24, 0], [-.24, .97, 0], [0, 0, 1]], [9, 2.5, 5], ROSE.frame, "bed", -1);
}

export const breaking: PlaceArt = { behind, stands, paving: (seed) => (seed%4 ? tone(I.fur, -3) : tone(I.greyHair, -2)) };
