// What several noises have in common: a loop out of one channel, two ears for it, and how it is heard from far off.

import type { Layers } from "../kinds.ts";
import { type Hand, type Loop, type Sides, type Stroke, room } from "../tape.ts";
import { afar } from "./mower.ts";

/** One channel as two ears have it: each hears a little of what the other has, a moment later. */
export function ears(out: Stroke, rate: number, wide = 0.24): Sides {
  const n = out.length, off = Math.round(0.00042 * rate), side = Math.round(0.0021 * rate), l = new Float32Array(n), r = new Float32Array(n);
  for (let i = 0; i < n; i++) { const e = out[(i - side + n) % n]!; l[i] = 0.82 * out[i]! + wide * e; r[i] = 0.82 * out[(i - off + n) % n]! - wide * e; }
  return [l, r];
}
export const over = (a: Sides, b: Sides): void => { for (let c = 0; c < 2; c++) for (let i = 0; i < a[c]!.length; i++) a[c]![i]! += b[c]![i]!; };
/** The three loops of one noise: `far` is made of the body, and of as much of what is close as is given. */
export function* layers(body: Sides, close: Sides, rate: number, o: Parameters<typeof afar>[2] = {}): Generator<void, Layers> { return { far: yield* afar(body, rate, o), body, close }; }
/** So many different strokes of one kind; `next` never gives the same twice running. */
export function several(t: Loop, n: number, make: (i: number) => Stroke): { readonly next: () => Stroke; readonly all: readonly Stroke[] } {
  const all = Array.from({ length: n }, (_, i) => make(i)); let last = -1;
  return { all, next: () => { let i = Math.floor(t.rng() * n); if (i === last) i = (i + 1) % n; last = i; return all[i]!; } };
}
/** A blow on something broad and dull: more air than tone, and the tone falls. */
export function thump(h: Hand, s: Stroke, at: number, hz: number, fall: number, amp: number): Stroke {
  h.burst(s, { at, rise: 0.004, fall, hz: hz * 1.5, to: hz * 0.8, q: 1.1, amp: amp * 0.8 }); h.burst(s, { at, rise: 0.003, fall: fall * 0.6, hz: hz * 3.4, to: hz * 2, q: 0.8, amp: amp * 0.35 });
  return h.tone(s, at, at + fall, (t) => hz * (1.25 - 0.45 * Math.min(1, ((t - at) / fall) * 2)), (t) => amp * 0.8 * Math.min(1, (t - at) * 250) * Math.max(0, 1 - (t - at) / fall) ** 2.4);
}
/** What the walls round it give back, laid over it, so that nothing stands in an empty space: `wet` of it. */
export function* standing(x: Sides, rate: number, wet: number, o: Parameters<typeof room>[2]): Generator<void, void> { const back = yield* room(x, rate, { round: true, ...o }); for (let c = 0; c < 2; c++) for (let i = 0; i < x[c]!.length; i++) x[c]![i]! += back[c]![i]! * wet; }
/** A short thing, as both ears have it: for how a noise stops. */
export const both = (s: Stroke, pan = 0): Sides => { const l = Float32Array.from(s, (v) => v * (1 - pan * 0.4)), r = Float32Array.from(s, (v) => v * (1 + pan * 0.4)); return [l, r]; };
