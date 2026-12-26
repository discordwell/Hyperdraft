// A Dry Fountain (delve_fight_303): "It should run. They cut the water off upstream." A tower of bathtubs and sinks under a pipe, each
// of which would run over into the next, all of them dry: the wheel on the pipe is turned shut; and before it a queue of buckets that somebody set down to wait.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, glow, shine } from "./light.ts";
import { pick } from "./parts.ts";

/** Its middle across the stage, and how far up the stage it stands. */
const MID = .325, FOOT = 36;
const WARE = [I.paperDim, I.iron, I.slateLight, I.cloud] as const;
const FLOOR = [tone(I.mantle, 0), tone(I.slate, -4), tone(I.slate, -3)] as const;

export const tower: PlaceArt = {
  paving: seed => FLOOR[seed%5 === 0 ? 0 : seed%2 === 0 ? 1 : 2]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.coal);
    for (let a = -12; a <= r.w+12; a += 11) {
      const { x, z } = groundAt(r, a, 58, 1);
      for (let y = -24; y < r.h; y += 17) r.box(x-noise(a, y, 3)%4, y, z-noise(a, y)%8, 14, 17, 14, I.deep, "rock", -5-noise(a, y, 4)%3, a+y);
    }
  },
  stands(r) { stack(r); },
  light(r) {
    const at = r.w*MID;
    shine(r, I.ice, (x, up) => .42*beam([at+6, r.h+30], [at-2, 0], [24, 110], .5)(x, up)+.1*glow([at, 20], 80, 2)(x, up));
    // Dust, where the water should come down.
    r.stirs({ what: "drifts", many: 10, ink: tone(I.mist, -2), size: 2, each: 3, sways: 2, top: [22, 42], foot: [6, 58] }, at-32, FAR, 64, r.h-FAR);
    buckets(r);
  },
};

/** A basin of so many cells, open above and dry: `feet` for a tub. */
function basin(r: Raster, x: number, y: number, z: number, w: number, h: number, d: number, ink: string, light: number, feet = false) {
  if (feet) for (const a of [2, w-5]) for (const c of [1, d-4]) r.box(x+a, y-3, z+c, 3, 3, 3, I.brass, "steel", light-3);
  r.box(x+2, y, z+1, w-4, 2, d-2, ink, "hide", light-3);
  r.box(x+1, y+2, z, w-2, h-4, d, ink, "hide", light-1);
  r.box(x-1, y+h-2, z-1, w+2, 2, d+2, ink, "hide", light+1);
  r.box(x+2, y+h-1.5, z+2, w-4, 2, d-4, I.deep, "hide", -3);
}

/** The tower: wide below and narrow on top. */
function stack(r: Raster) {
  const { x, z } = groundAt(r, r.w*MID, FOOT, 1), k = Math.max(.5, (r.h-FOOT)/94);
  let y = 3;
  for (const [n, [w, h, d, at, ink, feet]] of ([[74, 16, 26, -2, WARE[0], true], [52, 14, 22, 5, WARE[1], true], [36, 12, 18, -4, WARE[2], false], [25, 10, 14, 3, WARE[3], false]] as const).entries()) {
    const W = Math.round(w*(1+k)/2), H = Math.round(h*k), D = Math.round(d*k);
    basin(r, x-Math.round(W/2)+at, y, z+Math.round((26*k-D)/2), W, H, D, ink, -2, feet);
    y += H+(n === 0 ? 3 : 1);
  }
  valve(r, x+1, y, z+Math.round(8*k), -2);
}
/** The pipe the water came by, up out of the top one, and on it the wheel that shuts it, its face to the page (2026-12-24, as asked: no jug). */
function valve(r: Raster, x: number, y: number, z: number, light: number) {
  r.box(x-2, y-4, z+2, 4, 40, 4, I.iron, "steel", light-1);
  r.box(x-3, y+3, z+1, 6, 5, 6, I.iron, "steel", light);
  for (const [a, b, w, h] of [[-3, 0, 6, 2], [-3, 9, 6, 2], [-5, 2, 2, 7], [3, 2, 2, 7], [-1, 1, 2, 9], [-4, 4.5, 8, 2]] as const) r.box(x+a, y+b, z-2, w, h, 2, I.scarf, "hide", light+3);
}

/** The buckets, one behind the other, and no two alike. */
function buckets(r: Raster) {
  for (let i = 0; i < 6; i++) {
    const { x, z } = groundAt(r, r.w*(.225+i*.03), 17+(i%2)*2, 1), ink = pick([I.wood, I.granite, I.copper, I.oak], i*3+1), h = 7+i%3;
    r.box(x, 0, z, 8, h, 8, ink, i%2 ? "hide" : "grain", -4, i);
    r.box(x+1, h-1, z+1, 6, 1.5, 6, I.soot, "hide", -2);
    r.box(x-.5, 2, z-.5, 9, 1, 9, I.peat, "steel", -4);
  }
}
