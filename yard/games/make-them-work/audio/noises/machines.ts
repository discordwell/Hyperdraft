// Machines that somebody loves: the car wash he opens for the thirteenth time, the espresso machine at the second
// breakfast, the gun that beats the muscles of a man who slept eight hours and eleven minutes, and the robot that cleans
// an office at night and has never once found the way out of it.

import { motor, turns } from "../engine.ts";
import type { Layers, Noise } from "../kinds.ts";
import { Hand, type Line, Loop, type Sides, type Stroke, clamp, note, on, wander } from "../tape.ts";
import { says } from "../voice.ts";
import { ears, layers, over, several, standing, thump } from "./kit.ts";

const RATE = 32_000;

// ---- the car wash --------------------------------------------------------------------------------------------------------

const WASH = 30;
/** Water, then the brushes, then the wind; and then the next car is there. */
const WATER: Line = [[0, 0.75], [6, 1], [9.5, 0.55], [16, 0.4], [17.2, 0], [27.6, 0], [28.2, 0.6], [WASH, 0.75]], BRUSH: Line = [[0, 0], [2.4, 0], [3.6, 1], [15, 1], [16.6, 0], [WASH, 0]], WIND: Line = [[0, 0], [16.2, 0], [18.6, 1], [25.4, 1], [27.8, 0], [WASH, 0]];
function* wash(): Generator<void, Layers> {
  const t = new Loop("carwash", WASH, RATE), n = t.n, spray = wander(t, 1.6, WASH), side = wander(t, 5, WASH);
  yield* t.air({ name: "wash.water", hz: (x) => 3600 + 1500 * spray(x), q: 0.45, amp: (x) => 0.16 * on(WATER, x) * (0.75 + 0.25 * spray(x)), wide: 0.8 });
  yield* t.air({ name: "wash.roof", hz: () => 900, q: 0.6, amp: (x) => 0.1 * on(WATER, x) * (0.6 + 0.4 * side(x)), wide: 0.6 });
  // Two thousand strips of cloth on a post go round nearly twice a second, and every one of them hits the car.
  const slaps = several(t, 9, () => { const s = t.stroke(0.3), f = t.vary(1, 0.12); const e = (x: number): number => (x < 0.05 ? Math.sin((Math.PI / 2) * (x / 0.05)) ** 2 : Math.exp(-(x - 0.05) / 0.045)); t.breath(s, 0, 0.29, (x) => (620 - 900 * x) * f, 0.5, (x) => 0.7 * e(x)); return t.breath(s, 0, 0.29, (x) => (2300 - 2600 * x) * f, 0.5, (x) => 0.5 * e(x)); });
  for (const [turn, pan, off] of [[1.93, -0.5, 0], [1.8, 0.55, 0.23]] as const) for (let at = off; at < WASH; at += 1 / (turn * 3)) { const l = on(BRUSH, at); if (l > 0.02) t.lay(slaps.next(), at + t.between(-0.012, 0.012), 0.34 * l * t.between(0.55, 1), pan, t.vary(1, 0.07)); }
  yield;
  const out = new Float32Array(n), turn = turns(n, RATE, (x) => 20 + 40 * on(WIND, x), true);
  yield* motor(out, RATE, "wash.wind", turn, { lines: [[1, 0.02], [7, 0.05], [14, 0.02]], loud: (x) => on(WIND, x) ** 1.4, air: [760, 0.35, 0.62], fast: (x) => 0.35 + 0.7 * on(WIND, x), rough: 0.6, round: true });
  const pump = turns(n, RATE, () => 29.2, true); yield* motor(out, RATE, "wash.pump", pump, { lines: [[1, 0.02], [2, 0.04], [4, 0.025], [6, 0.015]], loud: (x) => 0.3 + 0.7 * on(WATER, x), air: [240, 0.7, 0.05], rough: 0.4, round: true });
  over(t.sides, ears(out, RATE)); yield* standing(t.sides, RATE, 0.4, { long: 0.9, bright: 3600, size: 1.4 });
  const c = new Loop("carwash.close", WASH, RATE);
  // The chain that pulls the car, and at the end the light turns green with a bell.
  const link = several(c, 5, () => { const s = c.stroke(0.16); c.struck(s, 0, [[c.vary(430, 0.05), 0.06, 0.5], [c.vary(1190, 0.05), 0.05, 0.4], [c.vary(2660, 0.05), 0.03, 0.3]], 0.0006); return c.burst(s, { at: 0, rise: 0.001, fall: 0.03, hz: 2400, q: 0.6, amp: 0.4 }); });
  for (let i = 0; i < 60; i++) if (i % 12 !== 7) c.lay(link.next(), i * 0.5 + c.between(0, 0.03), 0.3 * c.between(0.4, 1), -0.2, 0.9);
  return yield* layers(t.sides, c.sides, RATE, { under: 800 });
}
function* washed(): Generator<void, Sides> {
  const long = 4.2, t = new Loop("carwash.stops", long, RATE), n = t.n, out = new Float32Array(n), run = (x: number): number => clamp(1 - x / 2.1) ** 1.5, turn = turns(n, RATE, (x) => 60 * run(x) + 0.01, false);
  yield* motor(out, RATE, "wash.wind", turn, { lines: [[1, 0.02], [7, 0.05], [14, 0.02]], loud: run, air: [760, 0.35, 0.62], fast: (x) => 0.35 + 0.7 * run(x), rough: 0.6 });
  over(t.sides, ears(out, RATE));
  // It drips.
  for (const [at, f, l] of [[1.5, 900, 0.3], [2.1, 1250, 0.34], [2.62, 820, 0.28], [3.5, 1100, 0.24]] as const) { const s = t.stroke(0.12); t.tone(s, 0, 0.06, (x) => f * (1 + 9 * x), (x) => 0.5 * Math.exp(-x * 60) * Math.min(1, x * 900)); t.burst(s, { at: 0, rise: 0.0005, fall: 0.01, hz: 3600, q: 0.7, amp: 0.3 }); t.lay(s, at, l * 0.45, at % 1 > 0.5 ? 0.4 : -0.3); }
  yield* standing(t.sides, RATE, 0.4, { long: 0.9, bright: 3600, size: 1.4, round: false }); return t.sides;
}
export const carwash: Noise = { seconds: WASH, rate: RATE, draw: wash, stops: washed };

