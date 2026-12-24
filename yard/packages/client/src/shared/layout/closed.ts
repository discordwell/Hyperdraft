// Where the closing of a case stands, on the fight's last page and on the reward's first: the file in the middle of the
// table, which has just been cleared, under everybody's feet and bars, and the stamp across it. Both pages place it from
// here, so the one goes over into the other and nothing jumps.

import type { Rect, Size } from "./screens.ts";

export type Closed = {
  /** The file at its largest: the fight's own case band may be narrower. */
  readonly file: Rect;
  /** The stamp's middle, the height of its letters in px, and its turn in degrees. */
  readonly stamp: { readonly x: number; readonly y: number; readonly letters: number; readonly turn: number };
};

/**
 * The place in a page `size` large: the desk's is 100 px letters over a file 190 high and 900 wide; a phone's page is lower,
 * and all of it shrinks. In the lesson the file hangs over the heads and its words stand under it; the stamp is smaller and
 * falls on the file's lower edge at the right, or it would lie on the very steps those words speak of.
 */
export function closedAt(size: Size, lesson = false): Closed {
  const k = Math.min(1, size.h / 768, size.w / 1024);
  const x = size.w / 2;
  const y = size.h * (lesson ? 0.175 : 0.78);
  const w = Math.min(900 * k, size.w - 32);
  const h = 190 * k;
  const file = { x: x - w / 2, y: y - h / 2, w, h };
  return { file, stamp: lesson ? { x: x + w * 0.3, y: y + h / 2 + 34 * k, letters: 56 * k, turn: -6 } : { x, y, letters: 100 * k, turn: -6 } };
}
