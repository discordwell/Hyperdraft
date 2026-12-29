// Typing. He writes his book about failing, on a keyboard he has chosen for its sound, and takes most of it back. In the
// house where the light is always on there are twelve of them.

import type { Layers, Noise } from "../kinds.ts";
import { Hand, Loop, type Sides, type Stroke } from "../tape.ts";
import { layers, several, standing, thump } from "./kit.ts";

const RATE = 32_000;
/** One key: it clicks on the way down, lands on the board, and clicks again as it comes up. `heavy`: 0 a letter, 1 the long one, 2 the last word of a paragraph. */
export function key(h: Hand, heavy: number, up = h.between(0.06, 0.1)): Stroke {
  const s = h.stroke(0.2), f = h.vary(heavy === 0 ? 1 : heavy === 1 ? 0.84 : 0.76, 0.08), land = 0.006, low = heavy === 0 ? 0.04 : 0.06;
  // All of it is over at once: a key that rang would be a firecracker.
  h.burst(s, { at: 0, rise: 0.0003, fall: 0.0036, hz: 5760 * f, q: 0.5, amp: 0.8 }); h.burst(s, { at: land, rise: 0.0004, fall: 0.007, hz: 3600 * f, q: 0.6, amp: 0.5 });
  h.struck(s, land, [[310 * f, 0.022, low], [720 * f, 0.018, low * 0.8], [1700 * f, 0.02, 0.15], [2900 * f, 0.015, 0.12]], 0.0005);
  if (heavy > 0) h.burst(s, { at: land + 0.006, rise: 0.0004, fall: 0.007, hz: 2300 * f, q: 0.7, amp: 0.25 });
  return h.burst(s, { at: up, rise: 0.0004, fall: 0.0042, hz: 4680 * f, q: 0.6, amp: 0.4 });
}
type Board = { readonly letters: () => Stroke; readonly long: () => Stroke; readonly enter: () => Stroke };
const board = (t: Loop): Board => ({ letters: several(t, 14, () => key(t, 0)).next, long: several(t, 3, () => key(t, 1)).next, enter: several(t, 2, () => key(t, 2)).next });

/** Somebody writes from `from` to `to`: words, a sentence, and the way back. `quick`: letters a second; `doubts`: how often it is all taken back. */
function writes(t: Loop, b: Board, from: number, to: number, o: { readonly quick: number; readonly doubts: number; readonly loud: number; readonly pan: number; readonly key: number }): void {
  let at = from;
  const press = (s: Stroke, loud: number): void => t.lay(s, at, o.loud * loud * t.between(0.7, 1.1), o.pan + t.between(-0.12, 0.12), o.key * t.vary(1, 0.03));
  while (at < to) {
    for (let words = 3 + Math.floor(t.rng() * 6); words > 0 && at < to; words--) {
      for (let k = 2 + Math.floor(t.rng() * 7); k > 0 && at < to; k--) { press(b.letters(), 0.75); at += (1 / o.quick) * t.between(0.6, 1.5); }
      press(b.long(), 0.75); at += (1 / o.quick) * t.between(0.9, 1.9);
      if (t.chance(0.16)) at += t.between(0.25, 0.7);
    }
    if (at >= to) break;
    if (t.chance(o.doubts)) { at += t.between(0.5, 1.1); const all = 9 + Math.floor(t.rng() * 16); for (let k = 0; k < all && at < to; k++) { press(b.letters(), 0.8); at += 0.085 + 0.1 * Math.exp(-k); } at += t.between(0.4, 0.9); }
    else { at += t.between(0.1, 0.3); press(b.enter(), 0.95); at += t.between(0.5, 1.4); }
  }
}
function* book(): Generator<void, Layers> {
  const t = new Loop("typing", 34, RATE), b = board(t); yield;
  writes(t, b, 0.2, 33, { quick: 8.6, doubts: 0.55, loud: 0.62, pan: 0, key: 1 });
  yield* t.air({ name: "typing.room", hz: () => 900, q: 0.3, amp: () => 0.004, wide: 1 });
  yield* standing(t.sides, RATE, 0.14, { long: 0.25, bright: 4600, size: 0.6 });
  // Beside him: the chair, and a breath through the nose before each good sentence.
  const c = new Loop("typing.close", 34, RATE);
  for (const [at, hz] of [[4.4, 610], [15.2, 540], [25.7, 660]] as const) { const s = c.stroke(0.7); c.tone(s, 0.02, 0.6, (x) => hz * (1 + 0.25 * Math.sin(x * 9)), (x) => 0.04 * Math.sin(Math.PI * Math.min(1, x / 0.6)) * (0.5 + 0.5 * Math.sin(x * 310)), 1.6); c.lay(s, at, 0.6, 0.2); }
  for (const at of [9.6, 20.8, 31.4]) { const s = c.stroke(0.8); c.breath(s, 0, 0.75, () => 1900, 0.8, (x) => 0.12 * Math.sin(Math.PI * Math.min(1, x / 0.75)) ** 2); c.lay(s, at, 1, -0.1); }
  return yield* layers(t.sides, c.sides, RATE, { under: 1100, long: 0.6 });
}
/** The last sentence, faster and faster, the last word of it; and the lid. */
function* shuts(): Generator<void, Sides> {
  const long = 2.7, t = new Loop("typing.shuts", long, RATE), b = board(t); let at = 0;
  for (let i = 0; i < 11; i++) { t.lay(b.letters(), at, 0.5, 0); at += 0.115 - i * 0.004; }
  t.lay(b.enter(), at + 0.1, 0.9); at += 0.85;
  const lid = t.stroke(0.5); thump(t, lid, 0.09, 150, 0.12, 0.7); t.burst(lid, { at: 0, rise: 0.08, fall: 0.03, hz: 700, q: 0.7, amp: 0.1 }); t.struck(lid, 0.09, [[930, 0.03, 0.2], [2100, 0.02, 0.12]]); t.lay(lid, at, 0.7);
  yield; return t.sides;
}
export const typing: Noise = { seconds: 34, rate: RATE, draw: book, stops: shuts };

