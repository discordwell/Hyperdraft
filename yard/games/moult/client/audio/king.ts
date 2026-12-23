// Act 3's music: the palace is built on the King's back, and he is about to cast. Under every floor there is his blood
// going round, one push at a time; now and then a plate of him as long as a street takes the strain. A long way off
// the court has its music, four viols, in tune, which is how you can tell it has nothing to do with him.
//
// What she wears is what plays: a great viol in her shell, a side drum from 8 on, and from 20 his plates answer hers.
// Perkin Loy has her call. He plays it better than she did, with a bow, and leaves out the fourth note.

import type { Desk, Drawn } from "./desk.ts";
import { BEAT, harmonic, loop, plucked } from "./desk.ts";
import { HERS, hersIn } from "./hanger.ts";
import { hollow, horn, plate, swell, timber } from "./matter.ts";

// ---- the King -------------------------------------------------------------------------------------------------------

/** His heart, eight beats apart, and what it pushes round; the air of a hall. */
async function king(d: Desk): Promise<void> {
  const to = d.place({ gain: -2, far: -10 });
  const push = Array.from({ length: 3 }, (_, k) => d.thing(5.2, (t) => {
    t.thump(0.02, 41 + k, 1.1, 0.5);
    t.thump(0.56, 47 + k, 0.8, 0.3);
    t.band(0.1, 4.6, { f: [90, 210], q: 0.8, peak: 0.8, type: "low", rough: 0.5, shape: (u) => swell(u, 0.18, 0.7) });
    t.band(0.35, 4, { f: [340, 520], q: 1.4, peak: 0.12, rough: 0.7, shape: (u) => swell(u, 0.25, 0.6) });
  }));
  await d.rest();
  for (let k = 0; k * 8 * BEAT < d.seconds - 1; k++) d.play(push[k % 3]!, to, k * 8 * BEAT + d.between(0, 0.12), 0.4 * d.between(0.85, 1));
  const some = d.wander(3);
  const g = d.gain(0);
  d.curve(g.gain, (r) => 0.12 + 0.12 * some(r));
  d.air(10).connect(d.filter("lowpass", 340, 0.5)).connect(g).connect(d.hold(d.place({ gain: -4 }), false));
}

/** A seam of him under load; scaffolding; somebody running along a passage with something in a dish. */
async function strain(d: Desk): Promise<void> {
  for (const [at, pan, f, gain] of [[12, -0.4, 62, -2], [55, 0.5, 48, 0], [97, -0.1, 74, -3]] as const) {
    const plateOf = d.thing(5, (t) => {
      t.creak(0.05, 3.6, { slips: [5, 26], body: hollow(f, 0.5), rise: 0.6, fall: 0.25, loose: 0.35, peak: 0.8 });
      t.crack(3.72, { f: f * 4.5, bits: 7, spread: 0.3, peak: 0.6, give: 1 });
      t.creak(3.9, 0.9, { slips: [30, 12], body: timber(f * 3.2, 0.12), rise: 0.2, fall: 0.6, loose: 0.3, peak: 0.25 });
    });
    d.play(plateOf, d.place({ gain, pan, far: -3 }), at, 0.12);
    await d.rest();
  }
  const foot = d.thing(0.12, (t) => t.strike(0.002, horn(880, 0.03), 1, 0.0012, 0.4));
  for (const [from, pan, step] of [[34, -0.8, 0.09], [81, 0.8, -0.09]] as const) for (let k = 0; k < 16; k++) d.play(foot, d.place({ gain: -12, pan: Math.max(-0.95, Math.min(0.95, pan + step * k)), far: -4 }), from + k * 0.21 + d.between(0, 0.02), 0.08, k % 2 === 0 ? 1 : 0.94);
}

