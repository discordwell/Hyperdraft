// A figure that runs in four painted drawings of one stride: gathered in the air, pushing off, stretched in the air, and
// landing (cut and laid on one ground by art/strides.py). A figure with a row in strides.json runs this way.

import { Container, Rectangle, Sprite, Texture } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import { CRUISE } from "./parts.ts";
import ROWS from "./strides.json" with { type: "json" };

/** A cut: where the drawing is in the sheet, where its rim is beside it, both one size, and where they lie in the idle painting. */
type Cut = readonly [x: number, y: number, rim: number, w: number, h: number, left: number, top: number];
export type Stride = { readonly of: readonly [number, number]; readonly wide: number; readonly cuts: readonly Cut[] };
export const strideOf = (id: string): Stride | undefined => (ROWS as unknown as Readonly<Record<string, Stride>>)[id];

/** One stride, in ms of `Travel.stride`. */
export const STRIDE_MS = 420;
/** Which drawing is seen, and until when in the stride: pushing off, stretched, landing, gathered. */
const SHOWN = [[1, 0.3], [2, 0.5], [3, 0.8], [0, 1]] as const;
/** The furthest a figure goes back with its feet, as a share of how wide it is. */
const SWAY = 0.05;

const frac = (u: number): number => u - Math.floor(u);

/** At `u` of a stride: the drawing, by its place on the sheet. */
export function drawingAt(u: number): number {
  const at = frac(u);
  return SHOWN.find(([, until]) => at < until)![0];
}

/**
 * How far ahead of its place (left: less than 0) a figure `wide` px wide is at `u` of a stride. While a foot stands, it goes
 * back with the ground, which passes at `pace` cruises and `scale`; in the air it makes that up again.
 */
export function swayAt(u: number, wide: number, pace: number, scale: number): number {
  const at = frac(u);
  const [from, to, back] = at < 0.3 ? [0, 0.3, true] : at < 0.5 ? [0.3, 0.5, false] : at < 0.8 ? [0.5, 0.8, true] : [0.8, 1, false];
  // `stride` runs as the root of the pace, so a stride is that much shorter in time.
  const far = Math.min(SWAY * wide, (CRUISE * scale * pace * 0.3 * STRIDE_MS) / Math.sqrt(Math.max(0.6, pace)) / 2);
  const v = ((at - from) / (to - from)) * 2 - 1;
  return back ? far * v : -far * v;
}

/** Lay the four drawings in the idle painting's px; the call shows one of them, or none. */
export function strides(stride: Stride, sheet: Texture, group: Container): (drawing: number | null) => void {
  const lay = (x: number, [, y, , w, h, left, top]: Cut, tint: number): Sprite => {
    const s = group.addChild(new Sprite(new Texture({ source: sheet.source, frame: new Rectangle(x, y, w, h) })));
    s.position.set(left, top);
    s.tint = tint;
    return s;
  };
  const drawn = stride.cuts.map((c) => [lay(c[2], c, INK.steel), lay(c[0], c, DRAW.white)]);
  return (drawing) => {
    for (const [i, pair] of drawn.entries()) for (const s of pair) s.visible = i === drawing;
  };
}
