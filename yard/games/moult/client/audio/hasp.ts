// Act 2's music: Hasp, four hundred rented rooms. Thick walls, water in the gutters, bolts. Nobody plays anything here
// for anybody else: there is one person behind a wall, learning a song that everyone in the town knows. It is about
// Dame Gunnora Tull, it is in three, and it leaves out the one note she would have wanted in it.
//
// What she wears is what plays, as in the wood: a small reed organ under everything while she is in her shell, knocks on
// panels from 8 on, somebody heavy on the stairs from 20.

import type { Desk, Drawn } from "./desk.ts";
import { BEAT, harmonic, loop, plucked } from "./desk.ts";
import { hersIn } from "./hanger.ts";
import type { Body } from "./matter.ts";
import { hollow, horn, plate, swell, timber } from "./matter.ts";

// ---- the house ------------------------------------------------------------------------------------------------------

/** A corridor with nobody in it: the air of the place, a gutter, a board that has had somebody on it. */
async function house(d: Desk): Promise<void> {
  const some = d.wander(3);
  const g = d.gain(0);
  d.curve(g.gain, (r) => 0.16 + 0.1 * some(r));
  d.air(10).connect(d.filter("lowpass", 260, 0.6)).connect(g).connect(d.hold(d.place({ gain: -2 }), false));
  await d.rest();
  // Wind at a keyhole: hardly a note.
  const key = d.gain(0);
  const gust = d.wander(4);
  d.curve(key.gain, (r) => 0.5 * Math.max(0, gust(r) - 0.62));
  d.air(7).connect(d.filter("bandpass", 930, 22)).connect(key).connect(d.hold(d.place({ gain: -4, pan: 0.5, far: -8 }), false));
  await d.rest();
  const drops = Array.from({ length: 6 }, () => d.thing(0.16, (t) => { t.bubble(0.002, t.between(780, 1500), 0.8, 1.5); t.strike(0, [{ f: t.between(2100, 3300), t: 0.01, a: 1 }], 0.3, 0.0004, 0.6); }));
  const gutter = d.place({ gain: -8, pan: -0.6, far: -6 });
  for (let t = 0.4; t < d.seconds; t += d.between(0.5, 2.6)) {
    d.play(drops[Math.floor(d.rng() * drops.length)]!, gutter, t, d.between(0.05, 0.16));
    if (d.rng() < 0.3) d.play(drops[Math.floor(d.rng() * drops.length)]!, gutter, t + d.between(0.16, 0.24), 0.05);
  }
}

/** Other people's evenings: a bolt, a key, a door, feet overhead. */
async function doors(d: Desk): Promise<void> {
  const iron = [{ f: 1450, t: 0.02, a: 1 }, { f: 2320, t: 0.014, a: 0.6 }, { f: 3900, t: 0.01, a: 0.4 }];
  const bolt = d.thing(0.7, (t) => { t.creak(0.02, 0.32, { slips: [90, 210], body: timber(420, 0.05), rise: 0.2, fall: 0.2, peak: 0.6 }); t.strike(0.36, timber(210, 0.1), 0.9, 0.0012); t.strike(0.362, iron, 0.4, 0.0005); });
  const key = d.thing(0.6, (t) => { t.strike(0.01, iron, 0.4, 0.0005); t.creak(0.08, 0.16, { slips: [60, 120], body: iron, peak: 0.12 }); t.strike(0.27, timber(520, 0.05), 0.6, 0.0008); t.strike(0.275, iron, 0.5, 0.0004); });
  const shut = d.thing(1, (t) => { t.thump(0.01, 74, 0.3, 0.6); t.strike(0.012, timber(118, 0.2), 1, 0.004); t.strike(0.1, timber(300, 0.05), 0.2, 0.001); });
  await d.rest();
  const foot = Array.from({ length: 3 }, () => d.thing(0.5, (t) => { t.thump(0.005, 62, 0.16, 0.4); t.strike(0.006, timber(t.between(96, 112), 0.12), 0.7, 0.005); t.creak(0.06, 0.2, { slips: [24, 40], body: timber(330, 0.05), peak: 0.1 }); }));
  const at = (gain: number, pan: number, far: number) => d.place({ gain, pan, far });
  d.play(bolt, at(-6, 0.6, -2), 6, 0.2);
  d.play(key, at(-8, -0.4, -4), 21.5, 0.2);
  d.play(shut, at(-6, -0.7, 0), 23.1, 0.22);
  for (let k = 0; k < 9; k++) d.play(foot[k % 3]!, at(-9, -0.5 + k * 0.11, -5), 41 + k * 0.62 + d.between(0, 0.05), 0.24);
  d.play(key, at(-9, 0.55, -3), 47.6, 0.16, 0.94);
  d.play(shut, at(-10, 0.6, -1), 48.8, 0.2, 1.1);
  d.play(bolt, at(-9, 0.6, -2), 49.9, 0.2, 1.08);
  d.play(bolt, at(-5, -0.2, -5), 77, 0.2, 0.92);
  for (let k = 0; k < 5; k++) d.play(foot[k % 3]!, at(-8, 0.4 - k * 0.1, -4), 94 + k * 0.8 + d.between(0, 0.08), 0.24, 0.92);
  d.play(shut, at(-7, 0.1, -1), 108, 0.2, 0.86);
}

