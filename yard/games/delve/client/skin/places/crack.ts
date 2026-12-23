// The Ravine: a crack from the roof to the floor. The staircase of the house has been laid across it for a bridge, its banister still on.

import { INK as I, tone } from "../../skin.tsx";
import { groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { shine } from "./light.ts";
import { timber } from "./rig.ts";
import { ROSE } from "./rose.ts";

/** Where the crack goes down through the floor's edge, and half its width there and at the page's top, in shares of the stage. */
const AT = .335, TOP = .075, FOOT = .1;
const GLOW = tone(I.rare, 2), UP = 40;

const half = (r: Raster, up: number, side: number) => r.w*(FOOT+(TOP-FOOT)*(up-UP)/(r.h-UP))+(noise(up>>3, side, 80)%7)-3;
const middle = (r: Raster, up: number) => r.w*AT+(up-UP)*.16+5*Math.sin(up/9);

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  // Its light comes up out of it, and does not get far.
  shine(r, GLOW, (x, up) => (Math.abs(x-middle(r, up)) < r.w*.14 ? .95*Math.max(0, 1-(up-UP+6)/32) : 0));
  r.layer();
  for (let y = 0; y < r.h+8; y += 8) for (const side of [-1, 1]) {
    const lip = middle(r, y+4)+side*half(r, y+4, side);
    for (let n = 0; n < 13; n++) {
      const u = side < 0 ? lip-(n+1)*26-3 : lip+n*26, { x, z } = groundAt(r, u, 0, 1), seed = noise(n, y, 82+side), near = n === 0;
      if (u > r.w+12 || u < -44) continue;
      r.box(x, y, z, 27, 8, near ? 14 : 12, near ? I.tile : tone(I.tile, -3), "rock", (near ? -5 : -6)-(noise(n, y>>4, 83)%2)-Math.round(2*ease(u/r.w, .42, .55)), seed);
    }
  }
  // Both edges catch it, the lower the more.
  shine(r, GLOW, (x, up) => { const off = Math.abs(x-middle(r, up))/half(r, up, x < middle(r, up) ? -1 : 1); return off > 1 && off < 1.5 ? .7*(1.5-off)*2*Math.max(0, 1-(up-UP)/40) : 0; });
}

function stands(r: Raster) {
  const a = groundAt(r, r.w*(AT-.135), 41, 1), b = groundAt(r, r.w*(AT+.135), 41, 1), n = 13, to = (t: number, y: number, back: number) => [a.x+(b.x-a.x)*t, y, a.z+(b.z-a.z)*t+back] as const;
  // Its two sides, the treads on edge between them, and the banister along the far side.
  timber(r, to(0, 5, 11), to(1, 5, 11), 4, ROSE.frame, -4);
  for (let i = 0; i < n; i++) { const [x, , z] = to((i+.5)/n, 0, 0); r.box(x-3, 2, z, 6, 2, 11, I.wood, "grain", -1, i); r.box(x-3, 4, z, 1, 4, 11, I.wood, "grain", 1, i+1); }
  timber(r, to(0, 4, 0), to(1, 4, 0), 4, ROSE.frame, -1);
  for (let i = 0; i <= n; i++) { const [x, , z] = to(i/n, 0, 11); if (i !== 8) r.box(x, 6, z, 1, 11, 1, ROSE.frame, "grain", -1, i); }
  timber(r, to(-.02, 18, 11), to(1.02, 18, 11), 2.6, ROSE.door, 3);
  for (const t of [0, 1]) { const [x, , z] = to(t, 0, 11); r.box(x-2, 2, z-1, 4, 19, 4, ROSE.door, "grain", 2); r.box(x-2, 21, z-1, 4, 3, 4, ROSE.door, "end", 4); }
}

export const crack: PlaceArt = { behind, stands, paving: (seed) => (seed%4 ? tone(I.tile, -2) : tone(I.wine, 1)) };
