// Where a figure stands in its painting, read from the painting's alpha: the box it fills, its feet, its head, how far it
// reaches. The stage reads it off a painting it has loaded (actors.ts `measure`); the build reads it off every figure's
// painting (scripts/pictures.ts) into shared/assets/shapes.gen.ts, so a fighter drawn as a 3D body stands by its
// painting's measures and the painting is never fetched.

import { HEAD } from "../shared/layout/encounter.ts";

/** In the painting's own pixels. */
export type Shape = {
  /** The alpha box. */
  readonly top: number;
  readonly bottom: number;
  readonly left: number;
  readonly right: number;
  /** The middle of the feet: the alpha in the box's bottom rows. */
  readonly feetX: number;
  /** The head: the alpha's left and right in the box's top 15% (layout/encounter.ts `HEAD` is measured the same way). */
  readonly headLeft: number;
  readonly headRight: number;
  readonly width: number;
  readonly height: number;
  /**
   * The height (pixels from the top) at which the alpha reaches furthest left and furthest right: where a contact
   * painting's weapon ends, toward the side the figure faces (art top-up 4; reach.py measures the art the same way).
   */
  readonly ends: { readonly left: number; readonly right: number };
};

/** The copy a painting of `w` by `h` is read from: at most 256 px on its long side. */
export function copySize(w: number, h: number): { readonly cw: number; readonly ch: number; readonly s: number } {
  const s = Math.min(1, 256 / Math.max(w, h));
  return { cw: Math.max(1, Math.round(w * s)), ch: Math.max(1, Math.round(h * s)), s };
}

/** A painting that says nothing of its figure: the whole canvas. */
export const wholeShape = (w: number, h: number): Shape => ({ top: 0, bottom: h, left: 0, right: w, feetX: w / 2, headLeft: 0, headRight: w, ends: { left: h / 2, right: h / 2 }, width: w, height: h });

/** The shape of a painting `w` by `h`, from the alpha (0 to 255) of each pixel of its copy (`copySize`); null for an empty one. */
export function shapeOf(alpha: (i: number) => number, w: number, h: number): Shape | null {
  const { cw, ch, s } = copySize(w, h);
  const solid = (x: number, y: number) => alpha(y * cw + x) > 16;
  let top = ch;
  let bottom = -1;
  let left = cw;
  let right = -1;
  for (let y = 0; y < ch; y++)
    for (let x = 0; x < cw; x++)
      if (solid(x, y)) {
        if (y < top) top = y;
        if (y > bottom) bottom = y;
        if (x < left) left = x;
        if (x > right) right = x;
      }
  if (bottom < 0) return null;
  // The feet: the alpha in the bottom 6% of the figure.
  const band = Math.max(1, Math.round((bottom - top) * 0.06));
  let sum = 0;
  let n = 0;
  for (let y = bottom - band + 1; y <= bottom; y++)
    for (let x = left; x <= right; x++)
      if (solid(x, y)) {
        sum += x;
        n++;
      }
  const feet = n > 0 ? sum / n + 0.5 : (left + right + 1) / 2;
  // The head: the alpha in the top 15% of the figure.
  let headLeft = right;
  let headRight = left;
  for (let y = top; y <= top + Math.max(1, Math.round((bottom - top) * HEAD.deep)); y++)
    for (let x = left; x <= right; x++)
      if (solid(x, y)) {
        if (x < headLeft) headLeft = x;
        if (x > headRight) headRight = x;
      }
  // The ends: the alpha's middle height in the outermost 3% of its width on each side.
  const edge = Math.max(1, Math.round((right - left) * 0.03));
  const endAt = (x0: number, x1: number) => {
    let ys = 0;
    let k = 0;
    for (let x = x0; x <= x1; x++)
      for (let y = top; y <= bottom; y++)
        if (solid(x, y)) {
          ys += y;
          k++;
        }
    return (k > 0 ? ys / k + 0.5 : (top + bottom + 1) / 2) / s;
  };
  const ends = { left: endAt(left, left + edge - 1), right: endAt(right - edge + 1, right) };
  return { top: top / s, bottom: (bottom + 1) / s, left: left / s, right: (right + 1) / s, feetX: feet / s, headLeft: headLeft / s, headRight: (headRight + 1) / s, ends, width: w, height: h };
}