/** Behind the wall, a small fiddle and somebody who has got as far as the third bar. */
async function next(d: Desk): Promise<void> {
  // The wall: nothing over seven hundred, and a little of the room's own note.
  const wall = d.filter("lowpass", 640, 0.8);
  wall.connect(d.filter("peaking", 240, 2, 5)).connect(d.place({ gain: -2, pan: 0.45, far: -5 }));
  const to = d.box(wall);
  type Bar = readonly (readonly [n: number, eighths: number])[];
  // Hers, made into a dance, with the wild note left out: a hole on the third beat where it was.
  const [one, two, bad, four] = [[[6, 3], [8, 1], [9, 2]], [[10, 2], [9, 1], [8, 3]], [[9, 2], [0, 2], [8, 2]], [[6, 2], [8, 2], [6, 2]]] as const satisfies readonly Bar[];
  const say = (at: number, bars: readonly Bar[], pace: number, sour: number | null = null): void => {
    let t = at;
    bars.forEach((bar, b) => bar.forEach(([n, len], k) => {
      const s = len * pace;
      if (n > 0) d.stroke(to, harmonic(n) * (sour === b * 10 + k ? 0.962 : d.between(0.996, 1.004)), t + d.between(0, 0.04), s * 0.86, k === 0 ? 0.42 : 0.26);
      t += s * d.between(0.97, 1.05);
    }));
  };
  say(4, [one, two, bad], 0.44, 20);
  say(17.5, [one, two, bad], 0.44, 22);
  await d.rest();
  say(33, [bad], 0.62);
  say(38.5, [bad], 0.6, 20);
  say(43.5, [bad, four], 0.5);
  await d.rest();
  say(66, [one, two, bad, four], 0.46);
  say(80, [one, two], 0.4, 11);
  say(97, [two, bad, four, one], 0.5);
}

// ---- her shell ------------------------------------------------------------------------------------------------------

