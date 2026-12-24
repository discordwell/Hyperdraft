// Her. One body, bone and tendon and skin, larger than anything of the same strength: every sound of hers is something
// that weighs a great deal, felt from within, and, a long way in, people. Nothing of hers keeps time.

import type { Hum, Sung } from "./choir.ts";
import { BEFORE } from "./choir.ts";
import type { Points } from "./kit.ts";
import type { Bench, Struck } from "./kit.ts";
import { BAR, along, fall, line, mix, radio, struck, wave } from "./kit.ts";
import type { Instrument } from "./records.ts";

export type Draw = (b: Bench, take: number, out: AudioNode) => void;
export type Drawn = { readonly bus: "effects" | "ui"; readonly takes: number; readonly ms: number; readonly level: number; readonly draw: Draw };

// ---------------------------------------------------------------------------
// Pieces.

/** Something struck, at a loudness. */
export function strike(b: Bench, at: number, loud: number, s: Struck, to: AudioNode, rate = 1): void {
  b.later({ of: "metal", s, seed: Math.floor(b.rng() * 1e9) }, ([one]) => b.play(one!, at, b.gain(loud, to), rate));
}
/** Weight landing. */
export function thud(b: Bench, at: number, from: number, to: number, secs: number, loud: number, out: AudioNode): void {
  const g = b.gain(0, out);
  line(g.gain, [[at, 0], [at + 0.006, loud], [at + secs * 0.35, loud * 0.4], [at + secs, 0]]);
  const o = b.osc("sine", from, at, at + secs + 0.01, g);
  fall(o.frequency, at, from, to, secs * 0.16);
  // The octave, the fifth over it, and the octave again: what is left of it where nothing under 150 is played.
  for (const [r, l, long, end] of [[2, 0.4, 0.8, 2.1], [3, 0.5, 0.8, 3.2], [4, 0.36, 0.65, 4.3], [6, 0.16, 0.5, 6.4]] as const) {
    const h = b.gain(0, out);
    line(h.gain, [[at, 0], [at + 0.005, loud * l], [at + secs * long * 0.4, loud * l * 0.45], [at + secs * long, 0]]);
    fall(b.osc("sine", from * r, at, at + secs * long + 0.01, h).frequency, at, from * r, to * end, secs * 0.16);
  }
  const s = b.gain(0, out);
  line(s.gain, [[at, 0], [at + 0.004, loud * 1.4], [at + 0.05, 0]]);
  b.noise(at, at + 0.06, b.filter("lowpass", from * 6, 0.7, s));
}
/** A breath of noise in one band, its loudness by points: as loud as a note of that loudness, however narrow the band. */
export function gust(b: Bench, points: Points, type: "bandpass" | "lowpass", freq: number | Points, q: number, to: AudioNode): void {
  const mid = typeof freq === "number" ? freq : freq.reduce((a, [, f]) => a + f, 0) / freq.length;
  const band = Math.min(1, (type === "bandpass" ? (1.57 * mid) / q : 1.2 * mid) / (b.ctx.sampleRate / 2));
  const g = b.gain(0, b.gain(0.42 / Math.sqrt(band), to));
  line(g.gain, points);
  const f = b.filter(type, typeof freq === "number" ? freq : freq[0]![1], q, g);
  if (typeof freq !== "number") line(f.frequency, freq);
  b.noise(points[0]![0], points.at(-1)![0] + 0.01, f);
}
/** One of the beds' own instruments (records.ts), once. */
export function hit(b: Bench, kind: Instrument, note: number, at: number, loud: number, to: AudioNode, rate = 1): void {
  b.later({ of: "struck", kind, note, take: Math.floor(b.rng() * 4) }, ([one]) => b.play(one!, at, b.gain(loud, to), rate));
}
/** Many small hard things, `n` of them, thick at first and then thin (`thin` 1: even): each a knock of its own size against bone. */
export function grains(b: Bench, from: number, to: number, n: number, low: number, high: number, loud: number, out: AudioNode, thin = 2, ring = 0.03): void {
  const one = struck(b, { freq: 600, ratios: [1, 1.61, 2.43], ring, secs: Math.min(0.3, ring * 2 + 0.02), hard: 0.5 });
  for (let i = 0; i < n; i++) {
    const x = b.rng() ** thin;
    b.play(one, mix(from, to, x), b.gain(loud * b.between(0.25, 1) * (1 - 0.6 * x), out), (low * (high / low) ** b.rng()) / 600);
  }
}
/** Her blood in her own ears: a rush that swells with each beat. */
export function rush(b: Bench, points: Points, every: number, to: AudioNode): void {
  const from = points[0]![0], until = points.at(-1)![0];
  const swell = b.gain(1, to);
  const beats: [number, number][] = [[from, 0.55]];
  for (let t = from; t < until; t += every) beats.push([t + 0.09, 1], [t + every * 0.55, 0.5], [t + every * 0.98, 0.42]);
  line(swell.gain, beats);
  gust(b, points, "bandpass", 420, 0.7, swell);
  gust(b, points.map(([t, v]) => [t, v * 0.4] as const), "bandpass", 1150, 0.9, swell);
}
/** Flesh against flesh: noise through a mouth that never holds still. */
export function wet(b: Bench, from: number, to: number, low: number, high: number, loud: number, out: AudioNode): void {
  for (const [q, l] of [[3.5, 1], [6, 0.7]] as const) {
    const where: [number, number][] = [];
    const much: [number, number][] = [];
    for (let t = from; t < to; t += b.between(0.018, 0.07)) {
      const x = (t - from) / (to - from);
      where.push([t, low * (high / low) ** (b.rng() * 0.6 + 0.4 * Math.sin(x * Math.PI))]);
      much.push([t, 0.55 * l * loud * Math.sin(x * Math.PI) ** 0.7 * (b.chance(0.22) ? 0.08 : b.between(0.35, 1))]);
    }
    much[0] = [from, 0];
    much.push([to, 0]);
    where.push([to, low]);
    gust(b, much, "bandpass", where, q, out);
  }
}
/** Something stretched until it slips: hundreds of small slips, `pull` of them a second. */
export function stretch(b: Bench, at: number, secs: number, freq: number | Points, pull: Points, loud: number, out: AudioNode): void {
  const one = struck(b, { freq: 300, ratios: [1, 2.1, 3.4], ring: 0.035, secs: 0.06, hard: 0.35 });
  for (let t = 0; t < secs; ) {
    const n = along(pull, t);
    b.play(one, at + t, b.gain(loud * b.between(0.4, 1) * Math.min(1, n / 30), out), ((typeof freq === "number" ? freq : along(freq, t)) / 300) * b.between(0.94, 1.06));
    t += b.between(0.75, 1.25) / Math.max(4, n);
  }
}
/** A throat a street wide. `path`: its pitch in Hz by the second. */
export function moan(b: Bench, path: Points, loud: Points, mouth: readonly (readonly [f: number, q: number, l: number])[], out: AudioNode, rough = 0.02): void {
  const from = path[0]![0];
  const until = path.at(-1)![0];
  const g = b.gain(0, out);
  line(g.gain, loud);
  const into = mouth.map(([f, q, l]) => b.filter("bandpass", f, q, b.gain(l, g)));
  const w = wave(b.ctx, 40, (k) => 1 / k ** 0.9, b.rng);
  for (const off of [-0.004, 0.005]) {
    const o = b.osc(w, path[0]![1], from, until, into[0]!);
    for (const f of into.slice(1)) o.connect(f);
    line(o.frequency, path.map(([t, f]) => [t, f * (1 + off)] as const));
    // It is not one throat, and it shakes.
    b.noise(from, until, b.filter("lowpass", 9, 0.7, b.into(path[0]![1] * rough, o.frequency)), 0.4);
  }
}
/** Some of the four hundred, near enough to hear. */
export function some(b: Bench, at: number, song: Sung, loud: number, how: Partial<Hum> & { readonly unit: number }, to: AudioNode): void {
  const all: Hum = { singers: 12, vowel: "mm", loose: 0.05, breath: 1, ...how };
  const start = at + song[0]![0] * how.unit - BEFORE;
  b.later({ of: "hum", song, how: all, take: Math.floor(b.rng() * 1e9) }, (ears) => {
    for (const ear of ears) {
      const s = b.ctx.createBufferSource();
      s.buffer = ear;
      s.connect(b.gain(loud * 0.7, to));
      s.start(Math.max(0, start), Math.max(0, -start));
    }
  });
}
/** What is inside her answers: long, dark, and close. */
export const inside = (b: Bench, wetness: number, out: AudioNode): AudioNode => b.room("ribs", wetness, b.filter("lowpass", 900, 0.5, out));

