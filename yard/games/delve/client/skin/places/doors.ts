// The Miners (delve_fight_15): "The King's miners come out of their doors to meet you." A wall of front doors up to the roof,
// each still in a piece of its own house's front. One is open: its light falls on the floor, and somebody's boots stand
// before it.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, glow, shine } from "./light.ts";
import { boots, door, doorInk, ladder } from "./parts.ts";

/** The open door: its middle across the stage, how wide and high it is, and how far up the stage the wall's foot stands. */
const OPEN = { at: .33, wide: 21, high: 33, foot: 41 } as const;
/** So many shares of the width beside it the wall is out of its light. */
const DIMS = .15;
/** What the houses' fronts were of. */
const FRONTS = [I.tile, I.granite, I.oak, I.wine, I.furDeep, I.basalt, I.bark] as const;
const FLOOR = [tone(I.wood, -3), tone(I.fur, -2), tone(I.oak, 1)] as const;

export const doors: PlaceArt = {
  paving: seed => FLOOR[seed%7 === 0 ? 1 : seed%3 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.coal);
    const at = r.w*OPEN.at;
    // The columns are told from the open one, to both sides of it.
    column(r, at-OPEN.wide/2-3, OPEN.wide+6, 0);
    for (const side of [-1, 1]) for (let n = side, u = at+side*(OPEN.wide/2+3); side < 0 ? u > -30 : u < r.w+10; n += side) {
      const w = 23+noise(n, 3)%8;
      column(r, side < 0 ? u-w : u, w, n);
      u += side*w;
    }
  },
  burns(r) {
    const { x, z } = groundAt(r, r.w*OPEN.at+10, OPEN.foot-12, 1);
    return [[x, 8, z, 40]];
  },
  light(r) {
    const at = r.w*OPEN.at, sill = OPEN.foot;
    shine(r, I.amber, (x, up) => .42*glow([at+2, sill+18], 58, .85)(x, up)+(up < sill+1 ? .42*beam([at+4, sill+3], [at+32, 2], [17, 40], .7)(x, up) : 0));
    r.stirs({ what: "dims", most: 2, about: [at+2, sill+16], reach: 40, flat: .85 }, at-32, sill+1, 66, Math.min(r.h, sill+46)-sill-1);
    // The mat and the boots stand dark against it.
    const { x, z } = groundAt(r, at-2, 31, 1);
    r.box(x-4, 0, z-1, 19, 1, 9, I.shellDeep, "weave", -5);
    boots(r, [x+1, 1, z-1], -6);
  },
};

/** The fronts and doors of one column, from the floor to the roof; column 0 has the open one at its foot. */
function column(r: Raster, u: number, w: number, n: number) {
  const off = Math.min(1, Math.abs((u+w/2)/r.w-OPEN.at)/DIMS), light = -1-Math.round(5*off), { x, z } = groundAt(r, u, OPEN.foot, 1), out = noise(n, 8)%3*2;
  for (let y = 0, row = 0; y < r.h+w/4; row++) {
    const seed = noise(n, row, 5), open = n === 0 && row === 0, wide = open ? OPEN.wide : 15+seed%4, high = open ? OPEN.high : 25+(seed>>>4)%5, tall = high+4+(seed>>>7)%5;
    const a = x+1+(open ? 2 : (seed>>>9)%Math.max(1, w-wide-2));
    r.box(x, y-(row === 0 ? 8 : 0), z-out, w+1, tall+(row === 0 ? 8 : 0), 14, FRONTS[(seed>>>5)%FRONTS.length]!, seed%2 ? "bed" : "rock", light-3, seed);
    if (open) way(r, a, z-out);
    else door(r, [a, y, z-out-2], wide, high, doorInk(n*5+row*3+seed%2), light, seed, off > .7);
    if (row > 0) {
      // The step it still has, on two brackets.
      r.box(a-1, y-2, z-out-7, wide+2, 2, 7, I.stone, "bed", light-1, n);
      for (const b of [a+1, a+wide-3]) r.box(b, y-5, z-out-4, 2, 3, 4, I.bark, "grain", light-1);
      if (off < 1 && n !== 0 && seed%3 === 0) ladder(r, [a+wide-8, y-high, z-out-12], high, light+1);
    }
    y += tall;
  }
}

/** The open way itself: lit from within, and its door swung out to the left of it. */
function way(r: Raster, x: number, z: number) {
  const { wide, high } = OPEN;
  r.box(x, 0, z-3, wide, high, 3, I.wood, "grain", 1);
  for (const [i, ink, up] of [[2, I.amber, 0], [4, I.flame, 0], [6, I.lamp, -3]] as const) r.box(x+i, 0, z-3.5-i/10, wide-2*i, high-2-i+up, 1, ink, "rock", -2);
  r.box(x, 0, z-17, 2, high-3, 14, I.scarf, "grain", 5, 3);
  for (const v of [4, 18]) r.box(x+1, v, z-15, 1.5, 9, 10, I.scarf, "grain", 3, 3);
}
