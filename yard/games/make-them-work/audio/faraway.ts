// What a town or a city has far off at that hour: a train that whistles for a crossing, a ship that asks for the bridge, a
// garbage truck, a tram, somebody's radio. All of it is over there, and no concern of his.

import { engine } from "./engine.ts";
import { Filter, Loop, type Sides, TAU, clamp, note, room, smooth, wander } from "./tape.ts";
import { TUNE } from "./tune.ts";

export const FAR_RATE = 16_000;
const R = FAR_RATE;
export type Far = { readonly takes: number; /** dB beside the birds. */ readonly loud: number; /** It goes by, from one side to the other. */ readonly passes?: true; draw(take: number): Generator<void, Sides> };

/** What the air leaves of it: nothing sharp, and more of the street than of the thing. */
function* away(t: Loop, under: number, long = 1.8, dry = 0.35): Generator<void, Sides> {
  for (const x of t.sides) { const f = new Filter(R, under, 0.6), g = new Filter(R, under * 1.5, 0.6); for (let i = 0; i < x.length; i++) x[i] = g.put(f.put(x[i]!).low).low; }
  yield; const b = yield* room(t.sides, R, { long, bright: under, size: 2.6 }), n = t.n, out = Math.round(0.4 * R);
  for (let c = 0; c < 2; c++) for (let i = 0; i < n; i++) b[c]![i] = (b[c]![i]! + dry * t.sides[c]![i]!) * Math.min(1, i / out, (n - i) / out);
  return b;
}
/** Several pipes blown at once: a horn. */
function horns(t: Loop, at: number, long: number, keys: readonly number[], loud: number, bright = 1.1): void {
  for (const [i, k] of keys.entries()) { const s = t.stroke(long + 0.5), f = note(k) * t.vary(1, 0.003); t.tone(s, 0, long + 0.4, (x) => f * (0.985 + 0.015 * smooth(x * 6) - 0.02 * smooth((x - long) * 4)), (x) => 0.3 * smooth(x * 9) * clamp(1 - (x - long) / 0.35), bright); t.lay(s, at + i * 0.012, loud, 0); }
}

