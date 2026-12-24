// A furnace that has had its fill (beats.tsx, the foe-word `bursts`): the ash pan's Cinders go across to it one behind another, and
// it goes off: one white flash cut to a star, its iron thrown out all round it in lumps, and a hoop of its own in two halves.
// All of it by the stage's time, so Fast has every part of it, sooner.

import { DRAW } from "../skin.tsx";
import type { Marks, Point } from "./marks.ts";
import { out, over, star } from "./marks.ts";
import { shoot } from "./shots.ts";
import { seed } from "./smoke.ts";

/** The most Cinders drawn going across, and how long each is on its way. */
const MOST = 15;
const FLIES_MS = 190;
/** How long the flash is seen, and how long the iron is in the air. */
const FLASH_MS = 170;
const IRON_MS = 640;
const LUMPS = 16;

/** `n` Cinders on their way from `from` to `to`, the last of them there at `lands`, the first setting out at `t`. */
export function feeds(marks: Marks, o: { readonly n: number; readonly from: () => Point; readonly to: () => Point; readonly t: number; readonly lands: number; readonly k: number }): void {
  const n = Math.min(o.n, MOST);
  const first = o.t + FLIES_MS;
  for (let i = 0; i < n; i++) shoot(marks, { kind: "ember", size: 0, from: o.from, to: o.to, lands: first + (n === 1 ? 0 : ((o.lands - first) * i) / (n - 1)), k: o.k });
}

/** It goes off at `t`: `r` px is half the pot. */
export function goesOff(marks: Marks, at: () => Point, r: number, t: number, k: number): void {
  marks.add(t, t + FLASH_MS, (pen, now) => {
    const u = over(now, t, FLASH_MS);
    const { x, y } = at();
    const big = r * (1.15 + 0.75 * out(u)) * (1 - 0.75 * u ** 3);
    pen.at(x, y, 0.2).poly(star(big, 0.62, 11), DRAW.lamp, 3 * k).poly(star(big * 0.72, 0.6, 11, 0.14), DRAW.white);
  });
  marks.add(t, t + IRON_MS, (pen, now) => {
    const s = (now - t) / 1000;
    const { x, y } = at();
    for (let i = 0; i < LUMPS; i++) {
      const [a, b, c] = [seed(i + 3), seed(i + 41), seed(i + 87)];
      const turn = -Math.PI * (0.04 + 0.92 * ((i + a) / LUMPS));
      const v = r * (2.6 + 3.2 * b);
      const [px, py] = [Math.cos(turn) * (0.5 * r + v * s), Math.sin(turn) * (0.5 * r + v * s) + 5.2 * r * s * s];
      const size = r * (0.05 + 0.08 * c) * (1 - over(now, t + 0.62 * IRON_MS, 0.38 * IRON_MS));
      pen.at(x + px, y + py, turn).poly([-3.2 * size, 0, -0.6 * size, -size, size, 0, -0.6 * size, size], DRAW.lamp, 2.2 * k).dot(0, 0, 0.5 * size, DRAW.white);
    }
    // The hoop that held it, in two halves, each going its own way.
    for (const side of [-1, 1] as const) {
      const [px, py] = [side * r * (0.7 + 2.3 * s), -r * (0.1 + 2.6 * s) + 4.4 * r * s * s];
      const half = Array.from({ length: 9 }, (_, i) => -1.2 + 0.3 * i);
      const [o, w] = [0.8 * r, 0.13 * r];
      pen.at(x + px, y + py, side * (0.4 + 5 * s) + (side < 0 ? Math.PI : 0), 1 - 0.5 * over(now, t + 0.7 * IRON_MS, 0.3 * IRON_MS)).poly([...half.flatMap((h) => [Math.cos(h) * o - o, Math.sin(h) * o * 0.5]), ...[...half].reverse().flatMap((h) => [Math.cos(h) * (o - w) - o, Math.sin(h) * (o - w) * 0.5])], DRAW.devil, 2.6 * k);
    }
  });
}