/** A small reed organ somebody else is pumping: a low note and its fifth, a phrase of it, and a rest in which the bellows fill. */
async function regal(d: Desk): Promise<void> {
  const phrases = d.pass === 0 ? ([[0, 12.4, 2, 3], [14, 8.4, 7 / 4, 21 / 8], [24, 14.4, 2, 3], [40, 8.4, 9 / 4, 3]] as const) : ([[0, 7.4, 2, 5 / 2], [9, 12.4, 2, 3], [23, 9.4, 7 / 4, 7 / 3], [34, 5.4, 3 / 2, 9 / 4], [41, 9.4, 2, 3]] as const);
  const leather = Array.from({ length: 3 }, () => d.thing(0.7, (t) => t.band(0.01, 0.62, { f: [420, 900], q: 0.8, peak: 0.5, rough: 0.4, shape: (u) => swell(u, 0.3, 0.5) })));
  const near = d.place({ gain: -12, pan: -0.3, far: -14 });
  for (const [k, [at, beats, low, high]] of phrases.entries()) {
    const from = d.from + at * BEAT, to = from + beats * BEAT;
    for (const [n, pan, level] of [[low, -0.2, 0.2], [high, 0.25, 0.1], [low * 1.005, 0.1, 0.12]] as const) {
      const reed = d.ctx.createOscillator();
      reed.type = "square";
      reed.frequency.value = harmonic(n);
      const g = d.gain(0);
      // It speaks a little late, sinks as the wind goes, and stops flat.
      g.gain.setValueAtTime(0, from);
      g.gain.linearRampToValueAtTime(level, from + 0.22);
      g.gain.linearRampToValueAtTime(level * 0.7, to - 0.3);
      g.gain.linearRampToValueAtTime(0, to);
      reed.detune.setValueAtTime(0, to - 0.6);
      reed.detune.linearRampToValueAtTime(-38, to);
      reed.connect(d.filter("lowpass", 900, 0.7)).connect(d.filter("peaking", 520, 1.6, 6)).connect(d.filter("highpass", 90, 0.6)).connect(g).connect(d.place({ gain: -8, pan, far: -14 }));
      reed.start(from);
      reed.stop(to + 0.05);
    }
    d.play(leather[k % 3]!, near, to - d.from + 0.1, 0.16);
    await d.rest();
  }
}

/** Knuckles on a door, in six; and now and then on the other side of it. */
async function panels(d: Desk): Promise<void> {
  const near = d.place({ gain: -3, pan: -0.14, far: -12 });
  const wall = d.filter("lowpass", 520, 0.8);
  wall.connect(d.place({ gain: 2, pan: 0.5, far: -4 }));
  const door = Array.from({ length: 5 }, (_, k) => d.thing(0.24, (t) => t.strike(0.002, timber(232 + 7 * k, 0.09), 1, 0.0013, 0.35)));
  await d.rest();
  const eighth = BEAT / 2;
  for (const { i, at, how } of d.marks(["X.xo..", "x..x..", "..o...", "X.xo.x", "......", "x..o..", "X.xo..", "x.....", "...x.o", "X..x..", "o.....", "x.xo.."])) d.play(door[i % 5]!, near, at + d.between(0, 0.01), 0.34 * how);
  for (const bar of [2, 4, 10, 17, 24, 25, 33]) for (const k of [2, 3, 4.5]) d.play(door[1]!, wall, (bar * 6 + k) * eighth, 0.2, 0.86);
}

/** Somebody heavy, coming up. He never arrives. */
async function stairs(d: Desk): Promise<void> {
  const to = d.place({ gain: -2, pan: 0.05, far: -10 });
  const tread = Array.from({ length: 4 }, (_, k) => d.thing(0.8, (t) => {
    t.thump(0.003, 56 + 2 * k, 0.32, 0.3);
    t.strike(0.004, timber(104 + 5 * k, 0.22), 1, 0.003, 0.3);
    t.strike(0.012, plate(260, 0.06), 0.35, 0.0016, 0.4);
    t.creak(0.14, 0.4, { slips: [18, 44], body: timber(240 + 12 * k, 0.07), rise: 0.4, fall: 0.4, loose: 0.2, peak: 0.22 });
  }));
  await d.rest();
  for (const { i, at, how } of d.marks(["X.....x.....", "X.....x...o.", "x...........", "X.....x.....", "......x.....", "X...........", "x.....X.....", "x.....o....."])) d.play(tread[i % 4]!, to, at + d.between(0, 0.02), 0.5 * how);
}

// ---- hard fights and bosses -----------------------------------------------------------------------------------------

