// A figure's place in its painting without the painting: every painted pose as the build measured it (shapes.gen.ts), so
// the stage stands a fighter's 3D body, its lamp and its marks by its painting's measures and never fetches the painting.

import type { Shape } from "../../stage/shape.ts";
import { nameOf } from "./carried.ts";
import { KNOWN } from "./known.ts";

/** The shape of the painting at a URL in the art folder, or null where the build did not measure it. */
export function shapeAt(url: string): Shape | null {
  const r = KNOWN.shapes[nameOf(url)];
  if (r === undefined) return null;
  const [width, height, top, bottom, left, right, feetX, headLeft, headRight, endLeft, endRight] = r;
  return { width, height, top, bottom, left, right, feetX, headLeft, headRight, ends: { left: endLeft, right: endRight } };
}
