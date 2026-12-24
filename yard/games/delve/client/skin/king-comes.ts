// The King as the maps show him: behind his men, in the house that walks, or in gold (content/act3/ways.ts; 2026-12-24, as
// asked: "a small picture of him"). On every map of the run he stands small at the foot of the rock's layers (king-sign.tsx),
// and on his own act's also in his hall. The house is the rose one with the round window (places/rose.ts); he looks out of it.

import type { KingsWay } from "../../content/act3/ways.ts";
import { GROUND, INK as I, tone } from "../skin.tsx";
import { onGrid } from "./cast.ts";
import { darker, hollowed, lightOf, stamp } from "./cut.ts";
import type { Boxes } from "./places/rose.ts";
import { HOUSE, ROSE, rose } from "./places/rose.ts";
import { Raster, cached } from "./voxels.ts";

const [KING, MINER] = ["stowe", "hallminer"] as const;

/** Every ink of his as gold: as light as it was, and no darker than old brass. */
const gilt = (ink: string): string => tone(I.gold, Math.round(lightOf(ink) * 11) - 8);

/** A figure on `r`, the middle of his foot at `x`, no taller than `h` nor wider than `w`. */
function stands(r: Raster, art: string, x: number, h: number, w: number, as: (ink: string) => string = (ink) => ink) {
  let pic = onGrid(art, "idle", h);
  if (pic.w > w) pic = onGrid(art, "idle", Math.max(8, Math.floor((h * w) / pic.w)));
  stamp(r, pic, x - pic.w / 2, 0, as);
}

/** How high the house's floor is over the ground, on its legs, and how much of its picture is over its ridge, before its wall and behind it. */
const LEGS = 19, OVER = 7, EAVES = 4, BACK = 14;
const WALKS = { w: EAVES + HOUSE.w + BACK, h: LEGS + HOUSE.wall + HOUSE.gable + OVER } as const;
/** The round window here is larger than the house's own, so that his head is known in it: its middle on the front, and how far its frame and its pane reach. */
const PANE = { x: 23, y: 27, frame: 10.5, glass: 8.5 } as const;

/** A stage on which all is painted `by` times as large, each thing in whole cells and none gone. */
function scaled(r: Raster, by: number): Boxes {
  const cells = (from: number, long: number): readonly [number, number] => [Math.round(from * by), Math.max(1, Math.round((from + long) * by) - Math.round(from * by))];
  return { box: (x, y, z, w, h, d, ...ink) => {
    const [a, wide] = cells(x, w), [b, high] = cells(y, h);
    r.box(a, b, z * by, wide, high, d * by, ...ink);
  } };
}

/** The house, one foot before the other, and his crowned head in the round window. */
function walks(by: number): Raster {
  const r = new Raster(Math.floor(WALKS.w * by), Math.floor(WALKS.h * by)), on = scaled(r, by), x = EAVES;
  for (const [at, up, light] of [[31, 5, -3], [9, 0, 0]] as const) {
    on.box(x + at, up + 4, 2, 7, LEGS - up - 4, 8, I.oak, "grain", light - 1, at);
    on.box(x + at - 5, up, -2, 16, 5, 14, I.stone, "rock", light, at);
  }
  rose(on, [x, LEGS, 0]);
  const a = Math.round((x + PANE.x) * by), b = Math.round((LEGS + PANE.y) * by), frame = Math.max(5.5, PANE.frame * by), glass = frame - Math.max(1, 2 * by), reach = Math.ceil(frame);
  const off = (px: number, py: number): number => Math.hypot(px - a, py - b);
  for (let py = b - reach; py <= b + reach; py++) for (let px = a - reach; px <= a + reach; px++) if (off(px, py) < frame) r.fill(px, py, 1, 1, off(px, py) < glass ? tone(I.lamp, -5) : ROSE.frame);
  // His crown stands over the frame.
  const him = onGrid(KING, "idle", Math.round(4.2 * frame));
  stamp(r, him, a - him.w * 0.44, b - him.h * 0.68, (ink, px, py) => (off(px, py) < glass || (py > b && Math.abs(px - a) < frame) ? ink : null));
  return r;
}

/** He as he comes this time, in at most `w` by `h` cells, his foot on the picture's. */
export function kingPicture(way: KingsWay, w: number, h: number): Raster {
  if (way === "house") return walks(Math.min(1, w / WALKS.w, h / WALKS.h));
  const r = new Raster(Math.floor(way === "men" ? w : Math.min(w, h * 1.1)), Math.floor(h)), mid = r.w / 2;
  if (way === "men") {
    for (const side of [-1, 1]) stands(r, MINER, mid + side * Math.min(r.w * 0.34, r.h * 0.42), Math.round(r.h * 0.56), r.w * 0.4, darker(1));
    stands(r, KING, mid, r.h, r.w * 0.76);
  } else stands(r, KING, mid, r.h, r.w, gilt);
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
