// Where a few words said over the water stand: as near the place they answer as may be, and clear of everyone.

import type { Rect } from "../../../../packages/shell/src/game.ts";
import type { Pt } from "./measure.ts";

const GAP = 6;
/** How much of a box lies under another, in px². */
export const over = (a: Rect, b: Rect): number => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));

/**
 * The corner of a box of this size that lies over none of `taken`, inside `within`, nearest to where it was wanted; where
 * there is no such place, over as little of them as can be. Regression (a stranger, 2026-12-23): why a fish could not eat
 * stood over another of hers that rested there.
 */
export function clearOf(want: Rect, taken: readonly Rect[], within: Rect): Pt {
  const { w, h } = want;
  const fits = (v: number, from: number, room: number, size: number): number => Math.max(from, Math.min(from + room - size, v));
  const xs = [want.x, ...taken.flatMap((t) => [t.x - GAP - w, t.x + t.w + GAP])].map((x) => fits(x, within.x, within.w, w));
  const ys = [want.y, ...taken.flatMap((t) => [t.y - GAP - h, t.y + t.h + GAP])].map((y) => fits(y, within.y, within.h, h));
  let best: { readonly at: Pt; readonly lies: number; readonly far: number } | null = null;
  for (const x of xs)
    for (const y of ys) {
      const lies = taken.reduce((sum, t) => sum + over({ x, y, w, h }, t), 0);
      const far = Math.hypot(x - want.x, y - want.y);
      if (best === null || lies < best.lies || (lies === best.lies && far < best.far)) best = { at: { x, y }, lies, far };
    }
  return best!.at;
}
