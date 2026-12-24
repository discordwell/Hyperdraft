// The Flooded Stair: down into the water and out again on the other side. The chairs of the house have floated off in a line.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease, level } from "./level.ts";
import { glow, shine } from "./light.ts";
import { leaning, ROSE } from "./rose.ts";

/** The deepest point of the stair across the stage, and how far up the stage the water stands. */
const AT = .335, SEA = 46;

function behind(r: Raster) {
  level(r, SEA, r.h, GROUND.salt.skyLow, (x, up) => 1-8*up-5*ease(x, .5, .66), 24, 5);
  level(r, 0, SEA, I.azure, (x, up) => -4+3*up-3*ease(x, .5, .66), 16, 6);
  const lit = glow([r.w*.45, SEA], r.w*.22, 5);
  shine(r, I.ice, (x, up) => .7*lit(x, up));
  r.stirs({ what: "glints", long: 4, apart: 18, by: 3, each: 5 }, r.w*.22, FAR, r.w*.22, SEA-FAR);
  r.layer();
  const high = (r.h-SEA)/5.2, wide = Math.round(r.w*.047);
  for (const side of [-1, 1]) for (let n = 1; n < 14; n++) {
    const u = r.w*AT+(side < 0 ? -(n+1.6)*wide : (n+.9)*wide), { x, z } = groundAt(r, u, SEA-5, 1), top = Math.round((n-.6)*high)+5, seed = noise(n, side, 72);
    if (u > r.w+20 || u < -3*wide) continue;
    const dim = side < 0 ? 1 : Math.min(5, n);
    r.box(x, -20, z, wide+1, top+18, 26, GROUND.salt.far, "rock", -3-seed%2-dim, seed);
    r.box(x-1, top-2, z-2, wide+2, 2, 28, I.slate, "bed", -2-dim, seed);
  }
  for (const [i, [u, up, lean]] of ([[.262, 40, -16], [.312, 42, 9], [.36, 44, -7], [.402, 45, 14]] as const).entries()) chair(r, r.w*u, up, lean, i);
}

/** One of the house's white chairs, as deep in the water as it floats. */
function chair(r: Raster, u: number, up: number, lean: number, seed: number) {
  const { x, z } = groundAt(r, u, up, 1), b = leaning(r, [x, 3], lean), on = (a: number, y: number, c: number, w: number, h: number, d: number, light = 0) => b.box(x+a, y, z+c, w, h, d, ROSE.frame, "grain", light, seed);
  r.layer();
  on(-4, 4, 0, 8, 2, 8);
  for (const a of [-4, 3]) { on(a, 0, 0, 1, 4, 1, -2); on(a, 6, 7, 1, 10, 1); }
  for (const y of [9, 12, 15]) on(-4, y, 7, 8, 1, 1);
  r.fill(Math.round(u)-7, up-1, 18, 1, tone(I.ice, 1));
}

export const flooded: PlaceArt = { behind, paving: (seed) => (seed%4 ? tone(I.azure, 1) : GROUND.salt.top) };
