// The Horn-blower: a gallery that narrows like a horn. The carriers hang their yokes along it, and one hook is empty.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, texels, TILE, tile, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { timber } from "./rig.ts";

/** Its far end, in shares of the stage and in cells; how much wider each ring is than the one before; how many stones a ring has. */
const AT = .335, END = 13, WIDER = Math.log(1.45), STONES = 14, STONE = 2*Math.PI/STONES;

function behind(r: Raster) {
  const eye = 38+(r.h-38)*.55, mid = r.w*AT;
  for (let up = 0; up < r.h; up++) for (let x = 0; x < r.w; x++) {
    const a = x-mid, b = (up-eye)*1.36, q = Math.atan2(b, a)/STONE+STONES, i = Math.floor(q), off = q-i-.5, out = Math.hypot(a, b)*Math.cos(off*STONE);
    if (out < END) { r.fill(x, up, 1, 1, tone(I.scarf, out < END-3 ? 1 : 0)); continue; }
    // From the far end to us: each ring has a lit edge and behind it a dark reveal, and the nearer it is the less it catches.
    const n = Math.log(out/END)/WIDER, k = Math.floor(n), t = n-k, wide = END*1.45**k, seed = noise(i, k, 79), edge = t < .42;
    const joint = (.5-Math.abs(off))*STONE*out < 1 ? -2 : 0, texel = texels[tile("rock", seed)+(Math.floor(t*wide*.45)%TILE)*TILE+Math.floor((off+.5)*STONE*wide)%TILE]!;
    r.fill(x, up, 1, 1, tone(edge ? (k%2 ? I.dress : I.shellDeep) : I.wine, Math.round((edge ? 0 : -5)-k*1.8)-seed%2+joint+texel));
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