// ---- the espresso machine -------------------------------------------------------------------------------------------------

const BAR = 33;
const GRIND: Line = [[0, 0], [0.7, 0], [0.85, 1], [5.2, 1], [5.55, 0], [BAR, 0]], PUMP: Line = [[0, 0], [10.4, 0], [10.5, 0.7], [12.5, 1], [19.6, 0.9], [19.7, 0], [BAR, 0]], STEAM: Line = [[0, 0], [21.2, 0], [21.25, 1], [21.6, 0.5], [22.2, 0.9], [27.4, 0.75], [27.5, 0], [28.6, 0], [28.65, 0.8], [29, 0.7], [29.05, 0], [BAR, 0]];
const wooden = (h: Hand, at: Stroke, when: number, amp: number): void => { thump(h, at, when, 165, 0.09, amp); h.struck(at, when, [[390, 0.05, amp * 0.5], [880, 0.03, amp * 0.35], [1700, 0.02, amp * 0.25]], 0.0006); };
const china = (h: Hand, f: number): Stroke => { const s = h.stroke(0.5); h.struck(s, 0, [[2150 * f, 0.16, 0.4], [3480 * f, 0.12, 0.35], [5220 * f, 0.07, 0.25], [7100 * f, 0.04, 0.12]], 0.0003); h.struck(s, 0.045, [[2210 * f, 0.1, 0.18], [3560 * f, 0.08, 0.15]], 0.0003); return h.burst(s, { at: 0, rise: 0.0003, fall: 0.006, hz: 4200, q: 0.6, amp: 0.4 }); };
function* bar(): Generator<void, Layers> {
  const t = new Loop("espresso", BAR, RATE), n = t.n, out = new Float32Array(n), beans = wander(t, 0.3, BAR), foam = wander(t, 0.8, BAR);
  // It grinds.
  yield* motor(out, RATE, "espresso.mill", turns(n, RATE, (x) => 24 + 3 * on(GRIND, x), true), { lines: [[1, 0.02], [4, 0.035], [8, 0.03], [24, 0.012]], loud: (x) => on(GRIND, x) * (0.8 + 0.2 * beans(x)), air: [2500, 0.4, 0.42], rough: 0.9, round: true });
  // It presses: a pump that shakes sixty times a second, deeper as the water finds its way.
  yield* motor(out, RATE, "espresso.pump", turns(n, RATE, () => 60, true), { lines: [[1, 0.05], [2, 0.09], [3, 0.05], [4, 0.05], [5, 0.02], [7, 0.02], [9, 0.012]], loud: (x) => on(PUMP, x), air: [640, 0.8, 0.07], rough: 0.5, round: true });
  over(t.sides, ears(out, RATE));
  // Steam: it spits, screams while there is air in it, and turns deep as the milk goes round.
  yield* t.air({ name: "espresso.steam", hz: (x) => 5200 - 420 * clamp(x - 22, 0, 5), q: 0.5, amp: (x) => 0.26 * on(STEAM, x) * (0.7 + 0.3 * foam(x)), wide: 0.4 });
  yield* t.air({ name: "espresso.milk", hz: (x) => 420 + 70 * clamp(x - 22, 0, 5.4), q: 2.2, amp: (x) => (x > 22 && x < 27.5 ? 0.3 * on(STEAM, x) * foam(x) : 0), wide: 0.3 });
  const knock = t.stroke(0.9); wooden(t, knock, 0, 1); wooden(t, knock, 0.31, 0.8); t.lay(knock, 7.1, 0.6, -0.4);
  const tamp = t.stroke(0.3); wooden(t, tamp, 0, 0.5); t.lay(tamp, 9.3, 0.4, -0.2);
  const jug = t.stroke(0.7); for (const at of [0, 0.26]) { thump(t, jug, at, 240, 0.06, 0.5); t.struck(jug, at, [[1320, 0.12, 0.3], [2890, 0.07, 0.2]], 0.0006); } t.lay(jug, 28, 0.35, 0.2);
  t.lay(china(t, 1), 20.3, 0.3, 0.5); t.lay(china(t, 0.94), 30.4, 0.34, 0.35); t.lay(china(t, 1.07), 14.9, 0.14, -0.7);
  yield* standing(t.sides, RATE, 0.22, { long: 0.6, bright: 3600 });
  // The room: people who have met to have met.
  const c = new Loop("espresso.close", BAR, RATE), v = new Hand("espresso.room", RATE), talk = ["S OW1 AY1 M AX L EY1 V ER IH JH IH NG , DH AX S P EY1 S .", "AH1 B S AX L UW1 T L IY .", "W IY SH UH D D UW1 L AH1 N CH ?", "IH T S R IY1 L IY AX B AW1 T K AX M Y UW1 N AX T IY ."].map((x) => x.replace(/\bV\b/g, "VV"));
  for (let i = 0; i < 9; i++) { c.lay(says(v, talk[i % 4]!, { pitch: [118, 196, 141, 214, 104][i % 5]!, song: 0.8, head: [1, 1.16, 1.02, 1.18, 0.97][i % 5]!, slow: 0.95, breath: 0.3, press: 0.5 }), 0.8 + i * 3.6 + c.between(0, 0.9), 0.05, c.between(-0.9, 0.9)); yield; }
  yield* standing(c.sides, RATE, 1.2, { long: 0.7, bright: 2600 });
  return yield* layers(t.sides, c.sides, RATE, { under: 900, long: 0.6 });
}
/** The steam is shut, the cup is set down in front of him, and he turns the handle outward for the picture. */
function* served(): Generator<void, Sides> {
  const t = new Loop("espresso.stops", 2.6, RATE);
  yield* t.air({ name: "espresso.shut", hz: (x) => 4800 - 2600 * Math.min(1, x), q: 0.6, amp: (x) => 0.24 * clamp(1 - x / 0.45) ** 2, wide: 0.4 });
  t.lay(china(t, 1), 1, 0.4, 0.1); const s = t.stroke(0.5); t.breath(s, 0, 0.4, () => 3300, 2, (x) => 0.05 * Math.sin(Math.PI * Math.min(1, x / 0.4))); t.lay(s, 1.55, 1, 0.1);
  yield* standing(t.sides, RATE, 0.22, { long: 0.6, bright: 3600, round: false }); return t.sides;
}
export const espresso: Noise = { seconds: BAR, rate: RATE, draw: bar, stops: served };

