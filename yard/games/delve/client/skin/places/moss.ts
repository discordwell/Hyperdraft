// Glow Moss: a wall furred with it. The front of the house leaned here for so long that the moss grew all round it; where it
// stood the rock is bare, but for what came in by its door and its two windows.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { glow, shine } from "./light.ts";
import { HOUSE, ROUND } from "./rose.ts";

/** The middle of the bare place, in shares of the stage. */
const AT = .325;
const ROCK = tone(GROUND.salt.far, -3);

/** Where the front stood on a stage: its left edge and its foot, in cells of the stage. */
const stood = (r: Pick<Raster, "w" | "h">) => ({ left: Math.round(r.w*AT-HOUSE.w/2), foot: Math.round(37+(r.h-75)*.35) });
/** Whether a cell of the front, told from its lowest left corner, was wall; its door and its windows were not. */
function bare(a: number, b: number): boolean {
  const { w, wall, gable } = HOUSE, in_ = Math.max(0, b-wall);
  if (a < in_ || a >= w-in_ || b < 0 || b >= wall+gable) return false;
  const c = a-ROUND.x-5, d = b-ROUND.y-5;
  if (c*c+d*d < 22) return c === 0 || d === 0;
  if (a >= 6 && a < 13 && b >= 8 && b < 15) return a === 9;
  return !(a >= w-16 && a < w-7 && b < 15);
}
/** How far a cell beside the front is from it, in cells, about. */
function beside(a: number, b: number): number {
  const { w, wall, gable } = HOUSE, across = Math.max(0, Math.abs(a-w/2)-w/2, (Math.abs(a-w/2)+b-wall-w/2)*.7);
  return Math.max(across, b-wall-gable);
}

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  for (let a = -12; a <= r.w+12; a += 12) {
    const { x, z } = groundAt(r, a, 0, 2);
    for (let y = 0; y < r.h+16; y += 24) { const own = noise(a, y, 9); r.box(x, y, z+4, 16, 24, 14, ROCK, "rock", -1-own%2-(y > 40 ? 1 : 0), own); }
  }
  r.layer();
  const { left, foot } = stood(r);
  // The front stood square to the paving, so its foot falls to the right by one in four, as the house's does.
  const told = (a: number, up: number) => [a-left, up-foot+Math.round((a-left)/4)] as const;
  const pad = (a: number, up: number, w: number, h: number, ink: string, light: number, seed: number) => { const { x, z } = groundAt(r, a, 0, 1), thick = 2+(seed>>>5)%3; r.box(x, up, z-thick+2, w, h, thick, ink, "leaf", light, seed>>>3); };
  for (let up = 24; up < r.h+4; up += 4) for (let a = -4; a < r.w; a += 4) {
    const [m, n] = told(a+2, up+2), off = beside(m, n), seed = noise(a, up, 3);
    if (off < 5 || seed%100 > 128-2.6*off) continue;
    pad(a, up, 4, 4, off < 16 ? I.turf : off < 34 ? I.hill : I.pine, Math.round(-2-off/11)-(seed>>>9)%2, seed);
  }
  // Close about the front and in what was open in it, cell by cell in the front's own plane, and brightest there.
  r.layer();
  const { x, z } = groundAt(r, left, 0, 1);
  for (let m = -8; m < HOUSE.w+8; m++) for (let n = -16, from = NaN; n <= HOUSE.wall+HOUSE.gable+6; n++) {
    const off = beside(m, n), grows = n < HOUSE.wall+HOUSE.gable+6 && off < 6 && !bare(m, n);
    if (grows && Number.isNaN(from)) from = n;
    if (Number.isNaN(from) || (grows && n-from < 5)) continue;
    const near = beside(m, from), inside = near === 0 && from >= 0, own = noise(m>>1, from, 4)%8, thick = inside ? 1 : 2+own%3;
    r.box(x+m, foot+from, z-thick, 1, n-from, thick, near < 3 ? I.turfLit : I.turf, "leaf", (near < 3 ? -2 : -1)-own%2, own);
    from = grows ? n : NaN;
  }
  // It drips where it hangs over the door.
  const { w } = HOUSE;
  r.stirs({ what: "falls", ink: tone(I.drip, -3), drop: true }, left+w-14, FAR, 3, foot+15-(w-13)/4-FAR);
}

export const moss: PlaceArt = {
  behind,
  paving: () => GROUND.salt.top,
  light: (r) => { const { left, foot } = stood(r), lit = glow([left+HOUSE.w/2, foot-8], 74, 2.4), about = glow([left+HOUSE.w/2, foot+18], 58, 1.1); shine(r, I.turfLit, (x, up) => (up < foot-2 ? .32*lit(x, up) : .2*about(x, up))); },
};
