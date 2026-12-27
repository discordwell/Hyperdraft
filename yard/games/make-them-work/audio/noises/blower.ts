// A leaf blower on somebody's back: two strokes, some 7,000 turns a minute, and a gale out of a pipe. He plays with the
// trigger all the time, up to three leaves. When he lets go it idles, coughs, and is out.

import { engine, motor } from "../engine.ts";
import type { Layers, Noise } from "../kinds.ts";
import { Filter, Hand, type Line, Loop, type Sides, clamp, hissing, on, wander } from "../tape.ts";
import { ears, layers } from "./kit.ts";

const RATE = 32_000, S = 26;
/** The trigger: held, let go to a growl, two short ones at the last leaf, held. */
const TRIGGER: Line = [[0, 0.9], [4.2, 1], [6.8, 0.96], [7.2, 0.42], [8.5, 0.36], [8.8, 0.95], [9.5, 0.98], [9.9, 0.45], [10.5, 0.42], [10.8, 1], [15.5, 0.93], [18.4, 1], [18.9, 0.5], [20.2, 0.4], [20.7, 0.97], [S, 0.9]];
const PIPE = [[240, 0.03, 0.5], [470, 0.024, 0.9], [930, 0.016, 1.1], [1650, 0.01, 0.9], [2900, 0.006, 0.6]] as const;
const revs = (t: number): number => 1100 + 5900 * on(TRIGGER, t);

function* draw(): Generator<void, Layers> {
  const t = new Loop("blower", S, RATE), n = t.n, wob = wander(t, 0.7, S), gale = wander(t, 2.3, S);
  const { out, turn } = yield* engine("blower", n, RATE, { rpm: (x) => revs(x) * (1 + 0.012 * (wob(x) - 0.5)), load: (x) => 0.3 + 0.7 * on(TRIGGER, x), every: [1], rough: 0.42, push: 0.00022, air: 0.7, pipe: PIPE }, true);
  yield* motor(out, RATE, "blower.fan", turn, { lines: [[9, 0.05], [18, 0.02]], loud: (x) => on(TRIGGER, x) ** 2, air: [900, 0.4, 0.5], fast: (x) => 0.5 + 0.7 * on(TRIGGER, x), rough: 0.5, round: true });
  // Leaves that would rather stay: they rush off, turn over, and come to lie a yard further.
  const c = new Loop("blower.leaves", S, RATE), dry = hissing(n, "blower.dry"), f = new Filter(RATE, 3300, 0.9), flap = hissing(n, "blower.flap"), slow = new Filter(RATE, 38, 0.8);
  for (let i = -2048; i < n; i++) { const j = (i + n) % n, x = j / RATE, a = dry[j]!, w = clamp(12 * slow.put(flap[j]!).low + 0.25), v = f.put(a * Math.abs(a) * w).band * (0.2 + 0.8 * gale(x)) * on(TRIGGER, x) ** 1.5; if (i >= 0) { c.l[j]! += v * 0.7; c.r[j]! += v; } if ((i & 65535) === 0) yield; }
  return yield* layers(ears(out, RATE), c.sides, RATE);
}
function* stops(): Generator<void, Sides> {
  const long = 2.9, n = Math.round(long * RATE), TR: Line = [[0, 0.93], [0.3, 0.9], [1.05, 0.16], [1.85, 0.12], [2.3, 0], [long, 0]], FIRES: Line = [[0, 1], [1.62, 1], [1.7, 0], [1.86, 0.75], [1.95, 0]];
  const rpm = (t: number): number => (t > 2.35 ? 0 : 1100 + 5900 * on(TR, t)) * (t > 1.7 ? clamp((2.35 - t) / 0.65) : 1);
  const { out, turn } = yield* engine("blower.stops", n, RATE, { rpm, load: (t) => 0.3 + 0.7 * on(TR, t), fires: (t) => on(FIRES, t), every: [1], rough: 0.7, push: 0.0003, air: 0.8, pipe: PIPE }, false);
  yield* motor(out, RATE, "blower.fan.stops", turn, { lines: [[9, 0.05], [18, 0.02]], loud: (t) => on(TR, t) ** 2, air: [900, 0.4, 0.5], fast: (t) => 0.5 + 0.7 * on(TR, t), rough: 0.5 });
  // One leaf comes down.
  const h = new Hand("blower.leaf", RATE), s = h.stroke(long); h.breath(s, 2.42, 2.8, () => 3100, 0.8, (t) => 0.02 * Math.max(0, Math.sin((t - 2.42) * 41)) * clamp((2.8 - t) * 4)); for (let i = 0; i < n; i++) out[i]! += s[i]!;
  return ears(out, RATE);
}
export const blower: Noise = { seconds: S, rate: RATE, draw, stops, strays: [0.6, 9] };

