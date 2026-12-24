// The Thing in the Lake: the gate that holds the lake back. The water has brought a bed against it.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { shine } from "./light.ts";
import { timber } from "./rig.ts";
import { ROSE } from "./rose.ts";

const WIDE = 21, UP = 38;
const LIGHT = tone(I.water, 1);

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, LIGHT);
  // Water runs down in the slits between her and whoever comes.
  for (let u = -8; u < r.w*.44; u += WIDE) if (u > r.w*.17) r.stirs({ what: "glints", long: 6, apart: 24, by: 3, each: 2, goes: "down" }, u-6, FAR, 9, r.h-FAR);
  r.layer();
  // Boards higher than the page, black with water, and the lake's own light in the slits between them.
  for (let u = -8, i = 0; u < r.w+WIDE; u += WIDE, i++) {
    const { x, z } = groundAt(r, u, UP, 1), seed = noise(i, 86), slit = u < r.w*.46 ? 3+seed%2 : u < r.w*.52 ? 1 : 0, dim = Math.round(2*ease(u/r.w, .42, .55));
    r.box(x, -12, z, WIDE-slit-1, r.h+12, 2, slit ? I.basalt : tone(I.basalt, -2), "grain", -4-seed%2-dim, seed);
    if (!slit) r.box(x, -12, z+3, WIDE+6, r.h+12, 2, I.coal, "rock", -2);
  }
  r.layer();
  for (const up of [54, 54+Math.round((r.h-54)*.62)]) {
    const a = groundAt(r, -6, UP, 1), b = groundAt(r, r.w+6, UP, 1), m = groundAt(r, r.w*.47, UP, 1);
    timber(r, [a.x, up-UP, a.z-3], [m.x, up-UP, m.z-3], 7, I.oak, -5);
    timber(r, [m.x, up-UP, m.z-3], [b.x, up-UP, b.z-3], 7, I.oak, -8);
  }
  // It runs out under them a little way over the floor.
  shine(r, LIGHT, (x, up) => (x < r.w*.5 && up > UP ? .3*(1-Math.abs(((x+8)%WIDE)-WIDE+3)/9) : 0));
}

function stands(r: Raster) {
  // On its side, as the water left it: head end up, the mattress half out.
  const { x, z } = groundAt(r, r.w*.355, 34, 1), at = (a: number, y: number, c: number) => [x+a, y, z+c] as const;
  r.turned(at(0, 12, 6), [[.92, .39, 0], [-.39, .92, 0], [0, 0, 1]], [21, 2.5, 7], ROSE.frame, "weave", -2, 1);
  r.turned(at(-4, 16, 5), [[.92, .39, 0], [-.39, .92, 0], [0, 0, 1]], [16, 2.5, 6], I.paperDim, "weave", 0, 2);
  for (const c of [0, 12]) timber(r, at(-20, 1, c), at(21, 18, c), 3, ROSE.door, 3);
  for (const [a, y, h] of [[-21, 0, 15], [21, 8, 26]] as const) {
    for (const c of [-1, 13]) r.box(x+a, y, z+c, 3, h, 3, ROSE.door, "grain", 3, c+2);
    for (let c = 2; c < 13; c += 3) r.box(x+a+1, y+4, z+c, 1, h-7, 1, ROSE.door, "grain", 1, c);
    r.box(x+a, y+h-4, z-1, 3, 3, 16, ROSE.door, "grain", 5, a);
  }
}

export const sluice: PlaceArt = {
  behind, stands,
  paving: (seed) => (seed%4 ? tone(I.slateDeep, -1) : tone(I.granite, 0)),
  light: (r) => shine(r, I.azure, (x, up) => { const d = UP-3-up; return d < 0 || d > 14 || x > r.w*.47 ? 0 : .75*(1-d/14)*(((x+8+d*.6)%WIDE) > WIDE-6 ? 1 : 0); }),
};
