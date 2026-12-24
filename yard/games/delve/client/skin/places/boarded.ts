// Bad Air: a gallery with no way on, where the air stands still. Its end is boarded up, and before the boards hangs the cage
// that a miner takes down with him, its door open and nobody in it (2026-12-24, as asked). It does not swing: no air moves.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster, type V3 } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { glow, shine } from "./light.ts";
import { timber } from "./rig.ts";

/** The gallery's end: its middle, where the cage hangs, and half its width, in shares of the stage. */
const END = .4, HALF = .115;
const COAL = tone(I.soot, 1);
/** The foot of the logs that hold the roof up, up from the stage's foot. */
const roof = (r: Raster) => r.h-8;

/** A point at the back of the floor, so far across the stage and so far up it, `back` cells behind that. */
const at = (r: Raster, u: number, up: number, back = 0): V3 => { const { x, z } = groundAt(r, u, FAR, 1); return [x, up-FAR, z+back]; };
/** A board from `a` to `b`, `high` cells of it to be seen. */
function board(r: Raster, a: V3, b: V3, high: number, ink: string, light: number, seed: number) {
  const way = [b[0]-a[0], b[1]-a[1], b[2]-a[2]] as const, long = Math.hypot(...way), x: V3 = [way[0]/long, way[1]/long, way[2]/long], flat = Math.hypot(x[0], x[2]);
  const y: V3 = [-x[1]*x[0]/flat, flat, -x[1]*x[2]/flat], z: V3 = [-x[2]/flat, 0, x[0]/flat];
  r.turned([(a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2], [x, y, z], [long/2, high/2, 1], ink, "grain", light, seed);
}

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  const [left, right] = [r.w*(END-HALF), r.w*(END+HALF)], dim = (u: number) => Math.round(2*ease(u/r.w, .45, .6));
  // Coal, in low wide beds.
  for (let row = 0; row*7 < r.h+12; row++) for (let a = -36+(row%3)*8; a <= r.w+24; a += 24) {
    const { x, z } = groundAt(r, a, 0, 1), seed = noise(a>>3, row, 141);
    for (const half of [0, 12]) r.box(x+half, row*7-half/4, z+8+seed%4, 12.5, 7, 9, COAL, seed%5 ? "rock" : "steel", -2-seed%2-dim(a), seed+half);
  }
  // The end of it is dark, and what is before it is not.
  r.layer();
  r.fill(Math.round(left), 0, Math.round(right-left), r.h, I.coal);
  const top = roof(r);
  // The logs over the roof, by their ends.
  for (let u = -4, i = 0; u < r.w+8; u += 9, i++) { const [x, , z] = at(r, u, FAR, 2); r.box(x, top-FAR-noise(i, 3, 143)%2, z, 9, 9, 6, I.oak, "end", -5-noise(i, 4, 143)%2-dim(u), i); }
  for (const [i, u] of [.04, END-HALF, END+HALF, .77, .885].entries()) {
    const [x, , z] = at(r, r.w*u, FAR);
    r.box(x-3, 0, z-3, 7, top-FAR-3, 6, I.wood, "grain", -3-dim(r.w*u), i);
    if (i !== 1 && i !== 2) r.box(x-8, top-FAR-4, z-4, 17, 5, 8, I.wood, "grain", -4-dim(r.w*u), i);
  }
  // One log over the end, which has begun to break, and the boards nailed on across both its props.
  const mid = at(r, r.w*END+9, top-4, 0);
  timber(r, at(r, left-9, top-1), mid, 7, I.wood, -3, "grain", 1);
  timber(r, mid, at(r, right+9, top-1), 7, I.wood, -4, "grain", 2);
  for (let up = FAR+4, i = 0; up < top-9; up += 8, i++) {
    const seed = noise(i, 7, 142), tilt = seed%3-1;
    board(r, at(r, left-7-seed%7, up+tilt, -5), at(r, right+7+(seed>>4)%7, up-tilt, -5), 6, seed%3 ? I.oak : I.furDeep, -6-seed%2, seed);
    for (const u of [left, right]) { const [x, y, z] = at(r, u, up, -7); r.box(x, y, z, 1, 1, 1, I.iron, "steel", -5); }
  }
}

/**
 * The cage, cell by cell as it is seen: a ring, wires that close over it, and in its front an opening with a perch across it,
 * whose door stands out to the right. `w` is wire, `b` brass, `p` the perch.
 */
const CAGE = [
  "..........bbb",
  "..........b.b",
  "..........bbb",
  "........wwwwwww",
  ".....wwww..w..wwww",
  "...www..w..w..w..www",
  "..ww...w...w...w...ww",
  ".ww...w....w....w...ww",
  "bbbbbbbbbbbbbbbbbbbbbbb",
  "bbbbbbbbbbbbbbbbbbbbbbb",
  "ww..w..w..w..........ww",
  "ww..w..w..w..........wwww",
  "ww..w..w..w..........wwwwww",
  "ww..w..w..w..........ww.wwwww",
  "ww..w..w..w..........ww.w.wwww",
  "ww..w..w..w..........ww.w.w.ww",
  "ww..w..w..w..........ww.w.w.ww",
  "wwppwppwppwppppppppppww.w.w.ww",
  "wwppwppwppwppppppppppww.w.w.ww",
  "ww..w..w..w..........ww.w.w.ww",
  "ww..w..w..w..........ww.w.w.ww",
  "ww..w..w..w..........wwww.w.ww",
  "ww..w..w..w..........wwwwww.ww",
  "bbbbbbbbbbbbbbbbbbbbbbb.wwwwww",
  "bbbbbbbbbbbbbbbbbbbbbbb...wwww",
  "bbbbbbbbbbbbbbbbbbbbbbb",
] as const;
const INKS = { w: I.paperDim, b: I.brass, p: I.oak } as const;

function stands(r: Raster) {
  const foot = Math.round(32+(r.h-75)*.55), left = Math.round(r.w*END)-12, top = foot+CAGE.length;
  r.fill(left+11, top, 1, roof(r)-9-top, tone(I.iron, -3));
  for (const [i, row] of CAGE.entries()) for (const [a, of] of [...row].entries()) if (of !== ".") r.fill(left+a, top-1-i, 1, 1, tone(INKS[of as keyof typeof INKS], (a < 6 ? 1 : a < 21 ? 0 : -2)-(i === 9 || i === CAGE.length-1 ? 4 : 0)));
}

export const boarded: PlaceArt = {
  behind, stands,
  paving: (seed) => tone(I.soot, seed%4 ? 2 : 1),
  light: (r) => {
    const from = [r.w*(END-.06), FAR+6] as const, reach = r.w*.16;
    shine(r, I.gemLight, (x, up) => .4*glow(from, reach, 1.5)(x, up));
    // It burns low, as every light does in such air.
    r.stirs({ what: "dims", most: 2, about: from, reach, flat: 1.5 }, r.w*(END-HALF), FAR, r.w*2*HALF, roof(r)-9-FAR);
  },
};
