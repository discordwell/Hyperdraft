// The lawn on the roof of a tower, a driving range on a Saturday, and somebody in ski boots on a motel corridor.

import { engine } from "../engine.ts";
import type { Layers, Noise } from "../kinds.ts";
import { Hand, Loop, type Sides, type Stroke, clamp, wander } from "../tape.ts";
import { type Person, says } from "../voice.ts";
import { ears, layers, over, several, standing, thump } from "./kit.ts";
import { type Mower, halts, mowing } from "./mower.ts";

const RATE = 32_000;

/** The father's: he sits on it. Two cylinders that fire one soon after the other and then not for a while, three blades, and a wind that has come a long way up. */
export const RIDDEN: Mower = { name: "rideon", seconds: 34, rpm: 2560, rows: [12.4, 29.3], every: [0.75, 1.25], tips: 2, push: 0.0005, rough: 0.3, hum: 0.34, rush: 0.5, pipe: [[86, 0.06, 0.8], [168, 0.05, 0.8], [310, 0.04, 0.85], [540, 0.03, 0.9], [930, 0.02, 1], [1500, 0.013, 0.95], [2500, 0.009, 0.7]] };
export const rideon: Noise = {
  seconds: RIDDEN.seconds, rate: RATE, strays: [0.5, 17],
  *draw() { const l = yield* mowing(RIDDEN, RATE), t = new Loop("rideon.wind", RIDDEN.seconds, RATE), gust = wander(t, 7, RIDDEN.seconds); yield* t.air({ name: "roof", hz: (x) => 300 + 420 * gust(x), q: 1.1, amp: (x) => 0.008 + 0.03 * gust(x) ** 2, wide: 1 }); over(l.body, t.sides); over(l.far, t.sides); return l; },
  stops: () => halts(RIDDEN, RATE, 3),
};

// ---- golf ---------------------------------------------------------------------------------------------------------------------------