/** Twelve founders, one house, one of them always awake. He sits beside one; five more are heard from the other rooms. */
function* house(): Generator<void, Layers> {
  const t = new Loop("lighthouse", 30, RATE);
  for (let i = 0; i < 6; i++) { const b = board(t); writes(t, b, 0.1 + i * 0.17, 29.2, { quick: 6.5 + i * 0.9, doubts: 0.12 + 0.05 * i, loud: [0.09, 0.6, 0.07, 0.12, 0.08, 0.06][i]!, pan: -0.8 + i * 0.32, key: 0.82 + i * 0.085 }); yield; }
  // What they are building runs in the cupboard.
  yield* t.air({ name: "house.fans", hz: () => 900, q: 0.3, amp: () => 0.008, wide: 0.7 });
  yield* standing(t.sides, RATE, 0.16, { long: 0.3, bright: 4200, size: 0.8 });
  const c = new Loop("house.close", 30, RATE), can = c.stroke(0.4);
  c.burst(can, { at: 0, rise: 0.001, fall: 0.03, hz: 3600, q: 0.7, amp: 0.7 }); c.breath(can, 0.03, 0.4, () => 5200, 0.6, (x) => 0.2 * Math.exp(-(x - 0.03) * 9)); c.struck(can, 0, [[1460, 0.05, 0.3], [2620, 0.04, 0.25]]);
  c.lay(can, 6.3, 0.5, -0.5); c.lay(can, 21.9, 0.4, 0.6, 1.08);
  return yield* layers(t.sides, c.sides, RATE, { under: 1100, long: 0.6 });
}
/** One after another stops, the last one in the middle of a word. Somebody turns off the light. */
function* dark(): Generator<void, Sides> {
  const t = new Loop("lighthouse.dark", 3.4, RATE);
  for (let i = 0; i < 5; i++) { const b = board(t); writes(t, b, 0.02 * i, 0.35 + i * 0.33, { quick: 7 + i * 0.6, doubts: 0, loud: [0.1, 0.5, 0.09, 0.14, 0.4][i]!, pan: -0.8 + i * 0.4, key: 0.85 + i * 0.09 }); }
  yield; const c = t.stroke(0.3); t.struck(c, 0, [[1250, 0.02, 0.5], [2700, 0.015, 0.4], [420, 0.03, 0.3]], 0.0004); t.lay(c, 2.75, 0.5, 0.3);
  const end = Math.round(3.2 * RATE); return [t.l.slice(0, end), t.r.slice(0, end)];
}
export const lighthouse: Noise = { seconds: 30, rate: RATE, draw: house, stops: dark };
