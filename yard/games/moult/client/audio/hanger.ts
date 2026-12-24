// Act 1's music: Hanger Wood, steep beech on chalk, a cold morning, somebody else's hunt a long way off. No tune goes
// round. There is the wood itself, which is always there, and over it parts of different lengths that never fall
// together twice the same way in a sitting; beds.ts says which of them are heard.
//
// What she wears is what plays: the strings are her shell standing, the knocks are its weight, and when she climbs out
// of it they stop, and there is the wood and her breath.

import type { Drawn, Room } from "./desk.ts";
import { BEAT, harmonic, loop, marks, plucked } from "./desk.ts";
import type { Desk } from "./desk.ts";
import type { Body } from "./matter.ts";
import { hollow, horn, plate, swell, timber } from "./matter.ts";

const EIGHTH = BEAT / 2;
// ---- the wood -------------------------------------------------------------------------------------------------------

/** Cold air in the tops, dry leaf, the droppings of whatever eats the canopy ticking down through it, a trunk that leans. */
async function wood(d: Desk): Promise<void> {
  const end = d.seconds + d.tail;
  const tops = d.wander(5);
  const air = d.air(11);
  const low = d.filter("lowpass", 420, 0.5);
  const breeze = d.gain(0);
  d.curve(breeze.gain, (r) => 0.1 + 0.3 * tops(r) ** 2);
  air.connect(low).connect(breeze).connect(d.hold(d.place(), false));
  await d.rest();
  // Leaves that never came down: they answer the air later than the tops do, on one side and then the other.
  for (const pan of [-0.65, 0.6]) {
    const some = d.wander(3);
    const dry = d.thing(7.3, (t) => t.grains(0, 7.3, { rate: 420, f: [2100, 5200], q: 1.1, peak: 0.6, shape: () => 1, size: 0.0007, rare: 2.6 }));
    const s = d.ctx.createBufferSource();
    s.buffer = dry;
    s.loop = true;
    const g = d.gain(0);
    d.curve(g.gain, (r) => 0.02 + 0.36 * Math.max(0, tops(r - 0.012) * 0.5 + some(r) * 0.75 - 0.42) ** 1.5);
    s.connect(d.filter("lowpass", 5200, 0.6)).connect(g).connect(d.hold(d.place({ pan }), false));
    s.start(0);
    s.stop(end);
    await d.rest();
  }
  // Droppings on dry leaf: single ticks, no two alike, a few a second.
  const ticks = Array.from({ length: 9 }, () => d.thing(0.05, (t) => t.strike(0.001, [{ f: t.between(2300, 5400), t: 0.007, a: 1 }, { f: t.between(900, 1700), t: 0.012, a: 0.6 }], 1, 0.0003, 0.8)));
  const spots = [-0.8, -0.45, -0.1, 0.25, 0.5, 0.85].map((pan) => d.place({ pan, far: -13 }));
  for (let t = 0; t < d.seconds; t += -Math.log(1 - d.rng()) / 3.1) d.play(ticks[Math.floor(d.rng() * ticks.length)]!, spots[Math.floor(d.rng() * spots.length)]!, t, 0.08 * d.rng() ** 2.2 + 0.006, d.between(0.75, 1.3));
  await d.rest();
  // The floor of the place, so that nothing stands on silence.
  const floor = d.air(9);
  floor.connect(d.filter("bandpass", 105, 0.6)).connect(d.hold(d.place({ gain: -15 }), false));
}

/** A trunk takes the wind; and beetles knock in dead wood, heads against the gallery wall, to find each other. */
async function timbers(d: Desk): Promise<void> {
  for (const [at, pan, f] of [[9.5, -0.55, 170], [47, 0.7, 128], [88, 0.2, 205]] as const) {
    const lean = d.thing(3.4, (t) => {
      t.creak(0.05, 2.2, { slips: [9, 34], body: timber(f, 0.16), rise: 0.5, fall: 0.4, loose: 0.3, peak: 0.8 });
      t.creak(2.35, 0.7, { slips: [30, 14], body: timber(f * 1.12, 0.12), rise: 0.2, fall: 0.6, loose: 0.3, peak: 0.4 });
    });
    d.play(lean, d.place({ gain: -7, pan, far: -4 }), at + d.between(0, 3), 0.1);
    await d.rest();
  }
  const knock = Array.from({ length: 4 }, () => d.thing(0.09, (t) => t.strike(0.002, timber(t.between(610, 680), 0.03), 1, 0.0008, 0.35)));
  for (const [at, n, pan] of [[24, 7, -0.35], [26.4, 6, 0.8], [71, 8, 0.5], [104, 5, -0.8], [105.9, 7, 0.1]] as const) {
    const to = d.place({ gain: -4, pan, far: -7 });
    for (let k = 0; k < n; k++) d.play(knock[k % 4]!, to, at + k * 0.118 + d.between(0, 0.006), 0.05 * (0.55 + 0.45 * Math.sin((Math.PI * (k + 1)) / (n + 1))), pan > 0.4 ? 0.86 : 1);
  }
}

