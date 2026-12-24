// The Still Lake: one wall of the house stands on a raft, far out, and the light of the other shore comes level through its window.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease, level } from "./level.ts";
import { shine } from "./light.ts";
import { timber } from "./rig.ts";
import { ROSE } from "./rose.ts";

const AT = .34, SHORE = 56, UP = 45;

function behind(r: Raster) {
  const dusk = (x: number) => ease(x, .5, .66);
  level(r, SHORE, r.h, I.peat, (x, up) => -3-4*up-dusk(x), 40, 11);
  level(r, 0, SHORE, I.lake, (x, up) => -6+up-dusk(x), 26, 12);
  // One line of light along the far shore.
  shine(r, I.amber, (x, up) => (up < SHORE ? .34*Math.max(0, 1-(SHORE-up)/7) : .8*Math.max(0, 1-(up-SHORE)/9))*(1-.75*dusk(x/r.w)), 5);
  r.stirs({ what: "glints", long: 5, apart: 18, by: 2, each: 6 }, r.w*.19, FAR, r.w*.24, SHORE-FAR);
  r.layer();
  const { x, z } = groundAt(r, r.w*AT-19, UP+4, 1), high = r.h-UP-12, hole = { x: 12, y: Math.round(high*.36), w: 15, h: Math.round(high*.4) };
  for (let i = 0; i < 5; i++) timber(r, [x-9, 0, z-7+i*6], [x+49, 0, z-7+i*6], 5, I.oak, -5, "grain", i);
  const wall = (a: number, y: number, w: number, h: number) => r.box(x+a, y+3, z, w, h, 8, ROSE.wall, "bed", -7, a+y);
  wall(0, 0, 40, hole.y); wall(0, hole.y, hole.x, hole.h); wall(hole.x+hole.w, hole.y, 40-hole.x-hole.w, hole.h);
  // Broken off above: it goes down in steps to the right.
  for (let i = 0; i < 8; i++) wall(i*5, hole.y+hole.h, 5, Math.max(3, high-hole.y-hole.h-[0, 1, 0, 2, 4, 6, 7, 9][i]!));
  const sill = (a: number, y: number, w: number, h: number) => r.box(x+a, y+3, z-1.5, w, h, 2, ROSE.frame, "bed", -4);
  sill(hole.x-2, hole.y-2, hole.w+4, 2); sill(hole.x-2, hole.y+hole.h, hole.w+4, 2); sill(hole.x-2, hole.y, 2, hole.h); sill(hole.x+hole.w, hole.y, 2, hole.h);
  for (const s of [3, 34]) timber(r, [x+s, high*.55, z+2], [x+s, 2, z-9], 3, I.wood, -4, "grain", s);
  r.box(x+hole.x, hole.y+3, z+.5, hole.w, hole.h, 1, I.amber, "bed", 3);
}

export const raft: PlaceArt = {
  behind,
  paving: (seed) => (seed%4 ? tone(I.slateDeep, 0) : GROUND.salt.top),
  light: (r) => { const mid = r.w*AT-1; shine(r, tone(I.amber, -2), (a, up) => { const d = UP-up, off = Math.abs(a-mid+d*.55)/(8.5+d*.14); return d < 0 || up < 12 || off > 1 ? 0 : (off < .1 ? .2 : .8)*(1-d/44); }); },
};
