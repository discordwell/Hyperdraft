// Watch on the Shelf: the edge the houses are let down over, and the wheel that lets them down.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";
import { rope, timber, wheel } from "./rig.ts";
import { HOUSE, rose } from "./rose.ts";

/** The wheel's middle, and that of the house beyond the edge, in shares of the stage. */
const AT = .275, OUT = .4;
const FAR = tone(I.bark, -4);

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  for (let a = -12; a <= r.w+12; a += 12) {
    const { x, z } = groundAt(r, a, 0, 2);
    // The gulf's other side: level beds, each a little darker than the one under it.
    for (let y = 0; y < r.h+16; y += 16) r.box(x, y, z+18, 16, 16, 14, FAR, "bed", -Math.round(y/26)-noise(a>>4, y)%2, noise(a, y));
  }
  r.layer();
  const { x, z } = groundAt(r, r.w*OUT, 30, 1), foot = Math.round(-2+(r.h-75)*.4), left = x-HOUSE.w/2;
  rose(r, [left, foot, z], -4);
  for (const c of [1, HOUSE.d-2]) for (const a of [2, HOUSE.w-3]) r.box(left+a, foot+HOUSE.wall-2, z+c, 1, r.h, 1, I.ash, "grain", -4);
}

function stands(r: Raster) {
  // A kerb along all of the edge, and the notch a rope has worn in it.
  const notch = Math.round(r.w*(AT+.085));
  for (let a = -6; a <= r.w+8; a += 8) {
    const { x, z } = groundAt(r, a, 37, 1), worn = Math.abs(a-notch) < 5;
    r.box(x, 0, z, 10, worn ? 2 : 6, 6, I.slate, "bed", worn ? 0 : -3-noise(a>>3, 3)%2, a);
  }
  const { x, z } = groundAt(r, r.w*AT, 33, 1), radius = Math.round(18+(r.h-75)*.2), y = radius+3, edge = groundAt(r, notch+4, 38, 1);
  for (const c of [-5, 12]) for (const s of [-1, 1]) timber(r, [x+s*radius*.62, 0, z+c], [x, y+3, z+c], 4, I.oak, c < 0 ? 0 : -3, "grain", s);
  wheel(r, [x, y, z], radius, 9, 0, 7);
  rope(r, [x+3, y+2, z+14], [edge.x, 4, edge.z+3], 1, 2);
  rope(r, [edge.x, 4, edge.z+3], [edge.x+6, -30, edge.z+14], 0, 2);
}

export const shelf: PlaceArt = {
  behind, stands,
  paving: (seed) => (seed%4 ? tone(I.granite, 2) : I.slate),
  light: (r) => { const lit = glow([r.w*.47, 34], r.w*.24, 1.5); shine(r, I.amber, (x, up) => (up < 40 ? 0 : .34*lit(x, up))); },
};
