// Where her six stand, and where one goes that makes room. They stand in the order they would go: the biggest first, by
// Maren's head, then round behind her and down, the fry last, by the way out to the heap. Whoever joins takes its place
// by its size, all behind it move on by one, and a seventh is off the end: so who goes is seen before any card is held.
// In the stage's units. Pure.

import type { Measure, Pt } from "../../client/board/measure.ts";
import { lerp } from "../../client/board/measure.ts";

/** Her water with room behind Maren for six and their numbers: she stands further out, and the zone begins further in. */
const OUT = 54;
export function lays(m: Measure): Measure {
  const l = m.zone.l + OUT;
  return {
    ...m,
    maren: { x: m.maren.x + OUT, y: m.maren.y }, marenBar: { x: m.marenBar.x + OUT, y: m.marenBar.y },
    zone: { ...m.zone, l, cx: (l + m.zone.r) / 2 },
    wait: { x: 133, y: m.y(405), rx: 131, ry: m.y(209) },
  };
}

/** The first past the end of the six: off it. */
export const OFF = 6;
const RIGHT = 199;
/** Further in on a phone, where the numbers are wide. */
const left = (m: Measure): number => (m.phone ? 72 : 66);
/** The `i`th of her six places, two abreast and there and back, so that each is beside the next. */
export function placeAt(i: number, m: Measure): Pt {
  const row = i >> 1;
  return { x: (i % 2 === 1) === (row % 2 === 0) ? RIGHT : left(m), y: m.y([290, 408, 526][row]!) };
}
/** Where the one that makes room waits to sink, beside the heap; the next, should there be one, behind it. */
export const edgeAt = (m: Measure, i = 0): Pt => ({ x: m.food.x - 142 - i * 74, y: m.y(m.phone ? 604 : 598) });
/** The way they stand on, from the first place out over the last to the heap. */
export const wayOut = (m: Measure): readonly Pt[] => [...[0, 1, 2, 3, 4, 5].map((i) => placeAt(i, m)), edgeAt(m), { x: m.food.x - 40, y: m.food.y - 24 }];

/** Where the nth of `n` fry that only pass through is seen before she lets go: a row along the seabed, behind whoever else goes. */
export function passAt(i: number, n: number, beside: boolean, m: Measure): Pt {
  const from = m.food.x - (beside ? 240 : 112);
  const gap = Math.min(66, (from - 324) / Math.max(1, n - 1));
  return { x: from - i * gap, y: m.y(612 - (i % 2) * 18) };
}
/** Over the cards, where a Nautilus told to rise hangs: over the `x` of its place in the hand. */
export const hangAt = (x: number, m: Measure): Pt => ({ x, y: m.H - 62 });

/** A way that lifts off and comes down, or, with a `lift` under 0, dips and comes up: the point `u` along it, and which way it goes there. */
export function arc(a: Pt, b: Pt, lift: number, u: number): Pt & { readonly dx: number; readonly dy: number } {
  const c = { x: lerp(a.x, b.x, 0.5), y: lift < 0 ? Math.max(a.y, b.y) - lift : Math.min(a.y, b.y) - lift };
  const v = 1 - u;
  return {
    x: v * v * a.x + 2 * v * u * c.x + u * u * b.x, y: v * v * a.y + 2 * v * u * c.y + u * u * b.y,
    dx: 2 * v * (c.x - a.x) + 2 * u * (b.x - c.x), dy: 2 * v * (c.y - a.y) + 2 * u * (b.y - c.y),
  };
}
