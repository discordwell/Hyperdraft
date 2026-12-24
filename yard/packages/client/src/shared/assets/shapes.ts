// A figure's place in its painting without the painting: every painted pose as the build measured it (shapes.gen.ts), so
// the stage stands a fighter's 3D body, its lamp and its marks by its painting's measures and never fetches the painting.

import type { Shape } from "../../stage/shape.ts";
import { nameOf } from "./carried.ts";
import { KNOWN } from "./known.ts";
import { artManifest } from "./resolve.ts";

/** The shape of the painting at a URL in the art folder, or null where the build did not measure it. */
export function shapeAt(url: string): Shape | null {
  const r = KNOWN.shapes[nameOf(url)];
  if (r === undefined) return null;
  const [width, height, top, bottom, left, right, feetX, headLeft, headRight, endLeft, endRight] = r;
  return { width, height, top, bottom, left, right, feetX, headLeft, headRight, ends: { left: endLeft, right: endRight } };
}

/** Where his feet are in a painting: the manifest's, where it is as large as the one the manifest measured. */
export function feetOf(file: string): { readonly x: number; readonly y: number } {
  const [kind = "", id = ""] = file.split(".");
  const all = artManifest();
  const entry = kind === "person" ? all?.people[id] : all?.characters[id];
  const shape = shapeAt(`${file}.webp`);
  const placed = entry !== undefined && (shape === null || (entry.canvas[0] === shape.width && entry.canvas[1] === shape.height));
  return placed ? { x: entry.anchor, y: entry.baseline } : { x: shape?.feetX ?? 0, y: shape?.bottom ?? 0 };
}

/** How wide a painting is drawn at most, by how tall whoever is in it stands: one who goes on all fours is about as long as he would be tall. */
const WIDEST = 1.2;

/** How much larger than its painting somebody is drawn who stands `tall` high in it. */
export const scaleOf = (s: Shape, tall: number): number => tall / Math.max(s.bottom - s.top, (s.right - s.left) / WIDEST);

/** How far somebody who stands `tall` high reaches from his feet to the left and to the right, in the same measure. */
export function reachOf(file: string, tall: number): { readonly left: number; readonly right: number } {
  const s = shapeAt(`${file}.webp`);
  if (s === null) return { left: 0, right: 0 };
  const { x } = feetOf(file);
  const k = scaleOf(s, tall);
  return { left: (x - s.left) * k, right: (s.right - x) * k };
}