/** A hard fight: something with a ratchet, and a gut string that will not leave it alone. */
async function ratchet(d: Desk): Promise<void> {
  const to = d.place({ gain: -3, pan: 0.2, far: -12 });
  const side = d.place({ gain: -8, pan: -0.35, far: -10 });
  const pawl = Array.from({ length: 4 }, () => d.thing(0.08, (t) => t.strike(0.001, [...horn(1650, 0.018), { f: 760, t: 0.02, a: 0.8 }], 1, 0.0005, 0.4)));
  const gut = [2, 9 / 4, 3, 11 / 4, 4].map((n) => d.thing(0.9, (t) => t.strike(0.002, plucked(harmonic(n), 0.6), 0.5, 0.0005, 0.25)));
  await d.rest();
  const line = d.line("0..0.2 0..1.. 0..0.3 ...2.. 0..0.2 0..4.. 1..1.. 0..... 0..0.2 0..1.. 0.3... 2..1.. 0..0.0 ......".split(" "));
  [...line].forEach((c, i) => {
    if (c !== ".") d.play(gut[Number(c)]!, to, (i * BEAT) / 2 + d.between(0, 0.01), i % 6 === 0 ? 0.62 : 0.4);
    // The pawl goes over so many teeth and then lets go.
    if (i % 12 < 5) for (const k of [0, 1]) d.play(pawl[(i + k) % 4]!, side, ((i + k / 2) * BEAT) / 2, 0.1 + 0.02 * (i % 12), 1 + 0.03 * (i % 12));
  });
}

/** Number Nine: a line on the floor is touched. She counts. One more each time, and then the lid. */
async function nine(d: Desk): Promise<void> {
  const line = d.place({ gain: -5, pan: -0.3, far: -8 });
  const hole = d.place({ gain: -2, pan: 0.15, far: -5 });
  const wire = [2, 9 / 4, 7 / 4].map((n) => d.thing(2.4, (t) => t.strike(0.002, plucked(harmonic(n), 2.1), 0.45, 0.0012, 0.2)));
  const nail = Array.from({ length: 4 }, () => d.thing(0.1, (t) => t.strike(0.001, horn(540, 0.04), 1, 0.0012, 0.3)));
  const lid = d.thing(1.2, (t) => { t.creak(0.01, 0.4, { slips: [14, 60], body: timber(190, 0.1), rise: 0.5, fall: 0.1, peak: 0.5 }); t.thump(0.42, 52, 0.4, 0.5); t.strike(0.422, timber(92, 0.3), 1, 0.003); });
  await d.rest();
  let beat = 0;
  // The second time she has lost count, and is no slower for it.
  for (const [k, n] of (d.pass === 0 ? [1, 2, 3, 4, 5, 6] : [3, 1, 6, 2, 5, 4]).entries()) {
    d.play(wire[k % 3]!, line, beat * BEAT, 0.5);
    for (let c = 0; c < n; c++) d.play(nail[c % 4]!, hole, (beat + 2 + c * 0.5) * BEAT, 0.3 + 0.03 * c);
    beat += 4 + Math.ceil(n / 2);
    if (k === 2 || k === 5) (d.play(lid, hole, beat * BEAT, 0.42), (beat += 3));
  }
  // Under it, breathing that is not hers: two low bowed notes and a long way between them.
  const low = d.box(d.place({ gain: -8, pan: 0.2, far: -6 }));
  for (const [at, n] of [[1, 2], [13, 7 / 4], [25, 2], [36, 9 / 4]] as const) for (const c of [-8, 6]) d.stroke(low, harmonic(n) * 2 ** (c / 1200), at * BEAT, 7 * BEAT, 0.12);
}

/** The Robber: a good tune, plucked, and the last note of every line of it is gone. */
async function robber(d: Desk): Promise<void> {
  const to = d.place({ gain: -2, pan: -0.1, far: -9 });
  const up = d.place({ gain: -7, pan: 0.6, far: -3 });
  const note = new Map([3, 4, 4.5, 5, 5.5, 6, 7, 8, 9].map((n) => [n, d.thing(1.1, (t) => t.strike(0.002, plucked(harmonic(n), 0.9), 0.5, 0.0005, 0.25))]));
  await d.rest();
  const lines = [[6, 6, 5, 4, 5, 6], [8, 7, 6, 5, 6], [4.5, 4.5, 5, 5.5, 5, 4], [6, 8, 9, 8], [6, 6, 5, 4, 3], [5.5, 5, 4.5, 4]];
  (d.pass === 0 ? lines : [2, 4, 1, 5, 0, 3].map((k) => lines[k]!)).forEach((l, k) => {
    const at = k * 9 * BEAT;
    l.forEach((n, i) => { d.play(note.get(n)!, to, at + i * BEAT + d.between(0, 0.02), 0.5); d.play(note.get(n)!, to, at + (i + 0.5) * BEAT, i % 2 === 0 ? 0.2 : 0, 0.5); });
    // Where the note should be, something heavy shifts its grip, higher up.
    const take = d.thing(0.8, (t) => { t.strike(0.01, horn(210, 0.09), 1, 0.003, 0.4); t.creak(0.06, 0.5, { slips: [22, 60], body: horn(330, 0.05), peak: 0.35, rise: 0.3, fall: 0.4 }); });
    d.play(take, up, at + l.length * BEAT, 0.3, 1 + 0.05 * k);
  });
}