// ---- the hunt, a long way off ---------------------------------------------------------------------------------------

/**
 * Old hunting calls are one note and a rhythm: found, gone away, dead. These are those, at a quarter of the pace, by two
 * people who are not together. One of them now and then has a second note, and once the eleventh, which is nobody's.
 */
async function calls(d: Desk): Promise<void> {
  const west = d.place({ gain: -9, pan: -0.5, far: -1 });
  const east = d.away(-3);
  /** note, beats, how hard; 0 is a rest. */
  type Call = readonly (readonly [n: number, beats: number, loud: number])[];
  const say = (to: AudioNode, at: number, call: Call): void => {
    let t = at * BEAT;
    for (const [n, beats, loud] of call) {
      if (n > 0) d.horn(to, n, t + d.between(0, 0.05), beats * BEAT * 0.9, loud, { swell: beats >= 4 });
      t += beats * BEAT;
    }
  };
  say(west, 3, [[6, 4, 0.34], [6, 1, 0.3], [6, 1, 0.32], [6, 5, 0.42]]);
  say(east, 19, [[4, 5, 0.4], [0, 1, 0], [4, 3, 0.3]]);
  await d.rest();
  say(west, 41, [[6, 1.5, 0.36], [6, 0.5, 0.3], [6, 1.5, 0.36], [6, 0.5, 0.3], [8, 6, 0.44]]);
  say(east, 53, [[6, 2, 0.4], [6, 6, 0.46]]);
  await d.rest();
  say(east, 78, [[8, 1, 0.4], [9, 1, 0.4], [11, 5, 0.52], [9, 1, 0.36], [8, 4, 0.36]]);
  say(west, 97, [[4, 7, 0.34]]);
  await d.rest();
  say(west, 118, [[7, 3, 0.36], [6, 1, 0.3], [6, 5, 0.34]]);
  say(east, 131, [[6, 1, 0.3], [6, 1, 0.3], [6, 1, 0.34], [4, 6, 0.4]]);
}

// ---- her shell ------------------------------------------------------------------------------------------------------

/** Two gut strings a hair apart, and their fifth: a slow beat between them, and the loose foot of the bridge. */
function gut(d: Desk): void {
  const lean = d.wander(3);
  const other = d.wander(4);
  const left = d.place({ gain: -4, pan: -0.28, far: -16 });
  const right = d.place({ gain: -4, pan: 0.3, far: -16 });
  d.gut(left, harmonic(2), lean, { rattle: 0.16 });
  d.gut(right, harmonic(2) + 0.36, other, {});
  d.gut(d.place({ gain: -11, pan: 0.05, far: -12 }), harmonic(3) - 0.2, (r) => 0.7 * other(r + 0.3), {});
}

/** Knuckles on plate: what she does with her hand while she thinks, if she wears enough to knock on. */
async function knuckles(d: Desk): Promise<void> {
  const near = d.place({ gain: -4, pan: 0.16, far: -17 });
  const off = d.place({ gain: -8, pan: -0.34, far: -14 });
  const on = Array.from({ length: 5 }, (_, k) => d.thing(0.16, (t) => t.strike(0.002, plate(392 + 9 * k, 0.05), 1, 0.0016, 0.3)));
  const rim = Array.from({ length: 4 }, () => d.thing(0.1, (t) => t.strike(0.002, horn(1180, 0.03), 1, 0.0006, 0.4)));
  await d.rest();
  for (const { i, at, how } of d.marks(["X..x..x.", "....o...", "x..x....", "..o..x.o", "X..x..x.", "......o.", "x..x.ox.", "....o..x", "x......."])) d.play(on[i % 5]!, near, at + d.between(0, 0.009), 0.34 * how);
  for (const { i, at, how } of d.marks(["..o.....", "x.......", ".....o..", "o.......", "......o.", "x..o....", "........", "o.....o.", "....x..."])) d.play(rim[i % 4]!, off, at + d.between(0, 0.012), 0.2 * how, d.between(0.97, 1.03));
}

/** The whole carapace struck low, when there is a carapace; and it takes the load with a creak. */
async function carapace(d: Desk): Promise<void> {
  const to = d.place({ gain: -2, far: -15 });
  const hit = Array.from({ length: 3 }, (_, k) => d.thing(0.6, (t) => {
    t.thump(0.002, 58 + 2 * k, 0.4, 0.26);
    t.strike(0.002, hollow(96 + 3 * k, 0.32), 0.9, 0.0016, 0.35);
    t.strike(0.003, plate(330 + 11 * k, 0.07), 0.4, 0.0012, 0.4);
  }));
  const load = d.thing(1.5, (t) => t.creak(0.02, 1.3, { slips: [16, 46], body: hollow(150, 0.09), rise: 0.6, fall: 0.3, loose: 0.22 }));
  await d.rest();
  const bars = ["X.....x.", "........", "x...o...", ".....x..", "X.......", "..x...o.", "........", "x.....x.", "....o...", "X..x....", "........", "x....o..", "...x...."];
  for (const { i, at, how } of d.marks(bars)) d.play(hit[i % 3]!, to, at + d.between(0, 0.012), 0.5 * how);
  for (const [bar, pan] of [[1.6, -0.4], [6.2, 0.35], [10.1, -0.1], [15.4, 0.4], [20.7, -0.3]] as const) d.play(load, d.place({ gain: -6, pan, far: -12 }), bar * 8 * EIGHTH, 0.12, d.between(0.9, 1.15));
}

