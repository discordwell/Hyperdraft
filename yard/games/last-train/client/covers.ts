// Where a painting lies on a page it covers edge to edge: the story's own (final/night-line/panel.*.webp).

import type { DesignBox, Rect, Size } from "../../../packages/shell/src/game.ts";

/** A painting's own size. */
const PAINTING = { w: 1672, h: 941 } as const;

/** How far the window goes past the page at its sides (`DesignBox.bleed`): a painting goes with it. */
export type Past = { readonly left: number; readonly right: number };
export const pastOf = (box: DesignBox): Past => ({ left: box.bleed?.left ?? 0, right: box.bleed?.right ?? 0 });

/** Where a painting lies on the page, covering it to the window's sides; `kx`, `ky`: which part of it a page of another shape keeps. */
export function covers({ w, h: H }: Size, [kx, ky]: readonly [number, number], past: Past): Rect {
  const W = past.left + w + past.right;
  const k = Math.max(W / PAINTING.w, H / PAINTING.h);
  const [pw, ph] = [PAINTING.w * k, PAINTING.h * k];
  return { x: (W - pw) * kx - past.left, y: (H - ph) * ky, w: pw, h: ph };
}
