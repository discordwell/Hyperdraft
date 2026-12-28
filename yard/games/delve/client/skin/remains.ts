// What lies there of one whose fall leaves a picture of its own (the Great Tor comes apart, the Badger is under his own
// earth, the Adder lies stretched out behind its head, the Mason lies among his stones, the toad is an empty skin, the King is on his knee without his crown, in the ruin of his house, or
// in his shirt among his gold):
// for the room it was felled in (rock.ts) and the pictures of a run (cut.ts). Any other lies as it fell.

import { lies as adderLies } from "./adder-falls.ts";
import { grave } from "./badger-falls.ts";
import { corner } from "./boss.ts";
import { plain } from "./cast.ts";
import { undone } from "./king-gold.ts";
import { wreck } from "./king-house.ts";
import { kneeling } from "./king.ts";
import { felled, stairsFoot, withMaul } from "./mason.ts";
import { emptied } from "./toad-falls.ts";
import { APART, remains } from "./tor.ts";
import type { Raster, Standing } from "./voxels.ts";

/** The ground it lies on is cut off so many cells under its foot, and so many under that are free: what is long enough hangs over. */
export type Edge = { readonly at: number; readonly free: number };
/** Its picture, where in it the middle of what lies there is, from its left, and how far up from its bottom the foot of that is: under it is what hangs over the edge. `feet`: where in it the place is that its feet had as it stood, from its left and its bottom: so its fall and the room after have it lie in one place. */
export type Left = { readonly raster: Raster; readonly x: number; readonly foot: number; readonly feet: { readonly x: number; readonly up: number } };
/** A picture that stands by its model's own corner, `x` from its left and `y` up from its bottom, as a figure of that art does. */
export const bySelf = (art: string, k: number, { raster, x, y }: Standing): Left => {
  const own = corner(plain(art), k);
  return { raster, x: raster.w / 2, foot: 0, feet: { x: x - own.x, up: y - own.up } };
};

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

const MAREN = "enemy/delve_maren";
const LEFT: Readonly<Record<string, (k: number, edge: Edge) => Left>> = {
  [APART]: (k) => remains(String(k)),
  "enemy/delve_adder": (k, { at, free }) => adderLies(JSON.stringify([k, at, free])),
  "enemy/delve_badger": (k) => bySelf("enemy/delve_badger", k, grave(String(k))),
  [MAREN]: (k) => felled(String(k)),
  "enemy/delve_toad": (k) => bySelf("enemy/delve_toad", k, emptied(String(k))),
  "enemy/delve_stowe": (k) => alone(kneeling(String(k))),
  "enemy/delve_kinghouse": (k) => alone(wreck(String(k))),
  "enemy/delve_kinggold": (k) => alone(undone(String(k))),
};
/** No room comes after a king's: he lies in the pictures of a run only. */
const alone = (raster: Raster): Left => ({ raster, x: raster.w / 2, foot: 0, feet: { x: raster.w / 2, up: 0 } });
const NONE: Edge = { at: 0, free: 0 };
/** What is left, `k` cells to one of the figure's own; null for one that lies as it fell. */
export const remainsOf = (art: string, k: number, edge: Edge = NONE): Left | null => LEFT[plain(art)]?.(k, edge) ?? null;
/** Whether his own fall lays him there (skin/boss.ts `fallen`): the light on him stays as it was. */
export const fellHimself = (art: string): boolean => LEFT[plain(art)] !== undefined || PIECES[plain(art)] !== undefined;
/** How far (px) across the stage his feet's place is as his fall ends, where he stood with them at `x`: the Mason's is at his stair's foot. */
export const fallsTo = (art: string, x: number, tall: number, stage: { readonly w: number; readonly unit: number }): number => (plain(art) === MAREN ? stairsFoot(stage, tall) : x);
/** The same for the pictures of a run (cut.ts), where nothing of the room is to be seen: there his maul lies apart from him, which stays up on the landing where it felled him. */
export const inRun = (art: string, k: number): Raster | null => (plain(art) === MAREN ? withMaul(String(k)) : (remainsOf(art, k)?.raster ?? null));
const SEATED = ["enemy/delve_kinghouse", "enemy/delve_kinggold"];
/** Whether it is the King, whichever way he came. */
export const isKing = (art: string): boolean => ["enemy/delve_stowe", ...SEATED].includes(plain(art));
/** Whether his own seat is among what lies there: the King's house, or his gold. */
export const ownSeat = (arts: readonly string[]): boolean => arts.some((art) => SEATED.includes(plain(art)));