/** The court's viols, three floors down, at a dance for people who do not move much. In tune with each other only. */
async function court(d: Desk): Promise<void> {
  const door = d.filter("lowpass", 1250, 0.6);
  door.connect(d.away(-3));
  door.connect(d.place({ gain: -16, pan: -0.2 }));
  const to = d.box(door);
  // Chords by the ear and not by the horn: 4 5 6, and their neighbours. One bow to a bar.
  const bars: readonly (readonly number[])[] = [[2, 4, 5, 6], [2, 4, 5, 6.75], [2.25, 4.5, 5.4, 6.75], [1.5, 4.5, 6, 7.5], [1.667, 4, 5, 6.667], [2.667, 4, 5.333, 6.667], [1.5, 4.5, 6, 7.5], [2, 4, 5, 8]];
  for (const [from, take] of [[6, bars], [74, [...bars.slice(4), ...bars.slice(0, 2)]]] as const) {
    take.forEach((chord, b) => chord.forEach((n, v) => {
      d.stroke(to, harmonic(n) * d.between(0.9985, 1.0015), (from + b * 6) * BEAT + d.between(0, 0.09), 5.7 * BEAT, 0.2);
      // The top one does a little more.
      if (v === 3 && b % 2 === 1) d.stroke(to, harmonic(n * 9 / 8), (from + b * 6 + 4) * BEAT, 1.4 * BEAT, 0.16);
    }));
    await d.rest();
  }
}

// ---- her shell ------------------------------------------------------------------------------------------------------

/** A great viol: the low string, long bows, one over another so it never stops. */
async function violone(d: Desk): Promise<void> {
  const left = d.box(d.place({ gain: -5, pan: -0.2, far: -13 }));
  const right = d.box(d.place({ gain: -6, pan: 0.25, far: -13 }));
  const roots = [2, 2, 2.25, 2, 1.75, 2, 2, 2.5, 2, 1.75, 2.25, 2, 1.5, 1.75, 2, 2.25, 2];
  roots.forEach((n, k) => {
    d.stroke(k % 2 === 0 ? left : right, harmonic(n), k * 6 * BEAT, 6.6 * BEAT, 0.34);
    d.stroke(k % 2 === 0 ? right : left, harmonic(n * 1.5) * 1.002, (k * 6 + 2) * BEAT, 5 * BEAT, 0.14);
  });
  await d.rest();
}

/** A side drum with gut across it, played by somebody who has been told to go on until he is told to stop. */
async function tabor(d: Desk): Promise<void> {
  const to = d.place({ gain: -4, pan: 0.2, far: -12 });
  const skin = Array.from({ length: 4 }, (_, k) => d.thing(0.3, (t) => {
    t.strike(0.002, [{ f: 146 + 5 * k, t: 0.13, a: 1 }, { f: 233 + 7 * k, t: 0.09, a: 0.7 }, { f: 361, t: 0.06, a: 0.5 }], 0.9, 0.0016, 0.3);
    t.band(0.004, 0.11, { f: [2100, 1300], q: 0.7, peak: 0.14, shape: (u) => (1 - u) ** 2, rough: 0.5 });
  }));
  await d.rest();
  for (const { i, at, how } of d.marks(["X..ox.x.", "X..ox...", "X..ox.xo", "x...x...", "X..ox.x.", "X.o.x...", "X..oxoxo", "x......."])) d.play(skin[i % 4]!, to, at + d.between(0, 0.007), 0.42 * how);
}

/** She is as big a thing as he is the wrong way about: what she puts down, he gives back from under the floor. */
async function answer(d: Desk): Promise<void> {
  const near = d.place({ gain: -4, far: -10 });
  const under = d.filter("lowpass", 300, 0.8);
  under.connect(d.away(4));
  const hit = Array.from({ length: 3 }, (_, k) => d.thing(0.9, (t) => { t.thump(0.002, 50 + 2 * k, 0.5, 0.3); t.strike(0.003, hollow(82 + 3 * k, 0.4), 0.9, 0.0018, 0.35); t.strike(0.004, plate(290, 0.08), 0.35, 0.0014, 0.4); }));
  await d.rest();
  for (const { i, at, how } of d.marks(["X.......", "....x...", "........", "X.....x.", "........", "x.......", "....X...", "........", "X...x...", "........", "......x."])) {
    d.play(hit[i % 3]!, near, at, 0.44 * how);
    d.play(hit[(i + 1) % 3]!, under, at + 1.5 * BEAT, 0.5 * how, 0.62);
  }
}

// ---- hard fights and who stands at the door -------------------------------------------------------------------------

