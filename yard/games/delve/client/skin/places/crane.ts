// Shell and Eel: the landing where the crane takes the pieces off the water. A chimney hangs from it, whole.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { type Raster, type V3 } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease, level } from "./level.ts";
import { shine } from "./light.ts";
import { rope, timber } from "./rig.ts";

/** Its foot and the end of its arm: how far across the stage, and how far up it. */
const FOOT = .505, END = .275;
const SEA = 47;

function behind(r: Raster) {
  level(r, SEA, r.h, I.peat, (_, up) => -3-4*up, 30, 9);
  level(r, 0, SEA, I.slateDeep, (_, up) => -5+2*up, 16, 10);
  shine(r, I.rootsMetal, (x, up) => .78*ease(x/r.w, .08, .62)*Math.max(0, 1-Math.abs(up-SEA)/(up > SEA ? 24 : 11)), 5);
  r.layer();
  const at = (u: number, up: number, y = 0): V3 => { const { x, z } = groundAt(r, u, up, 1); return [x, y, z]; };
  // The landing's edge, on piles.
  for (let u = -8, i = 0; u < r.w+8; u += 26, i++) { const [x, , z] = at(u, 39); r.box(x, -14, z, 6, 21, 6, I.oak, "grain", -5, i); r.box(x-1, 5, z-1, 8, 2, 8, I.wood, "grain", -4, i); }
  const top = r.h-13, foot = at(r.w*FOOT, 40), end = at(r.w*END, 40, top-40), mast: V3 = [foot[0], r.h-58, foot[2]];
  r.layer();
  r.box(foot[0]-11, 0, foot[2]-6, 24, 7, 14, I.granite, "rock", -5, 1);
  timber(r, foot, [foot[0], r.h-34, foot[2]], 7, I.oak, -4, "grain", 2);
  timber(r, [foot[0]+3, 8, foot[2]], end, 6, I.wood, -1, "grain", 3);
  timber(r, mast, [mast[0]+(end[0]-foot[0])*.42, 8+(end[1]-8)*.42, mast[2]+(end[2]-foot[2])*.42], 3.4, I.oak, -2, "grain", 4);
  rope(r, [foot[0], r.h-35, foot[2]], end, -1, 1.4);
  // The hook and the chimney on it.
  const low = Math.round(end[1]-32), [x, , z] = end;
  r.moves({ what: "hangs", holds: 2 }, () => {
    rope(r, [x, end[1], z], [x, low+27, z], 1, 1.4);
    for (const s of [-1, 1]) rope(r, [x, low+29, z], [x+s*7, low+20, z], 0, 1.2);
    r.box(x-7, low, z-6, 14, 21, 12, I.stone, "bed", 0, 5);
    r.box(x-9, low+17, z-8, 18, 4, 16, I.stone, "rock", 2, 6);
    for (const a of [-5, 1]) r.box(x+a, low+21, z-3, 4, 5, 5, I.rootsMetal, "rock", -3, a);
    // The lead it stood in on the roof came off with it.
    r.box(x-9, low, z-8, 18, 2, 16, I.wine, "bed", -1, 7);
  });
}

export const crane: PlaceArt = { behind, paving: (seed) => (seed%4 ? tone(I.oak, -1) : GROUND.salt.top) };
