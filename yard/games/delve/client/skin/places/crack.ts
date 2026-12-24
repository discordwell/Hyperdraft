// The Ravine: a crack from the roof to the floor. The staircase of the house has been laid across it for a bridge, its banister still on.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { ease } from "./level.ts";
import { shine } from "./light.ts";
import { timber } from "./rig.ts";
import { ROSE } from "./rose.ts";

/** Where the crack goes down through the floor's edge, half its width there and at the page's top, and half the length of the staircase, in shares of the stage: it ends before the first foe's number. */
const AT = .3, TOP = .11, FOOT = .06, LONG = .115;
const GLOW = tone(I.rare, 2), UP = 40;

const half = (r: Raster, up: number, side: number) => r.w*(FOOT+(TOP-FOOT)*(up-UP)/(r.h-UP))+(noise(up>>4, side, 80)%5)-2;
const middle = (r: Raster, up: number) => r.w*AT+(up-UP)*.1+2.5*Math.sin(up/11);

function behind(r: Raster) {
  r.fill(0, 0, r.w, r.h, I.coal);
  // Its light comes up out of it, and does not get far.
  shine(r, GLOW, (x, up) => (Math.abs(x-middle(r, up)) < r.w*.17 ? Math.min(1, 1.25*Math.max(0, 1-(up-UP)/((r.h-UP)*.75))) : 0));
  r.layer();
  for (let y = 0; y < r.h+8; y += 8) for (const side of [-1, 1]) {
    const lip = Math.round(middle(r, y+4)+side*half(r, y+4, side));
    // The lip is broken, the wall behind it is not.
    for (let u = lip, n = 0; side < 0 ? u > 0 : u < r.w; n++) {
      const next = side < 0 ? Math.floor((u-1)/30)*30 : Math.ceil((u+1)/30)*30, left = Math.min(u, next), base = Math.floor(left/30)*30, { x, z } = groundAt(r, base, 0, 1), near = n < 2;
      r.box(x+left-base, y, z, Math.abs(next-u)+3, 8, 7, near ? I.tile : tone(I.tile, -3), "rock", (near ? -3 : -5)-noise(base/30, y>>4, 83)%2-Math.round(3*ease(left/r.w, .42, .55)), noise(n, y, 82+side));
      u = next;
    }
  }
  // Both edges catch it, the lower the more.
  shine(r, GLOW, (x, up) => { const off = Math.abs(x-middle(r, up))/half(r, up, x < middle(r, up) ? -1 : 1); return off > 1 && off < 1.5 ? .7*(1.5-off)*2*Math.max(0, 1-(up-UP)/40) : 0; });
  r.stirs({ what: "drifts", many: 9, ink: GLOW, size: 3, each: 3, sways: 3, top: [r.w*.05, r.w*.17], foot: [r.w*.06, r.w*.14], up: true }, r.w*.2, FAR, r.w*.22, r.h*.88-FAR);
}

function stands(r: Raster) {
  const a = groundAt(r, r.w*(AT-LONG), 41, 1), b = groundAt(r, r.w*(AT+LONG), 41, 1), n = 11, to = (t: number, y: number, back: number) => [a.x+(b.x-a.x)*t, y, a.z+(b.z-a.z)*t+back] as const;
  // Its two sides, the treads on edge between them, and along the far side the banister, which has lost one of its bars.
  timber(r, to(0, 5, 11), to(1, 5, 11), 4, ROSE.frame, -4);
  for (let i = 0; i < n; i++) { const [x, , z] = to((i+.5)/n, 0, 0); r.box(x-3, 2, z, 6, 2, 11, I.wood, "grain", -1, i); r.box(x-3, 4, z, 1, 4, 11, I.wood, "grain", 1, i+1); }
  timber(r, to(0, 4, 0), to(1, 4, 0), 4, ROSE.frame, -1);
  for (let i = 0; i <= n; i++) { const [x, , z] = to(i/n, 0, 11); if (i !== 7) r.box(x, 6, z, 1, 11, 1, ROSE.frame, "grain", -1, i); }
  timber(r, to(-.02, 18, 11), to(1.02, 18, 11), 2.6, ROSE.door, 3);
  for (const t of [0, 1]) { const [x, , z] = to(t, 0, 11); r.box(x-2, 2, z-1, 4, 19, 4, ROSE.door, "grain", 2); r.box(x-2, 21, z-1, 4, 3, 4, ROSE.door, "end", 4); }
}

export const crack: PlaceArt = { behind, stands, paving: (seed) => (seed%4 ? tone(I.tile, -2) : tone(I.wine, 1)) };