// ---- the gun ----------------------------------------------------------------------------------------------------------------

const BEAT = 28;
/** Where he holds it, second by second: how hard (0 in the air), and how much of it is bone. */
const HOLDS: Line = [[0, 0.8], [3.8, 0.9], [4.2, 0.1], [4.9, 0.1], [5.2, 0.7], [8, 1], [9.4, 0.55], [12.5, 0.85], [12.9, 0], [14.6, 0], [14.9, 0.9], [18, 0.7], [20.5, 1], [23.8, 0.6], [24.2, 0.05], [25, 0.05], [25.3, 0.85], [BEAT, 0.8]], BONE: Line = [[0, 0], [5.2, 0], [7.2, 0.8], [8.4, 0.9], [9.2, 0], [15, 0], [19.6, 0.1], [20.4, 1], [21.2, 0.1], [BEAT, 0]];
function* gun(from: { readonly seconds: number; readonly holds: Line; readonly bone: Line; readonly runs: Line; readonly name: string; readonly round: boolean }): Generator<void, Sides> {
  const t = new Loop(from.name, from.seconds, RATE), n = t.n, out = new Float32Array(n), hum = wander(t, 1.3, from.seconds), hz = (x: number): number => (44 - 5.5 * on(from.holds, x) + 0.8 * hum(x)) * on(from.runs, x) + 0.01, turn = turns(n, RATE, hz, from.round);
  yield* motor(out, RATE, `${from.name}.motor`, turn, { lines: [[3, 0.03], [6, 0.08], [9, 0.05], [12, 0.07], [24, 0.03]], loud: (x) => on(from.runs, x), air: [2300, 0.5, 0.1], rough: 0.4, round: from.round });
  // Each stroke of it: a rubber ball on a thigh, or on what is under it.
  const soft = several(t, 6, () => { const s = thump(t, t.stroke(0.09), 0, 105, 0.05, 0.9); return t.burst(s, { at: 0, rise: 0.0015, fall: 0.014, hz: 900, q: 0.5, amp: 0.45 }); }), hard = several(t, 5, () => { const s = t.stroke(0.05); t.struck(s, 0, [[t.vary(520, 0.05), 0.02, 0.6], [t.vary(1270, 0.05), 0.014, 0.5], [t.vary(2300, 0.05), 0.01, 0.35]], 0.0005); return t.burst(s, { at: 0, rise: 0.0006, fall: 0.01, hz: 1800, q: 0.5, amp: 0.5 }); });
  for (let i = 1; i < n; i++) if (Math.floor(turn[i]!) !== Math.floor(turn[i - 1]!)) { const x = i / RATE, p = on(from.holds, x), b = on(from.bone, x), r = on(from.runs, x); if (p > 0.02 && r > 0.05) { t.lay(soft.next(), x, 0.42 * p * r * (1 - 0.6 * b) * t.between(0.85, 1), 0, 1 + 0.25 * b); if (b > 0.05) t.lay(hard.next(), x, 0.4 * b * p * r * t.between(0.8, 1), 0); } }
  over(t.sides, ears(out, RATE)); return t.sides;
}
function* beaten(): Generator<void, Layers> {
  const body = yield* gun({ name: "massage", seconds: BEAT, holds: HOLDS, bone: BONE, runs: [[0, 1], [BEAT, 1]], round: true }); yield* standing(body, RATE, 0.2, { long: 0.4, bright: 2600, size: 0.7 });
  // "Aaah", and it shakes with him.
  const c = new Loop("massage.close", BEAT, RATE), v = new Hand("massage.voice", RATE), man = { pitch: 108, song: 0.5, head: 1, slow: 3.4, breath: 0.5, press: 0.3 };
  for (const [at, x, slow] of [[6.7, "AA1 .", 5.5], [19.9, "OW1 .", 4], [15.4, "M .", 6]] as const) { const s = says(v, x, { ...man, slow }); for (let i = 0; i < s.length; i++) s[i]! *= 0.55 + 0.45 * Math.sin((TAU40 * i) / RATE); c.lay(s, at, 0.2, 0.1); }
  return yield* layers(body, c.sides, RATE, { under: 700, long: 0.5 });
}
const TAU40 = 2 * Math.PI * 39;
export const massage: Noise = { seconds: BEAT, rate: RATE, draw: beaten, *stops() { return yield* gun({ name: "massage.stops", seconds: 1.7, holds: [[0, 0.8], [0.4, 0.5], [0.55, 0], [1.7, 0]], bone: [[0, 0], [1.7, 0]], runs: [[0, 1], [0.7, 1], [1.05, 0.25], [1.25, 0], [1.7, 0]], round: false }); } };