// ---- when it goes badly ---------------------------------------------------------------------------------------------

/** Pressed: a short bow close to the bridge, three and three and two, on the low note and the one beside its fifth. */
async function rub(d: Desk): Promise<void> {
  const to = d.box(d.place({ gain: -3, pan: -0.12, far: -15 }));
  const low = harmonic(2);
  const sour = harmonic(11) / 4;
  const bars: readonly (readonly [string, number])[] = [["X..x..x.", low], ["x..x..o.", low], ["X..x..x.", low], ["x..o..x.", sour], ["X..x..x.", low], ["o..x....", low], ["X..x..xo", sour], ["x..x..x.", low], ["X..x..o.", harmonic(9) / 4], ["x.....x.", low]];
  // As written, and then the same bars about, so that it never settles.
  for (let b = 0; b * 8 * EIGHTH < d.seconds - 1; b++) {
    const [bar, f] = bars[b < bars.length ? b : b % bars.length === 0 ? 0 : Math.floor(d.rng() * bars.length)]!;
    for (const { at, how } of marks([bar])) d.stroke(to, f * d.between(0.997, 1.003), b * 8 * EIGHTH + at + d.between(0, 0.014), how > 0.9 ? 0.34 : 0.22, how);
  }
  await d.rest();
}

/** Nearly dead: all that is left is one high note a gut string has if it is hardly touched, and a nail on horn. */
async function thin(d: Desk): Promise<void> {
  const to = d.place({ gain: -6, pan: 0.1, far: -9 });
  const far = d.place({ gain: -15, pan: -0.5, far: -5 });
  for (const [n, out, level] of [[22, to, 0.12], [33, far, 0.06]] as const) {
    const osc = d.ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = d.whole(harmonic(n));
    const shake = d.wander(9);
    const hand = d.wander(61);
    const g = d.gain(0);
    d.curve(g.gain, (r) => level * (0.3 + 0.7 * shake(r)) * (0.62 + 0.38 * hand(r)), 1600);
    osc.connect(g).connect(d.hold(out, true));
    osc.start(0);
    osc.stop(d.seconds + d.tail);
  }
  const hiss = d.air(6);
  const hair = d.gain(0);
  const some = d.wander(7);
  d.curve(hair.gain, (r) => 0.25 + 0.6 * some(r));
  hiss.connect(d.filter("bandpass", harmonic(22), 18)).connect(hair).connect(d.hold(to, false));
  await d.rest();
  const nail = Array.from({ length: 4 }, () => d.thing(0.07, (t) => t.strike(0.001, horn(1520, 0.02), 1, 0.0004, 0.4)));
  const near = d.place({ gain: -5, pan: 0.3, far: -18 });
  for (const { i, at, how } of d.marks(["x.......", "....x...", "x.......", "......o.", "x...x...", "........", "x......o"])) d.play(nail[i % 4]!, near, at + d.between(0, 0.02), 0.16 * how);
}

/** Close to, through the mouth, somebody with nothing on: she has just done something hard and is getting her wind. */
async function breath(d: Desk): Promise<void> {
  const to = d.place({ gain: -3, pan: 0.04 });
  let at = 0.4;
  for (let k = 0; at < d.seconds - 3.2; k++) {
    // Never even: every fourth is a deep one, and after it she waits.
    const deep = k % 4 === 3;
    const [into, out] = [d.between(0.95, 1.25) * (deep ? 1.35 : 1), d.between(1.35, 1.75) * (deep ? 1.4 : 1)];
    const one = d.thing(into + out + 0.5, (t) => {
      t.breath(0.02, into, { into: true, peak: (deep ? 0.5 : 0.32) * t.between(0.85, 1.1) });
      t.breath(into + t.between(0.1, 0.22), out, { peak: (deep ? 0.62 : 0.42) * t.between(0.85, 1.1), voice: deep ? 0.012 : 0 });
    });
    d.play(one, to, at, 0.32);
    at += into + out + d.between(0.35, 0.8) + (deep ? 1.1 : 0);
    await d.rest();
  }
}

// ---- hard fights and bosses -----------------------------------------------------------------------------------------

