// The Lamp-thief (delve_fight_306). House fronts of all heights shoulder to shoulder, and every window in them black but one:
// high up, round, in rose plaster. A ladder leans up to it.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";
import { ladder, pick } from "./parts.ts";
import { ROSE, round } from "./rose.ts";

/** How far up the stage the fronts stand; the lit one's left edge across the stage, and how wide it is. */
const FOOT = 41, HERS = { at: .285, wide: 42 } as const;
const OF = [I.slateDeep, I.wine, I.basalt, I.granite, I.lake] as const;
const FLOOR = [tone(I.slateDeep, -1), tone(I.wine, 1), tone(I.slateDeep, -2)] as const;

export const street: PlaceArt = {
  paving: seed => FLOOR[seed%7 === 0 ? 1 : seed%3 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.coal);
    // The roofs behind, then the row.
    for (let u = -20, i = 0; u < r.w+10; i++) { const w = 30+noise(i, 91)%16; front(r, u, 54, w, 46+noise(i, 92)%14, -8, i+40, false); u += w+6; }
    r.layer();
    const from = Math.round(r.w*HERS.at);
    for (let u = from, i = 0; u > -40; i++) { const w = 30+noise(i, 93)%14; u -= w; front(r, u, FOOT, w, 20+noise(i, 94)%26, -5, i, true); }
    for (let u = from+HERS.wide, i = 9; u < r.w+10; i++) { const w = 30+noise(i, 93)%14; front(r, u, FOOT, w, 20+noise(i, 94)%26, -6, i, true); u += w; }
    hers(r, from);
  },
  light(r) {
    const at = round0(r);
    shine(r, I.gold, (x, up) => .42*glow([at.u, at.up], 26)(x, up));
    r.stirs({ what: "dims", most: 3, about: [at.u, at.up], reach: 26 }, at.u-26, FAR, 52, r.h-FAR);
    const { x, z } = groundAt(r, at.u-9, FOOT-9, 1);
    ladder(r, [x, 0, z], Math.round((at.up-FOOT+3)*.88), -1);
  },
};

/** A front with its gable in steps. Its windows are of another number and height on each, and none stands beside another: `near` ones have them. */
function front(r: Raster, u: number, foot: number, w: number, wall: number, light: number, i: number, near: boolean) {
  const { x, z } = groundAt(r, u, foot, 1), of = pick(OF, i, 0, 95), roof = pick([I.peat, I.basalt, I.bark], i, 0, 96);
  r.box(x, -12, z, w, wall+12, 8, of, i%2 ? "bed" : "rock", light, i);
  const n = Math.floor(w/6);
  for (let j = 0; j < n; j++) {
    r.box(x+3*j, wall+3*j, z, w-6*j, 3, 8, of, "bed", light, j);
    for (const a of [x+3*j-2, x+w-3*j-3]) r.box(a, wall+3*j, z-2, 5, 4, 11, roof, "bed", light+1, j);
  }
  if (!near) return;
  const seed = noise(i, 97), panes = 1+seed%3;
  for (let k = 0; k < panes; k++) {
    const a = 5+((seed>>>(3+k*3))%Math.max(1, w-16)), up = 6+k*13;
    if (up+9 < wall+n) pane(r, x+(k === 0 ? w-15-a%6 : a), up, z, 6+(seed>>>k)%4, 8+(seed>>>(k+4))%3, light);
  }
}
/** A black window with its frame. */
function pane(r: Raster, x: number, y: number, z: number, w: number, h: number, light: number) {
  r.box(x-1, y-1, z-1, w+2, h+2, 2, I.granite, "grain", light, w);
  r.box(x, y, z-1.5, w, h, 1, I.soot, "hide", -4);
  r.box(x-2, y-2, z-3, w+4, 1, 4, I.granite, "bed", light+1);
}

/** Where the middle of the lit window is. */
function round0(r: Pick<Raster, "w" | "h">) { return { u: Math.round(r.w*HERS.at)+HERS.wide/2-3, up: Math.round(r.h*.8) }; }
/** The front with the light in it: rose plaster, darker the lower. */
function hers(r: Raster, from: number) {
  const { u, up } = round0(r), { x, z } = groundAt(r, from, FOOT-2, 1), wall = up-FOOT-2;
  for (let y = -12; y < wall; y += 8) r.box(x, y, z, HERS.wide, Math.min(8, wall-y), 10, ROSE.wall, "bed", -8+Math.round(5*Math.max(0, y)/wall), y+12);
  for (let j = 0; j < 7; j++) {
    r.box(x+3*j, wall+3*j, z, HERS.wide-6*j, 3, 10, ROSE.wall, "bed", -3, j);
    for (const a of [x+3*j-2, x+HERS.wide-3*j-3]) r.box(a, wall+3*j, z-2, 5, 4, 13, ROSE.roof, "bed", -2, j);
  }
  round(r, [x+u-from-5, up-FOOT-3, z-1], 0, I.lamp, 2);
}
