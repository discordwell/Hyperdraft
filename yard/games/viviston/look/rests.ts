// Where her hands lie folded along her back when nobody fights, as in the fight itself: at a dock, and where somebody calls (asked for so, 2026-12-23).
import type { Spot } from '../client/fight/arms-types.ts';
import { her } from '../client/her-layer.tsx';

/** In lengths of hers: from one resting hand to the next, half a palm, how far behind its hand an arm grows out of her, and how far the middle one is from her middle. */
const APART = 0.1418, BACK = 0.1245, ASIDE = 0.0125;
export const PALM = 0.0217;
/** The first of them lies no nearer to her stern than this from her middle, and the last no nearer to her brow. */
const FIRST = -0.271, LAST = 0.335;
/** A hand at rest, where its arm grows out of her, and which way out of her that is. */
export type Rest = { readonly palm: Spot; readonly root: Spot; readonly out: Spot };

/** Hand `i` of `many`, the first by her stern; `mid` and `long`: her middle and her length in the window. Null where she is not seen. */
export function restsAt(i: number, many: number, mid: number, long: number): Rest | null {
  if (long === 0) return null;
  const step = Math.min(APART, (LAST - FIRST) / Math.max(1, many - 1)), first = Math.max(FIRST, ASIDE - ((many - 1) / 2) * step), x = mid + (first + i * step) * long;
  const on = her()?.under(x), root = her()?.under(x - BACK * long); if (on == null || root == null) return null;
  return { palm: { x, y: on.y - 0.1 * PALM * long }, root: { x: root.x, y: root.y }, out: { x: root.nx, y: root.ny } };
}