/** The Victualler: a courteous slow dance, and something kept just under the boil. */
async function victualler(d: Desk): Promise<void> {
  const pot = d.place({ gain: -7, pan: 0.25, far: -12 });
  if (d.pass === 0) {
    const heat = d.wander(4);
    const boil = d.thing(9, (t) => { for (let k = 0; k < 260; k++) t.bubble(t.between(0, 8.8), t.between(170, 520), 0.25 * t.between(0.1, 1), t.between(1.2, 1.8)); });
    const s = d.ctx.createBufferSource();
    s.buffer = boil;
    s.loop = true;
    const g = d.gain(0);
    d.curve(g.gain, (r) => 0.2 + 0.7 * heat(r));
    s.connect(g).connect(d.hold(pot, false));
    s.start(0);
    s.stop(d.seconds + d.tail);
  }
  await d.rest();
  const viol = d.box(d.place({ gain: -5, pan: -0.25, far: -8 }));
  const bass = d.box(d.place({ gain: -5, pan: 0.1, far: -9 }));
  const tune = [[8, 2], [9, 1], [10, 2], [9, 1], [8, 2], [6, 1], [7, 3], [6, 2], [7, 1], [8, 2], [6, 1], [5, 2], [5.5, 1], [6, 3]] as const;
  for (const from of [2, 29]) {
    let t = from;
    // The third time through nobody has the tune, and the fourth it is a fourth lower.
    const down = d.pass === 0 ? 2 : from === 2 ? 0 : 8 / 3;
    for (const [n, beats] of tune) { if (down > 0) d.stroke(viol, harmonic(n) / down, t * BEAT, beats * BEAT * 0.92, 0.3); t += beats; }
    for (let bar = 0; bar < 8; bar++) d.stroke(bass, harmonic([2, 2.5, 2, 1.75, 2, 2, 2.25, 2][bar]!), (from + bar * 3) * BEAT, BEAT * 0.8, 0.4);
    await d.rest();
  }
  const ladle = d.thing(0.3, (t) => t.strike(0.002, plate(680, 0.09), 0.7, 0.001, 0.3));
  // He knocks on the pot, and they dance.
  for (const at of [0, 0.5, 26, 26.5, 53, 53.5, 54.5]) d.play(ladle, pot, at * BEAT, at === 0 ? 0.36 : 0.24);
}

/** A wire plucked with a quill close to its end, and a strip of leather laid against it. */
const quill = (f: number, t: number): Body => Array.from({ length: 14 }, (_, i) => i + 1).map((k) => ({ f: f * k * (1 + 0.0002 * k * k), t: t * k ** -0.4, a: Math.abs(Math.sin(Math.PI * k * 0.14)) * k ** -0.25 }));
/**
 * The Upholsterer: a needle, in and out, and nobody in the town keeps time as she does. She takes a length and counts it, and
 * goes up a wire at each fifth stitch; it is always one of three, fourteen, four or ten, and those are the three amounts she
 * names. Then the long shears, or the stuff thrown over and pulled straight, or the tacks. Nothing of hers falls beside the beat.
 */
