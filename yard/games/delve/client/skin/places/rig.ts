// What the houses are carried down with: ropes and timbers laid from one point to another, and wheels.

import { INK as I } from "../../skin.tsx";
import type { Grain, Raster, V3, Wheel } from "../voxels.ts";

const cross = ([a, b, c]: V3, [d, e, f]: V3): V3 => [b*f-c*e, c*d-a*f, a*e-b*d];
const unit = (v: V3): V3 => { const n = Math.hypot(...v); return [v[0]/n, v[1]/n, v[2]/n]; };

/** A timber from `a` to `b`, `thick` cells square. */
export function timber(r: Raster, a: V3, b: V3, thick: number, ink: string = I.oak, light = 0, grain: Grain = "grain", seed = 0) {
  const way: V3 = [b[0]-a[0], b[1]-a[1], b[2]-a[2]], x = unit(way), y = unit(cross(Math.abs(x[2]) > .9 ? [0, 1, 0] : [0, 0, 1], x));
  r.turned([(a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2], [x, y, cross(x, y)], [Math.hypot(...way)/2, thick/2, thick/2], ink, grain, light, seed);
}
export const rope = (r: Raster, a: V3, b: V3, light = 0, thick = 1.2) => timber(r, a, b, thick, I.ash, light);

/** A wheel to walk in, its axle toward us: two rims `deep` apart with the treads between them, and spokes in the near one; `turn`: how far round it stands, in degrees. The timbers it is made of, each to be painted by itself. */
export function timbersOf({ at: [x, y, z], radius, deep, turn }: Wheel): readonly ((r: Raster) => void)[] {
  const parts = 18, all = Array.from({ length: parts }, (_, k) => k), at = (k: number, far: number, c: number): V3 => { const q = (k*360/parts+turn)*Math.PI/180; return [x+Math.cos(q)*far, y+Math.sin(q)*far, z+c]; };
  return [
    ...all.flatMap((k) => [
      (r: Raster) => timber(r, at(k, radius, deep), at(k+1.05, radius, deep), 4, I.oak, -4, "grain", k),
      (r: Raster) => timber(r, at(k+.5, radius-1, 0), at(k+.5, radius-1, deep), 2.4, I.wood, -2, "grain", k),
    ]),
    ...all.map((k) => (r: Raster) => timber(r, at(k, radius, 0), at(k+1.05, radius, 0), 4, k%2 ? I.wood : I.oak, 0, "grain", k)),
    ...[0, 3, 6].map((k) => (r: Raster) => timber(r, at(k, radius-2, 0), at(k+parts/2, radius-2, 0), 3, I.oak, -1, "grain", k)),
    (r) => timber(r, [x, y, z-6], [x, y, z+deep+4], 6, I.wood, 0),
  ];
}
