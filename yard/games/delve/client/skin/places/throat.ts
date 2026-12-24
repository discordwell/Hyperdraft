// The Horn-blower: a gallery that narrows like a horn. The carriers hang their yokes along it, and one hook is empty.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, texels, TILE, tile, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { timber } from "./rig.ts";

/** A vault over a level floor. Its far end, in shares of the stage and in cells; how much wider each ring is than the one before; how many stones a ring has. */
const AT = .335, END = 13, WIDER = Math.log(1.45), STONES = 14, STONE = 2*Math.PI/STONES;

function behind(r: Raster) {
  const eye = 38+(r.h-38)*.55, mid = r.w*AT;
  for (let up = 0; up < r.h; up++) for (let x = 0; x < r.w; x++) {
    const a = x-mid, b = (up-eye)*1.36, q = Math.atan2(b, a)/STONE+STONES, i = Math.floor(q), off = q-i-.5, out = Math.max(Math.hypot(a, b)*Math.cos(off*STONE), -1.7*b);
    if (out < END) { r.fill(x, up, 1, 1, tone(I.scarf, out < END-3 ? 1 : 0)); continue; }
    // From the far end to us: each ring has a lit edge and behind it a dark reveal, and the nearer it is the less it catches.
    const n = Math.log(out/END)/WIDER, k = Math.floor(n), t = n-k, wide = END*1.45**k, seed = noise(i, k, 79), edge = t < .42;
    const joint = (.5-Math.abs(off))*STONE*out < 1 ? -2 : 0, texel = texels[tile("rock", seed)+(Math.floor(t*wide*.45)%TILE)*TILE+Math.floor((off+.5)*STONE*wide)%TILE]!;
    r.fill(x, up, 1, 1, tone(edge ? (k%2 ? I.dress : I.shellDeep) : I.wine, Math.round((edge ? 0 : -5)-k*1.8)-seed%2+joint+texel));
  }
}

function stands(r: Raster) {
  // A rail with their yokes on it, each by its middle, and from both its ends the cords that a load hangs in.
  const high = Math.round(9+(r.h-38)*.34), at = (u: number) => groundAt(r, r.w*u, 38, 1), a = at(.21), b = at(.45), cord = Math.round(high*.36);
  for (let i = 0; i < 4; i++) {
    const { x, z } = at(.24+i*.06);
    r.box(x-1, high-3, z-4, 2, 5, 5, I.iron, "steel", 1);
    if (i === 2) continue;
    for (const [c, w, down] of [[-3, 6, 5], [-7, 4, 6], [3, 4, 6], [-10, 3, 8], [7, 3, 8]] as const) r.box(x+c, high-down, z-5, w, 3, 3, I.wood, "grain", 0, i);
    r.moves({ what: "hangs", holds: Math.round(cord/2) }, () => {
      for (const c of [-9, 8]) { r.box(x+c, high-8-cord, z-4, 1, cord, 1, I.ash, "weave", -1, i); r.box(x+c-1, high-10-cord, z-4, 3, 2, 1, I.iron, "steel", 0); }
    });
  }
  timber(r, [a.x, high, a.z], [b.x, high, b.z], 3, I.oak, -2);
  for (const q of [a, b]) r.box(q.x-2, 0, q.z-2, 4, high+3, 4, I.oak, "grain", -2);
}

export const throat: PlaceArt = { behind, stands, paving: (seed) => (seed%4 ? tone(I.tile, -3) : tone(I.shellDeep, -2)) };
