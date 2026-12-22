// Where her six stand, and where one goes that makes room: six places behind Maren that nobody changes but the newcomer,
// who takes the place of the one that goes; the edge of the heap, where that one waits; and the water's lower edge, where
// one hangs that will go back to her hand. In the stage's units. Pure.

import type { Measure, Pt } from "../../client/board/measure.ts";
import { lerp } from "../../client/board/measure.ts";

/** The nth of her six places, two abreast like bricks. */
export const nestAt = (n: number, m: Measure): Pt => ({ x: n % 2 === 1 ? 172 : 64, y: m.y(254 + n * 59) });
/** Where the one that makes room waits to sink, beside the heap. */
export const edgeAt = (m: Measure): Pt => ({ x: m.food.x - 142, y: m.y(m.phone ? 600 : 590) });
/** Where the nth of `n` fry that only pass through is seen before she lets go: a row along the seabed, behind whoever else goes. */
export function passAt(i: number, n: number, beside: boolean, m: Measure): Pt {
  const from = m.food.x - (beside ? 236 : 112);
  const gap = Math.min(62, (from - 296) / Math.max(1, n - 1));
  return { x: from - i * gap, y: m.y(606 - (i % 2) * 16) };
}
/** Over the cards, where a Nautilus told to rise hangs. */
export const hangAt = (i: number, m: Measure): Pt => ({ x: m.food.x + 250 + i * 150, y: m.H - 64 });

/** A way that lifts off and comes down, or, with a `lift` under 0, dips and comes up: the point `u` along it, and which way it goes there. */
export function arc(a: Pt, b: Pt, lift: number, u: number): Pt & { readonly dx: number; readonly dy: number } {
  const c = { x: lerp(a.x, b.x, 0.5), y: lift < 0 ? Math.max(a.y, b.y) - lift : Math.min(a.y, b.y) - lift };
  const v = 1 - u;
  return {
    x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, y: v * v * a.y + 2 * v * u * c.y + u * u * b.y,
    dx: 2 * v * (c.x - a.x) + 2 * u * (b.x - c.x), dy: 2 * v * (c.y - a.y) + 2 * u * (b.y - c.y),
  };
}