/** A hard fight at court: plucked, quick, in a manner somebody has been taught. */
async function galliard(d: Desk): Promise<void> {
  const to = d.place({ gain: -3, pan: -0.2, far: -12 });
  const note = new Map([2, 2.25, 2.5, 3, 3.333, 4, 5, 6].map((n) => [n, d.thing(0.8, (t) => t.strike(0.002, plucked(harmonic(n), 0.6), 0.5, 0.0005, 0.25))]));
  await d.rest();
  const bars = [[2, 4, 5, 4, 0, 6], [2, 4, 5, 0, 4, 3], [2.25, 3, 5, 3, 0, 4], [3, 5, 6, 0, 5, 3], [2.5, 4, 5, 4, 0, 6], [3.333, 5, 6, 0, 5, 4], [3, 3, 0, 5, 3, 2.5], [2, 0, 4, 2, 0, 0]];
  // The eight as they are taught, and then the same steps by somebody who is showing off.
  while (bars.length * 3 * BEAT < d.seconds - 1) bars.push(bars.length % 8 === 0 ? bars[0]! : bars[Math.floor(d.rng() * 7)]!);
  bars.forEach((bar, b) => bar.forEach((n, k) => { if (n > 0) d.play(note.get(n)!, to, ((b * 6 + k) * BEAT) / 2 + d.between(0, 0.01), k === 0 ? 0.6 : k === 4 ? 0.5 : 0.34); }));
}

/** The King's Tongue: an order, a silence in which it is carried out, and another. */
async function tongue(d: Desk): Promise<void> {
  const mouth = d.place({ gain: -4, far: -4 });
  const again = d.pass > 0;
  const orders = again ? ([[0, 1.2, 55, 47], [2, 3.8, 45, 36], [12, 2.4, 51, 43], [20, 1.2, 58, 50], [22, 1.2, 58, 50], [24, 1.2, 58, 50], [27, 4.4, 43, 33], [41, 3, 48, 40]] as const) : ([[0, 3.4, 47, 40], [9, 2.2, 52, 44], [17, 4.2, 44, 36], [28, 1.2, 56, 48], [30, 1.2, 56, 48], [33, 3.6, 46, 34], [44, 2.6, 50, 41]] as const);
  for (const [at, s, from, to] of orders) {
    d.play(d.thing(s + 0.4, (t) => {
      t.throat(0.02, s, { f: [from, to], mouth: 260, peak: 0.6 });
      t.throat(0.05, s * 0.96, { f: [from * 1.503, to * 1.49], mouth: 640, peak: 0.42 });
      t.wet(0.02, s, { f: [240, 160], peak: 0.3, bubbles: Math.round(s * 5) });
    }), mouth, at * BEAT, 0.4);
    await d.rest();
  }
  const guard = d.place({ gain: -5, pan: 0.3, far: -5 });
  const heel = Array.from({ length: 3 }, () => d.thing(0.5, (t) => { t.thump(0.002, 68, 0.2, 0.3); for (let k = 0; k < 5; k++) t.strike(t.between(0, 0.05), plate(t.between(230, 330), 0.06), 0.4, 0.0016, 0.4); }));
  for (const [i, at] of (again ? [8, 9, 10, 16, 17, 33, 34, 35, 36, 47, 48] : [5, 6, 13, 14, 23, 24, 25, 38, 39, 40, 49, 50]).entries()) d.play(heel[i % 3]!, guard, at * BEAT, 0.4);
}

/** The Dowager: a stick, a slow walk in four, and each time round she is larger. */
async function dowager(d: Desk): Promise<void> {
  const stick = d.place({ gain: -3, pan: 0.2, far: -6 });
  const skirts = d.box(d.place({ gain: -4, pan: -0.15, far: -8 }));
  const walk = [[3, 4], [2.667, 4], [2.5, 4], [2.25, 4]] as const;
  for (const [turn, size] of (d.pass === 0 ? [1, 0.8, 0.64] : [0.88, 0.72, 0.56]).entries()) {
    const from = turn * 18;
    const tap = d.thing(0.9, (t) => { t.strike(0.002, timber(330 * size, 0.09 / size), 1, 0.0012, 0.3); t.thump(0.003, 78 * size, 0.3 / size, 0.5); });
    for (let k = 0; k < 8; k++) d.play(tap, stick, (from + k * 2) * BEAT, k % 2 === 0 ? 0.34 : 0.22);
    walk.forEach(([n, beats], k) => { for (const c of [-7, 6]) d.stroke(skirts, harmonic(n * size) * 2 ** (c / 1200), (from + k * 4) * BEAT, beats * BEAT * 0.94, 0.3 + 0.08 * turn); });
    // The seam goes, and she steps out of it.
    d.play(d.thing(1.6, (t) => { t.creak(0, 0.5, { slips: [20, 120], body: hollow(150 * size, 0.14), peak: 0.5, rise: 0.7, fall: 0.1 }); t.crack(0.52, { f: 420 * size, bits: 14, spread: 0.3, peak: 1, give: 1 }); }), stick, (from + 16) * BEAT, 0.22);
    await d.rest();
  }
}