/** Her hand closes: skin, then tendon, tighter and tighter after you think it has, until it holds and everything is still. What it closes on is them.ts's. */
export function closes(b: Bench, take: number, g: AudioNode): void {
  thud(b, 0.01, 120, 62, 0.16, 0.45, g);
  gust(b, [[0, 0], [0.03, 0.5], [0.2, 0.18], [0.42, 0]], "bandpass", [[0, 620], [0.42, 260]], 0.9, g);
  // Slower to give the tighter it is.
  stretch(b, 0.05, 0.9, [[0, 150], [0.9, 300 + take * 26]], [[0, 24], [0.35, 84], [0.62, 128], [0.8, 52], [0.9, 14]], 0.56, g);
  thud(b, 0.62 + take * 0.014, 104, 52, 0.2, 0.42, g);
  thud(b, 0.96 + take * 0.012, 98, 43, 0.3, 0.95, g);
}
/** And presses: a tendon at the end of what it can do, for a fifth of a second (`GIVES`), and then what is in the hand gives, all at once. */
export const GIVES = 0.19;
export function presses(b: Bench, take: number, g: AudioNode): void {
  thud(b, 0.01, 104, 56, 0.14, 0.35, g);
  stretch(b, 0, 0.5, [[0, 150 + take * 14], [GIVES, 268 + take * 20], [0.24, 230], [0.5, 190]], [[0, 60], [GIVES - 0.02, 175], [GIVES + 0.02, 36], [0.5, 8]], 0.6, g);
  thud(b, GIVES, 116, 44, 0.3, 0.95, g);
}