async function upholsterer(d: Desk): Promise<void> {
  const [frame, table] = [d.place({ gain: -3, pan: -0.16, far: -11 }), d.place({ gain: -6, pan: 0.34, far: -9 })];
  const wires = new Map([2, 9 / 4, 7 / 4].map((n) => [n, d.thing(2.2, (t) => t.strike(0.002, quill(harmonic(n), 1.9), 0.6, 0.0008, 0.2))]));
  const stitch = new Map<number, readonly [AudioBuffer, AudioBuffer, AudioBuffer]>();
  /** In, out, and the last one, which is let ring. */
  const of = (n: number): readonly [AudioBuffer, AudioBuffer, AudioBuffer] => {
    const had = stitch.get(n), one = (t: number, soft: number): AudioBuffer => d.thing(t + 0.05, (x) => x.strike(0.001, quill(harmonic(n), t), 0.6, soft, 0.2));
    if (had !== undefined) return had;
    const all = [one(0.24, 0.0006), one(0.13, 0.0016), one(1.1, 0.0006)] as const;
    stitch.set(n, all);
    return all;
  };
  const iron = [{ f: 1180, t: 0.03, a: 1 }, { f: 1930, t: 0.02, a: 0.6 }];
  const shears = d.thing(1, (t) => { t.band(0, 0.62, { f: [700, 1700], q: 1.4, peak: 0.5, rough: 0.8, shape: (u) => u ** 0.6 * swell(u, 0.3, 0.06) }); t.creak(0, 0.6, { slips: [70, 170], body: iron, peak: 0.1, rise: 0.5, fall: 0.1 }); t.strike(0.62, iron, 0.5, 0.0008); t.strike(0.622, timber(260, 0.05), 0.7, 0.0014); });
  const throws = d.thing(1, (t) => { t.band(0, 0.7, { f: [260, 620], q: 0.7, peak: 0.6, rough: 0.6, shape: (u) => swell(u, 0.55, 0.3) }); t.thump(0.62, 84, 0.16, 0.3); t.band(0.62, 0.12, { f: [800, 400], q: 0.7, peak: 0.4, shape: (u) => 1 - u }); });
  const [sets, drives] = [d.thing(0.12, (t) => { t.strike(0.001, timber(430, 0.03), 0.5, 0.0008, 0.2); t.strike(0.001, iron, 0.2, 0.0005); }), d.thing(0.3, (t) => { t.strike(0.001, timber(212, 0.09), 1, 0.0014, 0.2); t.strike(0.001, iron, 0.22, 0.0005); t.thump(0.001, 92, 0.1, 0.2); })];
  await d.rest();
  const quarter = BEAT / 4;
  let beat = 0;
  /** So many stitches from here, two to a beat. */
  const sews = (many: number, first: number): void => {
    for (let i = 0; i < many; i++) {
      const n = first + Math.floor(i / 5), at = (beat + i / 2) * BEAT, last = i === many - 1;
      d.play(of(last ? first + 3 : n)[last ? 2 : 0], frame, at, i % 5 === 0 || last ? 0.68 : 0.54);
      if (!last) d.play(of(n)[1], frame, at + quarter, 0.38);
    }
    beat += many / 2;
  };
  const does = {
    cuts: (low: number, first: number): void => { d.play(wires.get(low)!, frame, beat * BEAT, 0.46); sews(14, first); d.play(shears, table, (beat + 0.5) * BEAT, 0.36); d.play(shears, table, (beat + 1.5) * BEAT, 0.28, 1.12); beat += 3; },
    folds: (low: number, first: number): void => { d.play(throws, table, beat * BEAT, 0.36); d.play(wires.get(low)!, frame, (beat + 1) * BEAT, 0.42); beat += 1; sews(4, first); beat += 1; },
    tacks: (low: number): void => {
      const edge = d.across(beat * BEAT, 5 * BEAT, -0.5, 0.5, { gain: -3, far: -10 });
      for (let i = 0; i < 10; i++) { d.play(sets, edge, (beat + i / 2) * BEAT, 0.3); d.play(drives, edge, (beat + i / 2) * BEAT + quarter, i % 5 === 4 ? 0.56 : 0.42); if (i % 5 === 0) d.play(wires.get(low)!, frame, (beat + i / 2) * BEAT, i === 0 ? 0.42 : 0.28); }
      beat += 6;
    },
  } as const;
  const rounds = d.pass === 0 ? (["cuts", "folds", "tacks", "tacks", "cuts", "folds", "folds", "cuts", "tacks"] as const) : (["cuts", "tacks", "folds", "tacks", "folds", "cuts", "folds", "tacks", "cuts"] as const);
  for (const [k, what] of rounds.entries()) { const [low, first] = ([[2, 6], [9 / 4, 7], [7 / 4, 5]] as const)[Math.floor(k / 3)]!; does[what](low, first); await d.rest(); }
}