/** The King at Nineteen: three levers, five and six and seven to the round, and once in a long while all together. */
async function nineteen(d: Desk): Promise<void> {
  const parts = [[5, 96, -0.5, 2], [6, 128, 0.1, 3], [7, 171, 0.55, 4]] as const;
  for (const [every, f, pan, n] of parts) {
    const to = d.place({ gain: -4, pan, far: -9 });
    const pull = d.thing(1, (t) => { t.creak(0.01, 0.32, { slips: [30, 90], body: hollow(f * 1.4, 0.08), peak: 0.4, rise: 0.6, fall: 0.1 }); t.strike(0.34, hollow(f, 0.26), 1, 0.0018, 0.3); t.strike(0.342, plate(f * 3.1, 0.08), 0.5, 0.001, 0.4); });
    const string = d.thing(1.2, (t) => t.strike(0.002, plucked(harmonic(n), 0.9), 0.4, 0.0005, 0.25));
    for (let i = 0; i * every * (BEAT / 2) < d.seconds - 0.5; i++) { d.play(pull, to, (i * every * BEAT) / 2, 0.24); d.play(string, to, (i * every * BEAT) / 2 + 0.34, 0.26); }
    await d.rest();
  }
}

// ---- Perkin Loy -----------------------------------------------------------------------------------------------------
//
// He has one tune and it is hers. In each shell it is played on what that shell is made of, a little less of it each
// time; between two of them there is no tune at all, only somebody running; and when there is none left there is nothing.

/** Her own call, very well played, every note in tune, and a rest where the wild one goes; under it he walks up and down, a step back before each step forward. */
async function loy(d: Desk): Promise<void> {
  const to = d.box(d.place({ gain: -4, pan: 0.12, far: -7 }));
  const low = d.box(d.place({ gain: -7, pan: -0.2, far: -9 }));
  let t = 2;
  // The second time he has it by heart, and puts the end first.
  const call = d.pass === 0 ? HERS : [...HERS.slice(7), ...HERS.slice(0, 7)];
  for (const [n, beats] of call) {
    if (n > 0 && n !== 11) for (const c of [-4, 3]) d.stroke(to, harmonic(n === 7 ? 7.111 : n) * 2 ** (c / 1200), t * BEAT, beats * BEAT * 0.95, 0.24);
    t += beats;
  }
  await d.rest();
  walk(d, 1);
  for (const [n, at] of [[2, 0], [2.25, 14], [2, 22], [1.75, 32], [2, 40]] as const) d.stroke(low, harmonic(n), at * BEAT, 8 * BEAT, 0.22);
}
function walk(d: Desk, loud: number): void {
  const foot = d.place({ gain: -8, pan: -0.1, far: -10 });
  const step = Array.from({ length: 2 }, (_, k) => d.thing(0.3, (t) => { t.thump(0.002, 74 - 8 * k, 0.16, 0.4); t.strike(0.003, plate(300 - 40 * k, 0.05), 0.5, 0.0016, 0.3); }));
  for (let k = 0; k < 13; k++) for (const [j, at] of [0, 1, 1.5].entries()) d.play(step[j === 0 ? 0 : 1]!, foot, (k * 4 + at) * BEAT, (j === 2 ? 0.34 : 0.22) * loud);
}

