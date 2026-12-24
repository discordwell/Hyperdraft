// The King (delve_fight_20): "You're building on my roof." The hall is his as before, door and pillars, and in its bays stand
// whole house fronts, like things on a shelf. One lot between them is kept free, pegged out with a string: her roof waits on it.
// Over it the foot of her own house comes through his ceiling, and the light of her lamp with it.

import type { InPlace } from "../../plan.ts";
import { GROUND, INK as I } from "../../skin.tsx";
import { FAR, groundAt, hall as hallOf, hallWall, herRoof } from "../land.ts";
import type { Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, glow, shine } from "./light.ts";

/** His fight's own hour, for whoever paints his hall. */
export const HIS_HALL: InPlace = { gone: 0, round: "place", fight: "delve_fight_20" };
/** The lot: its middle, so many cells to the left of the King's door, and how large her house is on it against her house on the meadow. */
const LOT = { left: 52, u: 2 } as const;
/** The bay behind the lot, which has no front. */
export const FREE = -1;

/** What stands in the bays, by how many bays from the door: what the front is of, how high its walls go, how far from the middle and how high its one window is, and what its roof is. */
const FRONTS: Readonly<Record<number, { readonly of: string; readonly wall: number; readonly pane: readonly [at: number, up: number, w: number, h: number]; readonly roof: string }>> = {
  [-3]: { of: I.shellDeep, wall: 34, pane: [9, 14, 6, 8], roof: I.bark },
  [-2]: { of: I.furDeep, wall: 40, pane: [-16, 20, 7, 9], roof: I.slateDeep },
  1: { of: I.wine, wall: 36, pane: [10, 12, 7, 8], roof: I.shellDeep },
  2: { of: I.oak, wall: 42, pane: [-17, 26, 6, 10], roof: I.basalt },
  3: { of: I.granite, wall: 33, pane: [10, 18, 8, 6], roof: I.bark },
  4: { of: I.shellDeep, wall: 39, pane: [-16, 13, 6, 8], roof: I.slateDeep },
  5: { of: I.furDeep, wall: 36, pane: [10, 24, 6, 7], roof: I.wine },
};

function front(r: Raster, i: number, x: number, z: number) {
  r.box(x-24, -12, z+4, 50, r.h+20, 6, GROUND.hall.sky, "rock", -3, i);
  if (i === FREE) return;
  const { of, wall, pane: [at, up, w, h], roof } = FRONTS[i] ?? FRONTS[1]!;
  for (let y = -12; y < wall; y += 12) r.box(x-20, y, z, 40, Math.min(12, wall-y), 6, of, i%2 ? "bed" : "rock", -4, i+y);
  // Its gable, in steps, and the slates on them.
  for (let j = 0; j < 5; j++) {
    r.box(x-20+4*j, wall+3*j, z, 40-8*j, 3, 6, of, "rock", -5, j);
    for (const a of [x-22+4*j, x+18-4*j]) r.box(a, wall+3*j, z-2, 5, 4, 9, roof, "bed", -3, j);
  }
  // Its door stands open on the dark, wide enough for a Miner.
  r.box(x-9, -12, z-1, 18, 40, 2, I.oak, "grain", -4, i);
  r.box(x-7, -12, z-2, 14, 38, 2, I.coal, "rock", -8);
  r.box(x+at-1, up-1, z-1, w+2, h+2, 1, I.wood, "grain", -5);
  r.box(x+at, up, z-2, w, h, 1, I.coal, "glass", -4);
}

/** Where the lot's middle is on the floor, and how far up the stage the foot of her house hangs. */
function lotOf(r: Pick<Raster, "w" | "h">) {
  const { from, foot } = hallWall(r.w, r.h), at = from-LOT.left;
  return { at, foot, ...groundAt(r, at, foot-9, 1), hangs: Math.round(foot+(r.h-foot)*.62) };
}

/** The foot of her house in the hole it has made in his ceiling: the cellar's stone between its oak posts, on the beam they stand on, and her light through a gap in the stone. */
function cellar(r: Raster) {
  const { at, hangs } = lotOf(r), { x, z } = groundAt(r, at, hangs, 1), { u } = LOT, half = 10*u;
  // His ceiling, broken round it.
  for (const [a, up, w] of [[-43, 14, 13], [-31, 9, 12], [21, 7, 11], [31, 12, 10], [40, 18, 11]] as const) r.box(x+a, up, z-6, w, 50, 14, I.tile, "rock", -3-w%2, w);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) if (i !== 2 || j > 1) r.box(x-half+4*u*i, 3+4*u*j, z-6, 4*u, 4*u, 12*u, I.stone, "rock", -2-(i+j)%2, i+j);
  r.box(x-4, 3, z-2, 8, 16, 2, I.lamp, "rock", -2);
  for (const a of [-half, half-2*u]) r.box(x+a, -4, z-8, 2*u, 60, 2*u, I.oak, "grain", 0);
  for (const [a, w] of [[-half-5, half+1], [4, half+1]] as const) r.box(x+a, 0, z-9, w, 3, 4, I.bark, "grain", 1);
}

export const hall: PlaceArt = {
  behind(r) {
    hallOf(r, front);
    r.layer();
    cellar(r);
  },
  burns(r) {
    const { x, z } = lotOf(r);
    return [[x, 6, z-8, 40]];
  },
  stands(r) {
    const { x, z } = lotOf(r), { u } = LOT, half = 10*u, [near, far] = [z-8, z-8+12*u];
    // Four pegs and the string about them.
    for (const a of [-half-3, half+3]) for (const c of [near, far]) r.box(x+a-1, 0, c-1, 2, 5, 2, I.wood, "grain", 1);
    for (const c of [near, far]) r.box(x-half-3, 3, c, 2*half+6, 1, 1, I.ash, "weave", -2);
    for (const a of [-half-3, half+3]) r.box(x+a, 3, near, 1, 1, 12*u, I.ash, "weave", -2);
    // Two trestles, and her roof on them.
    for (const a of [-half+3, half-9]) for (const c of [near+4, far-6]) {
      for (const b of [0, 6]) r.box(x+a+b, 0, c, 2, 7, 2, I.oak, "grain", -1);
      r.box(x+a-1, 6, c, 10, 2, 2, I.wood, "grain", -1);
    }
    herRoof(r, x-half, 8, near, u);
  },
  light(r) {
    const { at, foot, hangs } = lotOf(r), low = Math.max(foot, FAR);
    shine(r, I.lamp, (x, up) => up > hangs+6 ? 0 : .5*beam([at, hangs+7], [at+4, foot-22], [9, 66], .55)(x, up)+.1*glow([at, foot+12], 60)(x, up));
    r.stirs({ what: "dims", most: 3, about: [at, hangs+8], reach: 34 }, at-18, low, 38, Math.min(r.h, hangs+24)-low);
  },
};
