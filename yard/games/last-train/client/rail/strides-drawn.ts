// The four drawings of a stride on the stage (strides.ts).

import { Container, Rectangle, Sprite, Texture } from "pixi.js";
import { DRAW, INK } from "../skin.tsx";
import { type Cut, type Stride, drawingAt, strideAt } from "./strides.ts";

/** Lay the four drawings in the idle painting's px; the call shows the one of that moment. */
export function strides(stride: Stride, sheet: Texture, group: Container, salt: number): (stride: number) => void {
  const lay = (x: number, [, y, , w, h, left, top]: Cut, tint: string): Sprite => {
    const s = group.addChild(new Sprite(new Texture({ source: sheet.source, frame: new Rectangle(x, y, w, h) })));
    s.position.set(left, top);
    s.scale.set(stride.px);
    s.tint = tint;
    return s;
  };
  const drawn = stride.cuts.map((c) => [lay(c[2], c, INK.steel), lay(c[0], c, DRAW.white)]);
  return (at) => {
    const shown = drawingAt(strideAt(at, salt));
    for (const [i, pair] of drawn.entries()) for (const s of pair) s.visible = i === shown;
  };
}