/** In the King's: the tune at the bottom of two great viols, half as fast, and something the size of a house taking a step. */
async function hauled(d: Desk): Promise<void> {
  const [left, right] = [d.box(d.place({ gain: -2, pan: -0.3, far: -10 })), d.box(d.place({ gain: -4, pan: 0.3, far: -10 }))];
  let t = 1;
  for (const [n, beats] of d.pass === 0 ? HERS.slice(0, 7) : HERS.slice(7)) {
    if (n > 0 && n !== 11) { d.stroke(left, harmonic((n === 7 ? 7.111 : n) / 4), t * BEAT, beats * 2 * BEAT * 0.92, 0.5); d.stroke(right, harmonic((n === 7 ? 7.111 : n) / 2) * 1.002, t * BEAT, beats * 2 * BEAT * 0.9, 0.2); }
    t += beats * 2;
  }
  await d.rest();
  const under = d.place({ gain: -1, far: -10 });
  const tread = Array.from({ length: 3 }, (_, k) => d.thing(1.6, (x) => {
    x.creak(0.02, 0.7, { slips: [10, 40], body: hollow(120 + 10 * k, 0.12), peak: 0.4, rise: 0.7, fall: 0.1 });
    x.thump(0.74, 44 + 2 * k, 0.6, 0.6);
    x.strike(0.742, hollow(76 + 4 * k, 0.32), 1, 0.003, 0.35);
    x.strike(0.75, plate(270, 0.09), 0.4, 0.0016, 0.4);
  }));
  for (let k = 0; k < 13; k++) d.play(tread[k % 3]!, under, (k * 4 + 1.2) * BEAT, k % 4 === 3 ? 0.3 : 0.52);
}

/** In a beast's: that beast's own part is heard, and he plucks what he can remember of his own over it. */
async function lodged(d: Desk): Promise<void> {
  const to = d.place({ gain: 0, pan: 0.2, far: -10 });
  const notes = new Map([6, 7.111, 8, 9].map((n) => [n, d.thing(0.9, (t) => t.strike(0.002, plucked(harmonic(n), 0.6), 0.5, 0.0005, 0.25))]));
  await d.rest();
  let t = 3;
  for (const [n, beats] of d.pass === 0 ? HERS : [...HERS.slice(5), ...HERS.slice(0, 5)]) {
    if (n > 0 && n !== 11) for (let k = 0; k < beats; k++) d.play(notes.get(n === 7 ? 7.111 : n)!, to, (t + k) * BEAT, k === 0 ? 0.5 : 0.22);
    t += beats;
  }
  walk(d, 1.3);
}

/** In hers: a thing that knows how it goes. Her strings, her knuckles, her call at her own pace, and he has it better than she did. */
async function dressed(d: Desk): Promise<void> {
  const [one, two] = [d.box(d.place({ gain: -4, pan: -0.15, far: -9 })), d.box(d.place({ gain: -8, pan: 0.3, far: -9 }))];
  let t = 0;
  for (const [n, beats] of d.pass === 0 ? HERS : [...HERS.slice(4), ...HERS.slice(0, 4)]) {
    // Two strings, a fourth apart, one bow; quicker than anybody walks.
    if (n > 0 && n !== 11) for (let k = 0; k < beats; k++) { d.stroke(one, harmonic(n === 7 ? 7.111 : n), (t + k) * BEAT, BEAT * (k === beats - 1 ? 0.9 : 0.44), k === 0 ? 0.42 : 0.2); d.stroke(two, harmonic((n === 7 ? 7.111 : n) * 0.75), (t + k + 0.5) * BEAT, BEAT * 0.4, 0.2); }
    t += beats;
  }
  await d.rest();
  const near = d.place({ gain: -4, pan: 0.16, far: -14 });
  const on = Array.from({ length: 5 }, (_, k) => d.thing(0.16, (x) => x.strike(0.002, plate(392 + 9 * k, 0.05), 1, 0.0016, 0.3)));
  if (d.pass === 0) for (const { i, at, how } of d.marks(["X.x.X.x.", "X.x.X.xo", "X.x.X.x.", "Xxx.X..."])) d.play(on[i % 5]!, near, at + d.between(0, 0.006), 0.32 * how);
}