// ---------------------------------------------------------------------------
// Her sounds.

/** Where in `undocks` the push comes, in s. */
export const PUSH = 0.06;
/** How high each take of a blunt blow is. */
const BLUNT = [1, 0.93, 1.06] as const;
/** Mass against her armour, and the one wave of it that goes through her. What comes after it goes where this says. */
function blunt(b: Bench, f: number, out: AudioNode): AudioNode {
  const g = b.filter("lowpass", 1500, 0.6, out), hard = b.strain(1.9, g), wave = b.gain(0, g);
  g.connect(inside(b, 0.11, out));
  thud(b, 0, 112 * f, 40, 0.19, 1, hard);
  thud(b, 0.003, 68 * f, 31, 0.3, 0.9, hard);
  strike(b, 0.001, 0.34, { freq: 92 * f, ratios: BAR.slice(0, 3), ring: 0.07, secs: 0.13, hard: 0.12 }, hard);
  // The wave: it swells as it comes to where one listens, and is through.
  line(wave.gain, [[0.02, 0], [0.08, 0.85], [0.17, 0.4], [0.36, 0]]);
  for (const [r, l] of [[1, 1], [2, 0.55], [3, 0.34], [4, 0.16]] as const) fall(b.osc("sine", 62 * f * r, 0.02, 0.37, b.gain(l * 0.7, wave)).frequency, 0.02, 62 * f * r, 35 * f * r, 0.17);
  gust(b, [[0.01, 0], [0.07, 0.7], [0.26, 0]], "lowpass", [[0.01, 300], [0.26, 90]], 0.7, g);
  return g;
}

/** It goes out of her, from `at` on: a wind, and under it the wall of her that gives. */
function goesOut(b: Bench, at: number, s: number, g: AudioNode): void {
  const of = (all: Points): Points => all.map(([t, v]) => [at + t * s, v] as const);
  gust(b, of([[0, 0], [0.75, 0.7], [1.65, 0.45], [3.55, 0]]), "bandpass", of([[0.05, 480], [1.05, 310], [3.45, 140]]), 0.8, g);
  gust(b, of([[0.05, 0], [0.95, 0.3], [3.05, 0]]), "lowpass", 150, 0.7, g);
  moan(b, of([[0.1, 46], [1.05, 43], [3.25, 38]]), of([[0.1, 0], [1.05, 0.36], [2.05, 0.22], [3.25, 0]]), [[110, 1.5, 0.4], [270, 2, 1], [640, 3, 0.4]], g, 0.04);
}

