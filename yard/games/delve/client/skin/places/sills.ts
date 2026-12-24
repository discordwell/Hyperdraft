// A Mender at the Wall (delve_fight_16): "One of the King's menders is building a wall across your road." It goes up in steps
// to the roof, laid of whole windows as others lay stone, and what light there is comes from behind it: over the steps, and
// through the glass beside them. One window in it still has its curtains.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";
import { sash } from "./parts.ts";

/** How far up the stage the wall's foot stands, and how high a row of it is on a stage `h` high: three of them are seen on a phone. */
const FOOT = 41, rowOf = (h: number) => Math.max(13, Math.min(17, Math.round(h*.17)));
/** Where the light behind it is, in shares of the stage: its middle, and how far to both sides it reaches. */
const PALE = { at: .27, wide: .2 } as const;
/** How many rows of it are laid at a share of the stage's width. */
const laid = (f: number): number => (f < .29 ? 1 : f < .36 ? 2 : f < .43 ? 3 : 9);
/** The window with the curtains: its row, and where it stands. */
const HERS = { row: 1, at: .325 } as const;
const FRAMES = [I.wood, I.greyHair, I.copper, I.oak, I.shellDeep, I.stone, I.slateDeep] as const;
const FLOOR = [tone(I.folk, -1), tone(I.pack, 1), tone(I.folk, -2)] as const;

export const sills: PlaceArt = {
  paving: seed => FLOOR[seed%5 === 0 ? 1 : seed%4 === 0 ? 2 : 0]!,
  behind(r) {
    beyond(r);
    r.layer();
    for (let row = 0; row < 7; row++) for (let u = -20-(row%2)*13, n = 0; u < r.w+10; n++) {
      const seed = noise(n, row, 31), f = u/r.w, hers = row === HERS.row && Math.abs(f-HERS.at) < 14/r.w, w = 22+seed%8;
      if (row < laid(f)) piece(r, u, row, w, seed, hers);
      u += w;
    }
  },
  light(r) {
    shine(r, I.roseLight, (x, up) => up < FOOT-3 ? .3*glow([r.w*PALE.at, FOOT-2], 74, 1.7)(x, up) : 0);
  },
};

/** The road behind it: a long cave, paler the farther off. */
function beyond(r: Raster) {
  r.fill(0, 0, r.w, r.h, tone(I.roseLight, 5));
  // What is seen of it begins over the lowest row.
  const low = FOOT+rowOf(r.h)-4, high = r.h-low;
  for (const [n, ink, by, half, top] of [[1, I.roseLight, 1, .085, .62], [2, I.roseLight, -2, .125, .76], [3, I.folk, -1, .165, .9], [4, I.pine, -3, .205, 1.04]] as const) {
    for (let a = -12; a <= r.w+12; a += 8) {
      const { x, z } = groundAt(r, a, 30-n*2, 1), seed = noise(a, n, 21), d = Math.abs(a/r.w-PALE.at)/half;
      // The side of the cave, or its roof over the way.
      const roof = d < 1 ? Math.round(low+high*top*Math.sqrt(1-d*d))+seed%4-FOOT+8 : -10;
      for (let y = roof; y < r.h-20; y += 14) r.box(x-noise(a, y, n)%3, y, z-noise(a, y)%6, 11, 14, 12, ink, "rock", by-noise(a, y, 4)%3, seed+y);
    }
    r.layer();
  }
}

/** One window in its bed of mortar. The nearer the light, the more of it comes through the glass. */
function piece(r: Raster, u: number, row: number, w: number, seed: number, hers: boolean) {
  const f = (u+w/2)/r.w, near = Math.max(0, 1-Math.abs(f-PALE.at-.03)/PALE.wide), { x, z } = groundAt(r, u, FOOT, 1), ROW = rowOf(r.h), y = row*ROW, light = -7+Math.round(5*near);
  r.box(x, y-(row === 0 ? 8 : 0), z, w, ROW+(row === 0 ? 8 : 0), 9, I.granite, "rock", light-1, seed);
  const panes = [[2, 2], [3, 1], [1, 2], [2, 1], [3, 2]][seed%5] as [number, number], lit = near > .25;
  sash(r, [x+2, y+1, z-2], w-4, ROW-1, hers ? I.greyHair : FRAMES[(seed>>>4)%FRAMES.length]!, hers ? 0 : light, hers ? [2, 1] : panes, lit ? I.roseLight : I.deep, lit ? Math.round(8*near)-7 : -4);
  if (!hers) return;
  // Drawn back to both sides, and held there.
  r.moves({ what: "hangs", holds: 0 }, () => {
    for (const right of [false, true]) for (const [v, wide] of [[5, 3], [7, 2], [9, 3], [11, 5]] as const)
      r.box(right ? x+w-4-wide : x+4, y+v, z-4, wide, v === 11 ? ROW-14 : 2, 1, I.scarf, "weave", v === 7 ? -2 : 0);
  });
  r.box(x+3, y+ROW-4, z-5, w-6, 2, 1, I.scarf, "weave", 1);
}