/** In nothing, looking for the next: feet, and breath with a voice nearly in it. */
async function bolting(d: Desk): Promise<void> {
  const boards = d.place({ gain: -2, pan: -0.1, far: -9 });
  const foot = Array.from({ length: 4 }, () => d.thing(0.16, (t) => { t.strike(0.002, timber(t.between(170, 210), 0.05), 1, 0.002, 0.4); t.thump(0.002, 92, 0.07, 0.3); }));
  // He runs, and stops to listen, and runs.
  for (let t = 0.2, k = 0; t < d.seconds - 1.6; k++) {
    // The last run goes on to where the first begins, so that no stop is longer than the others.
    const left = Math.floor((d.seconds - 0.7 - t) / 0.235), some = 7 + Math.floor(d.rng() * 9);
    const many = left < some + 12 ? left : some;
    for (let i = 0; i < many; i++) d.play(foot[(k + i) % 4]!, boards, t + i * 0.235 + d.between(0, 0.02), i % 2 === 0 ? 0.5 : 0.36);
    t += many * 0.235 + d.between(0.7, 1.6);
  }
  await d.rest();
  const mouth = d.place({ gain: -4, pan: 0.05 });
  for (let t = 0.6; t < d.seconds - 0.8; t += d.between(1.1, 1.5)) {
    d.play(d.thing(1, (x) => { x.breath(0.01, 0.36, { into: true, peak: 0.4 }); x.breath(0.42, 0.44, { peak: 0.5, voice: 0.02 }); }), mouth, t, 0.3);
    if (t % 8 < 1.3) await d.rest();
  }
}

/** He sits there with nothing on. The King's heart, a long way under the floor, and twice in the whole of it a board. */
async function sits(d: Desk): Promise<void> {
  const to = d.place({ gain: -4 });
  const push = d.thing(3.4, (t) => { t.thump(0.02, 41, 1.1, 0.5); t.thump(0.56, 47, 0.8, 0.3); });
  for (let k = 0; k * 10 * BEAT < d.seconds - 1; k++) d.play(push, to, k * 10 * BEAT + d.between(0, 0.3), 0.3 * d.between(0.8, 1));
  const g = d.gain(0.05);
  d.air(10).connect(d.filter("lowpass", 240, 0.5)).connect(g).connect(d.hold(d.place({ gain: -6 }), false));
  const board = d.thing(1.2, (t) => t.creak(0.02, 0.9, { slips: [9, 24], body: timber(180, 0.1), rise: 0.6, fall: 0.3, loose: 0.3, peak: 0.5 }));
  for (const [at, pan] of [[23, -0.5], [71, 0.4]] as const) d.play(board, d.place({ gain: -10, pan, far: -6 }), at, 0.1);
}

const over = (id: string, beats: number, tail: number, rate: number, gain: number, lay: (d: Desk) => Promise<void>, passes = 1): Drawn => loop(id, beats, tail, rate, gain, lay, "king", "hall", passes);
const { rub, thin, breath, late } = hersIn("king", "hall");
const LAID = {
  rub3: rub, thin3: thin, breath3: breath, late3: late,
  king: loop("king", 104, 5, 10_000, 1.5, king, undefined, "hall"),
  strain: over("strain", 134, 5, 11_025, -9, strain),
  court: over("court", 146, 6, 8000, -21, court),
  violone: over("violone", 102, 5, 10_000, -6, violone),
  tabor: over("tabor", 104, 2, 12_000, 1, tabor),
  answer: over("answer", 112, 4, 10_000, -14, answer),
  galliard: over("galliard", 102, 3, 12_000, 1, galliard),
  tongue: over("tongue", 54, 5, 10_000, 4, tongue, 2),
  dowager: over("dowager", 54, 5, 10_000, -5, dowager, 2),
  // Five and six and seven: a hundred and five beats till they fall together again.
  nineteen: over("nineteen", 105, 4, 11_025, 2.5, nineteen),
  loy: over("loy", 52, 6, 11_025, -7, loy, 2),
  hauled: over("hauled", 52, 6, 10_000, -3, hauled, 2),
  lodged: over("lodged", 52, 4, 12_000, -3, lodged, 2),
  dressed: over("dressed", 52, 4, 12_000, -2, dressed, 2),
  bolting: over("bolting", 104, 3, 12_000, 0, bolting),
  sits: loop("sits", 104, 4, 8000, 3, sits, undefined, "hall"),
} satisfies Record<string, Drawn>;
export const KING: Readonly<Record<keyof typeof LAID, Drawn>> = LAID;
