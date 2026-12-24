// The Mason: his yard. The gable of the house stands half cut into blocks, the rest is stacked; the round window leans by itself.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { beam, shine } from "./light.ts";
import { HOUSE, leaning, ROSE, round, square } from "./rose.ts";

const AT = .3, UP = 39, BLOCK = 10;

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  for (let a = -12; a <= r.w+12; a += 12) {
    const { x, z } = groundAt(r, a, 0, 2), dim = Math.round(3*ease(a/r.w, .4, .55));
    for (let y = 0, k = 0; y < r.h+16; y += 20, k++) r.box(x, y, z+20, 16, 20, 12, tone(I.basalt, -1), "rock", -3-noise(a>>5, k, 88)%2-dim, noise(a, y));
  }
  r.layer();
  const { x, z } = groundAt(r, r.w*AT-HOUSE.w/2, UP+HOUSE.w/8, 1), tall = Math.min(HOUSE.wall+HOUSE.gable, r.h-UP-6);
  // What still stands of the front: its left half with the slope of the gable, cut down in steps to the right.
  for (let row = 0; row*BLOCK/2 < tall; row++) {
    const y = row*BLOCK/2, slope = Math.max(0, y-HOUSE.wall), to = HOUSE.w-6-Math.floor(row*1.05)*4-(row%2)*2;
    for (let a = slope-(row%2)*BLOCK/2; a < to; a += BLOCK) { const from = Math.max(slope, a), wide = Math.min(a+BLOCK, to)-from; if (wide > 1) r.box(x+from, y, z, wide, BLOCK/2, 9, ROSE.wall, "bed", -((row+(a>>3))%2), row); }
  }
  square(r, [x+5, 7, z-1], 9, 9, 0);
  // Cut to one size, in stacks that go off to the right.
  for (let s = 0; s < 9; s++) {
    const at = groundAt(r, r.w*(AT+.115)+s*27, UP+3, 1), many = [4, 3, 5, 3, 3, 4, 3, 5, 4][s]!, dim = Math.round(5*ease(s/9, 0, .35))+1;
    for (let k = 0; k < many; k++) for (const c of [0, 11]) r.box(at.x+c+(k%2), k*7, at.z, 10.5, 6.5, 12, noise(s, k*3+c, 89)%5 ? ROSE.wall : ROSE.frame, "bed", -1-dim-(k+c)%2, s+k);
  }
  const lit = beam([r.w*(AT+.02), r.h+20], [r.w*(AT+.02), 20], [70, 130], .35);
  shine(r, I.rime, (a, up) => .5*lit(a, up));
  // What was cut out of it is in the air yet.
  r.stirs({ what: "drifts", many: 11, ink: tone(I.rime, -3), size: 2, each: 4, sways: 2, top: [r.w*.05, r.w*.17], foot: [r.w*.02, r.w*.2] }, r.w*.21, FAR, r.w*.21, r.h-FAR);
}

function stands(r: Raster) {
  const { x, z } = groundAt(r, r.w*.362, 31, 1);
  round(leaning(r, [x, 0], -14), [x, 1, z], 2, I.deep);
  r.box(x+3, 0, z+3, 9, 8, 7, ROSE.wall, "bed", 0, 5);
}

export const masons: PlaceArt = {
  behind, stands,
  paving: (seed) => (seed%4 ? GROUND.salt.top : I.stone),
  light: (r) => shine(r, I.rime, (x, up) => (up < 40 ? .34*Math.max(0, 1-Math.hypot((x-r.w*.33)/60, (up-30)/15)) : 0)),
};