/**
 * The Porter: he goes sideways under everything she owned, a long step and a short one, and at each step it swings and knocks:
 * her spare shell, a box, a horn cup, a pan, a plate. Each has a note of the horn's, and at every step one of them speaks up
 * and the others answer. In the order they do it is her own call, at the pace of his feet, and the wild one is the pan. Once in
 * each round he sets it all down, and has to get it up again.
 */
async function porter(d: Desk): Promise<void> {
  const pan = [{ f: harmonic(11), t: 0.55, a: 1 }, { f: 2.7 * harmonic(11), t: 0.16, a: 0.4 }, { f: 5.2 * harmonic(11), t: 0.07, a: 0.2 }];
  /** By its note: what is struck, and how long it takes to swing, s. */
  const hangs = new Map(([[6, hollow(harmonic(6), 0.5), 0.62], [7, plate(harmonic(7), 0.3), 0.47], [8, timber(harmonic(8), 0.38), 0.54], [9, horn(harmonic(9), 0.28), 0.41], [11, pan, 0.58]] as const).map(([n, body, swings]) => [n as number, { swings, takes: Array.from({ length: 2 }, () => d.thing(0.8, (t) => t.strike(0.002, body, 1, 0.0012, 0.3))) }]));
  const long = Array.from({ length: 3 }, (_, k) => d.thing(1.6, (t) => {
    t.thump(0.003, 60 + 3 * k, 0.3, 0.16);
    t.strike(0.004, timber(104 + 6 * k, 0.2), 0.8, 0.003, 0.3);
    t.strike(0.004, plucked(harmonic([2, 9 / 4, 7 / 4][k]!), 1.5), 0.4, 0.0012, 0.2);
    t.creak(0.1, 0.6, { slips: [20, 54], body: horn(300, 0.05), rise: 0.3, fall: 0.5, loose: 0.2, peak: 0.15 });
  }));
  const strap = d.thing(1.5, (t) => t.creak(0.02, 1.3, { slips: [12, 30], body: horn(280, 0.06), rise: 0.5, fall: 0.4, loose: 0.3, peak: 0.6 }));
  // The rest of his legs come after, long and thin.
  const short = Array.from({ length: 2 }, () => d.thing(0.5, (t) => { t.strike(0.003, timber(158, 0.09), 0.8, 0.003, 0.3); for (const at of [0.09, 0.17, 0.27]) t.strike(at, horn(t.between(560, 660), 0.02), 0.24, 0.0008, 0.3); }));
  await d.rest();
  /** He goes from one side to the other, from `beat` on: what speaks up at each step, and how many beats till the next. */
  const walks = (beat: number, way: number, steps: readonly (readonly [number, number])[]): void => {
    const s = steps.reduce((n, [, beats]) => n + beats, 0) * BEAT, [him, fore, aft] = [0, 0.25, -0.25].map((off) => d.across(beat * BEAT, s, -0.5 * way + off, 0.5 * way + off, { gain: off === 0 ? -3.5 : -2, far: -9 })) as [GainNode, GainNode, GainNode];
    let step = beat * BEAT;
    for (const [k, [n, beats]] of steps.entries()) {
      d.play(long[k % 3]!, him, step, 0.6);
      d.play(short[k % 2]!, him, step + BEAT, 0.5);
      let i = 0;
      for (const [m, { swings, takes }] of hangs) {
        const to = i % 2 === 0 ? fore : aft, says = m === n;
        // What speaks up does so as his foot comes down, and goes on swinging; of the others two or three touch, late and lightly.
        if (says) for (let j = 0; j < 2 + beats; j++) d.play(takes[j % 2]!, to, step + 0.02 + j * swings * 0.98 ** j, 0.6 * 0.62 ** j, d.between(0.996, 1.004));
        else if ((i + k) % 5 < 3) for (let j = 0; j < 2; j++) d.play(takes[j]!, to, step + 0.34 + 0.16 * ((i * 3 + k) % 5) + j * swings + d.between(0, 0.06), (0.2 + 0.05 * (i % 2)) * 0.5 ** j, d.between(0.996, 1.004));
        i++;
      }
      if (beats > 3) d.play(strap, him, step + (beats - 2.2) * BEAT, 0.34);
      step += beats * BEAT;
    }
  };
  const down = d.place({ gain: -3, pan: d.pass === 0 ? 0.4 : -0.4, far: -8 });
  const sets = (beat: number): void => {
    const at = beat * BEAT;
    d.play(d.thing(2.6, (t) => {
      t.creak(0.02, 0.8, { slips: [50, 16], body: timber(170, 0.1), rise: 0.3, fall: 0.3, loose: 0.3, peak: 0.16 });
      t.thump(0.9, 56, 0.4, 0.24);
      t.strike(0.9, hollow(104, 0.34), 1, 0.003, 0.35);
      t.strike(0.905, timber(156, 0.2), 0.8, 0.003, 0.3);
    }), down, at, 0.34);
    let i = 0;
    for (const { takes } of hangs.values()) { for (const [j, how] of [0.34, 0.2, 0.1].entries()) d.play(takes[j % 2]!, down, at + 0.91 + 0.045 * i + 0.21 * j + d.between(0, 0.04), how); i++; }
    // And up with it: the straps first, and then the wood of it.
    d.play(d.thing(2.2, (t) => { t.creak(0.02, 1.9, { slips: [10, 46], body: horn(260, 0.07), rise: 0.7, fall: 0.15, loose: 0.25, peak: 0.5 }); t.creak(0.6, 1.4, { slips: [14, 30], body: timber(150, 0.1), rise: 0.7, fall: 0.2, loose: 0.3, peak: 0.3 }); }), down, at + 3.5 * BEAT, 0.2);
  };
  // Her call as she has it (HERS), as far as the wild note, and there he stands under it and gets his balance.
  const call = [[6, 3], [8, 2], [9, 2], [11, 5]] as const;
  if (d.pass === 0) { walks(0, 1, [...call, [9, 2], [8, 4]]); sets(18); await d.rest(); walks(24, -1, [[6, 2], [6, 2], [8, 3], [7, 4], [6, 4]]); await d.rest(); walks(39, 1, [...call, [9, 3]]); }
  else { walks(0, -1, [[9, 2], [8, 3], [6, 3], [8, 2], [7, 3], [6, 5]]); await d.rest(); walks(18, 1, call); sets(30); await d.rest(); walks(36, -1, [[11, 4], [9, 2], [8, 3], [6, 3], [6, 2], [7, 4]]); }
}

