// Crawlers: the shaft by which the houses come down. One hangs in it, whole, and its door has swung open over the drop.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { shine } from "./light.ts";
import { HOUSE, leaning, rose } from "./rose.ts";

/** The shaft's middle and half its width, in shares of the stage, and how far the house has tilted on its ropes. */
const AT = .33, HALF = .15, TILT = 6;
const NEAR = tone(GROUND.salt.far, -3);

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  for (let a = -12; a <= r.w+12; a += 12) {
    const { x, z } = groundAt(r, a, 0, 2), k = Math.abs(a/r.w-AT)/HALF, seed = noise(a, 51);
    // The shaft's far wall: courses round it, darker toward its foot, which nobody sees.
    if (k < 1.25) for (let y = 0; y < r.h+20; y += 14) r.box(x, y, z+22+Math.round(20*Math.sqrt(Math.max(0, 1-k*k))), 15, 14, 12, y > r.h*.3 ? I.stone : I.granite, "bed", Math.round(-8+(9-4*k*k)*Math.max(0, y/r.h-.12))-(seed+y/14)%2, seed+y);
  }
  r.layer();
  for (let a = -12; a <= r.w+12; a += 12) {
    const { x, z } = groundAt(r, a, 0, 2), k = Math.abs(a/r.w-AT)/HALF, seed = noise(a, 52);
    if (k < 1) continue;
    // Before it the cave's own rock, a few large slabs of it, darkest overhead.
    for (let y = 0; y < r.h+16; y += 24) { const own = noise(a>>5, y, 5); r.box(x, y, z+8-3*(own%3), 16, 24, 14, NEAR, "rock", -3-own%2-(y > 40 ? 2 : 0), seed+y); }
  }
  r.layer();
  const { x, z } = groundAt(r, r.w*AT, 0, 1), foot = Math.round(38+(r.h-75)*.65), left = x-HOUSE.w/2-12, back = z+4, ridge = foot+HOUSE.wall+HOUSE.gable;
  const tilted = leaning(r, [left+HOUSE.w/2, ridge], TILT);
  // Two slings go under it, and all of them up to one hook far over the page.
  r.moves({ what: "hangs", holds: 0 }, () => {
    rose(tilted, [left, foot, back], -1, true);
    for (const c of [2, HOUSE.d-5]) {
      tilted.box(left-2, foot-5, back+c, HOUSE.w+4, 2, 2, I.ash, "grain", -1, c);
      for (const a of [-2, HOUSE.w+1]) tilted.box(left+a, foot-5, back+c, 1, 220, 2, I.ash, "grain", -1, a);
    }
  });
}

export const shaft: PlaceArt = {
  behind,
  paving: (seed) => (seed%5 ? GROUND.salt.top : I.slate),
  light: (r) => shine(r, I.cloud, (x, up) => {
    const k = Math.abs(x/r.w-AT)/(HALF*.75);
    return k < 1 ? Math.sqrt(1-k)*(up < 40 ? .3 : .4*Math.max(0, up/r.h-.45)) : 0;
  }),
};