const RANGE = 33;
/** A driver: it swings, it cracks, and one hears where it goes. */
function drive(h: Hand): Stroke { const s = h.stroke(1.5), f = h.vary(1, 0.05); h.breath(s, 0, 0.34, (x) => 500 + 5200 * x, 0.9, (x) => 0.5 * clamp(x / 0.32) ** 3); h.struck(s, 0.33, [[3320 * f, 0.022, 0.3], [4510 * f, 0.016, 0.24], [1710 * f, 0.014, 0.4], [6100 * f, 0.01, 0.12]], 0.0002); h.burst(s, { at: 0.33, rise: 0.0003, fall: 0.012, hz: 2600, q: 0.5, amp: 1 }); h.breath(s, 0.34, 1.3, (x) => 1500 - 700 * (x - 0.34), 0.7, (x) => 0.1 * Math.exp(-(x - 0.34) * 4)); return s; }
const cage = (h: Hand): Stroke => { const s = h.stroke(0.7), f = h.vary(1, 0.06); h.struck(s, 0, [[540 * f, 0.2, 0.4], [1130 * f, 0.17, 0.4], [1370 * f, 0.15, 0.3], [1870 * f, 0.13, 0.35], [2960 * f, 0.09, 0.3], [4400 * f, 0.05, 0.2]], 0.0003); return h.burst(s, { at: 0, rise: 0.0003, fall: 0.01, hz: 2600, q: 0.6, amp: 0.6 }); };
/** Five men who have come to talk hit balls. In the middle of the field a small car with a cage collects them, and all five aim at it. */
function* range(): Generator<void, Layers> {
  const t = new Loop("golf", RANGE, RATE), v = new Hand("golf.men", RATE), n = t.n, drives = several(t, 7, () => drive(t)).next, hits = several(t, 5, () => cage(t)).next; yield;
  const cart = yield* engine("golf.cart", n, RATE, { rpm: (x) => 2300 + 260 * Math.sin((6.2832 * 3 * x) / RANGE), load: () => 0.5, every: [2], rough: 0.5, push: 0.0005, air: 0.4, pipe: [[210, 0.04, 0.8], [430, 0.03, 0.8], [880, 0.02, 0.6]] }, true); const two = ears(cart.out, RATE); for (const x of two) for (let i = 0; i < n; i++) x[i]! *= 0.16; over(t.sides, two);
  const men: readonly Person[] = [{ pitch: 121, song: 0.9, head: 1, slow: 0.95, breath: 0.3, press: 0.7 }, { pitch: 104, song: 0.7, head: 0.97, slow: 1.05, breath: 0.35, press: 0.5 }];
  for (const [i, at] of [0.4, 3.1, 4.7, 8.2, 9.5, 12.6, 15.4, 16.9, 20.2, 22.8, 24.1, 27.5, 30.2].entries()) { t.lay(drives(), at, 0.62 * t.between(0.6, 1), [-0.6, 0.5, -0.15, 0.8, 0.2][i % 5]!, t.vary(1, 0.04)); if (i % 3 === 1) { t.lay(hits(), at + 2.05, 0.17, 0.1 + 0.3 * Math.sin(i)); if (i % 2 === 1) t.lay(says(v, i % 4 === 1 ? "G AA1 T IH M !" : "Y EH1 S !", { ...men[i % 2]!, press: 1, pitch: 150 }), at + 2.35, 0.24, [-0.6, 0.5, -0.15, 0.8, 0.2][i % 5]!); } }
  for (const [at, who, what, pan] of [[6, 0, "S OW1 W AH T D UW1 Y UW D UW1 ?", 0.3], [18.4, 1, "W IY SH UH D G R AE1 B K AO1 F IY .", -0.4], [25.8, 0, "L EH T S K AX N EH1 K T .", 0.3]] as const) t.lay(says(v, what, men[who]!), at, 0.26, pan);
  yield* t.air({ name: "range", hz: () => 360, q: 0.4, amp: () => 0.01, wide: 1 }); yield* standing(t.sides, RATE, 0.22, { long: 0.8, bright: 2800, size: 1.9 });
  const c = new Loop("golf.close", RANGE, RATE), basket = c.stroke(0.7); for (let i = 0; i < 12; i++) c.struck(basket, 0.45 * c.rng(), [[c.between(1500, 2300), 0.02, 0.4], [c.between(2900, 3900), 0.014, 0.3]], 0.0003); for (const at of [2.2, 11.5, 19.3, 26.7]) c.lay(basket, at, 0.4, c.between(-0.6, 0.6)); const shoe = several(c, 5, () => c.breath(c.stroke(0.2), 0, 0.18, () => 3400, 0.6, (x) => 0.3 * Math.sin(Math.PI * clamp(x / 0.18)))); for (let i = 0; i < 40; i++) if (i % 7 < 4) c.lay(shoe.next(), i * 0.82, 0.4 * c.between(0.4, 1), Math.sin(i) * 0.6);
  return yield* layers(t.sides, c.sides, RATE, { under: 2700, long: 1, dry: 0.8 });
}
/** One more, dead on. The little car stands still. */
function* hit(): Generator<void, Sides> {
  const t = new Loop("golf.stops", 4.4, RATE), n = t.n, cart = yield* engine("golf.cart", n, RATE, { rpm: (x) => 2300 * clamp((3 - x) / 0.9) + 1, load: () => 0.5, fires: (x) => (x < 2.15 ? 1 : 0), every: [2], rough: 0.5, push: 0.0005, air: 0.4, pipe: [[210, 0.04, 0.8], [430, 0.03, 0.8], [880, 0.02, 0.6]] }, false), two = ears(cart.out, RATE); for (const x of two) for (let i = 0; i < n; i++) x[i]! *= 0.16 * clamp((3.1 - i / RATE) * 4); over(t.sides, two);
  t.lay(drive(t), 0.02, 0.7, -0.1); t.lay(cage(t), 2.05, 0.5, 0.1); yield* standing(t.sides, RATE, 0.22, { long: 0.8, bright: 2800, size: 1.9, round: false }); return [t.l.slice(0, 3.5 * RATE), t.r.slice(0, 3.5 * RATE)];
}
export const golf: Noise = { seconds: RANGE, rate: RATE, draw: range, stops: hit };

// ---- ski boots --------------------------------------------------------------------------------------------------------------------------