/** A hard fight: gut plucked low, a walk that keeps losing a step. */
async function chase(d: Desk): Promise<void> {
  const to = d.place({ gain: -3, pan: -0.2, far: -14 });
  const notes = [2, 3, 9 / 4, 11 / 4, 7 / 4, 4].map((n) => d.thing(1, (t) => t.strike(0.002, plucked(harmonic(n), 0.85), 0.5, 0.0005, 0.25)));
  await d.rest();
  const line = d.line("0.0.1.0. 2...0.1. 0.0.3... 1.0...0. 4.0.0.1. 0...2... 0.0.1.5. 3...1.0. 0.0..... 4.4.0.1. 0..0.2..".split(" "));
  [...line].forEach((c, i) => {
    if (c !== ".") d.play(notes[Number(c)]!, to, i * EIGHTH + d.between(0, 0.01), i % 8 === 0 ? 0.62 : d.between(0.3, 0.46));
  });
}

/** The Stag: two horns too close to each other, blown hard, neither giving way, and a head put down between. */
async function stag(d: Desk): Promise<void> {
  const one = d.place({ gain: -7, pan: -0.55, far: -9 });
  const two = d.place({ gain: -7, pan: 0.55, far: -9 });
  // The second time the other one begins.
  const [first, then] = d.pass % 2 === 0 ? [one, two] : [two, one];
  const push = (at: number, n: number, m: number, beats: number, loud: number): void => {
    d.horn(first, n, at * BEAT, beats * BEAT * 0.94, loud, { rise: 0.05 });
    d.horn(then, m, (at + 0.5) * BEAT, (beats - 0.4) * BEAT * 0.94, loud * 1.05, { rise: 0.05 });
  };
  push(0, 3, 4, 3.5, 0.6);
  push(4, 3, 4, 1.5, 0.66);
  push(6, 4, 3, 5, 0.72);
  await d.rest();
  push(16, 3, 3, 3.5, 0.62);
  push(20, 4, 4, 1.5, 0.7);
  push(22, 6, d.pass % 2 === 0 ? 7 : 8, 6, 0.8);
  await d.rest();
  push(34, 7, 6, 2, 0.7);
  push(36.5, 6, 6, 2, 0.66);
  push(39, 4, 3, 6, 0.6);
  const down = Array.from({ length: 3 }, () => d.thing(0.7, (t) => { t.thump(0.002, 52, 0.5, 0.7); t.strike(0.004, plate(210, 0.09), 0.5, 0.003, 0.4); }));
  const to = d.place({ gain: -5, far: -13 });
  for (const [k, at] of (d.pass % 2 === 0 ? [12, 13.5, 15, 29, 30.5, 32, 46, 47.5, 49, 50] : [11, 12, 15, 29, 32, 33.5, 46, 47, 48, 51]).entries()) d.play(down[k % 3]!, to, at * BEAT, k % 3 === 2 ? 0.7 : 0.46);
}

/** The Wallfish: nothing it does is quick. Bowed notes that take half a minute to come down, and close when they are there. */
async function wallfish(d: Desk): Promise<void> {
  const left = d.box(d.place({ gain: -3, pan: -0.35, far: -10 }));
  const right = d.box(d.place({ gain: -4, pan: 0.4, far: -10 }));
  for (const [out, at, from, to, beats, hard] of [[left, 0, 4, 3, 13, 0.3], [right, 4, 3, 9 / 4, 15, 0.26], [left, 17, 11 / 4, 2, 14, 0.36], [right, 24, 7 / 2, 11 / 4, 12, 0.3], [left, 36, 5, 4, 12, 0.3], [right, 41, 3, 2, 15, 0.38]] as const) {
    // Three of them a little apart, so it comes down as one wide wet thing and not as a string.
    // The second time a tone lower, and from the other side.
    for (const cents of [-9, 2, 11]) d.stroke(d.pass % 2 === 0 ? out : out === left ? right : left, (d.pass % 2 === 0 ? 1 : 8 / 9) * harmonic(from) * 2 ** (cents / 1200), at * BEAT + d.between(0, 0.3), beats * BEAT, hard * 0.6, (d.pass % 2 === 0 ? 1 : 8 / 9) * harmonic(to) * 2 ** (-cents / 1200));
    await d.rest();
  }
  const foot = d.place({ gain: -8, pan: 0.1, far: -16 });
  for (const at of [9, 29, 50]) {
    d.play(d.thing(2.6, (t) => t.wet(0.02, 2.4, { f: [300, 190], bubbles: 16, peak: 0.6, shape: (u) => swell(u, 0.4, 0.4) })), foot, at * BEAT, 0.22);
    await d.rest();
  }
}

