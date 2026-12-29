// Whoever runs without getting anywhere: the club at a red light, and the man on the treadmill in front of eight screens.

import { motor, turns } from "../engine.ts";
import type { Layers, Noise } from "../kinds.ts";
import { Filter, Hand, type Line, Loop, type Sides, type Stroke, clamp, hissing, on, wander } from "../tape.ts";
import { says } from "../voice.ts";
import { ears, layers, several, standing, thump } from "./kit.ts";

const RATE = 32_000;
/** A running shoe comes down: the heel's slap, the ground under it, and it leaves again. `belt`: on a board that gives, instead of a street. */
export function shoe(h: Hand, belt: boolean): Stroke {
  const s = h.stroke(0.34), f = h.vary(1, 0.1);
  if (belt) { const e = (x: number): number => (x < 0.01 ? Math.sin((Math.PI / 2) * (x / 0.01)) ** 2 : Math.exp(-(x - 0.01) / 0.022)); thump(h, s, 0, 92 * f, 0.13, 0.8); h.breath(s, 0, 0.26, () => 240 * f, 0.6, (x) => 0.4 * e(x)); h.breath(s, 0, 0.26, () => 950 * f, 0.5, (x) => 0.34 * e(x)); h.breath(s, 0.12, 0.3, () => 2300 * f, 0.6, (x) => 0.13 * Math.sin(Math.PI * clamp((x - 0.12) / 0.18)) ** 2); }
  else {
    // Rubber on asphalt has no edge anywhere: a weight comes down, and the sole rolls off it. (With one, the Mac's own ear took nine of them for firecrackers.)
    const e = (x: number): number => (x < 0.012 ? Math.sin((Math.PI / 2) * (x / 0.012)) ** 2 : Math.exp(-(x - 0.012) / 0.026));
    thump(h, s, 0, 110 * f, 0.12, 0.85); h.breath(s, 0, 0.26, () => 190 * f, 0.7, (x) => 0.2 * e(x)); h.breath(s, 0, 0.26, () => 900 * f, 0.5, (x) => 0.24 * e(x)); h.breath(s, 0, 0.26, () => 3300 * f, 0.5, (x) => 0.09 * e(x));
    h.breath(s, 0.06, 0.26, () => 2500 * f, 0.5, (x) => 0.17 * Math.sin(Math.PI * clamp((x - 0.06) / 0.2)) ** 2);
  }
  return s;
}
/** A watch that has something to say about it. */
export function beep(h: Hand, hz: number, times: number, each = 0.075, gap = 0.075): Stroke {
  const s = h.stroke(times * (each + gap) + 0.05);
  for (let i = 0; i < times; i++) h.tone(s, i * (each + gap), i * (each + gap) + each, () => hz, (t) => 0.5 * clamp(Math.min((t - i * (each + gap)) * 900, (i * (each + gap) + each - t) * 700)), 0.9);
  return s;
}
/** Somebody breathes, and wants it to be noticed. */
function puff(h: Hand, into: boolean, head: number): Stroke {
  const s = h.stroke(0.4), long = into ? 0.26 : 0.32;
  h.breath(s, 0, long, (t) => (into ? 1500 + 900 * (t / long) : 1100 - 350 * (t / long)) * head, 1.5, (t) => Math.sin(Math.PI * clamp(t / long)) ** 1.3 * (into ? 0.5 : 0.8));
  return h.breath(s, 0, long, () => 3100 * head, 1, (t) => Math.sin(Math.PI * clamp(t / long)) ** 1.3 * 0.25);
}

