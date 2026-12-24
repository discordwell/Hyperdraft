// Shell and Climber: the arch where everything is hauled up by ropes. The shutters of the house hang there, and one rope is cut.

import { GROUND, INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease, level } from "./level.ts";
import { shine } from "./light.ts";
import { rope } from "./rig.ts";
import { ROSE } from "./rose.ts";

/** The arch's middle and half its width, in shares of the stage. */
const AT = .335, HALF = .175;

function behind(r: Raster) {
  level(r, 0, r.h, tone(I.rose, -5), (x) => -1-3*ease(x, .3, .5), 40, 7);
  shine(r, tone(I.rose, 3), (x, up) => .95*(1-ease(x/r.w, .16, .46))*Math.min(1, 1.2-up/r.h*.5), 5);
  r.layer();
  for (let a = -12; a <= r.w+12; a += 12) {
    const { x, z } = groundAt(r, a, 0, 2), k = Math.abs((a+6)/r.w-AT)/HALF, seed = noise(a, 73), under = k < 1 ? 34+(r.h-48)*Math.sqrt(1-k*k) : 0;
    for (let y = 0; y < r.h+16; y += 14) if (y+14 > under) { const foot = Math.max(y, Math.round(under)); r.box(x, foot, z, 16, y+14-foot, 7, k > 1.6 ? tone(GROUND.salt.far, -3) : GROUND.salt.far, "rock", -4-(seed+y/14)%2, seed+y); }
  }
  // The stones of the arch, each cut to its place.
  r.layer();
  for (let i = -8; i <= 8; i++) {
    const q = i*Math.PI/18, u = r.w*(AT+.004)+(r.w*HALF+4)*Math.sin(q), up = 34+(r.h-44)*Math.cos(q), { x, z } = groundAt(r, u, 38, 1), s = Math.sin(q), c = Math.cos(q);
    r.turned([x, up-38, z], [[c, -s, 0], [s, c, 0], [0, 0, 1]], [7.5, 5, 5], I.granite, "rock", -3-(noise(i, 74)%2)-(i > 3 ? 2 : 0), i+9);
  }
  r.layer();
  for (let i = 0; i < 9; i++) {
    const u = r.w*(AT-HALF*.8+i*HALF*.2), cut = i === 5, holds = i === 1 || i === 3 || i === 7, foot = cut ? r.h*.72 : holds ? 58-(i%4)*3 : 40, { x, z } = groundAt(r, u, 38, 1);
    const hung = () => {
      rope(r, [x, foot-38, z], [x, r.h, z], -1-(i%2), 1.3);
      if (cut) for (const s of [-1, 1]) rope(r, [x, foot-38, z], [x+s*2, foot-42, z], 0, 1);
      if (holds) shutter(r, x-5, foot-38-17, z-1, i);
    };
    if (holds) r.moves({ what: "hangs", holds: Math.round((r.h-foot)/2) }, hung); else hung();
  }
}

/** A shutter of the house, hung by its upper corner. */
function shutter(r: Raster, x: number, y: number, z: number, seed: number) {
  r.box(x, y, z, 11, 18, 2, ROSE.door, "grain", 3, seed);
  for (let j = 2; j < 16; j += 3) r.box(x+2, y+j, z-1, 7, 1, 1, ROSE.door, "grain", 7, j);
}

export const ropes: PlaceArt = { behind, paving: (seed) => (seed%4 ? tone(GROUND.salt.top, -1) : I.tile) };
