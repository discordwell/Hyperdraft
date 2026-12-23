// Where a painting lies on a page it covers edge to edge: the story's own (final/night-line/panel.*.webp).

import type { Rect, Size } from "../../../packages/shell/src/game.ts";

/** A painting's own size. */
const PAINTING = { w: 1672, h: 941 } as const;

/** Where a painting lies on the page, covering it; `kx`, `ky`: which part of it a page of another shape keeps. */
export function covers({ w: W, h: H }: Size, [kx, ky]: readonly [number, number]): Rect {
  const k = Math.max(W / PAINTING.w, H / PAINTING.h);
  const [w, h] = [PAINTING.w * k, PAINTING.h * k];
  return { x: (W - w) * kx, y: (H - h) * ky, w, h };
}
