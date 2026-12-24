// The Geode: the road the houses go by, where it goes on into the rock. The roof has come down over it, and light falls in
// there; what came down has rolled on and lies in the way. The front door of the house has got as far as this.
// 2026-12-24, as asked: the stone lies in the way and nobody has put it there, so no ring, no altar and no light is on it.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { beam, shine } from "./light.ts";
import { rope, timber } from "./rig.ts";
import { ROSE, leaning } from "./rose.ts";

/** The way on, behind where a foe that comes alone stands: its middle and half its width, in shares of the stage. It is little wider than the stone in it. */
const WAY = .643, HALF = .108;
/** Where the roof came down, half as wide as it is there, and where the door stands under it. */
const FELL = .385, WIDE = .075, DOOR = .345;
const ROCK = I.bark, DAY = I.ash;

const sides = (r: Raster) => [r.w*(WAY-HALF), r.w*(WAY+HALF)] as const;
/** The foot of the beam over the way on, up from the stage's foot. */
const beamAt = (r: Raster) => r.h-13;
/** How far down the roof is gone at a cell across. */
const gone = (r: Raster, x: number): number => { const off = Math.abs(x/r.w-FELL)/WIDE; return off >= 1 ? 0 : (r.h-FAR)*.34*(1-off**3)+noise(x>>3, 5, 91)%6-3; };

function behind(r: Raster) {
  const [left, right] = sides(r), foot = beamAt(r);
  r.fill(0, 0, r.w, r.h, tone(ROCK, -7));
  r.fill(Math.round(left), 0, Math.round(right-left), foot+4, tone(I.coal, -4));
  // Frames of timber, one behind the other, each less seen than the one before it.
  for (const k of [3, 2, 1]) {
    r.layer();
    const a = groundAt(r, left, FAR, 1), b = groundAt(r, right-6, FAR, 1), deep = 24*k;
    for (const p of [a, b]) r.box(p.x, 0, p.z+deep, 6, foot-FAR+3, 5, I.oak, "grain", -4-2*k, k);
    timber(r, [a.x-2, foot-FAR+5, a.z+deep+2], [b.x+8, foot-FAR+5, b.z+deep+2], 6, I.oak, -4-2*k);
  }
  // Where the roof is gone it is day.
  r.fill(Math.round(r.w*(FELL-WIDE)), Math.round(r.h-(r.h-FAR)*.5), Math.round(2*r.w*WIDE), r.h, tone(DAY, -1));
  r.layer();
  for (let row = 0; row*8 < r.h+14; row++) for (let a = -32+(row%2)*8; a <= r.w+16; a += 16) for (const half of [0, 8]) {
    const mid = a+half+4, { x, z } = groundAt(r, a, 0, 2), up = row*8+4-half/4, over = mid > left-5 && mid < right && up < foot+4;
    if (over || up > r.h-gone(r, mid)) continue;
    const seed = noise(a>>4, row, 90), edge = gone(r, mid) > 0 && up+8 > r.h-gone(r, mid);
    r.box(x+half, row*8, z+8, 8.5, 8, 9, ROCK, "rock", (edge ? -1 : -4)-seed%2-Math.round(3*ease(mid/r.w, .42, .55)), seed);
  }
  r.stirs({ what: "drifts", many: 9, ink: DAY, size: 2, each: 3, sways: 2, top: [r.w*.035, r.w*.115], foot: [r.w*.02, r.w*.12] }, r.w*(FELL-.085), FAR, r.w*.14, (r.h-FAR)*.64);
}

/** Two rows of planks for what is dragged over them, from the page's left side into the way on. */
function tracks(r: Raster) {
  const to = r.w*(WAY+.02);
  for (let u = -6, i = 0; u < to; u += 11, i++) {
    const { x, z } = groundAt(r, u, 29+9*ease(u/r.w, .1, WAY), 1), dim = Math.round(2*ease(u/r.w, .42, .55));
    // One is gone, and one has slid.
    if (i%13 === 7) continue;
    r.box(x, 0, z-7+(i%7 === 3 ? 2 : 0), 5, 1, 15, I.oak, "grain", -2-noise(i, 3, 92)%2-dim, i);
  }
}

/** The front door in its frame, roped upright on a sledge, its rope let fall toward the stone. */
function door(r: Raster) {
  const { x, z } = groundAt(r, r.w*DOOR, 34, 1), on = leaning(r, [x, 5], 6);
  for (const back of [0, 9]) {
    timber(r, [x-15, 1.5, z+back], [x+15, 1.5, z+back], 2.5, I.oak, -1);
    timber(r, [x+14, 1.5, z+back], [x+20, 6, z+back], 2.5, I.oak, 0);
  }
  r.box(x-12, 4, z, 23, 1.5, 10, I.wood, "grain", -1);
  on.box(x-6, 5.5, z+3, 11, 17, 2, ROSE.frame, "bed", 0);
  on.box(x-5, 5.5, z+2.5, 9, 15, 1, ROSE.door, "grain", 1);
  on.box(x+2, 12.5, z+2, 1, 2, 1, I.brass, "steel");
  for (const a of [-1, 1]) rope(r, [x+a*13, 4, z+5], [x+a*4, 18, z+5], -2, 1);
  const way = [[20, 6, 0], [27, 1, -1], [36, 1, 3], [45, 1, 1], [55, 1, 6]] as const;
  for (const [i, [a, y, c]] of way.entries()) { const next = way[i+1]; if (next !== undefined) rope(r, [x+a, y, z+4+c], [x+next[0], next[1], z+4+next[2]], -3, 1); }
}

function stands(r: Raster) {
  const [left, right] = sides(r), foot = beamAt(r)-FAR, a = groundAt(r, left-6, FAR, 1), b = groundAt(r, right-2, FAR, 1);
  tracks(r);
  for (const p of [a, b]) r.box(p.x, 0, p.z, 8, foot+2, 7, I.oak, "grain", -3, p.x);
  timber(r, [a.x-5, foot+6, a.z+3], [b.x+13, foot+6, b.z+3], 9, I.oak, -2);
  // What came down with it.
  for (const [u, up, w, h] of [[.425, 37, 13, 8], [.455, 35, 8, 5], [.405, 38, 9, 12], [.44, 31, 5, 3], [.475, 38, 11, 6], [.3, 38, 9, 6], [.415, 29, 4, 3]] as const) { const p = groundAt(r, r.w*u, up, 1); r.box(p.x-w/2, 0, p.z, w, h, Math.round(w*.8), I.granite, "rock", -2-Math.round(3*ease(u, .42, .5)), w); }
  door(r);
}

const light = (r: Raster) => { const falls = beam([r.w*FELL, r.h+10], [r.w*(DOOR+.01), 20], [r.w*.13, r.w*.2], .45); shine(r, DAY, (x, up) => .5*falls(x, up)); };

export const road: PlaceArt = { behind, stands, light, paving: (seed) => tone(seed%4 ? ROCK : I.oak, seed%4 ? -1 : -3) };
