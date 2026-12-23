// Lake-iron: the cut follows the ore, and the ore lies aslant. What is iron in the houses goes back to it: hinges, nails, a stove's door.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { glow, shine } from "./light.ts";
import { pick } from "./parts.ts";

/** How steeply the beds rise to the right, and how thick they are. */
const RISE = .46, BED = 17;
const ROCK = [tone(I.furDeep, -2), tone(I.bark, -3), tone(I.furDeep, -4)] as const;

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  const s = Math.sin(Math.atan(RISE+.25)), c = Math.cos(Math.atan(RISE+.25));
  // One bed over the other, each stepped back from the one under it; every third is ore.
  for (let n = -14; n < 9; n++) {
    r.layer();
    const { x, z } = groundAt(r, r.w*.33, 0, 1), up = 30+n*BED, ore = ((n%3)+3)%3 === 0;
    for (let i = -7; i < 9; i++) {
      const a = i*34, u = r.w*.33+a*c, dim = Math.round(4*ease(u/r.w, .4, .58)), seed = noise(i, n, 84);
      r.turned([x+a*c, up+a*s+(seed%3), z-n*2], [[c, s, 0], [-s, c, 0], [0, 0, 1]], [17.5, BED*.56, 9], ore ? I.copper : ROCK[((n%3)+3)%3]!, ore ? "steel" : "rock", (ore ? -1 : -2)-dim-(seed%2), seed);
    }
  }
  shine(r, I.rootsMetal, (x, up) => .75*glow([r.w*.16, 36], r.w*.3, 1.35)(x, up));
}

function stands(r: Raster) {
  // The heap: strap hinges, nails, rings, a stove's door.
  const mid = r.w*.35, base = groundAt(r, mid, 36, 1);
  for (let row = 0; row < 9; row++) for (let i = 0; i < 13-row; i++) {
    const seed = noise(i, row, 85), u = mid+(i-(12-row)/2)*5.4+seed%3, { x, z } = groundAt(r, u, 38-row*.4, 1), q = ((seed>>>4)%180)*Math.PI/180, long = 4+(seed>>>9)%4;
    r.turned([x, 2+row*3.4, z-(seed>>>7)%5], [[Math.cos(q), Math.sin(q), 0], [-Math.sin(q), Math.cos(q), 0], [0, 0, 1]], [long, 1.4, 1.4], pick([I.iron, I.peat, I.stone, I.oak, I.iron], seed), "steel", -4+(u < mid ? 2 : 0), seed);
  }
  // On the top a long hinge, as it was on the door.
  r.box(base.x-13, 30, base.z-4, 22, 3, 2, I.iron, "steel", 1);
  r.box(base.x-15, 27, base.z-4, 3, 9, 3, I.iron, "steel", 2);
  r.box(base.x+8, 29, base.z-4, 5, 5, 2, I.iron, "steel", 0);
}

export const ore: PlaceArt = {
  behind, stands,
  paving: (seed) => (seed%5 ? tone(I.furDeep, 1) : I.copper),
  light: (r) => shine(r, I.rootsMetal, (x, up) => (up < 40 ? .4*glow([r.w*.17, 38], r.w*.17, 1.6)(x, up) : 0)),
};
