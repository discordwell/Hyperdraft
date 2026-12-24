// The Shell-Beast: a barge that carried a house's roof down, pulled up on the shore and propped. Its tiles have slid out of it.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster, type V3 } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease, level } from "./level.ts";
import { shine } from "./light.ts";
import { timber } from "./rig.ts";
import { ROSE } from "./rose.ts";

/** Its stern and its bow, in shares of the stage, and how far up the stage its keel lies. */
const FROM = .17, TO = .66, KEEL = 45;

function behind(r: Raster) {
  // Fog, and it is brightest where it comes in.
  level(r, 0, r.h, I.basalt, (x) => -1-5*ease(x, .3, .6), 34, 8);
  shine(r, I.paperDim, (x, up) => .62*(1-ease(x/r.w, .1, .6))*(1-.5*Math.abs(up/r.h-.6)), 5);
  // It goes by, over the barge and under it.
  for (const [up, high] of [[FAR, 9], [r.h*.79, r.h*.21]] as const) r.stirs({ what: "glints", long: 14, apart: 28, by: 1, each: 7, goes: "one" }, r.w*.18, up, r.w*.24, high);
  r.layer();
  const high = Math.round((r.h-KEEL)*.62), planks = 6, n = 30;
  // Seen from the side: each plank a little longer than the one under it, and the bow higher than the middle.
  const at = (t: number, k: number): V3 => {
    const bow = Math.max(0, t-.55)/.45, stern = Math.max(0, .16-t)/.16, u = r.w*(FROM+(TO-FROM)*t)+(t > .5 ? 1 : -1)*k*(t > .5 ? 26*bow : 7*stern), { x, z } = groundAt(r, u, KEEL, 1);
    return [x, k*high*(1+.42*bow*bow+.12*stern)-5*k*(1-k), z-9*Math.sin(Math.PI*Math.min(1, k*.8+.1))*Math.sin(Math.PI*Math.min(1, .12+t*.8))];
  };
  for (let k = 0; k < planks; k++) for (let i = 0; i < n; i++) {
    const a = at(i/n, (k+.5)/planks), b = at((i+1.15)/n, (k+.5)/planks), shade = Math.round(-6+k*.9-4*ease(i/n, .35, .75));
    timber(r, a, b, high/planks+1.4, k === planks-1 ? I.wood : I.oak, shade-(noise(i>>2, k, 75)%2), "grain", k);
  }
  for (const [t, out] of [[.12, 16], [.34, 18], [.56, 18], [.76, 16]] as const) {
    const top = at(t, .62), { x, z } = groundAt(r, r.w*(FROM+(TO-FROM)*t)+(t < .5 ? -out*.5 : out*.5), KEEL-12, 1);
    timber(r, [x, 0, z], [top[0], top[1], top[2]-5], 4, I.wood, t > .5 ? -4 : -1, "grain", out);
  }
}

function stands(r: Raster) {
  // Out of its side and over the floor, the farther the thinner.
  for (let i = 0; i < 46; i++) {
    const row = Math.floor(Math.sqrt(i)), across = i-row*row-row, u = r.w*.315+across*(4.4+row*.45)+noise(i, 76)%3, up = 45-row*3.1, { x, z } = groundAt(r, u, up, 1);
    r.box(x, 0, z, 6, 2+(row < 3 ? 5-row*2 : 0)+noise(i, 77)%2, 5, ROSE.roof, "bed", noise(i, 78)%4-1, i);
  }
}

export const barge: PlaceArt = { behind, stands, paving: (seed) => (seed%4 ? tone(I.stone, -3) : tone(GROUND.salt.top, -1)) };
