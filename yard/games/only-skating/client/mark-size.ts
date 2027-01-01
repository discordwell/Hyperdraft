// How large the sign of a god's mark over a fight is (mark-sign.tsx), for whatever makes room for it: the place's own sign, which it
// lies under on a desk and beside on a phone, and what hangs under that.

import type { DesignBox } from "../../../packages/shell/src/game.ts";
import type { MarkView } from "../mechanics/types.ts";
import type { LineView } from "./shape.tsx";
import { unitOf } from "./unit.ts";

/** In px of the page as drawn: how high it is, its thing and its number, what is between it and the place's sign, and the same while its rule is said. */
const SIZE = { desk: { h: 44, thing: 32, n: 30, gap: 6, pad: 11, said: { h: 50, thing: 36, px: 20 } }, phone: { h: 36, thing: 23, n: 22, gap: 5, pad: 7, said: { h: 34, thing: 24, px: 12.5 } } } as const;
export const markSize = (box: Pick<DesignBox, "form">) => SIZE[box.form === "phone" ? "phone" : "desk"];
/** What of it stands beside its thing: how her last turn ended, where the whip goes by that, or that somebody has fallen. */
export const goesBy = (m: MarkView): "land" | "ride" | "fell" | null => (m.last != null ? m.last : m.fell === true ? "fell" : null);

/** How wide it is once its rule is folded, in the same px. */
export function markWide(line: Pick<LineView, "mark">, box: Pick<DesignBox, "form">): number {
  const m = line.mark, z = markSize(box);
  return m === null ? 0 : z.gap + 2 * z.pad + z.thing + (m.n > 0 ? 6 + String(m.n).length * z.n * 0.44 : 0) + (goesBy(m) === null ? 0 : 2 * z.pad + (goesBy(m) === "fell" ? z.n * 0.8 : z.n * 1.9));
}
/** How far down the page it reaches, under a sign that ends at `foot`, in design px. On a phone it lies beside the place's sign, but for its rule. */
export function markFoot(line: Pick<LineView, "mark"> | null, box: DesignBox, foot: number, said: boolean): number {
  if (line === null || line.mark === null) return foot;
  const z = markSize(box), k = unitOf(box);
  return said ? foot + (z.gap + z.said.h) * k : box.form === "phone" ? foot : Math.max(foot, 0) + (z.gap + z.h) * k;
}