/** The Hornet: one note, as she goes round, and it comes nearer. Under it a pulse that is not in step with anything. */
async function hornet(d: Desk): Promise<void> {
  for (const [at, beats, pan] of d.pass % 2 === 0 ? ([[0, 12, -1], [10, 9, 1], [21, 14, -1], [34, 8, 1], [43, 13, -1]] as const) : ([[1, 8, 1], [8, 8, -1], [15, 15, 1], [29, 7, -1], [35, 7, 1], [45, 13, 1]] as const)) {
    const s = beats * BEAT;
    const to = d.across(at * BEAT, s, 0.85 * pan, -0.85 * pan, { gain: -14, far: -12 });
    // Doppler: a little over her own note as she comes, a little under it as she goes.
    d.play(d.thing(s, (t) => t.wings(0, s, { f: [harmonic(3), harmonic(3)], mouth: 640, peak: 0.6, air: 0.2, shape: (u) => Math.exp(-(((u - 0.52) / 0.2) ** 2)), bend: (u) => 1 + 0.045 * Math.tanh((0.52 - u) * 9) })), to, at * BEAT);
    await d.rest();
  }
  if (d.pass > 0) return;
  const pulse = d.box(d.place({ gain: -7, far: -12 }));
  for (let t = 0, k = 0; t < d.seconds - 1; k++) {
    d.stroke(pulse, harmonic(k % 7 === 6 ? 9 / 4 : 2), t, 0.16, k % 3 === 0 ? 0.7 : 0.3);
    t += k % 7 === 6 ? 1.4 : 0.31;
  }
}

/** A great drum of a kettle's make: goatskin over a bowl, struck with a fist of felt, and so low that it is more of a push than a note. */
const kettle = (f: number, t: number): Body => [[1, 1, 1], [1.5, 0.8, 0.8], [1.99, 0.62, 0.55], [2.44, 0.5, 0.4], [2.89, 0.4, 0.3], [3.9, 0.25, 0.2]].map(([k, long, a]) => ({ f: f * k!, t: t * long!, a: a! }));
/**
 * The Dor: one great weight, and all that happens is that it goes and comes back. It lands before her, it goes off over the
 * leaves, a turn and a slower turn, and is hardly there; then it is put to again, a shove and a shove, and each time it is
 * heavier. Once in each round it goes over somebody at the far end.
 */
async function dor(d: Desk): Promise<void> {
  const near = d.place({ gain: -3, pan: -0.12, far: -11 }), there = d.place({ gain: -4, pan: 0.72, far: -4 });
  // How low it has got: a step down the horn's own ladder each time.
  const low = [3, 5 / 2, 9 / 4, 2];
  let from = 0;
  for (const [k, beats] of (d.pass === 0 ? [14, 12, 16, 14] : [16, 14, 12, 14]).entries()) {
    const f = harmonic(low[k]!), size = (3 / low[k]!) ** 0.8;
    d.play(d.thing(3.8, (t) => {
      t.strike(0.002, kettle(f, 1.3 * size), 0.5, 0.004, 0.25);
      t.strike(0.004, plucked(f, 3.6), 0.8, 0.0009, 0.2);
      t.strike(0.004, plucked(1.5 * f, 2.6), 0.46, 0.0009, 0.2);
      t.thump(0.002, f, 0.4, 0.14);
      t.band(0.002, 0.07, { f: [1000, 420], q: 0.7, peak: 0.12, shape: (u) => (1 - u) ** 2 });
      t.press(2.4);
    }), near, from * BEAT, 0.76);
    const turn = Array.from({ length: 3 }, () => d.thing(1.1, (t) => { t.strike(0.004, kettle(1.5 * f, 0.7), 0.7, 0.007, 0.25); t.strike(0.004, kettle(f, 0.6), 0.35, 0.007, 0.25); t.press(1.6); }));
    /** Leaves and earth under it, for one turn of it. */
    const litter = Array.from({ length: 3 }, () => d.thing(0.9, (t) => { t.grains(0, 0.85, { rate: 150, f: [600, 1900], peak: 0.7, size: 0.0009, shape: (u) => swell(u, 0.4, 0.5) }); t.band(0, 0.85, { f: [210 / size, 260 / size], q: 1, peak: 0.6, rough: 0.6, shape: (u) => swell(u, 0.4, 0.5) }); }));
    // Off it goes.
    const off = d.across(from * BEAT, 5 * BEAT, -0.1, 0.78, { gain: 1, far: -8 });
    for (let i = 0, at = 0.62, every = 0.44; i < 7; i++, at += every, every *= 1.17) { const how = 0.24 * 0.86 ** i; d.play(turn[i % 3]!, off, from * BEAT + at, how); d.play(litter[i % 3]!, off, from * BEAT + at - 0.3, 0.7 * how, 1 - 0.04 * i); }
    await d.rest();
    // It goes over somebody; or the two long legs feel for it and take hold.
    if (k === (d.pass === 0 ? 2 : 1)) d.play(d.thing(1.2, (t) => { t.strike(0.01, hollow(118, 0.2), 0.8, 0.003, 0.4); t.crack(0.02, { f: 520, bits: 7, spread: 0.2, peak: 0.4, give: 0.8 }); t.creak(0.3, 0.6, { slips: [40, 14], body: horn(520, 0.03), peak: 0.3, rise: 0.1, fall: 0.6 }); }), there, (from + 5.5) * BEAT, 0.34);
    else d.play(d.thing(1.5, (t) => t.creak(0.02, 1.3, { slips: [10, 34], body: hollow(170 / size, 0.1), rise: 0.7, fall: 0.2, loose: 0.3, peak: 0.6 })), there, (from + beats - 7.8) * BEAT, 0.18);
    // And back: shoves on the beat, each nearer, and between them the skin is never still.
    const back = d.across((from + beats - 6) * BEAT, 6 * BEAT, 0.7, -0.05, { gain: -1, far: -8 });
    for (const [i, left] of [6, 4, 2, 1].entries()) {
      const at = (from + beats - left) * BEAT, how = 0.26 + 0.12 * i;
      d.play(turn[i % 3]!, back, at, 0.9 * how, 0.98);
      d.play(litter[i % 3]!, back, at - 0.36, 0.8 * how);
      d.play(d.thing(0.6, (t) => t.creak(0, 0.5, { slips: [16, 50], body: timber(150 / size, 0.08), rise: 0.8, fall: 0.1, loose: 0.25, peak: 0.5 })), back, at - 0.5, 0.3 * how);
    }
    for (let i = 0, n = 5 * 8; i < n; i++) d.play(turn[i % 3]!, back, (from + beats - 5 + i / 8) * BEAT + d.between(0, 0.012), 0.03 + 0.13 * (i / n) ** 1.6, 1);
    await d.rest();
    from += beats;
  }
}

