// The Horn Hall (delve_fight_302): "They blow a horn for each stranger. You're the only one this week." One horn as long as
// the hall, put together from everybody's gutters: its square mouth is to the way, ring in ring, and the rest of it hangs along
// the wall. The washing on the line before it is blown flat.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, glow, shine } from "./light.ts";
import { pick } from "./parts.ts";

/** The middle of its mouth across the stage, in a share of it, and how far up the stage the lowest of it is. */
const MID = .345, LOW = 40;
/** Whose gutters it is made of, and how dark each ring of its mouth is from the rim inward. */
const GUTTERS = [I.brass, I.wood, I.brass, I.copper, I.oak] as const;
const RINGS = [-2, -4, -6, -8, -9] as const;
const FLOOR = [tone(I.oak, 1), tone(I.wood, -3), tone(I.furDeep, 1)] as const;

export const horn: PlaceArt = {
  paving: seed => FLOOR[seed%4 === 0 ? 1 : seed%3 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.coal);
    for (let a = -12; a <= r.w+12; a += 13) {
      const { x, z } = groundAt(r, a, 60, 1);
      for (let y = -24; y < r.h; y += 26) r.box(x, y, z-noise(a, y, 63)%3, 14, 26, 9, I.bark, "grain", -7-noise(a, y)%2, a+y);
    }
    r.layer();
    tube(r);
    mouth(r);
  },
  stands(r) { washing(r); },
  light(r) {
    const at = r.w*MID;
    shine(r, I.work, (x, up) => .16*beam([at-90, 62], [at+30, 50], [70, 30], 0)(x, up)*Math.min(1, (x-at+80)/60)+.24*glow([at-22, 20], 74, 2)(x, up));
  },
};

/** Half as high as its mouth is. */
const half = (r: Raster) => Math.floor((r.h-LOW+3)/2);
/** What is behind its mouth: piece on piece along the wall, each thinner than the one before, on straps from the roof. */
function tube(r: Raster) {
  const from = r.w*(MID+.03), n = 11, long = (r.w*1.04-from)/n, most = half(r)*.72;
  for (let i = 0; i < n; i++) {
    const h = Math.round(most*(1-.72*i/n)), mid = LOW+half(r)*(1.05-.2*i/n), { x, z } = groundAt(r, from+i*long, 48, 1), y = Math.round(mid-48-h), seed = noise(i, 3, 62), ink = pick(GUTTERS, seed), light = i < 2 ? -5 : -6;
    r.box(x, y, z, long+2, 2*h, 10, ink, "hide", light, seed);
    r.box(x, y+Math.round(h*1.3), z-1, long+2, 2, 2, ink, "hide", light+2, seed);
    r.box(x+long-2, y-2, z-2, 4, 2*h+4, 13, I.brass, "hide", light+1, seed);
    if (i%3 === 1) for (const a of [6, long-10]) r.box(x+a, y+2*h, z+3, 2, r.h, 2, I.oak, "weave", -5, i);
  }
}

/** Its mouth, each ring smaller and farther in than the one before, and its rim. */
function mouth(r: Raster) {
  const big = half(r), { x, z } = groundAt(r, r.w*MID, LOW, 1), n = RINGS.length, step = Math.round(big/(n+2)), T = step+2;
  for (let i = n-1; i >= 0; i--) {
    const h = big-i*step, deep = z+i*7, a = x-h-i*3, y = big-h-i*2, ink = GUTTERS[i]!, light = RINGS[i]!;
    // Beneath, at the left, above, and at the right, where it is darkest.
    r.box(a, y, deep, 2*h, T, 7, ink, "hide", light, i);
    r.box(a, y, deep, T, 2*h, 7, ink, "hide", light+1, i+1);
    r.box(a, y+2*h-T, deep, 2*h, T, 7, ink, "hide", light-1, i+3);
    r.box(a+2*h-T, y, deep, T, 2*h, 7, ink, "hide", light-2, i+2);
  }
  r.box(x-step*3-n*3, big-step*3-n*2, z+n*7, step*6, step*6, 1, I.soot, "hide", -5);
}

/** A line with washing on it, all of it lying on the wind: a sheet, a pair of trousers and a shirt. */
function washing(r: Raster) {
  const { x, z } = groundAt(r, r.w*.33, 19, 1), high = 23, long = 46;
  for (const c of [0, long]) r.box(x, 0, z+c, 2, high+2, 2, I.wood, "grain", -4, c);
  r.box(x, high, z, 1, 1, long, I.greyHair, "weave", -2);
  r.moves({ what: "hangs", holds: 0, blown: true }, () => {
  for (const [c, d, a, w, ink] of [[2, 10, 0, 26, I.paper], [18, 9, 0, 6, I.azure], [18, 3, 6, 16, I.azure], [24, 3, 6, 18, I.azure], [33, 9, 0, 17, I.scarf], [30, 15, 3, 4, I.scarf]] as const)
    for (let b = a; b < a+w; b += 4) r.box(x-b-4, high-(b%8 < 4 ? 0 : 1), z+c, 4, 1, d, ink, "weave", b%8 < 4 ? -1 : -3);
  });
}
