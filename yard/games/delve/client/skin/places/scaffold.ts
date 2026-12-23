// The Scaffold: poles from floor to roof, and behind them the new steps the masons lay. One of them was a doorstep before.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { beam, shine } from "./light.ts";
import { timber } from "./rig.ts";

const dim = (u: number) => Math.round(4*ease(u, .4, .56));

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  const wide = 22, high = 9;
  for (let a = -12, i = 0; a <= r.w+12; a += 12, i++) {
    const { x, z } = groundAt(r, a, 0, 2);
    for (let y = 0; y < r.h+16; y += 12) r.box(x, y, z+20, 16, 12, 12, tone(I.granite, -2), "bed", -5-noise(i>>1, y)%2-dim(a/r.w), noise(i, y));
  }
  r.layer();
  for (let n = 0; n < 9; n++) {
    const u = r.w*.2+n*wide, { x, z } = groundAt(r, u, 38, 1), top = 7+n*high, his = n === 3;
    r.box(x, -10, z, wide+1, top+7, 14, I.basalt, "rock", -4-dim(u/r.w), n);
    r.box(x-1, top-3, z-2, wide+2, 4, 16, his ? I.paper : I.stone, his ? "rock" : "bed", (his ? 1 : 0)-dim(u/r.w), n);
    // Many feet have gone in and out over it.
    if (his) r.box(x+6, top-1, z-2.5, 11, 2, 16.5, I.stone, "bed", 1, n);
  }
  shine(r, I.moon, (x, up) => .3*[.2, .33, .46].reduce((most, at) => Math.max(most, beam([r.w*(at+.22), r.h+8], [r.w*at, 30], [22, 44], .35)(x, up)), 0)*(1-ease(x/r.w, .42, .58)));
  r.layer();
  const at = (u: number, up: number) => { const { x, z } = groundAt(r, u, 37, 1); return [x, up-37, z] as const; };
  for (let u = 14, i = 0; u < r.w+40; u += 42, i++) {
    for (let up = 52; up < r.h; up += 22) timber(r, at(u-2, up), at(u+44, up), 3, I.wood, -2-dim(u/r.w), "grain", i+up);
    if (i%2 === 0) timber(r, at(u, 52), at(u+42, 96), 2.4, I.oak, -1-dim(u/r.w), "grain", i);
    const { x, z } = groundAt(r, u, 37, 1);
    r.box(x-2, 0, z-3, 4, r.h, 4, I.wood, "grain", -1-dim(u/r.w), i);
    for (let up = 52; up < r.h; up += 22) r.box(x-3, up-40, z-4, 6, 4, 6, I.ash, "weave", -2-dim(u/r.w), i);
  }
}

export const scaffold: PlaceArt = { behind, paving: (seed) => (seed%4 ? tone(I.stone, -3) : GROUND.salt.top) };
