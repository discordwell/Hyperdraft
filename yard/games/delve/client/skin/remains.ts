// What lies there of one whose fall leaves a picture of its own (the Great Tor comes apart, the Badger is under his own
// earth, the Adder's neck lies round before its head, the Mason lies among his stones, the toad is an empty skin, the King is on his knee without his crown, in the ruin of his house, or
// in his shirt among his gold):
// for the room it was felled in (rock.ts) and the pictures of a run (cut.ts). Any other lies as it fell.

import { lies as adderLies } from "./adder-falls.ts";
import { grave } from "./badger-falls.ts";
import { plain } from "./cast.ts";
import { undone } from "./king-gold.ts";
import { wreck } from "./king-house.ts";
import { kneeling } from "./king.ts";
import { felled } from "./mason.ts";
import { emptied } from "./toad-falls.ts";
import { APART, remains } from "./tor.ts";
import type { Raster } from "./voxels.ts";

/** The ground it lies on is cut off so many cells under its foot, and so many under that are free: what is long enough hangs over. */
export type Edge = { readonly at: number; readonly free: number };
/** Its picture, where in it the middle of what lies there is, from its left, and how far up from its bottom the foot of that is: under it is what hangs over the edge. */
export type Left = { readonly raster: Raster; readonly x: number; readonly foot: number };

/** One of several things that lie there: its middle from the left of the picture, how far its foot is up from the bottom of it, and how wide it is. */
export type Part = { readonly x: number; readonly up: number; readonly w: number };
/** Who lies in more than one piece, each from here to there of the picture's width: the Geode's bowl and its lid (2026-12-24: one shadow lay between the two, and both hung over it). */
const PIECES: Readonly<Record<string, readonly (readonly [number, number])[]>> = { "enemy/delve_geode": [[0, .45], [.62, 1]] };
export const partsOf = (art: string, { w, h, pixels }: Raster): readonly Part[] | null =>
  PIECES[plain(art)]?.map(([from, to]) => {
    let left = w, right = 0, low = 0;
    pixels.forEach((ink, i) => {
      const x = i % w;
      if (!ink || x < from * w || x >= to * w) return;
      left = Math.min(left, x);
      right = Math.max(right, x + 1);
      low = Math.max(low, Math.floor(i / w) + 1);
    });
    return { x: (left + right) / 2, up: h - low, w: right - left };
  }) ?? null;

const whole = (raster: Raster): Left => ({ raster, x: raster.w / 2, foot: 0 });
const LEFT: Readonly<Record<string, (k: number, edge: Edge) => Left>> = {
  [APART]: (k) => whole(remains(String(k))),
  "enemy/delve_adder": (k, { at, free }) => adderLies(JSON.stringify([k, at, free])),
  "enemy/delve_badger": (k) => whole(grave(String(k))),
  "enemy/delve_maren": (k) => whole(felled(String(k))),
  "enemy/delve_toad": (k) => whole(emptied(String(k))),
  "enemy/delve_stowe": (k) => whole(kneeling(String(k))),
  "enemy/delve_kinghouse": (k) => whole(wreck(String(k))),
  "enemy/delve_kinggold": (k) => whole(undone(String(k))),
};
const NONE: Edge = { at: 0, free: 0 };
/** What is left, `k` cells to one of the figure's own; null for one that lies as it fell. */
export const remainsOf = (art: string, k: number, edge: Edge = NONE): Left | null => LEFT[plain(art)]?.(k, edge) ?? null;
/** Whether his own seat is among what lies there: the King's house, or his gold. */
export const ownSeat = (arts: readonly string[]): boolean => arts.some((art) => ["enemy/delve_kinghouse", "enemy/delve_kinggold"].includes(plain(art)));