const CLUB = 24;
/** How many steps in the round: 175 a minute, as the captain has read it should be. */
const STEPS = 70;
/** Nine of them run on the spot. They are in step, as nearly as nine people are who each think the others should be in step with them. */
function* club(): Generator<void, Layers> {
  const t = new Loop("runclub", CLUB, RATE), c = new Loop("runclub.close", CLUB, RATE), shoes = several(t, 14, () => shoe(t, false));
  for (let who = 0; who < 9; who++) {
    const pan = -0.85 + (who / 8) * 1.7, near = 0.45 + 0.55 * t.rng(), key = t.vary(1, 0.14), off = who === 7 ? 0.17 : (t.rng() + t.rng() - 1) * 0.075, sway = wander(t, 6, CLUB), drift = wander(t, 11, CLUB);
    for (let i = 0; i < STEPS; i++) { const at = (i * CLUB) / STEPS; t.lay(shoes.next(), at + 0.1 + off + 0.09 * (drift(at) - 0.5) + t.between(-0.008, 0.008), 0.4 * near * (0.7 + 0.3 * sway(at)) * (i % 2 === 0 ? 1 : 0.86) * t.between(0.8, 1.1), pan, key * t.vary(1, 0.05)); }
    if (who === 2 || who === 5) { const breaths = [puff(c, true, 1 + who * 0.03), puff(c, false, 1 + who * 0.03)], n = who === 2 ? 34 : 30; for (let i = 0; i < n; i++) c.lay(breaths[i % 2]!, ((i + 0.3) * CLUB) / n, 0.5 * c.between(0.75, 1.1), who === 2 ? -0.35 : 0.4, c.vary(1, 0.03)); }
    yield;
  }
  // Watches: every one of them has one, and they never agree.
  for (const [at, hz, times, pan, loud] of [[3.1, 2730, 2, -0.6, 0.07], [3.42, 2090, 3, 0.4, 0.05], [11.6, 3110, 1, 0.7, 0.06], [17.9, 2730, 2, -0.6, 0.06], [18.6, 2440, 2, 0.1, 0.05]] as const) t.lay(beep(t, hz, times), at, loud, pan);
  // They can talk while they do it. That is how one knows it is the right pace.
  const v = new Hand("runclub.voices", RATE);
  for (const [at, what, pitch, head, pan] of [[1.2, "G UH D M AO1 R N IH NG !", 205, 1.16, -0.5], [5.4, "HH AW1 Z Y UH R HH AA1 R T ?", 128, 1, 0.3], [7.6, "R EH1 S T IH NG !", 212, 1.15, -0.4], [13.2, "N IY1 Z AH1 P , P IY1 P AX L !", 146, 1.02, 0.05], [19.6, "AO N Y UH R L EH1 F T !", 146, 1.02, 0.05]] as const) t.lay(says(v, what, { pitch, song: 1.1, head, slow: 0.88, breath: 0.45, press: 0.8 }), at, 0.36, pan);
  // The street under all that, and the houses along it.
  yield* t.air({ name: "runclub.street", hz: () => 300, q: 0.5, amp: () => 0.012, wide: 1 });
  yield* standing(t.sides, RATE, 0.14, { long: 0.35, bright: 3000, size: 1.3 });
  return yield* layers(t.sides, c.sides, RATE, { under: 900, long: 0.8 });
}
/** It turns green. They are off round the corner, and one of them is late. */
function* off(): Generator<void, Sides> {
  const h = new Loop("runclub.off", 6, RATE), shoes = several(h, 8, () => shoe(h, false));
  for (let who = 0; who < 9; who++) { const late = who === 8 ? 0.8 : h.rng() * 0.25, pace = h.between(0.29, 0.33), slows = who === 8 ? 1 : 1.2; for (let i = 0; i < 9; i++) { const at = late + i * pace; h.lay(shoes.next(), at, 0.42 * Math.max(0, 1 - at / 2.9) ** (1.2 * slows) * h.between(0.7, 1.1), clamp(-0.3 + at * 0.45, -1, 0.95), h.vary(1, 0.08)); } }
  yield; const end = Math.round(3.1 * RATE);
  return [h.l.slice(0, end), h.r.slice(0, end)];
}
export const runclub: Noise = { seconds: CLUB, rate: RATE, draw: club, stops: off };

