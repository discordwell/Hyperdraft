// The Horn-blower: a gallery that narrows like a horn. The carriers hang their yokes along it, and one hook is empty.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { shine } from "./light.ts";
import { timber } from "./rig.ts";

/** Its far end, in shares of the stage, and how many rings there are between it and us. */
const AT = .335, RINGS = 8, SIDES = 14;

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, tone(I.dress, -4));
  const eye = 38+(r.h-38)*.55, mid = r.w*AT;
  shine(r, I.scarf, (x, up) => 1.3-Math.hypot(x-mid, (up-eye)*1.2)/20);
  // From the far end to us, each ring round the one before, and darker, as it is nearer.
  for (let n = 0; n < RINGS; n++) {
    r.layer();
    const half = 12*1.46**n, high = 9*1.42**n, thick = 3.6*1.36**n, light = 1-n*1.2;
    const at = (i: number, out: number) => { const q = (i+.5)*2*Math.PI/SIDES, { x, z } = groundAt(r, mid+half*out*Math.cos(q), 0, 1); return [x, eye+high*out*Math.sin(q), z] as const; };
    for (let i = 0; i < SIDES; i++) {
      timber(r, at(i, 1.35), at(i+1.08, 1.35), thick*1.4, I.wine, Math.round(light-6), "rock", i+3);
      timber(r, at(i, 1.12), at(i+1.08, 1.12), thick, n%2 ? I.dress : I.shellDeep, Math.round(light-2-noise(i, n, 79)%2), "rock", i);
    }
  }
}

function stands(r: Raster) {
  // A rail with their yokes on it, each by its middle, a sling at each end.
  const high = Math.round(9+(r.h-38)*.32), at = (u: number) => groundAt(r, r.w*u, 38, 1), a = at(.225), b = at(.45);
  for (let i = 0; i < 5; i++) {
    const { x, z } = at(.255+i*.042);
    r.box(x-1, high-1, z-4, 2, 2, 5, I.iron, "steel", 0);
    if (i === 3) continue;
    for (const [c, y, h] of [[0, -8, 7], [1, -12, 4], [1, -1, 3], [2, -14, 3], [2, 2, 3]] as const) r.box(x-1+c, high+y, z-4, 3, h, 3, I.wood, "grain", -1, i);
    for (const y of [-19, -3]) r.box(x+3, high+y, z-4, 1, 6, 1, I.ash, "weave", 0, i);
  }
  timber(r, [a.x, high, a.z], [b.x, high, b.z], 3, I.oak, -2);
  for (const q of [a, b]) r.box(q.x-2, 0, q.z-2, 4, high+3, 4, I.oak, "grain", -2);
}

export const throat: PlaceArt = { behind, stands, paving: (seed) => (seed%4 ? tone(I.tile, -3) : tone(I.shellDeep, -2)) };
