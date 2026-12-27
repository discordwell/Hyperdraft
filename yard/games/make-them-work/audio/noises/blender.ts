// A smoothie. Eleven ingredients, one of them ice, and he films it: it howls up, chops, sticks, howls again, and he looks
// at it and gives it another ten seconds. When it stops, it runs down like a siren that has thought better of it.

import { motor, turns } from "../engine.ts";
import type { Layers, Noise } from "../kinds.ts";
import { Filter, Hand, type Line, Loop, type Sides, clamp, hissing, on, wander } from "../tape.ts";
import { ears, layers, several } from "./kit.ts";

const RATE = 32_000, S = 27;
/** How fast it runs, 0 to 1: three jabs, a long one, a look, a long one. */
const RUNS: Line = [[0, 0.95], [5.3, 1], [5.36, 1], [6.3, 0], [8.0, 0], [8.35, 0.8], [8.7, 0.82], [9.3, 0.06], [9.4, 0.06], [9.75, 0.85], [10.1, 0.85], [10.7, 0.06], [10.8, 0.06], [11.2, 0.9], [11.6, 0.9], [12.4, 0], [14.2, 0], [14.75, 0.86], [16, 0.93], [S, 0.95]];
/** Ice is in the way: at first much, at last none. */
const ICE: Line = [[0, 0.25], [5, 0.1], [8, 1], [11.6, 0.8], [14.2, 1], [17, 0.75], [22, 0.45], [S, 0.25]];
const LINES = [[1, 0.035], [2, 0.05], [4, 0.06], [6, 0.035], [8, 0.04], [12, 0.035], [22, 0.04]] as const;
const speed = (x: number): number => 210 * x;

function* draw(): Generator<void, Layers> {
  const t = new Loop("blender", S, RATE), n = t.n, out = new Float32Array(n), sag = wander(t, 0.35, S), thick = wander(t, 1.9, S);
  const run = (x: number): number => on(RUNS, x) * (1 - 0.07 * on(ICE, x) * sag(x) - 0.03 * thick(x)), turn = turns(n, RATE, (x) => speed(run(x)), true);
  yield* motor(out, RATE, "blender", turn, { lines: LINES, loud: (x) => run(x) ** 1.4, air: [1900, 0.45, 0.42], fast: (x) => 0.35 + 0.75 * run(x), rough: 0.7, round: true });
  // What is in the jug goes round with it, and hits the glass.
  const wet = hissing(n, "blender.wet"), jug = new Filter(RATE, 640, 1.2);
  for (let i = -2048; i < n; i++) { const j = (i + n) % n, x = j / RATE, r = run(x), v = jug.put(wet[j]! * (0.3 + 0.7 * Math.sin(6.2832 * turn[j]! * 0.25))).band * 0.8 * r * (0.4 + 0.6 * thick(x)); if (i >= 0) out[j]! += v; }
  yield;
  const c = new Loop("blender.ice", S, RATE), chips = several(c, 9, () => { const s = c.stroke(0.09), f = c.between(0.8, 1.35); c.struck(s, 0, [[1240 * f, 0.03, 0.5], [2310 * f, 0.035, 0.55], [3870 * f, 0.022, 0.4], [5600 * f, 0.012, 0.2]], 0.0003); return c.burst(s, { at: 0, rise: 0.0004, fall: 0.025, hz: 2600 * f, q: 0.7, amp: 0.8 }); });
  for (let at = 0; at < S; at += 0.012 + 0.05 * c.rng()) { const r = on(RUNS, at), i = on(ICE, at); if (r < 0.1 || c.rng() > i * 0.9) continue; const s = chips.next(), loud = r * i * c.between(0.2, 1) ** 2; c.lay(s, at, loud * 0.5, c.between(-0.5, 0.5), c.vary(1, 0.12)); t.lay(s, at, loud * 0.28, c.between(-0.3, 0.3), c.vary(0.8, 0.12)); }
  const two = ears(out, RATE); for (let i = 0; i < n; i++) { two[0]![i]! += t.l[i]!; two[1]![i]! += t.r[i]!; }
  return yield* layers(two, c.sides, RATE, { under: 1150, long: 0.7 });
}
function* stops(): Generator<void, Sides> {
  const long = 2.6, n = Math.round(long * RATE), out = new Float32Array(n), run = (t: number): number => clamp(1 - t / 1.25) ** 1.3 * 0.95, turn = turns(n, RATE, (t) => speed(run(t)), false);
  yield* motor(out, RATE, "blender", turn, { lines: LINES, loud: (t) => run(t) ** 1.3, air: [1900, 0.45, 0.42], fast: (t) => 0.35 + 0.75 * run(t), rough: 0.5 });
  // The switch; and then he sets the lid down.
  const h = new Hand("blender.stops", RATE), s = h.stroke(long);
  h.struck(s, 0.01, [[1900, 0.02, 0.3], [3400, 0.012, 0.2]]); for (const [at, l] of [[1.72, 0.2], [1.79, 0.1]] as const) h.struck(s, at, [[520 * h.vary(1, 0.05), 0.05, l], [1130, 0.04, l * 0.7], [2050, 0.02, l * 0.4]]);
  for (let i = 0; i < n; i++) out[i]! += s[i]!;
  return ears(out, RATE);
}
export const blender: Noise = { seconds: S, rate: RATE, draw, stops };
