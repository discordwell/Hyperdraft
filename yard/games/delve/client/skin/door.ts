// What the map's signs are made of, in the blocks of its rock: the doorway of pit timber a way she can take stands in, the
// plank that has the act's name, and the shelves a list of her cards stands on. As asked (2026-12-23), a door in place of an orange square, on one condition: "somebody who
// has never seen the game finds the ways she can take at least as fast as today's orange squares. So the light in the doorway
// is as bright as today's glow".

import { INK as I, tone } from "../skin.tsx";
import { lampPost } from "./land.ts";
import { Raster, cached, noise } from "./voxels.ts";

const url = (r: Raster): string => `url("data:image/svg+xml,${encodeURIComponent(r.svg({ w: r.w, h: r.h }))}")`;

/** How thick its props are, how high its lintel, how far its lamp stands out over that, and how deep its timber is, in cells. */
const TIMBER = { prop: 5, lintel: 6, over: 6, deep: 3 } as const;
/** How far the doorway's picture stands past what it is open for, on each side, in cells. */
export const PAST = { left: TIMBER.prop + 1, right: TIMBER.prop + TIMBER.deep, top: TIMBER.lintel + TIMBER.over, bottom: 1 } as const;

/** The light in it: a lamp's, brightest where it falls on the props and the sill, and dark in the middle, for a sign to stand on. */
const LIT = [I.flame, I.flame, tone(I.amber, 2), I.amber, tone(I.amber, -3), tone(I.amber, -6)];

/** A doorway open `w` by `h` cells, with a lamp at its corner. */
export const doorway = cached(8, (key: string): string => {
  const [w, h] = key.split(":").map(Number) as [number, number], { prop, lintel, deep } = TIMBER;
  const r = new Raster(PAST.left + w + PAST.right, PAST.bottom + h + PAST.top), x0 = PAST.left, sill = PAST.bottom;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const in_ = Math.min(x, w - 1 - x, y, h - 1 - y);
      r.fill(x0 + x, sill + y, 1, 1, LIT[Math.max(0, Math.floor(in_ + (noise(x >> 1, y >> 1, 5) % 3) / 2 - 0.5))] ?? tone(I.bark, -7));
    }
  r.box(0, 0, 0, w + 2 * prop + 2, 1, deep, I.wood, "bed", -5, 5);
  r.box(1, 0, 0, prop, h + sill, deep, I.wood, "grain", 0, 1);
  r.box(x0 + w, 0, 0, prop, h + sill, deep, I.wood, "grain", -2, 2);
  r.box(0, h + sill, -1, w + 2 * prop + 2, lintel - 1, deep + 1, I.wood, "bed", 1, 3);
  lampPost(r, 4, h - 6, -4, 1);
  return url(r);
});

/** The plank with the act's name on it, `h` cells high: as long as any name (what is too long is cut), and its sawn end. */
const LONG = 460;
export const plank = cached(4, (key: string): { readonly of: string; readonly end: string } => {
  const h = Number(key), r = new Raster(LONG, h), end = new Raster(5, h), boards = h > 24 ? 2 : 1, each = Math.floor((h - 1) / boards);
  for (const p of [r, end]) p.fill(0, 0, p.w, h, tone(I.oak, -7));
  for (let k = 0; k < boards; k++) {
    const y = h - (k + 1) * each, high = each - (k === boards - 1 ? 0 : 1);
    r.box(1, y, 0, LONG, high - 1, 1, I.oak, "bed", -k, k + 5);
    r.fill(1, y + high - 1, LONG, 1, tone(I.oak, 3));
    end.fill(0, y, 4, high, tone(I.oak, 1 - k));
    end.fill(0, y, 1, high, tone(I.oak, -4));
    end.fill(1, y + high - 1, 3, 1, tone(I.oak, 4));
  }
  return { of: url(r), end: url(end) };
});

/** What it is held by: two posts in the grass, two ropes, two chains; one of them, `h` cells long. */
export const holds = cached(8, (key: string): Raster => {
  const [by, long] = key.split(":") as ["post" | "rope" | "chain", string], h = Number(long), r = new Raster(7, h);
  if (by === "post") r.box(0, 0, 0, 5, h - 1, 3, I.wood, "grain", -2, 1);
  else if (by === "rope") r.box(2, 0, 0, 2, h, 1, I.ash, "weave", 0, 1);
  else for (let y = 0; y < h; y += 4) { r.box(1, y, 0, 4, 3, 1, I.iron, "steel", 0, y); r.fill(2, y + 1, 2, 1, I.coal); }
  return r;
});

/** A shelf seen from the front, which goes on for as long as it is needed: the light on its top, its face, the shade under it. */
export const shelf = cached(1, (): string => {
  const r = new Raster(64, 4);
  r.box(-2, 1, 0, 70, 2, 1, I.wood, "grain", -1, 4);
  r.fill(0, 3, 64, 1, tone(I.wood, 3));
  r.fill(0, 0, 64, 1, tone(I.oak, -5));
  return url(r);
});