/** The stick of a bow let fall on a gut string, `at` so much of its length from the end: the nearer the end, the thinner. */
const stick = (f: number, at: number): Body => [...Array.from({ length: 12 }, (_, i) => i + 1).map((k) => ({ f: f * k, t: 0.21 * k ** -0.5, a: Math.abs(Math.sin(Math.PI * k * at)) * k ** -0.35 })), { f: 610, t: 0.02, a: 0.5 }, { f: 1270, t: 0.012, a: 0.25 }];
/**
 * Forty-legs: fifteen sticks let fall on one string, one after another from its head to its tail, and that is one run of it.
 * It runs by, and by again, turns and runs back; then it stands and rubs its old skin off. Every pair of legs is one stick,
 * so with fewer legs there are holes in the run: the body and four of them are always there (`forty`), five more lie over
 * that (`forty9`), and the last six over both (`forty15`); beds.ts says how many it still has.
 */
const LEGS = { few: [0, 1, 6, 14], some: [3, 4, 8, 10, 12], all: [2, 5, 7, 9, 11, 13] } as const;
/** When it runs, in beats; which way, and on which note. */
const RUNS = [
  [[0, 1, 4], [2, 1, 4], [6, 1, 4], [8, 1, 4], [10, -1, 9 / 2], [14, 1, 7 / 2], [16, -1, 4], [24, 1, 4], [26, 1, 4], [28, 1, 9 / 2], [32, -1, 4], [34, -1, 7 / 2], [38, 1, 4], [40, -1, 3], [48, 1, 4], [50, 1, 4]],
  [[0, 1, 4], [2, -1, 4], [4, 1, 9 / 2], [9, 1, 4], [11, 1, 4], [15, -1, 7 / 2], [17, -1, 3], [25, 1, 4], [29, 1, 4], [31, 1, 4], [33, -1, 9 / 2], [35, -1, 4], [43, 1, 7 / 2], [45, 1, 4], [49, -1, 4], [51, 1, 4]],
] as const;
const feet = (legs: readonly number[]) => async (d: Desk): Promise<void> => {
  const fall = new Map<string, AudioBuffer>();
  const of = (n: number, leg: number): AudioBuffer => {
    const id = `${n} ${leg}`, had = fall.get(id);
    if (had !== undefined) return had;
    const one = d.thing(0.34, (t) => { t.strike(0.001, stick(harmonic(n), 0.07 + 0.03 * leg), 0.5, 0.0007, 0.3); t.grains(0.002, 0.05, { rate: 500, f: [900, 2200], peak: 0.12, shape: (u) => 1 - u }); });
    fall.set(id, one);
    return one;
  };
  for (const [at, way, n] of RUNS[d.pass]!) {
    // Eight to a beat, and the sixteenth is the breath between two runs.
    const to = d.across(at * BEAT, 2 * BEAT, 0.75 * way, -0.65 * way, { gain: 1.5, far: -13 });
    for (const leg of legs) d.play(of(n, way > 0 ? leg : 14 - leg), to, (at + leg / 8) * BEAT + d.between(0, 0.008), 0.42 * (0.62 + 0.38 * Math.sin((Math.PI * (leg + 1)) / 16)) * (leg === 0 || leg === 14 ? 1.25 : 1));
    await d.rest();
  }
};
async function forty(d: Desk): Promise<void> {
  await feet(LEGS.few)(d);
  // The rest of it comes along behind its feet: a bow that is never lifted, close to the ground.
  for (const [at, way, n] of RUNS[d.pass]!) d.stroke(d.box(d.across(at * BEAT, 2.2 * BEAT, 0.6 * way, -0.5 * way, { gain: -11, far: -13 })), harmonic(n / 2), at * BEAT, 2 * BEAT, 0.3, harmonic(n / 2) * (way > 0 ? 0.985 : 1.015));
  await d.rest();
  const skin = d.place({ gain: -6, pan: 0.25, far: -9 });
  for (const [k, at] of (d.pass === 0 ? [18.5, 42.5] : [19.5, 37.5]).entries()) {
    d.play(d.thing(3.6, (t) => {
      t.creak(0.02, 3.3, { slips: [14, 44], body: horn(430, 0.03), rise: 0.6, fall: 0.25, loose: 0.3, peak: 0.6 });
      t.grains(0.1, 3.3, { rate: 240, f: [600, 1700], peak: 0.4, size: 0.0012, shape: (u) => swell(u, 0.7, 0.2) });
    }), skin, at * BEAT, 0.26, k === 0 ? 1 : 0.92);
    await d.rest();
  }
}

