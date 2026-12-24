// The King as the maps show him: behind his men, in the house that walks, or in gold (content/act3/ways.ts; 2026-12-24, as
// asked: "a small picture of him"). On every map of the run he stands small at the foot of the rock's layers (king-sign.tsx),
// and on his own act's also in his hall. In the house and in gold he is the figure she will meet (walker.ts, gilded.ts).

import type { KingsWay } from "../../content/act3/ways.ts";
import { GROUND, tone } from "../skin.tsx";
import { onGrid } from "./cast.ts";
import { darker, hollowed, stamp } from "./cut.ts";
import { Raster, cached } from "./voxels.ts";

const [KING, MINER] = ["stowe", "hallminer"] as const, ALONE = { house: "kinghouse", gold: "kinggold" } as const;

/** A figure on `r`, the middle of his foot at `x`, no taller than `h` nor wider than `w`. */
function stands(r: Raster, art: string, x: number, h: number, w: number, as: (ink: string) => string = (ink) => ink) {
  let pic = onGrid(art, "idle", h);
  if (pic.w > w) pic = onGrid(art, "idle", Math.max(8, Math.floor((h * w) / pic.w)));
  stamp(r, pic, x - pic.w / 2, 0, as);
}

/** He as he comes this time, in at most `w` by `h` cells, his foot on the picture's. */
export function kingPicture(way: KingsWay, w: number, h: number): Raster {
  const r = new Raster(Math.floor(way === "gold" ? Math.min(w, h * 1.1) : w), Math.floor(h)), mid = r.w / 2;
  if (way !== "men") stands(r, ALONE[way], mid, r.h, r.w);
  else {
    for (const side of [-1, 1]) stands(r, MINER, mid + side * Math.min(r.w * 0.34, r.h * 0.42), Math.round(r.h * 0.56), r.w * 0.4, darker(1));
    stands(r, KING, mid, r.h, r.w * 0.76);
  }
  return r;
}

/** His hollow at the foot of the rock, `way:w:h` in cells: its dark, its sill, and he on it. */
export const kingHollow = cached(6, (name) => {
  const [way, w, h] = name.split(":"), r = new Raster(Number(w), Number(h)), { under, course } = GROUND.hall, seat = { x: 0, y: 0, w: r.w, h: r.h };
  for (let y = 0; y < r.h; y++) for (let x = 0; x < r.w; x++) if (hollowed(seat, x, y)) r.fill(x, y, 1, 1, tone(under, y < 2 ? -3 : -8));
  r.fill(0, 2, r.w, 1, tone(course, -4));
  const pic = kingPicture(way as KingsWay, r.w - 2, r.h - 5);
  stamp(r, pic, (r.w - pic.w) / 2, 3);
  return r;
});