export const FLESH = {
  /** One breath, in and out. It takes a while: there is a great deal of it. */
  breath: {
    bus: "effects", takes: 1, ms: 6900, level: -9,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.5, out));
      const s = take === 0 ? 1 : 0.9;
      gust(b, [[0.05, 0], [0.7 * s, 0.2], [2.0 * s, 0.55], [2.35 * s, 0.2], [2.6 * s, 0]], "bandpass", [[0, 210], [2.0, 560], [2.6, 420]], 0.9, g);
      gust(b, [[0.2, 0], [1.9 * s, 0.07], [2.5 * s, 0]], "bandpass", [[0.2, 900], [2.4, 1500]], 1.4, g);
      // Ribs that open for it.
      stretch(b, 0.5 * s, 1.6 * s, [[0, 120], [1.6, 175]], [[0, 4], [0.9, 15], [1.6, 5]], 0.12, g);
      goesOut(b, 2.95 * s, s, g);
    },
  },
  /** She lets go of a breath she has held: on her way she holds it until the last light that goes out is dark (heard.ts; asked for so, 2026-12-24). */
  "breath.out": {
    bus: "effects", takes: 2, ms: 3900, level: -10,
    draw: (b, take, out) => { const g = b.gain(1, out); g.connect(inside(b, 0.5, out)); goesOut(b, 0, take === 0 ? 1 : 0.9, g); },
  },
  /** One beat, from inside. `blood` asks for it, sooner and louder the less she has. */
  heart: {
    bus: "effects", takes: 2, ms: 1100, level: -6,
    draw: (b, take, out) => {
      for (const [at, f, l] of [[0.01, 58, 1], [take === 0 ? 0.3 : 0.285, 72, 0.62]] as const) {
        thud(b, at, f * 1.7, f * 0.72, 0.34, l * 0.9, out);
        thud(b, at + 0.004, f * 3.4, f * 2, 0.15, l * 0.45, out);
        gust(b, [[at, 0], [at + 0.03, 0.2 * l], [at + 0.16, 0]], "bandpass", [[at, 260], [at + 0.16, 130]], 1.2, out);
      }
      gust(b, [[0.36, 0], [0.5, 0.07], [0.95, 0]], "bandpass", [[0.36, 190], [0.95, 320]], 1.6, out);
    },
  },
  /** What goes with a beat while a wound is open and no hand is on it: the rush of it in her own ears. */
  rush: {
    bus: "effects", takes: 2, ms: 1500, level: -10,
    draw: (b, take, out) => {
      // It is heard for as long as nobody holds the wound shut: no hiss on it.
      const g = b.filter("lowpass", 1800, 0.6, out);
      gust(b, [[0.02, 0], [0.14, 0.7], [0.5, 0.42], [1.42, 0]], "bandpass", [[0.02, 330], [0.16, 560 - take * 50], [1.42, 260]], 0.7, g);
      gust(b, [[0.04, 0], [0.16, 0.3], [0.7, 0.1], [1.2, 0]], "bandpass", [[0.04, 900], [0.16, 1500], [1.2, 800]], 0.9, g);
    },
  },
  /** All of her stretches: a tendon the length of a street, the weight that hangs from it, and a joint that goes home. */
  groan: {
    bus: "effects", takes: 2, ms: 4900, level: -5,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.8, out));
      moan(b, take === 0 ? [[0, 49], [0.9, 52], [2.1, 58], [2.8, 56], [4.1, 44]] : [[0.2, 62], [0.8, 60], [1.7, 67], [2.4, 65], [3.9, 52]], [[take === 0 ? 0 : 0.2, 0], [0.8, 0.45], [2.2, 0.8], [3.1, 0.5], [4.1, 0]], [[140, 1.6, 0.6], [330, 2.2, 1], [700, 3, 0.4]], g, 0.02);
      stretch(b, 0.1, 3.3, [[0, 150], [1.6, 214 + take * 26], [3.3, 140]], [[0, 7], [0.8, 34], [1.8, 62], [2.6, 24], [3.3, 6]], 0.5, g);
      thud(b, 2.78 - take * 0.2, 96, 50, 0.24, 0.55, g);
      strike(b, 2.78 - take * 0.2, 0.2, { freq: 190, ratios: BAR, ring: 0.12, secs: 0.2, hard: 0.2 }, g);
    },
  },
  /** She is dead, and goes: one low tone of hers that keeps its height and is farther away every moment, until only the place it was in is heard. Nothing falls, sinks or closes over it (asked for so, 2026-12-23). */
  drifts: {
    bus: "effects", takes: 1, ms: 6200, level: -5,
    draw: (b, _take, out) => {
      const close = b.gain(0, out), off = b.gain(0, inside(b, 1, out)), throat = b.gain(1, close);
      // As with anything that goes away: what comes straight from it is half as much at each doubling, the echo of it stays a while.
      line(close.gain, [[0, 1], [0.7, 0.9], [1.4, 0.5], [2.4, 0.26], [3.6, 0.13], [5, 0.05], [6.1, 0]]);
      line(off.gain, [[0, 0.2], [0.7, 0.26], [1.4, 0.2], [2.4, 0.13], [3.6, 0.075], [5, 0.03], [6.1, 0]]);
      throat.connect(off);
      moan(b, [[0, 55], [6.1, 55]], [[0, 0], [0.35, 0.8], [6.1, 0.8]], [[140, 1.6, 0.6], [330, 2.2, 1], [700, 3, 0.4]], throat, 0.012);
    },
  },
  /** A hand that was let go over nothing is back: skin on skin, low and short. */
  skin: {
    bus: "effects", takes: 3, ms: 260, level: -11,
    draw: (b, take, out) => {
      thud(b, 0.004, 122 - take * 9, 66, 0.12, 0.7, out);
      gust(b, [[0, 0], [0.02, 0.4], [0.14, 0]], "lowpass", 420 + take * 50, 0.7, out);
    },
  },
  /** An arm goes out: the shoulder takes the weight, everything along it draws tight, and it is there. */
  arm: {
    bus: "effects", takes: 3, ms: 1300, level: -5,
    draw: (b, take, out) => {
      const top = [0.42, 0.5, 0.36][take]!;
      thud(b, 0.01, 92, 50, 0.2, 0.45, out);
      gust(b, [[0, 0], [top, 0.7], [top + 0.25, 0.25], [1.05, 0]], "bandpass", [[0, 100], [top, 330], [1.05, 120]], 1, out);
      stretch(b, 0.03, top + 0.2, [[0, 180], [top + 0.2, 330]], [[0, 22], [top, 88], [top + 0.2, 12]], 0.34, out);
      wet(b, 0.06, 0.8, 220, 820, 0.35, out);
      for (let i = 0; i < 3; i++) thud(b, 0.12 + i * b.between(0.1, 0.16), 118, 68, 0.09, 0.2, out);
      thud(b, top + 0.24, 88, 42, 0.28, 0.6, out);
    },
  },
  /** A new hand comes out of her: its tendon draws, and its joint goes home, short and dry. Several come one after the other. */
  out: {
    bus: "effects", takes: 3, ms: 480, level: -12,
    draw: (b, take, out) => {
      const home = 0.17;
      stretch(b, 0, home, [[0, 180 + take * 16], [home, 390]], [[0, 40], [0.12, 160], [home, 50]], 0.34, out);
      gust(b, [[0, 0], [home - 0.02, 0.32], [home, 0.12], [0.34, 0]], "bandpass", [[0, 280], [home, 760], [0.34, 340]], 1, out);
      thud(b, home, 205 - take * 9, 98, 0.1, 0.9, out);
      strike(b, home, 0.5, { freq: 330 + take * 27, ratios: BAR, ring: 0.07, secs: 0.12, hard: 0.45 }, out);
      gust(b, [[home, 0], [home + 0.003, 0.7], [home + 0.03, 0]], "bandpass", [[home, 1700], [home + 0.03, 800]], 1.1, out);
    },
  },
  /** What a hand holds is more than it was: something drops into it, and the hand takes the weight. */
  more: {
    bus: "effects", takes: 2, ms: 460, level: -10,
    draw: (b, take, out) => {
      thud(b, 0.004, 156, 84, 0.15, 0.9, out);
      strike(b, 0.005, 0.55, { freq: 262 + take * 9, ratios: [1, 2.21, 3.68], ring: 0.16, secs: 0.28, hard: 0.34 }, out);
      stretch(b, 0.05, 0.22, [[0, 230], [0.22, 190]], [[0, 90], [0.22, 12]], 0.28, out);
    },
  },
  /** And opens: skin comes away a finger at a time, and all that was tight lets go. */
  letGo: {
    bus: "effects", takes: 2, ms: 1400, level: -3,
    draw: (b, take, out) => {
      let t = 0.02;
      for (let i = 0; i < 5; i++) {
        gust(b, [[t, 0], [t + 0.005, 0.5], [t + 0.045, 0]], "bandpass", b.between(420, 760), 1.1, out);
        thud(b, t, 150 + i * 9, 96, 0.07, 0.3, out);
        t += b.between(0.06, 0.1) * (1 - i * 0.08);
      }
      stretch(b, t, 0.5, [[0, 270], [0.5, 130]], [[0, 70], [0.2, 30], [0.5, 5]], 0.3, out);
      gust(b, [[t, 0], [t + 0.16, 0.34], [t + 0.8, 0]], "bandpass", [[t, 400], [t + 0.8, 120]], 0.9, out);
      some(b, t + 0.14, [[0, 57 - take * 2, 1], [1, 52 - take * 2, 1.2]], 0.24, { unit: 0.3, vowel: "oh", singers: 10, loose: 0.06, breath: 2 }, out);
    },
  },
  /** The flat of an iron plate on her wrist: one dull knock, the bone that takes it, and the arm that swings back. Nothing rings. */
  knocks: {
    bus: "effects", takes: 3, ms: 900, level: -3,
    draw: (b, take, out) => {
      thud(b, 0, 168 - take * 11, 74, 0.15, 1, out);
      strike(b, 0.001, 0.4, { freq: 205 + take * 17, ratios: BAR, ring: 0.05, secs: 0.1, hard: 0.15 }, b.filter("lowpass", 900, 0.6, out));
      gust(b, [[0, 0], [0.004, 0.6], [0.06, 0]], "lowpass", 620, 0.7, out);
      stretch(b, 0.05, 0.3, [[0, 240 + take * 14], [0.3, 170]], [[0, 60], [0.3, 6]], 0.3, out);
      gust(b, [[0.05, 0], [0.18, 0.3], [0.5, 0]], "bandpass", [[0.05, 300], [0.5, 130]], 1, out);
      thud(b, 0.34, 92, 56, 0.16, 0.3, out);
    },
  },
  /** A wound opens: a blow in the bone, and then her blood, which is suddenly all there is to hear. */
  wound: {
    bus: "effects", takes: 3, ms: 1900, level: -2,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.3, out));
      thud(b, 0, 150, 46, 0.3, 1, g);
      strike(b, 0.002, 0.3, { freq: 150 + take * 12, ratios: BAR, ring: 0.16, secs: 0.26, hard: 0.25 }, g);
      for (let i = 0; i < 6; i++) {
        const t = 0.02 + i * b.between(0.026, 0.042);
        gust(b, [[t, 0], [t + 0.004, 0.6 - i * 0.07], [t + 0.03, 0]], "bandpass", b.between(500, 1200), 1.2, g);
      }
      wet(b, 0.05, 0.5, 240, 1000, 0.55, g);
      rush(b, [[0.1, 0], [0.42, 0.72], [1.1, 0.5], [1.85, 0]], 0.62 - take * 0.04, g);
      some(b, 0.5, [[0, 62 - take, 1], [1, 57 - take, 1.5]], 0.3, { unit: 0.28, vowel: "oh", singers: 12, loose: 0.05, low: 0.5, rough: 0.3, breath: 1.4 }, g);
    },
  },
  /** A blunt blow has got through: a hammer, a ram, a missile. It opens nothing. A low hit on armour, all of her is pushed at once by one dull wave, and it drives her own breath out of her, short, right behind it. Nothing tears, nothing is wet, and nothing goes on: the wave is over in a third of a second, the breath in three quarters of one (asked for so, 2026-12-23). */
  batter: {
    bus: "effects", takes: 3, ms: 1000, level: -2,
    draw: (b, take, out) => {
      const f = BLUNT[take]!, g = blunt(b, f, out);
      // Out with it: a throat that is pushed open from below, and what air there was.
      gust(b, [[0.15, 0], [0.225, 1.1], [0.36, 0.62], [0.72, 0]], "bandpass", [[0.15, 720 * f], [0.32, 470 * f], [0.72, 210]], 0.8, g);
      moan(b, [[0.15, 66 * f], [0.23, 71 * f], [0.6, 47 * f]], [[0.15, 0], [0.22, 0.8], [0.34, 0.4], [0.6, 0]], [[120, 1.5, 0.4], [330 * f, 2.4, 1], [700, 3, 0.45]], g, 0.045);
    },
  },
  /** One more of the same ship, right after it: her breath is out already, and there is only the blow (asked for so, 2026-12-23). */
  pelts: { bus: "effects", takes: 3, ms: 520, level: -2, draw: (b, take, out) => void blunt(b, 1.08 * BLUNT[(take + 1) % 3]!, out) },
  /** A blow that drives all of her down: the longest bone she has, struck once. It leans on its own note as it sinks, two notes of it that do not quite agree, and rings until it has died of itself; her ribs work, and what stands on them knocks as it comes after. */
  deep: {
    bus: "effects", takes: 3, ms: 2900, level: 0,
    draw: (b, take, out) => {
      const g = b.gain(1, out), low = [41, 38.5, 43.6][take]!;
      g.connect(inside(b, 0.7, out));
      thud(b, 0, 96, low, 0.5, 1, g);
      // What rings: low, and its octave and twelfth for whoever hears nothing so low.
      for (const [r, l, secs] of [[1, 0.95, 2.3], [2.02, 0.5, 2.1], [2.98, 0.3, 1.7], [4.6, 0.12, 1.1]] as const) for (const off of [-0.011, 0.012]) {
        const at = b.gain(0, g); line(at.gain, [[0, 0], [0.03, l * 0.5], [0.25, l * 0.4], [secs * 0.5, l * 0.17], [secs, 0]]);
        fall(b.osc("sine", low * r * 1.35, 0, secs + 0.02, at).frequency, 0, low * r * 1.35, low * r * (1 + off), 0.12);
      }
      gust(b, [[0, 0], [0.05, 0.5], [0.4, 0.2], [1.5, 0]], "bandpass", [[0, 210], [0.3, 110], [1.5, 70]], 0.9, g);
      stretch(b, 0.12, 1.3, [[0, 128 + take * 9], [0.5, 176], [1.3, 104]], [[0, 60], [0.35, 34], [1.3, 5]], 0.42, g);
      for (let i = 0, t = 0.1; i < 4; i++) { thud(b, t, 150 + b.between(-18, 22), 84, 0.09, 0.3 - i * 0.05, g); strike(b, t, 0.16 - i * 0.03, { freq: b.between(180, 250), ratios: BAR, ring: 0.1, secs: 0.18, hard: 0.25 }, g); t += b.between(0.07, 0.15); }
    },
  },
  /** Held shut with a hand: the rush is under it, and goes further and further away, and is gone. */
  shut: {
    bus: "effects", takes: 2, ms: 1400, level: -6,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.25, out));
      const lid = b.filter("lowpass", 3000, 0.6, g);
      line(lid.frequency, [[0, 3000], [0.2, 2600], [0.5, 420], [0.85, 130]]);
      rush(b, [[0, 0], [0.05, 0.6], [0.3, 0.6], [0.95, 0]], 0.5, lid);
      thud(b, 0.2, 130, 56, 0.24, 1, g);
      wet(b, 0.14, 0.42, 200, 560, 0.45, g);
      stretch(b, 0.22, 0.75, [[0, 220], [0.75, 260]], [[0, 90], [0.3, 60], [0.75, 8]], 0.4, g);
      some(b, 0.3, [[0, 50 + take * 2, 2.6]], 0.34, { unit: 0.28, vowel: "mm", singers: 8, loose: 0.03, low: 0, breath: 0.4 }, g);
    },
  },
  /** Sealed: it closes from one end to the other, and she lets out what she was holding. */
  seal: {
    bus: "effects", takes: 2, ms: 2300, level: -6,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.4, out));
      stretch(b, 0, 0.72, [[0, 460], [0.72, 210]], [[0, 40], [0.36, 85], [0.72, 24]], 0.42, g);
      wet(b, 0, 0.74, 260, 800, 0.4, g);
      thud(b, 0.74, 104, 52, 0.26, 0.8, g);
      gust(b, [[0.8, 0], [1.02, 0.4], [2, 0]], "bandpass", [[0.8, 520], [2, 200]], 0.9, g);
      some(b, 0.92, [[0, take === 0 ? 57 : 59, 1.6], [1.6, 62, 2.2]], 0.5, { unit: 0.3, vowel: "mm", singers: 14, loose: 0.07, low: 0.35 }, g);
    },
  },
  /** Before they strike: she holds her breath, and all that can be tightened is. */
  brace: {
    bus: "effects", takes: 2, ms: 1700, level: -6,
    draw: (b, take, out) => {
      gust(b, [[0, 0], [0.2, 0.3], [0.38, 0.6], [0.42, 0]], "bandpass", [[0, 380], [0.4, 860 + take * 90]], 1, out);
      stretch(b, 0.3, 0.95, [[0, 170], [0.95, 262 + take * 20]], [[0, 16], [0.5, 62], [0.8, 90], [0.95, 10]], 0.5, out);
      thud(b, 0.43, 84, 48, 0.24, 0.7, out);
      thud(b, 0.71, 96, 56, 0.18, 0.42, out);
    },
  },
  /** A container out of its rack: the ribs that held it open one after another, it drags, and there is the place where it was. */
  leaves: {
    bus: "effects", takes: 2, ms: 1500, level: -4,
    draw: (b, take, out) => {
      for (const [i, at] of [0, 0.08, 0.2, 0.26].entries()) {
        thud(b, at, 160 + i * 9, 90, 0.08, 0.5, out);
        strike(b, at, 0.3, { freq: 230 + i * 22 + take * 14, ratios: BAR, ring: 0.09, secs: 0.16, hard: 0.35 }, out);
      }
      const box = b.filter("peaking", 210, 2, out, 6);
      gust(b, [[0.27, 0], [0.42, 0.5], [0.86, 0.6], [0.95, 0]], "bandpass", [[0.27, 340], [0.9, 560]], 1.2, box);
      stretch(b, 0.28, 0.64, [[0, 300], [0.64, 420]], [[0, 50], [0.64, 95]], 0.4, box);
      thud(b, 0.95, 88, 41, 0.34, 0.9, out);
      wet(b, 0.96, 1.3, 190, 460, 0.25, out);
    },
  },
  /** And one onto its rack: its weight, the bone that takes it, and four ribs that close. */
  rack: {
    bus: "effects", takes: 2, ms: 1200, level: -6,
    draw: (b, take, out) => {
      thud(b, 0.01, 104, 42, 0.36, 1, out);
      strike(b, 0.012, 0.3, { freq: 128 + take * 12, ratios: BAR, ring: 0.26, secs: 0.4, hard: 0.2 }, out);
      stretch(b, 0.12, 0.5, [[0, 210], [0.5, 165]], [[0, 60], [0.5, 9]], 0.3, out);
      for (const [i, at] of [0.36, 0.44, 0.56, 0.61].entries()) {
        thud(b, at, 170 - i * 8, 96, 0.07, 0.42, out);
        strike(b, at, 0.22, { freq: 250 + i * 20 + take * 14, ratios: BAR, ring: 0.07, secs: 0.12, hard: 0.35 }, out);
      }
    },
  },
  /** A craft pushes off from the station she holds: the collar takes the push, its lip scrapes along the bone and is off, and the collar swings back. */
  undocks: {
    bus: "effects", takes: 2, ms: 1500, level: -6,
    draw: (b, take, out) => {
      thud(b, PUSH, 92, 43, 0.4, 0.95, out);
      strike(b, PUSH + 0.004, 0.24, { freq: 112 + take * 11, ratios: BAR, ring: 0.28, secs: 0.45, hard: 0.15 }, out);
      const rim = b.filter("peaking", 240, 2, out, 5), off = take === 0 ? 0.5 : 0.6;
      // In jerks: it holds, and slips.
      gust(b, [[PUSH + 0.05, 0], [PUSH + 0.12, 0.55], [PUSH + 0.26, 0.2], [PUSH + 0.36, 0.5], [PUSH + off, 0]], "bandpass", [[PUSH, 430], [PUSH + off, 240]], 1.3, rim);
      stretch(b, PUSH + 0.05, off, [[0, 320 + take * 24], [off, 180]], [[0, 70], [off * 0.5, 38], [off, 10]], 0.36, rim);
      thud(b, PUSH + off + 0.14, 124, 68, 0.18, 0.32, out);
    },
  },
  /** She throws: the back, the shoulder, the wrist; and once it has left her hand there is nothing to hear. */
  tumble: {
    bus: "effects", takes: 3, ms: 900, level: -5,
    draw: (b, take, out) => {
      // The last corner leaves the palm as it is seen to: the hit comes a good tenth of a second later (LETS in fight/flights.ts).
      const go = [0.3, 0.28, 0.32][take]!;
      stretch(b, 0, go, [[0, 140], [go, 360]], [[0, 30], [go * 0.7, 120], [go, 150]], 0.55, out);
      gust(b, [[0, 0], [go * 0.9, 0.6], [go, 1], [go + 0.05, 0]], "bandpass", [[0, 110], [go, 420]], 0.9, out);
      thud(b, go * 0.45, 100, 56, 0.16, 0.4, out);
      thud(b, go, 170, 48, 0.32, 1, out);
      // The skin of the palm, as the last corner leaves it.
      gust(b, [[go, 0], [go + 0.004, 0.7], [go + 0.05, 0]], "bandpass", [[go, 1100], [go + 0.05, 500]], 1, out);
      stretch(b, go + 0.1, 0.42, [[0, 190], [0.42, 120]], [[0, 36], [0.42, 5]], 0.2, out);
    },
  },
  /** It bursts, out there, without a sound; what was in it comes against her skin: the air first, one soft push, and then all the rest. */
  burst: {
    bus: "effects", takes: 3, ms: 2300, level: -1,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.22, out));
      thud(b, 0, 118, 40, 0.42, 1, b.strain(1.4, g));
      gust(b, [[0, 0], [0.012, 0.9], [0.12, 0.4], [0.5, 0]], "lowpass", [[0, 1500], [0.5, 240]], 0.7, g);
      grains(b, 0.05, 1.9, 34 + take * 8, 230, 1500, 0.85, g, 2.1, [0.03, 0.045, 0.022][take]!);
      for (let i = 0; i < 4; i++) {
        const t = b.between(0.12, 0.85);
        thud(b, t, b.between(120, 190), 70, 0.12, b.between(0.25, 0.5), g);
      }
    },
  },
  /** She feeds on a wreck: it is ground small, and goes down. */
  eat: {
    bus: "effects", takes: 2, ms: 3000, level: 0,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.3, out));
      for (const at of take === 1 ? [0, 0.38, 0.7] : [0, 0.46]) {
        thud(b, at, 116, 46, 0.24, 0.8, g);
        grains(b, at + 0.01, at + 0.34, 16, 260, 1000, 0.8, g, 1.2);
        stretch(b, at + 0.02, 0.3, [[0, 150], [0.3, 110]], [[0, 90], [0.3, 20]], 0.4, g);
      }
      for (const [at, l] of [[1.12, 0.8], [1.34, 0.5]] as const) {
        thud(b, at, 88, 44, 0.34, l, g);
        gust(b, [[at, 0], [at + 0.1, 0.3 * l], [at + 0.4, 0]], "bandpass", [[at, 300], [at + 0.4, 120]], 0.9, g);
      }
      // It is warm, and everybody feels it.
      some(b, 1.72, take === 1 ? [[0, 57, 1], [1, 62, 3]] : [[0, 57, 1.2], [1.2, 59, 2.8]], 0.5, { unit: 0.26, vowel: "mm", singers: 18, loose: 0.07, low: 0.45, breath: 0.8 }, g);
    },
  },
  /** A part grows in: it finds the place, it takes, and there is one more of them. */
  grow: {
    bus: "effects", takes: 2, ms: 3000, level: -4,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.45, out));
      stretch(b, 0, 1.25, [[0, 130], [1.25, 350]], [[0, 10], [0.7, 50], [1.12, 105], [1.25, 40]], 0.45, g);
      wet(b, 0.1, 1.25, 220, 820, 0.4, g);
      gust(b, [[0.1, 0], [1.1, 0.3], [1.28, 0]], "bandpass", [[0.1, 160], [1.2, 480]], 0.9, g);
      for (const at of [0.98, 1.1]) strike(b, at, 0.24, { freq: 210 + take * 20, ratios: BAR, ring: 0.08, secs: 0.14, hard: 0.3 }, g);
      thud(b, 1.28, 104, 46, 0.36, 0.9, g);
      const root = [50, 55][take]!;
      for (const [i, n] of [root, root + 7, root + 12, root + 14].entries()) some(b, 1.2 + i * 0.16, [[0, n, 1.2]], 0.36, { unit: 1, vowel: "oo", singers: 7, loose: 0.05, low: 0, breath: 0.6 }, g);
    },
  },
  /** It is over, and they know it: four of her voices come in one after another, as her hands open, each a step beside its note, and close on one chord. */
  chord: {
    bus: "effects", takes: 1, ms: 2900, level: -9,
    draw: (b, _take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.5, out));
      for (const [i, [beside, note]] of ([[48, 50], [55, 57], [60, 62], [67, 66]] as const).entries()) some(b, 0.08 + i * 0.11, [[0, beside, 0.34], [0.34, note, 1.3 - i * 0.11]], [0.5, 0.42, 0.4, 0.34][i]!, { unit: 1, vowel: "oh", singers: 6, loose: 0.03, low: i === 0 ? 0.5 : 0, breath: 0.7 }, g);
    },
  },
  /** Somebody comes aboard: they hum along, a little late, and then they are not late. */
  aboard: {
    bus: "effects", takes: 2, ms: 3600, level: -7,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.5, out));
      const one = [62, 66][take]!;
      some(b, 0.75, [[0, 57, 1], [1, 62, 5]], 0.4, { unit: 0.45, singers: 16, loose: 0.09, low: 0.4 }, g);
      some(b, 1.15, [[0, one - 2, 0.7], [0.7, one, 4.2]], 0.42, { unit: 0.45, singers: 1, loose: 0, low: 0, wide: 0 }, g);
    },
  },
  /** Somebody goes home: one voice goes on by itself, and for the end of the line it is on the radio. */
  home: {
    bus: "effects", takes: 2, ms: 4300, level: -8,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.4, out));
      some(b, 0.7, [[0, 57, 1], [1, 62, 1.6]], 0.4, { unit: 0.45, singers: 14, loose: 0.08, low: 0.4 }, g);
      const here = b.gain(1, g), there = b.gain(0, radio(b, out));
      line(here.gain, [[0, 1], [1.9, 1], [2.3, 0]]);
      line(there.gain, [[2.05, 0], [2.3, 1.5], [3.7, 1.2], [4.05, 0]]);
      const own: Sung = [[0, 57, 1], [1, 62, 1.7], [2.7, take === 0 ? 64 : 66, 0.9], [3.6, 62, 2.6]];
      const split = b.gain(1, here);
      split.connect(there);
      some(b, 0.7, own, 0.46, { unit: 0.45, singers: 1, loose: 0, low: 0, wide: 0 }, split);
    },
  },
} as const satisfies Record<string, Drawn>;