/** A boss under half his health: nobody stops to think any more. */
async function late(d: Desk): Promise<void> {
  const to = d.place({ gain: -5, pan: 0.22, far: -15 });
  const low = d.place({ gain: -4, pan: -0.15, far: -14 });
  const dry = Array.from({ length: 5 }, () => d.thing(0.09, (t) => t.strike(0.001, horn(t.between(760, 820), 0.03), 1, 0.0009, 0.4)));
  const deep = Array.from({ length: 3 }, () => d.thing(0.45, (t) => { t.thump(0.001, 66, 0.3, 0.3); t.strike(0.002, hollow(118, 0.2), 0.8, 0.0014, 0.35); }));
  await d.rest();
  const n = Math.round((d.seconds / BEAT) * 4);
  for (let i = 0; i < n; i++) {
    const three = i % 8 === 0 || i % 8 === 3 || i % 8 === 6;
    if (three || d.rng() < 0.42) d.play(dry[i % 5]!, to, (i * BEAT) / 4 + d.between(0, 0.006), three ? 0.3 : d.between(0.05, 0.14));
    if (i % 16 === 0 || i % 16 === 6 || (i % 32 === 27)) d.play(deep[i % 3]!, low, (i * BEAT) / 4, i % 16 === 0 ? 0.55 : 0.36);
  }
}

// ---- hers -----------------------------------------------------------------------------------------------------------

/** Dame Gunnora Tull's own call, blown by somebody who has known it all his life. Its fourth note is the wild one. */
export const HERS = [[6, 3, 0.4], [8, 1, 0.42], [9, 1, 0.44], [11, 5, 0.6], [0, 1, 0], [9, 1, 0.4], [8, 4, 0.4], [0, 3, 0], [6, 2, 0.36], [6, 1, 0.34], [8, 3, 0.44], [7, 4, 0.42], [6, 6, 0.32]] as const;
async function hers(d: Desk): Promise<void> {
  const to = d.place({ gain: -6, pan: -0.15, far: -3 });
  let t = 5;
  // The second time he gets as far as the wild note, holds it, and thinks about it.
  for (const [n, beats, loud] of d.pass === 0 ? HERS : HERS.slice(0, 4)) {
    if (n > 0) d.horn(to, n, t * BEAT, beats * BEAT * 0.93, loud, { swell: beats >= 4 });
    t += beats;
  }
  await d.rest();
  const under = d.box(d.place({ gain: -10, pan: 0.2, far: -9 }));
  for (const [n, at, beats] of [[2, 3, 12], [3, 17, 9], [7 / 4, 27, 8], [2, 36, 9]] as const) for (const cents of [-6, 5]) d.stroke(under, harmonic(n) * 2 ** (cents / 1200), at * BEAT, beats * BEAT, 0.16);
}

/** The way home with a name to her: two of them have her call now, one each side of the wood, and the wild note is answered. */
async function home(d: Desk): Promise<void> {
  const [near, over] = [d.place({ gain: -7, pan: -0.45, far: -4 }), d.place({ gain: -10, pan: 0.5, far: 0 })];
  const say = (to: AudioNode, from: number, call: readonly (readonly [number, number, number])[]): void => {
    let t = from;
    for (const [n, beats, loud] of call) {
      if (n > 0) d.horn(to, n, t * BEAT, beats * BEAT * 0.93, loud, { swell: beats >= 4 });
      t += beats;
    }
  };
  const [one, two] = d.pass === 0 ? [near, over] : [over, near];
  say(one, 2, HERS.slice(0, 4));
  say(two, 13, [[8, 2, 0.4], [11, 5, 0.5], [12, 5, 0.46]]);
  await d.rest();
  say(one, 28, HERS.slice(5));
  say(two, 41, d.pass === 0 ? [[4, 5, 0.34], [6, 7, 0.36]] : [[6, 3, 0.36], [8, 8, 0.4]]);
  const under = d.box(d.place({ gain: -9, pan: 0.1, far: -9 }));
  for (const [n, at, beats] of [[2, 0, 13], [3, 13, 11], [5 / 2, 26, 10], [2, 38, 14]] as const) for (const cents of [-5, 5]) d.stroke(under, harmonic(n) * 2 ** (cents / 1200), at * BEAT, beats * BEAT, 0.16);
}
/** The end of a run that was lost: somebody a long way off who does not know it yet blows the start of her call, and waits. Nobody answers. */
async function lost(d: Desk): Promise<void> {
  const off = d.place({ gain: -11, pan: 0.4, far: 1 });
  for (const [from, call] of [[6, HERS.slice(0, 3)], [40, HERS.slice(0, 2)], [79, HERS.slice(0, 1)]] as const) {
    let t: number = from;
    for (const [n, beats, loud] of call) (d.horn(off, n, t * BEAT, beats * BEAT * 1.4, loud * 0.8), (t += beats * 1.5));
    await d.rest();
  }
  const low = d.box(d.place({ gain: -10, pan: -0.2, far: -7 }));
  for (const [n, at, beats] of [[2, 0, 16], [7 / 4, 20, 14], [2, 52, 18], [3 / 2, 88, 18]] as const) for (const cents of [-8, 6]) d.stroke(low, harmonic(n) * 2 ** (cents / 1200), at * BEAT, beats * BEAT, 0.12);
}