const HALL = 26;
/** A boot that does not bend: the heel, all of the plastic, the toe; and a buckle that is open. */
function boot(h: Hand): Stroke { const s = h.stroke(0.5), f = h.vary(1, 0.06); thump(h, s, 0, 98 * f, 0.16, 1); h.struck(s, 0.002, [[236 * f, 0.07, 0.6], [512 * f, 0.055, 0.5], [1130 * f, 0.03, 0.3]], 0.001); thump(h, s, 0.17, 140 * f, 0.09, 0.55); h.struck(s, 0.172, [[330 * f, 0.05, 0.4], [760 * f, 0.035, 0.3]], 0.001); for (const at of [0.03, 0.075, 0.2]) h.struck(s, at, [[h.vary(3100, 0.05), 0.03, 0.16], [h.vary(4600, 0.05), 0.02, 0.12]], 0.0002); return s; }
const crunch = (h: Hand): Stroke => { const s = h.stroke(0.35); let p = 0; for (let i = 0; i < s.length; i++) { const t = i / h.rate; p += (90 + 260 * t) / h.rate; if (p > 1) { p -= 1 + 0.2 * h.rng(); s[i] = 0.6 * Math.sin(Math.PI * clamp(t / 0.32)); } } h.through(s, "band", 780, 2); return s; };
function* hall(): Generator<void, Layers> {
  const t = new Loop("skiboots", HALL, RATE), c = new Loop("skiboots.close", HALL, RATE), boots = several(t, 8, () => boot(t)).next, creaks = several(c, 5, () => crunch(c)).next; yield;
  // Down the corridor and back, for he has forgotten his poles; and at the end of it he waits for the elevator.
  const pan = (at: number): number => 0.8 * Math.sin((6.2832 * at) / HALL), near = (at: number): number => 0.55 + 0.45 * Math.cos((6.2832 * 2 * at) / HALL);
  let at = 0.3; for (let i = 0; at < HALL - 0.5; i++) { if (at > 11.4 && at < 14.6) { at = 14.7; continue; } t.lay(boots(), at, 0.8 * near(at) * (i % 2 === 0 ? 1 : 0.85), pan(at), i % 2 === 0 ? 1 : 1.05); c.lay(creaks(), at + 0.12, 0.7 * near(at), pan(at), c.vary(1, 0.15)); at += t.between(0.66, 0.76); }
  const pole = t.stroke(0.9); for (const [x, l] of [[0, 0.5], [0.07, 0.4], [0.3, 0.3], [0.36, 0.2]] as const) t.struck(pole, x, [[1180, 0.18, l], [2470, 0.14, l * 0.8], [3920, 0.08, l * 0.5]], 0.0003); t.lay(pole, 12.1, 0.25, 0.3); const ding = t.stroke(1.2); t.struck(ding, 0, [[1318.5, 0.9, 0.4], [2637, 0.5, 0.15]], 0.002); t.lay(ding, 13.6, 0.16, 0.6);
  yield* t.air({ name: "hall", hz: () => 240, q: 0.5, amp: () => 0.008, wide: 0.7 }); yield* standing(t.sides, RATE, 0.55, { long: 0.9, bright: 2400, size: 1.2 }); return yield* layers(t.sides, c.sides, RATE, { under: 700, long: 0.8 });
}
/** One boot is off. One waits for the other. There it is. */
function* bothOff(): Generator<void, Sides> { const t = new Loop("skiboots.stops", 4, RATE); t.lay(boot(t), 0.05, 0.8, 0.1); t.lay(boot(t), 0.8, 0.8, 0.15, 1.05); const down = (at: number, l: number): void => { const s = t.stroke(0.7); thump(t, s, 0, 84, 0.22, 1.1); t.struck(s, 0.002, [[210, 0.09, 0.6], [470, 0.06, 0.5]], 0.001); thump(t, s, 0.13, 120, 0.12, 0.4); t.lay(s, at, l, 0.2); }; down(1.45, 0.9); down(3.1, 0.75); yield* standing(t.sides, RATE, 0.55, { long: 0.9, bright: 2400, size: 1.2, round: false }); return t.sides; }
export const skiboots: Noise = { seconds: HALL, rate: RATE, draw: hall, stops: bothOff };
