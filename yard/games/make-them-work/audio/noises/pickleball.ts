// He retired at forty. A plastic ball with holes in it, on a paddle that is nearly a drum: pock, tick, pock, tick, for
// as long as it is light, and it gets light at half past four. A rally goes slower, slower, and then very fast.

import type { Layers, Noise } from "../kinds.ts";
import { Hand, Loop, type Sides, type Stroke } from "../tape.ts";
import { says } from "../voice.ts";
import { layers, several, standing } from "./kit.ts";

const RATE = 32_000, S = 31;
const pock = (h: Hand): Stroke => { const s = h.stroke(0.12), f = h.vary(1, 0.045); h.struck(s, 0, [[1170 * f, 0.02, 0.9], [1340 * f, 0.014, 0.55], [2280 * f, 0.01, 0.42], [560 * f, 0.02, 0.4], [3900 * f, 0.006, 0.2]], 0.0003); return h.burst(s, { at: 0, rise: 0.0004, fall: 0.014, hz: 1800 * f, q: 0.5, amp: 0.9 }); };
const tick = (h: Hand): Stroke => { const s = h.stroke(0.1), f = h.vary(1, 0.05); h.struck(s, 0, [[930 * f, 0.022, 0.6], [1640 * f, 0.014, 0.4], [2900 * f, 0.008, 0.2]], 0.0005); return h.burst(s, { at: 0, rise: 0.0005, fall: 0.014, hz: 1500 * f, q: 0.5, amp: 0.7 }); };
/** A shoe on the hard court. */
const squeak = (h: Hand): Stroke => { const s = h.stroke(0.2), f = h.between(1500, 2300); h.tone(s, 0, h.between(0.05, 0.13), (t) => f * (1 + t * 2.2), (t) => 0.07 * Math.sin(Math.PI * Math.min(1, t / 0.1)), 1.2); return h.burst(s, { at: 0, rise: 0.02, fall: 0.07, hz: 900, q: 0.6, amp: 0.2 }); };

function rally(t: Loop, c: Loop, at: number, hits: number, o: { readonly loud: number; readonly pan: number; readonly key: number; readonly pocks: () => Stroke; readonly ticks: () => Stroke }): number {
  let side = 1;
  for (let i = 0; i < hits; i++) {
    const quick = i > hits - 6, last = i === hits - 1, gap = quick ? 0.44 - 0.055 * (i - (hits - 6)) : t.between(0.86, 1.14);
    t.lay(o.pocks(), at, o.loud * t.between(0.7, 1), o.pan + side * 0.22, o.key * t.vary(1, 0.03));
    if (!quick && !last) t.lay(o.ticks(), at + gap * t.between(0.58, 0.68), o.loud * 0.42, o.pan - side * 0.14, o.key);
    if (t.chance(0.3)) c.lay(squeak(c), at + gap * 0.4, o.loud, o.pan - side * 0.2, 1);
    at += gap; side = -side;
  }
  // Out. It bounces off by itself.
  let hop = 0.42, l = 0.4; at += 0.25; for (let i = 0; i < 6; i++) { t.lay(o.ticks(), at, o.loud * l, o.pan + side * (0.2 + i * 0.07), o.key); at += hop; hop *= 0.72; l *= 0.72; }
  return at;
}
function* draw(): Generator<void, Layers> {
  const t = new Loop("pickleball", S, RATE), c = new Loop("pickleball.close", S, RATE), p = several(t, 8, () => pock(t)).next, k = several(t, 6, () => tick(t)).next;
  let at = 0.15; while (at < S - 9) at = rally(t, c, at, 7 + Math.floor(t.rng() * 5), { loud: 0.7, pan: 0, key: 1, pocks: p, ticks: k }) + t.between(1.6, 2.6);
  yield;
  // Two more courts beside it, for there are always more.
  for (const [from, loud, pan, key] of [[1.4, 0.2, -0.65, 0.93], [0.7, 0.13, 0.75, 1.08]] as const) { let x = from; while (x < S - 8) x = rally(t, c, x, 6 + Math.floor(t.rng() * 7), { loud, pan, key, pocks: p, ticks: k }) + t.between(1.4, 3); }
  // Somebody says the score, all three numbers of it.
  const v = new Hand("pickleball.voice", RATE);
  const man = { pitch: 126, song: 0.8, head: 1, slow: 0.95, breath: 0.25, press: 0.7 };
  t.lay(says(v, "F AO1 R , T UW1 , W AH1 N .", man), 13.6, 0.016, 0.3); t.lay(says(v, "N AY1 S !", { ...man, pitch: 190, head: 1.12 }), 27.7, 0.018, -0.3);
  yield* t.air({ name: "court", hz: () => 380, q: 0.4, amp: () => 0.006, wide: 1 });
  yield* standing(t.sides, RATE, 0.18, { long: 0.5, bright: 3000, size: 1.6 });
  return yield* layers(t.sides, c.sides, RATE, { under: 1500, long: 1, dry: 0.8 });
}
/** The ball goes over the fence, and one listens to it for as long as one can. */
function* gone(): Generator<void, Sides> {
  const t = new Loop("pickleball.gone", 3.4, RATE), p = several(t, 4, () => pock(t)).next, k = several(t, 4, () => tick(t)).next;
  t.lay(p(), 0.02, 0.7, -0.2); t.lay(p(), 0.42, 0.95, 0.2, 0.94); let at = 1.35, hop = 0.36, l = 0.3; for (let i = 0; i < 9; i++) { t.lay(k(), at, l, 0.4 + i * 0.05, 0.96); at += hop; hop *= 0.79; l *= 0.7; }
  yield* standing(t.sides, RATE, 0.3, { long: 0.7, bright: 2800, size: 1.6, round: false }); return t.sides;
}
export const pickleball: Noise = { seconds: S, rate: RATE, draw, stops: gone };