export const FAR = {
  /** Two long, one short, one long: every crossing in the country hears it so. */
  train: { takes: 2, loud: 8, *draw(take: number) { const t = new Loop(`far.train.${take}`, 19, R), keys = [59, 63, 66, 68, 71]; for (const [at, long] of [[0.6, 2.1], [3.4, 2], [6, 0.6], [7.1, 3.2]] as const) horns(t, at, long * (1 + take * 0.1), keys, 0.2 * (0.75 + at * 0.04)); yield; const near = wander(t, 6, 19); yield* t.air({ name: "far.wheels", hz: () => 170, q: 0.6, amp: (x) => 0.1 * Math.sin((Math.PI * x) / 19) * (0.7 + 0.3 * near(x)), wide: 0.6 }); return yield* away(t, 720, 2.6, 0.2); } },
  /** Long, short, long, short: a ship would like to come through, please. And the bridge answers the same (Duluth). */
  ship: { takes: 1, loud: 6, *draw() { const t = new Loop("far.ship", 20, R); let at = 0.5; for (const long of [2.2, 0.8, 2.2, 0.8]) { horns(t, at, long, [38, 45, 50], 0.34, 1.4); at += long + 0.6; } at += 0.5; for (const long of [1.5, 0.5, 1.5, 0.5]) { horns(t, at, long, [55, 59], 0.14, 1.2); at += long + 0.4; } yield; return yield* away(t, 520, 3.4, 0.2); } },
  /** The two of the bay, who have never agreed on a note (San Francisco). */
  foghorn: { takes: 1, loud: 7, *draw() { const t = new Loop("far.fog", 11, R); horns(t, 0.4, 1.9, [40], 0.6, 1.6); horns(t, 5.4, 1.2, [47.4], 0.4, 1.5); yield; return yield* away(t, 420, 3.6, 0.15); } },
  /** It empties one, puts it down as if it were angry with it, and backs away. */
  truck: { takes: 2, loud: 9, *draw(take: number) {
    const t = new Loop(`far.truck.${take}`, 16, R), lifts = (x: number): number => smooth((x - 2.4) / 0.8) * (1 - smooth((x - 8.2) / 1)), { out } = yield* engine(`far.truck.${take}`, t.n, R, { rpm: (x) => 640 + 420 * lifts(x), load: (x) => 0.4 + 0.5 * lifts(x), every: [1 / 3], rough: 0.3, push: 0.0014, air: 0.4, pipe: [[74, 0.07, 1], [148, 0.05, 0.8], [290, 0.04, 0.5], [610, 0.02, 0.4]] }, false);
    for (let i = 0; i < t.n; i++) { t.l[i]! += out[i]! * 0.5; t.r[i]! += out[i]! * 0.5; }
    const pump = t.stroke(6); t.tone(pump, 0, 5.8, (x) => 330 + 130 * smooth(x / 2) - 90 * smooth((x - 4) / 1.5), (x) => 0.07 * Math.min(1, x * 3, (5.8 - x) * 3), 1.2); t.lay(pump, 2.6, 1);
    for (const [at, l] of [[6.1, 0.5], [6.45, 0.34], [9.1, 0.8], [9.22, 0.4]] as const) { const s = t.stroke(0.8); t.struck(s, 0, [[t.vary(112, 0.05), 0.4, 0.9], [t.vary(236, 0.05), 0.35, 0.7], [t.vary(415, 0.05), 0.28, 0.5], [t.vary(803, 0.05), 0.16, 0.35]], 0.002); t.burst(s, { at: 0, rise: 0.002, fall: 0.12, hz: 700, q: 0.5, amp: 0.7 }); t.lay(s, at, l * 0.7); }
    for (let i = 0; i < 5; i++) { const s = t.stroke(0.5); t.tone(s, 0, 0.42, () => 1180, (x) => 0.05 * Math.min(1, x * 200, (0.42 - x) * 200), 0.4); t.lay(s, 10.8 + i * 0.86, 1); }
    return yield* away(t, 1100, 1.6, 0.4);
  } },
  /** Round the corner, and its bell for somebody who is looking at a phone. */
  tram: { takes: 2, loud: 5, passes: true, *draw(take: number) {
    const t = new Loop(`far.tram.${take}`, 14, R), by = (x: number): number => Math.sin(Math.PI * clamp(x / 14)) ** 2, bell = t.stroke(1.4); t.struck(bell, 0, [[880, 1, 0.4], [1766, 0.7, 0.3], [2420, 0.4, 0.2], [3510, 0.2, 0.1]], 0.0006); for (const at of take === 0 ? [4.4, 4.72] : [5.2, 5.5, 6.1]) t.lay(bell, at, 0.24);
    yield* t.air({ name: "tram.roll", hz: (x) => 210 + 120 * by(x), q: 0.8, amp: (x) => 0.2 * by(x), wide: 0.4 }); const hum = t.stroke(13); t.tone(hum, 0, 12.8, (x) => 300 + 190 * by(x), (x) => 0.05 * by(x), 1); t.lay(hum, 0.4, 1);
    const sing = t.stroke(4); t.tone(sing, 0, 3.6, (x) => 2130 + 60 * Math.sin(x * 2.2), (x) => 0.018 * Math.sin((Math.PI * x) / 3.6) ** 2 * (0.6 + 0.4 * Math.sin(x * 31)), 0.5); t.lay(sing, 6.6, 1); return yield* away(t, 1500, 1.3, 0.5);
  } },
  /** Under a grating. It is felt in the glass on the nightstand before it is heard (New York, Boston). */
  subway: { takes: 1, loud: -1, passes: true, *draw() {
    const t = new Loop("far.subway", 13, R), by = (x: number): number => Math.sin(Math.PI * clamp(x / 13)) ** 1.5; yield* t.air({ name: "sub.low", hz: () => 78, q: 0.9, amp: (x) => 0.5 * by(x), wide: 0.3 }); yield* t.air({ name: "sub.air", hz: (x) => 260 + 240 * by(x), q: 0.6, amp: (x) => 0.14 * by(x), wide: 0.6 });
    const joint = t.stroke(0.3); t.struck(joint, 0, [[88, 0.15, 0.8], [171, 0.1, 0.5], [330, 0.06, 0.3]], 0.003); for (let i = 0; i < 13; i++) for (const d of [0, 0.13]) t.lay(joint, 1.2 + i * 0.82 + d, 0.5 * by(1.2 + i * 0.82)); return yield* away(t, 600, 1.5, 0.5);
  } },
  /** Somebody's radio, three houses down. It plays the only song there is in this game. */
  radio: { takes: 2, loud: 7, *draw(take: number) {
    const beat = 0.62, t = new Loop(`far.radio.${take}`, 20, R), from = take * 16; for (const n of TUNE) { if (n.at < from || n.at >= from + 28) continue; const long = n.long * beat * 0.9, s = t.stroke(long + 0.2), f = note(n.key); t.tone(s, 0, long + 0.15, (x) => f * (1 + 0.005 * Math.sin(x * 34) * smooth(x * 3)), (x) => 0.24 * Math.min(1, x * 40) * clamp((long + 0.15 - x) * 9), 0.9); t.lay(s, 0.8 + (n.at - from) * beat, 0.5); } yield;
    const tick = t.burst(t.stroke(0.08), { at: 0, rise: 0.001, fall: 0.05, hz: 3600, q: 0.6, amp: 0.4 }); for (let i = 0; i < 28; i++) t.lay(tick, 0.8 + i * beat, i % 2 === 0 ? 0.05 : 0.12); for (const x of t.sides) { t.through(x, "high", 420); t.through(x, "low", 1900); } return yield* away(t, 1700, 0.9, 0.4);
  } },
  /** One propeller, over the river where the first one was (Dayton). */
  plane: { takes: 1, loud: 1, passes: true, *draw() { const t = new Loop("far.plane", 22, R), by = (x: number): number => Math.sin(Math.PI * clamp(x / 22)) ** 2, { out } = yield* engine("far.plane", t.n, R, { rpm: (x) => 2350 * (1.05 - 0.1 * smooth(x / 22)), load: () => 0.5, every: [0.5], rough: 0.25, push: 0.0011, air: 0.2, pipe: [[78, 0.1, 1], [157, 0.08, 0.9], [235, 0.06, 0.6], [392, 0.04, 0.4]] }, false); for (let i = 0; i < t.n; i++) { const v = out[i]! * 1.2 * by(i / R); t.l[i]! += v; t.r[i]! += v; } return yield* away(t, 640, 2.2, 0.4); } },
  /** The ride is free for ever, and it has been playing the same waltz since 1925 (Binghamton). */
  carousel: { takes: 1, loud: 4, *draw() {
    const t = new Loop("far.carousel", 17, R), beat = 0.42; for (const [i, k] of [79, 83, 86, 91, 90, 88, 86, 83, 84, 88, 91, 88, 86, 83, 81, 79, 78, 81, 86, 84, 83, 79, 79, 79, 76, 79, 84, 88, 86, 83, 79, 79].entries()) { const s = t.stroke(0.6); for (const [r, a] of [[1, 0.3], [2, 0.14], [3, 0.06]] as const) t.tone(s, 0, 0.4, () => note(k) * r * 1.003, (x) => a * Math.min(1, x * 60, (0.4 - x) * 30), 0.2); t.lay(s, 0.6 + i * beat, 0.4); if (i % 3 === 0) { const b = t.stroke(0.4); t.tone(b, 0, 0.3, () => note(i % 6 === 0 ? 43 : 50), (x) => 0.3 * Math.min(1, x * 50, (0.3 - x) * 20), 1); t.lay(b, 0.6 + i * beat, 0.4); } }
    yield; return yield* away(t, 1500, 1.7, 0.3);
  } },
  /** Tsk, tsk, tsk, tsk, and all the way back: it is a desert, and it has lawns (Yakima, Pueblo). */
  sprinkler: { takes: 2, loud: 13, *draw(take: number) { const t = new Loop(`far.sprinkler.${take}`, 15, R), one = t.burst(t.stroke(0.16), { at: 0, rise: 0.004, fall: 0.11, hz: 3400, q: 0.6, amp: 0.7 }), two = t.burst(t.stroke(0.08), { at: 0, rise: 0.002, fall: 0.05, hz: 2700, q: 0.6, amp: 0.6 }); for (let i = 0; i < 24; i++) t.lay(one, 0.4 + i * 0.4, 0.4 * t.between(0.8, 1), -0.6 + i * 0.05); for (let i = 0; i < 30; i++) t.lay(two, 10.4 + i * 0.105, 0.34, 0.6 - i * 0.04); yield; return yield* away(t, 4200, 0.7, 0.8); } },
  /** It strikes the quarter, and he turns over (Madison, Raleigh, Boston). */
  bell: { takes: 1, loud: -1, *draw() { const t = new Loop("far.bell", 12, R); for (const [at, k] of [[0.4, 76], [1.5, 72], [2.6, 74], [3.7, 67]] as const) { const s = t.stroke(5), f = note(k - 12); t.struck(s, 0, [[f * 0.5, 4.6, 0.4], [f, 3.6, 0.6], [f * 1.19, 2.6, 0.4], [f * 1.5, 2, 0.24], [f * 2, 1.6, 0.4], [f * 2.52, 0.9, 0.18], [f * 3, 0.7, 0.14]], 0.004); t.lay(s, at, 0.4); } yield; return yield* away(t, 1100, 2.8, 0.25); } },
  /** Somebody important is being driven to breakfast (Washington, New York). */
  siren: { takes: 2, loud: 10, passes: true, *draw(take: number) { const t = new Loop(`far.siren.${take}`, 15, R), s = t.stroke(15), by = (x: number): number => Math.sin(Math.PI * clamp(x / 15)) ** 1.4; t.tone(s, 0, 14.9, (x) => (take === 0 ? 720 + 330 * (0.5 - 0.5 * Math.cos((TAU * x) / 3.9)) : x % 1.1 < 0.55 ? 690 : 920) * (1.02 - 0.04 * smooth(x / 15)), (x) => 0.2 * by(x), 1.1); t.lay(s, 0, 0.7); yield; return yield* away(t, 980, 2.6, 0.2); } },
  /** Ding, ding-ding. The man who rings it practises for a contest; there really is one (San Francisco). */
  cablecar: { takes: 2, loud: 9, *draw(take: number) { const t = new Loop(`far.cable.${take}`, 7, R), b = t.stroke(1.2); t.struck(b, 0, [[1245, 0.7, 0.4], [2510, 0.5, 0.3], [3400, 0.3, 0.2], [622, 0.8, 0.2]], 0.0006); for (const at of take === 0 ? [0, 0.42, 0.62, 1.25, 1.67, 1.87, 2.08, 2.5] : [0, 0.21, 0.42, 0.84, 1.05, 1.47]) t.lay(b, 0.5 + at, 0.4 * t.between(0.7, 1)); yield; return yield* away(t, 2100, 1.4, 0.35); } },
} as const satisfies Readonly<Record<string, Far>>;
export type FarName = keyof typeof FAR;