// ---- the robot ---------------------------------------------------------------------------------------------------------------

const ROUND = 32;
/** It drives, it bumps into something, thinks, backs away, turns, and drives. When, and into what: 0 a table leg, 1 a glass wall, 2 a bin. */
const BUMPS = [[4.3, 0], [9.1, 1], [10.9, 1], [12.7, 1], [18.4, 2], [24.2, 0], [28.9, 1]] as const;
const DRIVES: Line = [[0, 1], ...BUMPS.flatMap(([at]) => [[at, 1], [at + 0.05, 0.05], [at + 0.35, 0.05], [at + 0.45, 0.55], [at + 0.8, 0.55], [at + 0.9, 0.8], [at + 1.25, 0.8], [at + 1.35, 1]] as const), [ROUND, 1]];
/** Carpet, floor, carpet. */
const RUG: Line = [[0, 1], [6.4, 1], [6.6, 0], [15.2, 0], [15.4, 1], [26.2, 1], [26.4, 0], [31.2, 0], [31.4, 1], [ROUND, 1]];
function* robot(): Generator<void, Layers> {
  const t = new Loop("robot", ROUND, RATE), n = t.n, out = new Float32Array(n), hum = wander(t, 2, ROUND);
  // It sucks.
  yield* motor(out, RATE, "robot.fan", turns(n, RATE, (x) => 208 + 9 * on(RUG, x) + 2 * hum(x), true), { lines: [[1, 0.014], [2, 0.024], [7, 0.016], [14, 0.01]], loud: (x) => 0.85 + 0.15 * on(DRIVES, x), air: [1500, 0.35, 0.3], fast: (x) => 1.15 - 0.4 * on(RUG, x), rough: 0.5, round: true });
  // It drives on two small wheels, and one brush in front that ticks against everything.
  yield* motor(out, RATE, "robot.wheels", turns(n, RATE, (x) => 31 * (0.25 + 0.75 * on(DRIVES, x)), true), { lines: [[1, 0.01], [8, 0.028], [16, 0.016]], loud: (x) => on(DRIVES, x), air: [900, 0.6, 0.05], rough: 0.8, round: true });
  over(t.sides, ears(out, RATE));
  const into = [(): Stroke => { const s = t.stroke(0.25); t.struck(s, 0.004, [[470, 0.05, 0.5], [1010, 0.035, 0.35]], 0.0008); return thump(t, s, 0, 170, 0.08, 0.9); }, (): Stroke => { const s = t.stroke(0.6); t.struck(s, 0.004, [[212, 0.32, 0.4], [391, 0.25, 0.3], [735, 0.12, 0.2]], 0.002); return thump(t, s, 0, 150, 0.08, 0.7); }, (): Stroke => { const s = t.stroke(0.5); t.struck(s, 0.004, [[640, 0.22, 0.4], [1480, 0.2, 0.35], [2570, 0.13, 0.25], [3900, 0.07, 0.15]], 0.0006); return thump(t, s, 0, 180, 0.07, 0.6); }];
  for (const [i, [at, what]] of BUMPS.entries()) { const s = into[what]!(), pan = [-0.4, 0.5, 0.45, 0.55, -0.6, 0.1, 0.6][i]!; t.lay(s, at, 0.55, pan); t.lay(s, at + 0.09, 0.14, pan, 1.06); }
  yield* standing(t.sides, RATE, 0.3, { long: 0.7, bright: 3000, size: 1.2 });
  const c = new Loop("robot.close", ROUND, RATE), hair = several(c, 5, () => c.burst(c.stroke(0.03), { at: 0, rise: 0.001, fall: 0.012, hz: c.between(3000, 4800), q: 0.8, amp: 0.8 }));
  for (let at = 0; at < ROUND; at += 0.108) if (on(DRIVES, at) > 0.5) c.lay(hair.next(), at, 0.35 * c.between(0.4, 1) * (1.3 - on(RUG, at)), 0.15);
  return yield* layers(t.sides, c.sides, RATE, { under: 1250, long: 0.8 });
}
/** It is home. It says so: three notes, and the third is the one the whole game is waiting for (theme.ts). */
function* home(): Generator<void, Sides> {
  const t = new Loop("robot.home", 3.4, RATE), n = t.n, out = new Float32Array(n), run = (x: number): number => clamp(1 - (x - 0.1) / 0.8);
  yield* motor(out, RATE, "robot.fan", turns(n, RATE, (x) => 212 * run(x) + 0.01, false), { lines: [[1, 0.014], [2, 0.024], [7, 0.016], [14, 0.01]], loud: run, air: [1500, 0.35, 0.3], fast: (x) => 0.4 + 0.6 * run(x), rough: 0.5 });
  over(t.sides, ears(out, RATE));
  for (const [i, key] of [79, 83, 86].entries()) { const s = t.stroke(0.6), hz = note(key), long = i === 2 ? 0.5 : 0.13; t.tone(s, 0, long, () => hz, (x) => 0.3 * Math.min(1, x * 300, (long - x) * 40) * Math.exp(-x * 4), 0.7); t.lay(s, 1.35 + i * 0.15, 0.5, 0.1); }
  yield* standing(t.sides, RATE, 0.3, { long: 0.7, bright: 3000, size: 1.2, round: false }); return t.sides;
}
export const robotvac: Noise = { seconds: ROUND, rate: RATE, draw: robot, stops: home, strays: [0.7, 7] };

