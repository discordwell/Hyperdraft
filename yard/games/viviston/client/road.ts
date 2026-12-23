// Where the way she came lies on the last page: along the edge of Corrigan, as the sky of the last act shows it.

import type { Passed } from "../rules/types.ts";

/** That sky, and the edge of the planet in it: a circle, by its highest point and its half width, in widths of the picture. */
const SKY = { w: 3072, h: 1536 }, EDGE = { x: 0.5, y: 0.5911, r: 2.436 };
/** The edge in a window of `w` by `h` that the picture fills. */
export function arc(w: number, h: number): { readonly r: number; readonly y: (x: number) => number } {
  const s = Math.max(w / SKY.w, h / SKY.h), r = EDGE.r * SKY.w * s;
  const [cx, cy] = [w / 2 + (EDGE.x - 0.5) * SKY.w * s, h / 2 + (EDGE.y - 0.5) * SKY.h * s + r];
  return { r, y: (x) => cy - Math.sqrt(r * r - (x - cx) ** 2) };
}

/** So many stops an act has, for the way that was not made. */
const STOPS = 9;
/** Each stop she made, and where on the way it lies, 0 to 1: every act takes as much of it. */
export function passed(road: readonly Passed[], acts: number, won: boolean): readonly { readonly stop: Passed; readonly at: number }[] {
  const last = road.at(-1)?.act ?? 1;
  return road.map((stop, i) => {
    const first = road.findIndex((s) => s.act === stop.act), n = road.filter((s) => s.act === stop.act).length, of = won || stop.act < last ? n : Math.max(n + 1, STOPS);
    return { stop, at: (stop.act - 1 + (i - first + 1) / of) / acts };
  });
}
