// A container is painted as a long one. In her cubicles short ones stand, of the same make: the middle is taken out of the picture, so that its posts and its ribs stay as they are and nothing is pressed together (asked for so, 2026-12-23).

import { type Painting, whenSharp } from "../look/softly.ts";

const made = new WeakMap<Painting, Map<number, HTMLCanvasElement>>();
/** This picture as a container of that shape (`ratio`: how high for its width). One that is as long as it is painted is the picture itself. */
export function shortened(im: Painting, ratio: number): Painting {
  const { width: w, height: h } = im, half = Math.round(h / ratio / 2); if (2 * half > 0.94 * w) return im;
  const all = made.get(im) ?? new Map<number, HTMLCanvasElement>(), had = all.get(half); if (had !== undefined) return had; made.set(im, all);
  const c = document.createElement("canvas"), g = c.getContext("2d") as CanvasRenderingContext2D; c.width = 2 * half; c.height = h;
  const draw = (): void => { g.clearRect(0, 0, 2 * half, h); g.drawImage(im, 0, 0, half, h, 0, 0, half, h); g.drawImage(im, w - half, 0, half, h, half, 0, half, h); }; draw(); whenSharp(im, draw); all.set(half, c); return c;
}
