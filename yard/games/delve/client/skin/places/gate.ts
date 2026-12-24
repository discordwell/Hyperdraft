// The King's Gate (delve_fight_305): "The way to the King is shut." Two leaves go up out of sight, and so do the lamps behind
// them: one upright line of gold is all that comes through. Forty doorsteps go up to it, and each knocker on it was on
// another door.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";
import { pick } from "./parts.ts";

/** Where the two leaves meet, and how wide each is, in shares of the stage; how far up the stage they stand. */
const MID = .335, LEAF = .235, FOOT = 47;
/** The steps before it, from the uppermost: how far up the stage the front of one is, and how high it is. */
const STEPS = [[37, 13], [32, 9], [27, 5]] as const;
const SLABS = [I.stone, I.greyHair, I.shellDeep, I.granite, I.wood, I.tile, I.slate, I.fur] as const;
const FLOOR = [tone(I.tile, -3), tone(I.wine, 1), tone(I.tile, -4)] as const;

export const gate: PlaceArt = {
  paving: seed => FLOOR[seed%4 === 0 ? 1 : seed%3 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.coal);
    towers(r);
    r.layer();
    for (const right of [false, true]) leaf(r, right);
  },
  stands(r) { steps(r); },
  light(r) {
    const at = r.w*MID;
    shine(r, I.work, (x, up) => .5*Math.max(0, 1-Math.abs(x-at+(up < FOOT ? (FOOT-up)*.3 : 0))/(up < FOOT ? 26+(FOOT-up)*.9 : 16))*(up < FOOT ? .9 : 1)+.12*glow([at, 40], 90)(x, up));
    // The gap itself, down to the uppermost step.
    r.fill(Math.round(at)-1, FOOT+3, 2, r.h-FOOT, I.flame);
    r.stirs({ what: "drifts", many: 9, ink: tone(I.flame, -2), size: 1, each: 3, sways: 2, top: [3, 23], foot: [3, 23] }, at-13, FOOT+3, 26, r.h-FOOT-3);
  },
};

/** The wall it is set in: great dark blocks, with a post on each side of the gate. */
function towers(r: Raster) {
  for (let row = 0; row < 6; row++) for (let u = -30-(row%2)*17, i = 0; u < r.w+10; u += 34, i++) {
    const { x, z } = groundAt(r, u, FOOT+2, 1), seed = noise(i, row, 81);
    r.box(x, row*15-14, z-seed%3, 34, 15, 9, seed%3 ? I.wine : I.basalt, "rock", -6-seed%2, seed);
  }
  for (const s of [-1, 1]) {
    const { x, z } = groundAt(r, r.w*(MID+s*(LEAF+.025))-9, FOOT-2, 1);
    for (let y = -12; y < r.h; y += 17) r.box(x-(y > 0 ? 0 : 2), y, z-3, y > 0 ? 18 : 22, 17, 12, I.tile, "rock", s < 0 ? -4 : -6, y+20);
  }
}

/** One leaf, of upright planks held by three bands of iron, and its knockers. */
function leaf(r: Raster, right: boolean) {
  const wide = Math.round(r.w*LEAF), from = Math.round(r.w*MID)+(right ? 1 : -wide-1);
  for (let a = 0, i = 0; a < wide; a += 9, i++) {
    const { x, z } = groundAt(r, from+a, FOOT, 1), far = right ? a : wide-a, light = -3-Math.round(3*far/wide);
    r.box(x, -12, z, Math.min(9, wide-a), r.h, 5, pick([I.oak, I.bark, I.oak], i, Number(right), 82), "grain", light, i);
    for (const up of [3, 28, 53]) r.box(x, up, z-1, Math.min(9, wide-a), 4, 1, I.peat, "hide", light+1, i+up);
  }
  // In rows between the bands, none like the one beside it, and before all planks.
  r.layer();
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) {
    const far = 13+i*(wide-16)/4+(row%2)*9;
    // Under what is said over a foe's head they are dull.
    if (far < wide-8) knocker(r, from+(right ? far : wide-far), 11+row*25, i*3+row*4+(right ? 2 : 0), -Math.round((right && far > wide*.3 ? 5 : 1)+4*far/wide));
  }
}

/** A knocker whose middle is so far across the stage: a plate with a ring in it, both of another make on each. */
function knocker(r: Raster, u: number, y: number, n: number, light: number) {
  const { x, z } = groundAt(r, u, FOOT, 1), ink = [I.brass, I.iron, I.crown, I.copper, I.stone][n%5]!, w = [8, 10, 7, 9][n%4]!, h = [9, 7, 10][n%3]!, p = [6, 4, 8][n%3]!;
  const on = (a: number, b: number, wd: number, hg: number, by = 0, out = 3) => r.box(x+a, y+b, z-out, wd, hg, out-1, ink, "hide", light+by);
  on(-p/2, h-2, p, p-1, -3, 2);
  for (const [a, b, wd, hg] of [[-w/2+1, 0, w-2, 2], [-w/2, 1, 2, h-2], [w/2-2, 1, 2, h-2], [-w/2+1, h-2, w-2, 2]] as const) on(a, b, wd, hg);
}

/** The steps, each laid of the doorsteps of many houses. */
function steps(r: Raster) {
  for (const [n, [up, high]] of STEPS.entries()) {
    const half = r.w*(LEAF-.05+n*.022);
    for (let u = r.w*MID-half, i = 0; u < r.w*MID+half; i++) {
      const seed = noise(i, n, 83), w = Math.min(17+seed%9, r.w*MID+half-u+1), { x, z } = groundAt(r, u, up, 1);
      r.box(x, 0, z, w-1, high, 14, SLABS[seed%SLABS.length]!, "bed", -5-(u > r.w*.42 ? 1 : 0), seed);
      u += w;
    }
  }
}
