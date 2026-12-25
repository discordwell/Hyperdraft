// The earth the Badger slept in goes off him as he rears (2026-12-24, as asked): each clod of his hole flies from where it
// lay, turning, and is in crumbs where it comes down, and the hole closes under him. It was gone from one frame to the next.

import { burst, put, sprite, type Sprite } from "./boss.ts";
import { CLODS } from "./badger.ts";
import { chance, type View } from "./pieces.ts";
import { Model, cached } from "./voxels.ts";

/** From the blow that wakes him (ms): the first clod flies, the last sets out so much later, each is so long in the air at the least and at the most, and its crumbs lie so long. */
const GOES = { first: 30, late: 90, flies: [300, 460], crumbs: 200 } as const;
export const SHED_MS = GOES.first + GOES.late + GOES.flies[1] + GOES.crumbs;
/** A clod is turned by so much from one picture of it to the next, in degrees. */
const TURN = 45;

const clod = cached(200, (key): Sprite => {
  const [i, turn, k] = key.split(":").map(Number) as [number, number, number], { ink, x, y, z, w, h, d, light } = CLODS[i]!, m = new Model(), a = turn * Math.PI / 180, [c, s] = [Math.cos(a), Math.sin(a)], o = [x + w / 2, y + h / 2, 0] as const;
  m.turn({ o, axes: [[c, s, 0], [-s, c, 0], [0, 0, 1]] }, () => m.add(ink, -w / 2, -h / 2, z, w, h, d, "rock", light));
  return sprite(m, k);
});

/** The clods `e` ms after he was woken, those before him (`front`) or behind: his picture's corner is at (`home`, `floor`), `k` cells of the stage to one of his. As he comes up out of whole ground none of them `lies` there before it flies. */
export function sheds(v: View, e: number, home: number, floor: number, k: number, front: boolean, lies = true) {
  const cell = k * v.unit, mid = CLODS.reduce((n, c) => n + c.x, 0) / CLODS.length;
  for (const [i, { ink, x, y, z, w }] of CLODS.entries()) {
    if (z < 0 !== front) continue;
    const [a, b, late] = [chance(301, i), chance(302, i), chance(303, i)], u = (x - mid) / 28, flies = GOES.flies[0] + (GOES.flies[1] - GOES.flies[0]) * a, s = (e - GOES.first - GOES.late * late) / flies;
    const far = (u * 22 + (b - .5) * 14) * cell, high = (9 + 24 * a) * cell, near = front ? 5 * b * cell : 0;
    if (s < 0 && !lies) continue;
    if (s < 1) {
      const at = Math.max(0, s);
      put(v, clod(`${i}:${Math.round((u < 0 ? -1 : 1) * at * (180 + 200 * b) / TURN) * TURN}:${k}`), home + far * at, floor - 4 * high * at * (1 - at) + near * at);
    } else burst(v, (s - 1) * flies / GOES.crumbs, 310 + i, 5, home + (x + w / 2) * cell + far, floor - (y + z * .3) * cell + near, 9 * cell, 5 * cell, [ink]);
  }
}
