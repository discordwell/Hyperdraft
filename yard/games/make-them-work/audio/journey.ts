// The night bus between two cities, and the last picture.

import { engine } from "./engine.ts";
import { LEVELS } from "./levels.ts";
import type { Drawn } from "./live.ts";
import { thump } from "./noises/kit.ts";
import { Loop, type Line, type Sides, clamp, gain, on, wander } from "./tape.ts";

export const BUS_RATE = 16_000, BUS_S = 40;
/** She changes up twice, and once down for a town that is asleep. */
const REVS: Line = [[0, 1290], [9, 1330], [9.4, 1010], [9.9, 1030], [20, 1180], [20.4, 960], [21, 980], [27.5, 900], [30, 740], [31, 1120], [36, 1270], [BUS_S, 1290]];
/** Six cylinders under the floor, wet tyres, a strap that knocks, and for one corner the indicator. */
export function* bus(): Generator<void, Sides> {
  const t = new Loop("bus", BUS_S, BUS_RATE), n = t.n, road = wander(t, 7, BUS_S), { out } = yield* engine("bus", n, BUS_RATE, { rpm: (x) => on(REVS, x), load: (x) => clamp(0.5 + (on(REVS, x + 0.4) - on(REVS, x)) / 200), every: [1 / 3], rough: 0.16, push: 0.0016, air: 0.18, pipe: [[63, 0.09, 0.9], [118, 0.07, 0.9], [205, 0.05, 0.6], [390, 0.03, 0.3], [760, 0.02, 0.14]] }, true);
  for (let i = 0; i < n; i++) { t.l[i]! += out[i]! * 0.6; t.r[i]! += out[(i - 9 + n) % n]! * 0.6; }
  yield* t.air({ name: "bus.road", hz: (x) => 260 + 120 * road(x), q: 0.5, amp: (x) => 0.026 + 0.02 * road(x), wide: 0.9 }); yield* t.air({ name: "bus.wet", hz: (x) => 2100 + 500 * road(x + 5), q: 0.5, amp: (x) => 0.003 + 0.004 * road(x + 3), wide: 1 });
  const tap = thump(t, t.stroke(0.12), 0, 260, 0.05, 0.4), click = t.struck(t.stroke(0.05), 0, [[1300, 0.02, 0.5], [2600, 0.014, 0.4]], 0.0003), hole = thump(t, t.stroke(0.4), 0, 58, 0.22, 1);
  for (let at = 0.8; at < BUS_S - 1; at += t.between(0.9, 4.2)) t.lay(tap, at, 0.06 * t.between(0.4, 1), 0.6, t.vary(1, 0.1)); for (let i = 0; i < 14; i++) t.lay(click, 26.6 + i * 0.36, i % 2 === 0 ? 0.045 : 0.032, -0.3, i % 2 === 0 ? 1 : 0.86); for (const at of [5.3, 15.8, 24.4, 37.2]) { t.lay(hole, at, 0.3); t.lay(hole, at + 0.19, 0.22, 0, 1.1); }
  return t.sides;
}
/** On the bus, dB, so that a tune can lie on it. */
export const BUS_LEVEL = -12;

/** How many of them mow, as the pitch of each against the first one's: G, G, B, D, and the low D. On the first day it was one, and it was out of tune with him; now they are the chord he whistles over. */
const CHORUS: readonly (readonly [rate: number, pan: number, from: number])[] = [[1, -0.2, 0], [1.25, 0.65, 0.31], [0.75, -0.75, 0.62], [1.5, 0.35, 0.17], [1.003, 0.05, 0.8]];
/** The last picture: all of them mow, and together they are exactly as loud as one was on the first morning (`badly` as it was then). */
export function lawn(ctx: BaseAudioContext, to: AudioNode, d: Drawn, at: number): (until: number) => void {
  const all = ctx.createGain(), [far, body] = LEVELS["mower"] ?? [0, 0, 0, 0]; all.gain.setValueAtTime(0, at); all.gain.linearRampToValueAtTime(1, at + 1.4); all.connect(to); const on: AudioBufferSourceNode[] = [];
  for (const [rate, pan, from] of CHORUS) for (const [layer, level, share] of [["body", body!, 0.5], ["far", far!, 0.72]] as const) { const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(), f = ctx.createBiquadFilter(); s.buffer = d.layers[layer]; s.loop = true; s.playbackRate.value = rate; f.type = "lowpass"; f.frequency.value = 3600; g.gain.value = (gain(level) * share) / Math.sqrt(CHORUS.length); p.pan.value = pan; s.connect(f).connect(g).connect(p).connect(all); s.start(at, from * d.layers[layer].duration); on.push(s); }
  return (until) => { for (const s of on) s.stop(until + 0.05); };
}