const MILL = 24.64;
const STEP = MILL / 66;
/** Eleven miles an hour, and he takes a call. The belt hums, its seam comes round, his feet fall on the board. */
function* mill(): Generator<void, Layers> {
  const t = new Loop("treadmill", MILL, RATE), n = t.n, out = new Float32Array(n), turn = turns(n, RATE, () => 58, true);
  // Each step holds the belt back a little.
  const drag = (x: number): number => { const u = (x % STEP) / STEP; return 1 - 0.12 * Math.exp(-u * 7); };
  yield* motor(out, RATE, "treadmill", turn, { lines: [[1, 0.008], [2, 0.012], [6, 0.007], [12, 0.006]], loud: drag, air: [1100, 0.35, 0.3], rough: 0.9, round: true });
  const shh = hissing(n, "treadmill.belt"), f = new Filter(RATE, 620, 0.6);
  for (let i = -2048; i < n; i++) { const j = (i + n) % n, v = f.put(shh[j]!).band * 0.26 * (0.8 + 0.2 * Math.sin((6.28318 * 22 * j) / n)); if (i >= 0) out[j]! += v; }
  yield;
  const two = ears(out, RATE), shoes = several(t, 8, () => shoe(t, true)), left = wander(t, 5, MILL);
  for (let i = 0; i < 66; i++) t.lay(shoes.next(), i * STEP + t.between(-0.006, 0.006), 0.62 * (i % 2 === 0 ? 1 : 0.86) * (0.82 + 0.18 * left(i * STEP)) * t.between(0.92, 1.05), i % 2 === 0 ? -0.14 : 0.14, i % 2 === 0 ? 1 : 1.06);
  // The seam of the belt runs over the roller.
  const seam = t.stroke(0.08); t.struck(seam, 0, [[310, 0.03, 0.5], [890, 0.02, 0.3]], 0.002); t.burst(seam, { at: 0, rise: 0.002, fall: 0.03, hz: 1500, q: 0.8, amp: 0.3 });
  for (let i = 0; i < 22; i++) t.lay(seam, (i * MILL) / 22 + 0.2, 0.12, 0, t.vary(1, 0.02));
  for (let i = 0; i < n; i++) { t.l[i]! += two[0]![i]!; t.r[i]! += two[1]![i]!; }
  yield* standing(t.sides, RATE, 0.35, { long: 0.5, bright: 2400, size: 0.8 });
  const c = new Loop("treadmill.close", MILL, RATE), air = [puff(c, true, 1), puff(c, false, 1)], loose = several(c, 5, () => c.struck(c.stroke(0.12), 0, [[c.vary(2900, 0.05), 0.05, 0.4], [c.vary(4700, 0.05), 0.03, 0.3], [c.vary(1500, 0.05), 0.04, 0.3]], 0.0004));
  for (let i = 0; i < 22; i++) c.lay(air[i % 2]!, i * 3 * STEP + 0.1, 0.6 * c.between(0.8, 1.05), 0.05, c.vary(1, 0.03));
  // Something in the frame is loose. It has been for years.
  for (let i = 0; i < 66; i++) if (c.chance(0.8)) c.lay(loose.next(), i * STEP + 0.03, 0.12 * c.between(0.3, 1), 0.4);
  return yield* layers(t.sides, c.sides, RATE, { long: 0.7 });
}
/** The key is pulled: it runs down under him, he takes four more steps than it does, and it says goodbye. */
function* stands(): Generator<void, Sides> {
  const long = 3.3, h = new Loop("treadmill.stands", long, RATE), n = h.n, out = new Float32Array(n), SLOWS: Line = [[0, 1], [0.15, 1], [1.9, 0.05], [2.05, 0], [long, 0]], turn = turns(n, RATE, (x) => 58 * on(SLOWS, x) + 0.01, false);
  yield* motor(out, RATE, "treadmill", turn, { lines: [[1, 0.008], [2, 0.012], [6, 0.007], [12, 0.006]], loud: (x) => on(SLOWS, x) ** 0.7, air: [1100, 0.35, 0.2], fast: (x) => 0.3 + 0.7 * on(SLOWS, x), rough: 0.7 });
  const shoes = several(h, 6, () => shoe(h, true)); let at = 0.05;
  for (let i = 0; i < 6; i++) { h.lay(shoes.next(), at, 0.62 - i * 0.07, i % 2 === 0 ? -0.14 : 0.14, 1 - i * 0.02); at += STEP * (1 + i * 0.13); }
  h.lay(beep(h, 1760, 1, 0.09), 2.45, 0.1); h.lay(beep(h, 1174.7, 1, 0.22), 2.6, 0.1);
  const two = ears(out, RATE); for (let i = 0; i < n; i++) { h.l[i]! += two[0]![i]!; h.r[i]! += two[1]![i]!; }
  return h.sides;
}
export const treadmill: Noise = { seconds: MILL, rate: RATE, draw: mill, stops: stands };

