// A figure's place in its painting without the painting: every painted pose as the build measured it (shapes.gen.ts), so
// the stage stands a fighter's 3D body, its lamp and its marks by its painting's measures and never fetches the painting.

import type { Shape } from "../../stage/shape.ts";
import { nameOf } from "./carried.ts";
import { SHAPES } from "./shapes.gen.ts";

/** One pose's numbers, in the order the file keeps them: width, height, top, bottom, left, right, feet, head left and right, ends left and right. */
export type Row = readonly [number, number, number, number, number, number, number, number, number, number, number];

export const rowOf = (s: Shape): Row => [s.width, s.height, s.top, s.bottom, s.left, s.right, s.feetX, s.headLeft, s.headRight, s.ends.left, s.ends.right].map((n) => Math.round(n * 10) / 10) as unknown as Row;

/** The shape of the painting at a URL in the art folder, or null where the build did not measure it. */
export function shapeAt(url: string): Shape | null {
  const r = SHAPES[nameOf(url)];
  if (r === undefined) return null;
  const [width, height, top, bottom, left, right, feetX, headLeft, headRight, endLeft, endRight] = r;
  return { width, height, top, bottom, left, right, feetX, headLeft, headRight, ends: { left: endLeft, right: endRight } };
}
