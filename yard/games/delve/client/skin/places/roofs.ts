// The Menders' Yard (delve_fight_18): "The menders keep the roofs of forty houses here." They stand on the ground as they
// were lifted off, one row behind the other. The only light comes from a trough of lime, and the hoe stands in it yet.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster, type V3 } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";
import { pick } from "./parts.ts";

/** Where the trough is across the stage, and how far up it. */
const LIME = { at: .325, up: 31 } as const;
/** The rows of roofs from the far one on: how far up the stage they stand, how wide one is, how far it is to the next, how much of their height a roof is short of its half width, and how dark it is. */
const ROWS = [{ foot: 58, wide: 86, on: 78, steep: 1.05, light: -8 }, { foot: 50, wide: 76, on: 92, steep: .92, light: -6 }, { foot: 41, wide: 60, on: 71, steep: .8, light: -4 }] as const;
const TILES = [I.scarf, I.slate, I.pack, I.shellDeep, I.granite, I.dress] as const, BOARDS = [I.oak, I.furDeep, I.greyHair, I.wood] as const;
const FLOOR = [tone(I.fur, -4), tone(I.greyHair, -4), tone(I.furDeep, 0)] as const;

export const roofs: PlaceArt = {
  paving: seed => FLOOR[seed%5 === 0 ? 1 : seed%4 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.coal);
    for (const [n, { foot, wide, on, steep, light }] of ROWS.entries()) {
      r.layer();
      for (let u = -30+n*31, i = 0; u < r.w+wide/2; u += on+noise(i, n, 51)%9, i++) roof(r, u, foot, wide+noise(i, n, 52)%9, steep, light-(u > r.w*.42 ? 2 : 0), noise(i, n, 53));
    }
  },
  light(r) {
    const at = r.w*LIME.at;
    shine(r, I.rime, (x, up) => .6*glow([at, LIME.up+6], 74, 1)(x, up));
    // It is fresh, and steams.
    r.stirs({ what: "drifts", many: 7, ink: tone(I.rime, -3), size: 3, each: 3, sways: 3, top: [4, 30], foot: [5, 25], up: true }, at-17, FAR+2, 34, Math.min(40, r.h-FAR-4));
    trough(r);
  },
};

/** A roof on the ground, its gable to us: boards between two slopes of tiles. Its middle is at `u`. */
function roof(r: Raster, u: number, foot: number, wide: number, steep: number, light: number, seed: number) {
  const { x, z } = groundAt(r, u, foot, 1), half = wide/2, high = half*steep, long = Math.hypot(half, high), deep = 13;
  const tiles = pick(TILES, seed), boards = pick(BOARDS, seed, 1);
  for (let y = -10; y < high; y += 5) {
    const w = 2*half*Math.min(1, 1-(y+2)/high);
    if (w > 2) r.box(x-w/2, y, z, w, 5, 4, boards, "grain", light-1-(y/5)%2, seed+y);
  }
  for (const s of [-1, 1]) {
    const c = half/long, d = high/long, axes: readonly [V3, V3, V3] = [[c, -s*d, 0], [s*d, c, 0], [0, 0, 1]];
    for (const [a, out] of [[.25, 0], [.75, 1]] as const) r.turned([x+s*half*(1-a)+s*d*2, high*a+c*2+out, z+deep], axes, [long/4+2, 2.5, deep+4], tiles, "bed", light+1, seed+out);
  }
  r.box(x-3, high+1, z-4, 6, 4, 2*deep+6, tiles, "bed", light+2, seed);
}

/** The trough, full of lime, and the hoe in it. */
function trough(r: Raster) {
  const { x, z } = groundAt(r, r.w*LIME.at-17, LIME.up, 1), w = 34, d = 13;
  r.box(x, 0, z, w, 7, d, I.oak, "grain", -7, 1);
  r.box(x+2, 7, z+2, w-4, 1, d-4, I.rime, "hide", 0, 2);
  for (const c of [0, d-2]) r.box(x-2, 6, z+c, w+4, 2, 2, I.wood, "grain", -6, c);
  for (let i = 0; i < 26; i++) r.box(x+19+i*.35, 8+i, z+5+i*.2, 2, 1, 2, I.wood, "grain", -7, i);
}
