// The two caves of Act 1 that no mouth opens to the night (under.ts `cavern`; 2026-12-23, as asked: one shape and one light
// each there too): the foot of a well with the board one is let down on, and a red seam with a pick in it for the fights whose names tell of digging.

import { IDS } from "../../../content/act1/index.ts";
import type { Cave } from "../../plan.ts";
import { INK as I } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { mouthOf } from "../under.ts";
import { noise, type Raster, type V3 } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, glow, shine } from "./light.ts";
import { sett } from "./sett.ts";
import { slough } from "./slough.ts";

/** The middle of the well across the stage, and half as wide as it is. */
const WELL = .335, HALF = 30;
/** How far up the stage it ends. */
const ends = (r: Raster) => Math.round(r.h*.66);
const well: PlaceArt = {
  behind(r) {
    r.layer();
    const { x, z } = groundAt(r, r.w*WELL, 46, 1), low = ends(r)-46, n = 7, wide = 2*HALF/n;
    // Course on course, round, the darker the farther round, and a thicker ring where it ends.
    for (let row = 0; low+row*8 < r.h; row++) for (let i = -1; i < n; i++) {
      const a = Math.max(0, i*wide+(row%2)*wide/2), b = Math.min(2*HALF, (i+1)*wide+(row%2)*wide/2), seed = noise(i, row, 111), side = Math.abs((a+b)/2/HALF-1), rim = row === 0 ? 2 : 0;
      if (b > a) r.box(x-HALF+a, low+row*8+Math.round(4*side*side), z+Math.round(9*side*side)-rim, b-a, 8, 5+rim, seed%7 ? I.stone : I.greyHair, "bed", Math.round(-4-4*side*side)-seed%2+rim, seed);
    }
    for (const [a, long] of [[-HALF+5, 7], [-7, 4], [15, 9]] as const) r.box(x+a, low-long+5, z-2, 5, long, 3, I.turf, "leaf", -4, long);
  },
  light(r) {
    const at = r.w*WELL+4;
    shine(r, I.cloud, (x, up) => .5*beam([at, ends(r)], [at-3, 6], [2*HALF-16, 74], .55)(x, up)+.16*glow([at, 18], 70, 2.2)(x, up));
    r.moves({ what: "hangs", holds: Math.round((ends(r)-48)/2) }, () => seat(r));
  },
};
/** The board a digger sits on to be let down, on its rope, a hand over the floor (2026-12-24, as asked: no pail there). */
function seat(r: Raster) {
  const { x, z } = groundAt(r, r.w*WELL, 24, 1), low = 11, knot = low+20;
  for (let y = knot; y < ends(r)-22; y += 4) r.box(x+4, y, z+4, 1, 4, 1, I.oak, "weave", -4, y);
  r.box(x+3, knot-1, z+3, 3, 3, 3, I.oak, "weave", -3);
  // Its two ropes come down apart, and go through the board.
  for (let y = low-2; y < knot; y += 2) {
    const out = Math.round(8*Math.min(1, (knot-y)/14));
    for (const s of [-1, 1]) r.box(x+4+s*out, y, z+4, 1, 2, 1, I.oak, "weave", -3, y);
  }
  r.box(x-6, low, z+1, 21, 2, 7, I.wood, "grain", -4, 2);
}

/**
 * The seam: from where to where it goes, as shares of the stage, and how thick it is once it is whole. It begins to the right
 * of Wren's head and climbs away from her (2026-12-23, as asked: her braid and her scarf are red, and stand before dark rock).
 */
const SEAM = { from: [.215, .56], to: [1.05, 1.04], thick: .32 } as const;
const seam: PlaceArt = {
  behind(r) {
    r.layer();
    const n = 24, lean = Math.atan2((SEAM.to[1]-SEAM.from[1])*r.h, (SEAM.to[0]-SEAM.from[0])*r.w);
    const axes: readonly [V3, V3, V3] = [[Math.cos(lean), Math.sin(lean), 0], [-Math.sin(lean), Math.cos(lean), 0], [0, 0, 1]];
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) {
      // It is thin where it begins.
      const t = (i+.5+(j%2)*.4)/n, seed = noise(i, j, 121), thick = SEAM.thick*Math.min(1, .3+t*4.5), u = r.w*(SEAM.from[0]+(SEAM.to[0]-SEAM.from[0])*t);
      const up = r.h*(SEAM.from[1]+(SEAM.to[1]-SEAM.from[1])*t)+(j-1)*r.h*thick/3+seed%3, near = Math.max(0, 1-Math.abs(u/r.w-.33)/.13);
      const { x, z } = groundAt(r, u, 42, 1);
      r.turned([x, up-42, z+10-seed%4], axes, [r.w*.02, r.h*thick/6+.5, 6], [I.dress, I.scarf, I.shellDeep, I.dress][seed%4]!, "rock", Math.round(-6+3*near)-seed%2, seed);
      if (seed%6 === 0) r.turned([x, up-42, z+3-seed%4], axes, [2.5, 1.5, 2], I.gemLight, "steel", Math.round(-8+4*near), seed);
    }
  },
  light(r) {
    shine(r, I.rootsMetal, (x, up) => .34*glow([r.w*.335, 46], 62, 1.1)(x, up));
    r.stirs({ what: "dims", most: 2, about: [r.w*.335, 46], reach: 62, flat: 1.1 }, r.w*.335-46, FAR, 92, r.h*.92-FAR);
    pick(r);
  },
};
/** A pick that stuck in it, with its handle broken off. */
function pick(r: Raster) {
  const { x, z } = groundAt(r, r.w*.315, 40, 1), y = Math.round(r.h*.1);
  for (const [a, b, w, h] of [[-13, 9, 5, 3], [-9, 11, 6, 3], [-4, 12, 8, 4], [3, 11, 6, 3], [8, 8, 5, 4]] as const) r.box(x+a, y+b, z-9, w, h, 3, I.iron, "steel", -3, a+20);
  for (let i = 0; i < 9; i++) r.box(x-1+i*.2, y+11-2*i, z-9-i, 3, 2, 3, I.wood, "grain", -2, i);
  r.box(x, y-8, z-18, 2, 2, 2, I.ash, "grain", 0);
}

/** The fights whose names tell of digging: The Burrow, The Burrow's End, The Old Diggings and A Side Tunnel. */
const DUG: ReadonlySet<string> = new Set([IDS.burrow, IDS.diggers, IDS.diggings, IDS.mule]);
/** The shape in the cave of a fight so deep: none while a mouth is open to the night. */
export const caveOf = ({ deep, fight }: Cave): PlaceArt | null => (mouthOf(deep) !== null ? null : fight === IDS.badger ? sett : fight === IDS.adder ? slough : DUG.has(fight) ? seam : well);
