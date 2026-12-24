// The Stone Hounds (delve_fight_304). Chimneys of forty houses, laid down and stacked like firewood with their black ends to
// the way: the hounds live in them. One of the table legs they were given is gnawed through.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt, onStage } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, shine } from "./light.ts";
import { pick } from "./parts.ts";

const FOOT = 41;
const BRICK = [I.shellDeep, I.furDeep, I.fur, I.granite, I.oak, I.stone] as const;
const FLOOR = [tone(I.pack, -2), tone(I.oak, 0), tone(I.pack, -3)] as const;

export const flues: PlaceArt = {
  paving: seed => FLOOR[seed%4 === 0 ? 1 : seed%3 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.soot);
    pile(r);
  },
  light(r) {
    shine(r, I.moss, (x, up) => .4*beam([-30, r.h*.95], [r.w*.5, 22], [70, 90], .85)(x, up));
    leg(r);
  },
};

/** The pile, row on row, each flue in the hollow between two under it. */
function pile(r: Raster) {
  const S = 25;
  let lip: ReturnType<typeof onStage> | null = null;
  for (let row = 0; row < 4; row++) for (let u = -30+(row%2)*13, i = 0; u < r.w+10; i++) {
    const seed = noise(i, row, 71), w = S+seed%6, { x, z } = groundAt(r, u, FOOT, 1), y = row*(S-3)-6, out = z-(seed>>>4)%7, ink = pick(BRICK, seed), light = -5-(u > r.w*.4 ? 1 : 0)-seed%2, t = 3;
    r.box(x, y, out, w-1, t, 26, ink, "bed", light, seed);
    r.box(x, y+S-3-t, out, w-1, t, 26, ink, "bed", light, seed+1);
    r.box(x, y, out, t, S-3, 26, ink, "bed", light, seed+2);
    r.box(x+w-1-t, y, out, t, S-3, 26, ink, "bed", light, seed+3);
    r.box(x+t, y+t, out+3, w-1-2*t, S-3-2*t, 1, I.soot, "hide", -4, seed);
    // Out of one of them the ash still runs, over the mouths of those below.
    if (row === 2 && u < r.w*.33 && u+w >= r.w*.33) lip = onStage(r, [x+(w>>1), y+t, out]);
    u += w;
  }
  if (lip !== null) r.stirs({ what: "falls", ink: tone(I.ash, -4) }, lip.x-2, FAR, 5, lip.up-FAR);
}

/** A turned leg of a table, as thick as an arm and gnawed through in the middle, and the chips about it. */
function leg(r: Raster) {
  const { x, z } = groundAt(r, r.w*.275, 25, 1);
  let a = x;
  for (const [w, t, ink] of [[13, 10, I.wood], [2, 6, I.wood], [3, 9, I.wood], [2, 6, I.wood], [9, 8, I.wood], [3, 6, I.ash], [3, 3, I.ash], [5, 0, I.ash], [3, 3, I.ash], [3, 6, I.ash], [7, 8, I.wood], [2, 5, I.wood], [3, 8, I.wood], [5, 5, I.wood]] as const) {
    if (t > 0) r.box(a, 0, z-t/2, w, t, t, ink, "hide", ink === I.ash ? 0 : -3, a);
    a += w;
  }
  for (const [b, c] of [[24, -9], [31, -12], [35, -7], [40, -10], [33, 6]] as const) r.box(x+b, 0, z+c, 3, 1, 2, I.ash, "grain", -1);
}