const over = (id: string, beats: number, tail: number, rate: number, gain: number, lay: (d: Desk) => Promise<void>, passes = 1): Drawn => loop(id, beats, tail, rate, gain, lay, "house", "house", passes);
const { rub, thin, breath, late } = hersIn("house", "house");
const LAID = {
  rub2: rub, thin2: thin, breath2: breath, late2: late,
  house: loop("house", 106, 4, 12_000, 1.5, house, undefined, "house"),
  doors: over("doors", 132, 3, 14_000, -3, doors),
  next: over("next", 138, 3, 8000, -12, next),
  regal: over("regal", 52, 3, 11_025, -10, regal, 2),
  panels: over("panels", 108, 2, 11_025, -2, panels),
  stairs: over("stairs", 114, 2, 10_000, -2.5, stairs),
  ratchet: over("ratchet", 111, 2, 12_000, -0.5, ratchet),
  nine: over("nine", 51, 4, 11_025, -1, nine, 2),
  robber: over("robber", 54, 3, 11_025, -0.5, robber, 2),
  victualler: over("victualler", 58, 3, 11_025, -3, victualler, 2),
  upholsterer: over("upholsterer", 60, 3, 11_025, 0, upholsterer, 2),
  porter: over("porter", 54, 3, 11_025, -3, porter, 2),
} satisfies Record<string, Drawn>;
export const HASP: Readonly<Record<keyof typeof LAID, Drawn>> = LAID;
