// The Shield-bearer (delve_fight_19): "The King's table tops. She has put legs on one." The hall where they hang, each as he
// carries them, round and as wide as a cart; and the pale place on the wall where his own one hung.

import { INK as I, tone } from "../../skin.tsx";
import { FAR, groundAt } from "../land.ts";
import { noise, type Raster } from "../voxels.ts";
import type { PlaceArt } from "./index.ts";
import { beam, shine } from "./light.ts";

const FOOT = 43;
/** The middles of the round tops across the stage, how far up from the wall's foot, how wide, and of what: the second is the pale place. */
const TOPS = [{ at: .1, up: .5, wide: .56, of: I.oak }, { at: .335, up: .52, wide: .6, of: null }, { at: .53, up: .56, wide: .62, of: I.furDeep }, { at: .72, up: .47, wide: .58, of: I.oak }, { at: .91, up: .55, wide: .6, of: I.bark }] as const;
const FLOOR = [tone(I.granite, 0), tone(I.slate, -4), tone(I.granite, -1)] as const;

export const shields: PlaceArt = {
  paving: seed => FLOOR[seed%4 === 0 ? 1 : seed%3 === 0 ? 2 : 0]!,
  behind(r) {
    r.fill(0, 0, r.w, r.h, I.coal);
    wall(r);
    r.layer();
    for (const [i, { at, up, wide, of }] of TOPS.entries()) {
      const d = Math.round((r.h-FOOT)*1.35*wide+8), u = r.w*at, mid = Math.round((r.h-FOOT)*up);
      if (of === null) { pale(r, u, mid, d); continue; }
      disc(r, u-7, mid-2, d, 1, I.coal, -1, i);
      top(r, u, mid, d, of, i);
    }
  },
  light(r) {
    shine(r, I.bluesilver, (x, up) => .3*beam([r.w+30, r.h*.8], [r.w*.1, r.h*.62], [90, 60], .75)(x, up)*(x > r.w*.42 ? .35 : 1));
    r.stirs({ what: "drifts", many: 9, ink: tone(I.mist, -1), size: 2, each: 4, sways: 3, top: [r.w*.06, r.w*.18], foot: [r.w*.02, r.w*.17] }, r.w*.235, FAR, r.w*.18, r.h*.94-FAR);
  },
};

function wall(r: Raster) {
  for (let row = 0; row < 7; row++) for (let u = -24-(row%2)*12, i = 0; u < r.w+10; u += 25, i++) {
    const { x, z } = groundAt(r, u, FOOT, 1), seed = noise(i, row, 101);
    r.box(x, row*11-14, z, 25, 11, 6, I.granite, "bed", -6-seed%2, seed);
  }
}
/** A round of boards on the wall, `d` across, so far out from it. */
function disc(r: Raster, u: number, mid: number, d: number, out: number, ink: string, light: number, seed: number) {
  const H = 2;
  for (let y = -d/2; y < d/2; y += H) {
    const w = Math.round(Math.sqrt(d*d/4-(y+H/2)**2)), { x, z } = groundAt(r, u, FOOT, 1);
    r.box(x-w, mid+y, z-out, 2*w, H, out, ink, "hide", light, seed);
  }
}
/** A table's top: its rim of iron, its boards, and the two battens the legs were on. */
function top(r: Raster, u: number, mid: number, d: number, of: string, i: number) {
  const { x, z } = groundAt(r, u, FOOT, 1), light = -3;
  disc(r, u, mid, d, 4, I.granite, light, i);
  disc(r, u, mid, d-5, 5, of, light, i);
  for (let a = -d/2+9; a < d/2-4; a += 8) { const h = Math.sqrt((d/2-3)**2-a*a); r.box(x+a, mid-h, z-5.5, 1, 2*h, 1, of, "grain", light-3, a); }
  for (const a of [-d/5, d/5]) { const w = Math.sqrt((d/2-5)**2-a*a); r.box(x-w, mid+a-2, z-7, 2*w, 4, 2, of, "grain", light+1, i); }
}
/** Where one hung for a long time: the same stones, paler, with the dirt in a ring about them. The print of its boards and of its two battens is on them, where the others have theirs, and the hook is in the wall yet. */
function pale(r: Raster, u: number, mid: number, d: number) {
  const out = (x: number, up: number) => Math.hypot(x-u, level(x, up))-d/2, level = (x: number, up: number) => up-FOOT-mid+(x-u)/4;
  const batten = (x: number, up: number) => Math.abs(Math.abs(level(x, up))-d/5) < 2.5 && out(x, up) < -5;
  shine(r, I.slateLight, (x, up) => { const o = out(x, up); return o >= 0 ? 0 : o > -3 ? .2 : batten(x, up) ? .12 : (Math.round(x-u)+400)%8 === 0 ? .28 : .42; });
  shine(r, I.coal, (x, up) => { const o = out(x, up); return o >= 0 && o < 4 ? .6-.1*o : 0; });
  const { x, z } = groundAt(r, u, FOOT, 1);
  r.box(x-2, mid+d/2-9, z-6, 4, 3, 6, I.peat, "steel", -2);
  r.box(x-2, mid+d/2-6, z-6, 4, 4, 2, I.peat, "steel", -2);
}
