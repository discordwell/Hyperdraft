// The three things to start on the title, each a block as the course has them, cut from what it leads to, with a picture of it
// standing on it (as asked, 2026-12-24). REGULAR is the meadow, with her house. HARD is the King's door, and he looks over it.
// TUTORIAL is boards out of her shop, with the first thing there is to learn on it: a card goes on a block.

import { GROUND, INK as I, tone } from "../skin.tsx";
import { kingsHead } from "./kings-head.ts";
import { fir, house } from "./land.ts";
import { Model, Raster, cached } from "./voxels.ts";

export type Way = "regular" | "hard" | "tutorial";

/** A block's front in cells, and how deep it goes. */
export const FRONT = { w: 36, h: 18, deep: 12 } as const;
/** The picture: the block with what stands on it. */
export const WAY = { w: FRONT.w + FRONT.deep / 2 + 1, h: 48 } as const;

/** The first thing the lesson teaches: a card over the middle one of three blocks. */
function aCard(r: Raster) {
  for (let i = 0; i < 3; i++) r.box(2 + i * 11, FRONT.h, 3, 9, 7, 7, GROUND.fell.course, "rock", i === 1 ? 3 : -1, i);
  // The block that takes it is edged in the green such a block has in a fight, and the card comes down on it.
  const x = 14, y = FRONT.h + 1;
  for (const [a, b, w, h] of [[-1, -1, 11, 1], [-1, 7, 11, 1], [-1, -1, 1, 9], [9, -1, 1, 9]] as const) r.fill(x + a, y + b, w, h, I.moss);
  r.box(13, FRONT.h + 15, 4, 11, 12, 1, I.paper, "hide", 1);
  r.fill(16, FRONT.h + 21, 9, 6, I.azure);
  r.fill(16, FRONT.h + 21, 9, 2, I.turf);
  r.fill(18, FRONT.h + 22, 4, 3, I.stone);
  r.fill(16, FRONT.h + 18, 7, 1, I.text);
  for (const [k, w] of [[0, 5], [1, 3], [2, 1]] as const) r.fill(18 + k, FRONT.h + 14 - k, w, 1, I.flame);
}

const PAINTS: Readonly<Record<Way, (r: Raster) => void>> = {
  regular: (r) => {
    const { w, h, deep } = FRONT, [low, high] = [GROUND.fell.strata[1]![0], GROUND.fell.strata[0]![0]];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) r.box(i * 12, j * 8, 0, 12, 8, deep, j === 0 ? low : high, "rock", j === 0 ? 0 : -1, i + 3 * j);
    r.box(0, h - 2, 0, w, 2, deep, I.turf, "leaf", 1);
    for (const x of [2, 9, 17, 26, 32]) r.fill(x, h - 4, 2 + (x % 3), 2, I.turf);
    fir(r, 30, h, 8, 1, 3);
    house(r, 3, h, 3, 1);
  },
  hard: (r) => {
    const { w, h, deep } = FRONT;
    for (let i = 0; i < 6; i++) r.box(i * 6, 0, 1, 6, h, deep - 1, I.wine, "grain", (i % 2) - 1, i);
    for (const y of [1, h - 4]) r.box(-1, y, 0, w + 2, 3, 2, I.iron, "steel", -2);
    // He looks over it, his hands on its edge.
    const m = new Model();
    m.sized(.96, () => kingsHead(m));
    m.place(r, 9, h - 3, deep - 3);
    for (const x of [1, w - 9]) r.box(x, h, deep - 5, 6, 4, 5, I.slate, "rock", 1, x);
  },
  tutorial: (r) => {
    const { w, h, deep } = FRONT;
    for (let j = 0; j < 3; j++) r.box(0, j * 6, 0, w, 6, deep, j % 2 ? I.wood : I.oak, "grain", j % 2 ? -1 : 2, j);
    for (const x of [1, w - 3]) for (const y of [2, 8, 14]) r.fill(x, y, 2, 2, tone(I.iron, -3));
    aCard(r);
  },
};

export const wayStone = cached(3, (way: string): Raster => {
  const r = new Raster(WAY.w, WAY.h);
  PAINTS[way as Way](r);
  return r;
});
