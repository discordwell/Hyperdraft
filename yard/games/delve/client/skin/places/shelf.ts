// Watch on the Shelf: the edge the houses are let down over, and the wheel that lets them down.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease, level } from "./level.ts";
import { shine } from "./light.ts";
import { rope, timber, timbersOf } from "./rig.ts";
import { HOUSE, rose } from "./rose.ts";

/** The wheel's middle, that of the house beyond the edge, and where the edge is worn, in shares of the stage. */
const AT = .275, OUT = .41, WORN = .355;
const EDGE = 36;

function behind(r: Raster) {
  // The gulf: its light comes up from below, and more of it on the right.
  level(r, 0, r.h, I.peat, (_, up) => -3-4*up, 22, 3);
  shine(r, tone(I.amber, -1), (x, up) => .8*Math.max(0, 1-Math.max(0, up-EDGE)/(12+26*ease(x/r.w, .25, .8))), 4);
  r.layer();
  const { x, z } = groundAt(r, r.w*OUT, EDGE-8, 1), foot = Math.round((r.h-75)*.4), left = x-HOUSE.w/2;
  rose(r, [left, foot, z], -3);
  for (const c of [1, HOUSE.d-2]) for (const a of [2, HOUSE.w-3]) r.box(left+a, foot+HOUSE.wall-2, z+c, 1, r.h, 1, I.ash, "grain", -4);
}

function stands(r: Raster) {
  // A kerb along all of the edge, and the grooves that ropes have worn in it, one of them nearly through.
  const notch = Math.round(r.w*WORN);
  for (let a = -6; a <= r.w+4; a += 4) {
    const { x, z } = groundAt(r, a, EDGE, 1), off = Math.abs(a-notch), worn = off < 5 ? 6 : off < 8 ? 3 : (a>>2)%19 === 4 ? 2 : 0;
    r.box(x, -12, z, 5, 19-worn, 7, I.slate, "rock", (worn > 2 ? 1 : -3)-noise(a>>4, 3)%2, a>>4);
  }
  const { x, z } = groundAt(r, r.w*AT, 32, 1), radius = Math.round(18+(r.h-75)*.2), y = radius+3, edge = groundAt(r, notch+2, EDGE, 1);
  const legs = (c: number, light: number) => { for (const s of [-1, 1]) timber(r, [x+s*radius*.62, 0, z+c], [x, y+3, z+c], 4, I.oak, light, "grain", s); };
  const wheel = { at: [x, y, z], radius, deep: 9, turn: 7 } as const;
  legs(12, -3);
  r.moves({ what: "turns", wheel }, () => { for (const laid of timbersOf(wheel)) laid(r); });
  legs(-5, 0);
  for (const c of [2, 5]) rope(r, [x+3, y+3, z+c], [edge.x, 2, edge.z+c], 1, 1.4);
}

export const shelf: PlaceArt = { behind, stands, paving: (seed) => (seed%4 ? tone(I.granite, 2) : I.slate) };