/** What is hers wherever she is, laid in step with the ground of an act: a bow under half her health, the high note near the end of it, her breath when she is Soft; and what a boss of any act has when he is under half his. */
export const hersIn = (ground: string, where: Room) => {
  const over = (id: string, beats: number, tail: number, rate: number, gain: number, lay: (d: Desk) => Promise<void>): Drawn => loop(ground === "wood" ? id : `${id}/${ground}`, beats, tail, rate, gain, lay, ground, where);
  return { rub: over("rub", 104, 3, 11_025, -2, rub), thin: over("thin", 112, 3, 11_025, 4, thin), breath: over("breath", 102, 3, 12_000, 5, breath), late: over("late", 104, 2, 12_000, 2, late) };
};

/** Her fire at a rest: small, of whatever lay about. It has no beat. */
async function fire(d: Desk): Promise<void> {
  const to = d.place({ gain: -4, pan: -0.25, far: -12 });
  const draught = d.air(5), low = d.filter("bandpass", 320, 0.5), g = d.gain(0.5), blows = d.wander(9);
  d.curve(g.gain, (r) => 0.05 + 0.13 * blows(r));
  draught.connect(low).connect(g).connect(d.hold(to, false));
  const cracks = Array.from({ length: 6 }, (_, i) => d.thing(0.09, (t) => t.crack(0.002, { f: t.between(900, 2600), bits: 2 + (i % 3), spread: 0.05, peak: 0.7, give: 0.25 })));
  const spits = Array.from({ length: 4 }, () => d.thing(0.5, (t) => t.grains(0, 0.45, { rate: 130, f: [1300, 5200], peak: 0.8, size: 0.0008, shape: (u) => (1 - u) ** 1.2 })));
  for (let at = 0; at < d.seconds; at += d.between(0.08, 0.62)) d.play(cracks[Math.floor(d.rng() * 6)]!, to, at, 0.14 + 0.9 * d.rng() ** 4, d.between(0.8, 1.3));
  await d.rest();
  for (let at = 0.3; at < d.seconds; at += d.between(0.5, 1.7)) d.play(spits[Math.floor(d.rng() * 4)]!, to, at, 0.5 * d.between(0.5, 1), d.between(0.8, 1.2));
}

const LAID = {
  ...hersIn("wood", "wood"),
  wood: loop("wood", 104, 4, 16_000, -4, wood),
  timbers: loop("timbers", 130, 4, 11_025, 3, timbers, "wood"),
  calls: loop("calls", 150, 5, 12_000, -10, calls, "wood"),
  gut: loop("gut", 110, 4, 11_025, -10, gut, "wood"),
  knuckles: loop("knuckles", 108, 2, 14_000, 8, knuckles, "wood"),
  fire: loop("fire", 22, 2, 16_000, -4, fire),
  carapace: loop("carapace", 116, 3, 11_025, 1, carapace, "wood"),
  chase: loop("chase", 112, 3, 12_000, 2, chase, "wood"),
  stag: loop("stag", 56, 5, 11_025, -3, stag, "wood", "wood", 2),
  wallfish: loop("wallfish", 58, 6, 10_000, -8.5, wallfish, "wood", "wood", 2),
  hornet: loop("hornet", 60, 4, 11_025, 3, hornet, "wood", "wood", 2),
  dor: loop("dor", 56, 5, 11_025, -4, dor, "wood", "wood", 2),
  forty: loop("forty", 54, 3, 11_025, 0.6, forty, "wood", "wood", 2),
  forty9: loop("forty9", 54, 3, 11_025, 0, feet(LEGS.some), "forty", "wood", 2),
  forty15: loop("forty15", 54, 3, 11_025, 0, feet(LEGS.all), "forty", "wood", 2),
  hers: loop("hers", 60, 6, 11_025, -2, hers, "wood", "wood", 2),
  home: loop("home", 58, 6, 11_025, -3, home, "wood", "wood", 2),
  lost: loop("lost", 110, 6, 10_000, -3, lost, "wood"),
} satisfies Record<string, Drawn>;
export const HANGER: Readonly<Record<keyof typeof LAID, Drawn>> = LAID;
