// The Miner, his Hound and a Mender (delve_fight_301). An arch as wide as the way, which nobody has set the keystone in: day
// falls straight through the gap, and the tongs that were to hold the stone hang there with nothing in them.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster, type V3 } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, glow, shine } from "./light.ts";

/** Its middle across the stage and how far it is from there to its foot on either side, in shares of the stage; how far up the stage it stands; and half the gap in its crown, in cells. */
const MID = .335, HALF = .37, FOOT = 42, GAP = 14;
/** How far up the stage the inner side of its crown is, and how thick it is: less of both on a phone. */
const crown = (r: Raster) => Math.round(r.h*.76), thick = (r: Raster) => Math.round(r.h*.2);
const STONE = [I.stone, I.greyHair, I.mist] as const;
const FLOOR = [tone(I.stone, -4), tone(I.greyHair, -4), tone(I.stone, -5)] as const;

export const arch: PlaceArt = {
  paving: seed => FLOOR[seed%5 === 0 ? 1 : seed%3 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.moon);
    under(r);
    r.layer();
    wall(r);
    ring(r);
    foot(r);
  },
  light(r) {
    const at = r.w*MID;
    shine(r, I.moon, (x, up) => .62*beam([at, r.h+4], [at-6, 0], [2*GAP-2, 58], .5)(x, up)+.35*glow([at-4, 16], 80, 2.6)(x, up));
    r.moves({ what: "hangs", holds: Math.round((r.h-crown(r))/2) }, () => tongs(r));
  },
};

/** The dark that is seen through it. */
function under(r: Raster) {
  for (let a = -12; a <= r.w+12; a += 12) {
    const { x, z } = groundAt(r, a, 56, 1), high = crown(r)+4-56;
    for (let y = high; y > -30; y -= 15) r.box(x-noise(a, y, 3)%4, y-15, z-noise(a, y)%7, 15, 15, 14, I.lake, "rock", -6-noise(a, y, 4)%3, a-y);
  }
}
/** Where the ring is at a share of its way round, 0 at the left foot and 1 at the right one: its inner side, and which way is out. */
function round(r: Raster, t: number, out: number) {
  const a = Math.PI*(1-t), rx = r.w*HALF, ry = crown(r)-FOOT+4;
  const n = Math.hypot(Math.cos(a)/rx, Math.sin(a)/ry), nx = Math.cos(a)/rx/n, ny = Math.sin(a)/ry/n;
  return { u: r.w*MID+rx*Math.cos(a)+nx*out, up: FOOT-4+ry*Math.sin(a)+ny*out, nx, ny };
}
/** The stones of the ring, every other one a little longer. */
function ring(r: Raster) {
  const deep = thick(r), n = 25;
  for (let i = 0; i < n; i++) {
    const t = (i+.5)/n, seed = noise(i, 7, 41), long = deep+(i%2)*4, at = round(r, t, long/2);
    if (Math.abs(at.u-r.w*MID) < GAP+4 || at.up < FOOT+5) continue;
    const next = round(r, t+.5/n, 0), last = round(r, t-.5/n, 0), wide = Math.hypot(next.u-last.u, next.up-last.up)+deep*.09;
    const { x, z } = groundAt(r, at.u, FOOT, 1), near = Math.max(0, 1-Math.abs(at.u-r.w*MID)/(r.w*.13));
    const axes: readonly [V3, V3, V3] = [[at.ny, -at.nx, 0], [at.nx, at.ny, 0], [0, 0, 1]];
    r.turned([x, at.up-FOOT, z+4], axes, [wide/2-.6, long/2, 8], STONE[seed%3]!, "rock", Math.round(-6+5*near)-seed%2, seed);
  }
}
/** The block it stands on at the right; the left one is out of sight. */
function foot(r: Raster) {
  const { x, z } = groundAt(r, r.w*(MID+HALF)-6, FOOT-2, 1);
  r.box(x, 0, z, 34, 7, 14, I.stone, "rock", -7, 1);
  r.box(x+3, 7, z+1, 28, 7, 12, I.greyHair, "rock", -7, 2);
}
/** What it carries: courses of dark stone up to the roof, open over the gap. */
function wall(r: Raster) {
  const H = 9;
  for (let row = 0; FOOT+row*H < r.h+30; row++) for (let u = -20-(row%2)*11, i = 0; u < r.w+16; i++) {
    const seed = noise(i, row, 42), w = 18+seed%7, mid = u+w/2, up = FOOT+row*H;
    const f = (mid-r.w*MID)/(r.w*HALF), inside = Math.abs(f) < 1 && up < FOOT+(crown(r)-FOOT+4)*Math.sqrt(1-f*f)+thick(r)*.4;
    if (!inside && Math.abs(mid-r.w*MID) > GAP+w/2-2) {
      const { x, z } = groundAt(r, u, FOOT, 1);
      r.box(x, row*H, z+8-seed%3, w, H, 9, seed%4 === 0 ? I.slateDeep : I.basalt, "rock", -5+seed%2, seed);
    }
    u += w;
  }
}
/** The tongs on their chain, open. */
function tongs(r: Raster) {
  const u = r.w*MID, low = crown(r)-16, { x, z } = groundAt(r, u, FOOT-6, 1), y = low-FOOT+6, iron = I.peat;
  for (let v = y+14; v < r.h+30; v += 3) r.box(x-(v%2), v, z, 2, 2, 1+(v%2), iron, "steel", -5);
  for (const s of [-1, 1]) for (const [a, v, n] of [[1, 9, 5], [3, 6, 4], [5, 2, 5], [4, -1, 3]] as const) r.box(x+(s > 0 ? a-1 : -a-1), y+v, z, 2, n, 2, iron, "steel", -5);
  r.box(x-3, y+12, z, 6, 2, 2, iron, "steel", -4);
}
