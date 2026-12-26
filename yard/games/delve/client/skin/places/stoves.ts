// Lamp-eaters (delve_fight_17): "Things that eat light come for your lamp." One kitchen with the stoves of forty houses in it,
// each with its pipe up to the roof, and all of them cold but one. That one's door is tied shut.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, glow, shine } from "./light.ts";

/** The stove that burns: where it stands across the stage, and how far up the floor. */
const BURNS = { at: .325, foot: 35 } as const;
/** The rows of stoves from the far one on: how far up the stage they stand, how wide and high one is, how far it is to the next, how wide its pipe is, and how dark they are. */
const ROWS = [{ foot: 49, w: 16, h: 14, on: 24, pipe: 6, light: -7 }, { foot: 41, w: 25, h: 18, on: 42, pipe: 12, light: -3 }] as const;
const IRON = [I.furDeep, I.basalt, I.bark, I.granite, I.oak] as const;
const FLOOR = [tone(I.furDeep, 1), tone(I.oak, 0), tone(I.bark, 1)] as const;

export const stoves: PlaceArt = {
  paving: seed => FLOOR[seed%4 === 0 ? 1 : seed%3 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.soot);
    for (let a = -12; a <= r.w+12; a += 14) {
      const { x, z } = groundAt(r, a, 58, 2);
      for (let y = -20; y < r.h; y += 14) r.box(x, y, z-noise(a, y)%4, 16, 14, 12, I.bark, "rock", -6-noise(a, y, 3)%2, a+y);
    }
    for (const [n, { foot, w, h, on, pipe, light }] of ROWS.entries()) {
      r.layer();
      for (let u = -8+n*9, i = 0; u < r.w+10; u += on+noise(i, n, 12)%4, i++) stove(r, u, foot, w+noise(i, n, 13)%3, h+noise(i, n, 14)%4, pipe, light, noise(i, n, 15));
    }
  },
  burns(r) {
    const { x, z } = groundAt(r, r.w*BURNS.at, 24, 1);
    return [[x, 4, z, 34]];
  },
  light(r) {
    const at = r.w*BURNS.at;
    const about = glow([at+4, BURNS.foot+8], 70, .8), out = beam([at+2, BURNS.foot+6], [at-10, -4], [26, 96], .8);
    shine(r, I.scarf, (x, up) => .42*about(x, up)+(up < BURNS.foot ? .55*out(x, up) : 0));
    last(r);
  },
};

/** A cold stove: its legs, its body, its door ajar on the dark, its plate, and its pipe up to the roof. */
function stove(r: Raster, u: number, foot: number, w: number, h: number, wide: number, light: number, seed: number) {
  const { x, z } = groundAt(r, u, foot, 1), ink = IRON[seed%IRON.length]!, d = 10;
  for (const a of [1, w-3]) r.box(x+a, 0, z, 2, 3, 2, I.peat, "steel", light);
  r.box(x, 3, z, w, h-3, d, ink, "hide", light, seed);
  r.box(x-1, h, z-1, w+2, 2, d+2, I.granite, "hide", light, seed);
  r.box(x+3, 6, z-1, w-6, Math.round(h*.42), 1, I.soot, "hide", -1);
  r.box(x+w-4, 6, z-Math.round(w*.35), 1, Math.round(h*.42), Math.round(w*.35), ink, "steel", light+1);
  const p = Math.round((w-wide)/2)-1+(seed>>>3)%3;
  pipe(r, x+p, h+2, z+2, wide, r.h, IRON[(seed>>>5)%IRON.length]!, light);
  // Ends of candles on some, all eaten down but the last of the wax (2026-12-24, as asked: nothing stands there to cook in).
  if (seed%5 === 1) for (const [a, tall, c] of [[-9, 2, 1], [-6, 4, 0], [-3, 1, 2]] as const) {
    r.box(x+w+a-.5, h+2, z+c-.5, 3, .5, 3, I.ash, "hide", light);
    r.box(x+w+a, h+2, z+c, 2, tall, 2, I.paperDim, "hide", light+1);
    r.box(x+w+a+.5, h+2+tall, z+c+.5, 1, 1, 1, I.soot, "hide", 0);
  }
}
/** A pipe up to the roof, `w` wide, a ring at each joint. */
function pipe(r: Raster, x: number, y: number, z: number, w: number, high: number, ink: string, light: number) {
  r.box(x, y, z, w, high, w-2, ink, "hide", light, y);
  r.box(x+w-3, y, z-.5, 2, high, 1, ink, "hide", light-2, y);
  for (let v = y+5+w; v < high+30; v += 24) r.box(x-1, v, z-1, w+2, 3, w, ink, "hide", light+2);
}

/** The one that burns yet, in front of the others and black against its own light: the fire behind the bars of its door, and a rope twice about it. */
function last(r: Raster) {
  const { x, z } = groundAt(r, r.w*BURNS.at-15, BURNS.foot, 1), w = 31, h = 26, d = 14, black = -7;
  for (const a of [1, w-4]) for (const c of [0, d-3]) r.box(x+a, 0, z+c, 3, 4, 3, I.peat, "hide", black);
  r.box(x, 4, z, w, h-4, d, I.peat, "hide", black, 2);
  r.box(x-1, h, z-1, w+2, 2, d+2, I.peat, "hide", black+2);
  pipe(r, x+9, h+2, z+2, 13, r.h, I.peat, black);
  for (const [a, y, wide, high, ink] of [[5, 6, w-10, 17, I.scarf], [7, 7, w-14, 12, I.amber], [10, 7, w-20, 6, I.flame]] as const) r.box(x+a, y, z-1.5, wide, high, 1, ink, "rock", ink === I.scarf ? -3 : -1);
  for (let a = 8; a < w-6; a += 5) r.box(x+a, 6, z-2, 2, 17, 1, I.soot, "hide", -3);
  // The rope, and its knot, whose ends hang down.
  for (const v of [9, 17]) for (let i = -1; i <= w; i++) r.box(x+i, v, z-3, 1, 2, i === w ? d+3 : 1, I.ash, "weave", (i>>1)%2*2-4);
  r.box(x+12, 10, z-4, 6, 8, 1, I.ash, "weave", -3);
  for (const [a, y, n] of [[11, 3, 8], [17, 5, 6]] as const) r.box(x+a, y, z-4, 2, n, 1, I.ash, "weave", -4);
  r.lives("fire", x+7, 7, z-1.5, w-14, 9, 1);
}
