// Her. An animal the size of a harbour that was built as a ship: every sound of hers has something wet in it, something
// that weighs a great deal, and, a long way in, people. Nothing of hers keeps time.

import type { Hum, Sung } from "./choir.ts";
import { BEFORE } from "./choir.ts";
import type { Points } from "./kit.ts";
import type { Bench, Struck } from "./kit.ts";
import { BAR, DISH, PLATE, fall, line, mix, struck, wave } from "./kit.ts";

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
/** A bubble: a small round note that rises as it goes. */
function bubble(b: Bench, at: number, f: number, loud: number, to: AudioNode): void {
  const long = Math.min(0.16, 14 / f + 0.02);
  const g = b.gain(0, to);
  line(g.gain, [[at, 0], [at + 0.003, loud], [at + long * 0.4, loud * 0.4], [at + long, 0]]);
  const o = b.osc("sine", f, at, at + long, g);
  line(o.frequency, [[at, f], [at + long, f * b.between(1.25, 1.8)]]);
}
function bubbles(b: Bench, from: number, to: number, n: number, low: number, high: number, loud: number, out: AudioNode): void {
  for (let i = 0; i < n; i++) bubble(b, mix(from, to, b.rng() ** 0.8), low * (high / low) ** b.rng(), loud * b.between(0.3, 1), out);
}
/** Flesh against flesh: noise through a mouth that never holds still. */
function wet(b: Bench, from: number, to: number, low: number, high: number, loud: number, out: AudioNode): void {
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
function stretch(b: Bench, at: number, secs: number, freq: number | Points, pull: Points, loud: number, out: AudioNode): void {
  const one = struck(b, { freq: 300, ratios: [1, 2.1, 3.4], ring: 0.035, secs: 0.06, hard: 0.35 });
  const by = (p: Points, t: number): number => {
    const i = p.findIndex(([x]) => x >= t);
    if (i <= 0) return p[i === 0 ? 0 : p.length - 1]![1];
    return mix(p[i - 1]![1], p[i]![1], (t - p[i - 1]![0]) / (p[i]![0] - p[i - 1]![0]));
  };
  for (let t = 0; t < secs; ) {
    const n = by(pull, t);
    b.play(one, at + t, b.gain(loud * b.between(0.4, 1) * Math.min(1, n / 30), out), ((typeof freq === "number" ? freq : by(freq, t)) / 300) * b.between(0.94, 1.06));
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
/** Some of the people, near enough to hear. */
export function people(b: Bench, at: number, song: Sung, loud: number, how: Partial<Hum> & { readonly unit: number }, to: AudioNode): void {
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
const inside = (b: Bench, wetness: number, out: AudioNode): AudioNode => b.room("ribs", wetness, b.filter("lowpass", 900, 0.5, out));

// ---------------------------------------------------------------------------
// Her sounds.

export const FLESH = {
  /** One breath, in and out. It takes a while: there is a harbour of it. */
  breath: {
    bus: "effects", takes: 2, ms: 7200, level: -9,
    draw: (b, take, out) => {
      const hall = inside(b, 0.5, out);
      const g = b.gain(1, out);
      g.connect(hall);
      const s = take === 0 ? 1 : 0.9;
      gust(b, [[0.05, 0], [0.7 * s, 0.2], [2.0 * s, 0.55], [2.35 * s, 0.2], [2.6 * s, 0]], "bandpass", [[0, 210], [2.0, 640], [2.6, 480]], 0.9, g);
      gust(b, [[0.2, 0], [1.9 * s, 0.1], [2.5 * s, 0]], "bandpass", [[0.2, 900], [2.4, 1900]], 1.4, g);
      gust(b, [[2.95 * s, 0], [3.7 * s, 0.7], [4.6 * s, 0.45], [6.6 * s, 0]], "bandpass", [[3, 520], [4, 330], [6.4, 150]], 0.8, g);
      gust(b, [[3.0 * s, 0], [3.9 * s, 0.3], [6 * s, 0]], "lowpass", 150, 0.7, g);
      moan(b, [[3.05 * s, 46], [4, 43], [6.2 * s, 36]], [[3.05 * s, 0], [4, 0.42], [5, 0.25], [6.2 * s, 0]], [[110, 1.5, 0.4], [270, 2, 1], [640, 3, 0.5]], g, 0.06);
      bubbles(b, 4.6, 6.2, 8, 140, 380, 0.09, g);
    },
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
  /** Between a hull and a whale: one of each, and one that is both. */
  groan: {
    bus: "effects", takes: 3, ms: 5200, level: -5,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.8, out));
      const mouth = [[140, 1.6, 0.55], [340, 2.2, 1], [780, 3, 0.75], [1500, 4, 0.2]] as const;
      if (take !== 1) moan(b, take === 0 ? [[0, 52], [0.9, 63], [2.1, 78], [2.8, 74], [4.2, 41]] : [[0.2, 82], [0.8, 74], [1.7, 97], [2.4, 92], [3.9, 55]], [[take === 0 ? 0 : 0.2, 0], [0.8, 0.6], [2.2, 1], [3.1, 0.6], [4.2, 0]], mouth, g, 0.03);
      if (take !== 0) {
        const steel = b.gain(1, g);
        stretch(b, 0.1, 3.3, [[0, 190], [1.6, 262], [3.3, 170]], [[0, 9], [0.8, 46], [1.8, 74], [2.6, 30], [3.3, 7]], 0.55, steel);
        strike(b, 2.75, 0.3, { freq: 71, ratios: PLATE, ring: 2.4, secs: 2.2, hard: 0.12 }, g);
      }
      bubbles(b, 1.5, 4, 5, 120, 260, 0.08, g);
    },
  },
  /** An arm goes out. */
  arm: {
    bus: "effects", takes: 3, ms: 1500, level: -5,
    draw: (b, take, out) => {
      const top = [0.42, 0.5, 0.36][take]!;
      gust(b, [[0, 0], [top, 0.8], [top + 0.25, 0.3], [1.05, 0]], "bandpass", [[0, 110], [top, 420], [1.05, 140]], 1.1, out);
      wet(b, 0.02, 0.95, 260, 1300, 0.85, out);
      stretch(b, 0.03, 0.6, [[0, 210], [0.6, 330]], [[0, 22], [0.4, 70], [0.6, 10]], 0.2, out);
      for (let i = 0; i < 3; i++) thud(b, 0.1 + i * b.between(0.13, 0.2), 120, 66, 0.09, 0.22, out);
      bubbles(b, 0.1, 1.05, 12, 190, 720, 0.2, out);
      thud(b, top + 0.28, 88, 40, 0.3, 0.6, out);
    },
  },
  /** A grip closes: it goes on closing after you think it has. */
  grip: {
    bus: "effects", takes: 3, ms: 1500, level: -3,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.3, out));
      wet(b, 0, 0.42, 220, 900, 0.8, g);
      stretch(b, 0.04, 0.82, [[0, 170], [0.82, 300 + take * 30]], [[0, 26], [0.45, 90], [0.7, 130], [0.82, 30]], 0.5, g);
      for (const [at, l] of [[0.16, 0.45], [0.33, 0.6], [0.86, 1]] as const) thud(b, at + take * 0.012, 112, 44, 0.26, l * 0.85, g);
      strike(b, 0.87, 0.34, { freq: 96 + take * 9, ratios: PLATE, ring: 0.7, secs: 0.6, hard: 0.16 }, g);
      bubbles(b, 0.1, 0.9, 7, 160, 420, 0.16, g);
    },
  },
  /** And presses: plate that was flat gives a little, and says so. */
  squeeze: {
    bus: "effects", takes: 3, ms: 1100, level: -4,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.2, out));
      thud(b, 0.02, 104, 50, 0.24, 0.6, g);
      stretch(b, 0, 0.62, [[0, 150 + take * 14], [0.4, 236 + take * 20], [0.62, 205]], [[0, 40], [0.3, 120], [0.62, 26]], 0.7, g);
      wet(b, 0, 0.34, 220, 760, 0.5, g);
      const bend = b.gain(0, g);
      line(bend.gain, [[0.06, 0], [0.24, 0.5], [0.5, 0.3], [0.66, 0]]);
      for (const [r, l] of [[1, 1], [1.48, 0.7], [2.31, 0.45], [3.43, 0.2]] as const) line(b.osc("triangle", 118, 0.06, 0.67, b.gain(l * 0.45, bend)).frequency, [[0.06, (118 + take * 9) * r], [0.3, (104 + take * 9) * r], [0.66, (109 + take * 9) * r]]);
      strike(b, 0.5, 0.4, { freq: 104 + take * 11, ratios: PLATE, ring: 0.5, secs: 0.55, hard: 0.2 }, g);
    },
  },
  /** And opens: one sucker after another, and the arm falls back. */
  letGo: {
    bus: "effects", takes: 2, ms: 1500, level: -6,
    draw: (b, take, out) => {
      let t = 0.02;
      for (let i = 0; i < 6; i++) {
        bubble(b, t, b.between(210, 330) * (1 + i * 0.09), 0.2, out);
        gust(b, [[t, 0], [t + 0.004, 0.5], [t + 0.035, 0]], "bandpass", b.between(600, 1100), 1.4, out);
        t += b.between(0.05, 0.1) * (1 - i * 0.08);
      }
      gust(b, [[t, 0], [t + 0.16, 0.34], [t + 0.75, 0]], "bandpass", [[t, 460], [t + 0.75, 120]], 1, out);
      wet(b, t, t + 0.4, 180, 620, 0.4, out);
      people(b, t + 0.14, [[0, 57 - take * 2, 1], [1, 52 - take * 2, 1.2]], 0.3, { unit: 0.3, vowel: "ah", singers: 10, loose: 0.06, breath: 2 }, out);
    },
  },
  /** A wound opens. Everybody in her draws breath at once. */
  wound: {
    bus: "effects", takes: 3, ms: 1700, level: -2,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.35, out));
      thud(b, 0, 150, 48, 0.24, 0.9, g);
      for (let i = 0; i < 7; i++) {
        const t = 0.015 + i * b.between(0.026, 0.042);
        gust(b, [[t, 0], [t + 0.004, 0.75 - i * 0.07], [t + 0.03, 0]], "bandpass", b.between(650, 1700), 1.3, g);
      }
      wet(b, 0.05, 0.6, 240, 1400, 0.8, g);
      gust(b, [[0.16, 0], [0.4, 0.42], [0.46, 0.3], [0.5, 0]], "bandpass", [[0.16, 800], [0.46, 1500]], 1.5, g);
      people(b, 0.52, [[0, 62 - take, 1], [1, 57 - take, 1.5]], 0.5, { unit: 0.28, vowel: "oh", singers: 14, loose: 0.05, low: 0.5, rough: 0.5, breath: 1.4 }, g);
      bubbles(b, 0.5, 1.5, 16, 170, 520, 0.2, g);
    },
  },
  /** Held shut with a hand: the leak stops, and somebody's jaw is set. */
  shut: {
    bus: "effects", takes: 2, ms: 1300, level: -6,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.25, out));
      bubbles(b, 0, 0.22, 6, 260, 620, 0.3, g);
      thud(b, 0.2, 130, 58, 0.2, 0.9, g);
      wet(b, 0.12, 0.42, 200, 620, 0.7, g);
      stretch(b, 0.22, 0.75, [[0, 240], [0.75, 205]], [[0, 90], [0.3, 60], [0.75, 14]], 0.34, g);
      people(b, 0.28, [[0, 50 + take * 2, 2.6]], 0.42, { unit: 0.28, vowel: "mm", singers: 8, loose: 0.03, low: 0, breath: 0.4 }, g);
    },
  },
  /** Sealed: it closes from one end to the other, and she lets out what she was holding. */
  seal: {
    bus: "effects", takes: 2, ms: 2300, level: -6,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.4, out));
      stretch(b, 0, 0.72, [[0, 520], [0.72, 230]], [[0, 40], [0.36, 85], [0.72, 34]], 0.42, g);
      wet(b, 0, 0.74, 300, 1100, 0.5, g);
      thud(b, 0.74, 104, 52, 0.26, 0.8, g);
      gust(b, [[0.8, 0], [1.02, 0.4], [2, 0]], "bandpass", [[0.8, 620], [2, 220]], 0.9, g);
      people(b, 0.92, [[0, take === 0 ? 57 : 59, 1.6], [1.6, 62, 2.2]], 0.5, { unit: 0.3, vowel: "mm", singers: 14, loose: 0.07, low: 0.35 }, g);
    },
  },
  /** A container out of its rack: four locks, the drag, and the place where it was. */
  leaves: {
    bus: "effects", takes: 2, ms: 1700, level: -4,
    draw: (b, take, out) => {
      for (const [i, at] of [0, 0.07, 0.19, 0.24].entries()) strike(b, at, 0.5, { freq: 240 + i * 22 + take * 14, ratios: BAR, ring: 0.16, secs: 0.24, hard: 0.55 }, out);
      thud(b, 0.25, 96, 42, 0.3, 0.6, out);
      const box = b.filter("peaking", 210, 2, out, 6);
      gust(b, [[0.27, 0], [0.42, 0.6], [0.86, 0.75], [0.95, 0]], "bandpass", [[0.27, 420], [0.9, 760]], 1.6, box);
      stretch(b, 0.28, 0.64, [[0, 380], [0.64, 520]], [[0, 50], [0.64, 95]], 0.32, box);
      strike(b, 0.94, 0.75, { freq: 74, ratios: PLATE, ring: 1.1, secs: 0.75, hard: 0.3 }, out);
      wet(b, 0.95, 1.35, 200, 560, 0.35, out);
    },
  },
  /** End over end, with somebody's belongings in it. */
  tumble: {
    bus: "effects", takes: 3, ms: 1700, level: -6,
    draw: (b, take, out) => {
      const every = [0.27, 0.24, 0.3][take]!;
      for (let i = 0; i < 5; i++) {
        const t = 0.03 + i * every;
        const l = 1 - i * 0.12;
        gust(b, [[t, 0], [t + every * 0.45, 0.65 * l], [t + every * 1.05, 0]], "bandpass", [[t, 150], [t + every * 0.45, 430], [t + every, 170]], 1.3, out);
        thud(b, t + every * 0.3, 122, 60, 0.13, 0.55 * l, out);
        for (let k = 0; k < 3; k++) strike(b, t + every * 0.3 + b.between(0, 0.09), 0.2 * l * b.rng(), { freq: b.between(260, 700), ratios: b.chance(0.5) ? DISH : BAR, ring: 0.12, secs: 0.2, hard: 0.35 }, out);
      }
    },
  },
  /** It bursts on something. What was in it: tins; crockery; somebody's piano. */
  burst: {
    bus: "effects", takes: 3, ms: 3000, level: 0,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.room("water", 0.3, out));
      thud(b, 0, 165, 46, 0.36, 0.85, b.strain(1.6, g));
      gust(b, [[0, 0], [0.004, 1], [0.09, 0.45], [0.5, 0]], "lowpass", [[0, 4200], [0.5, 500]], 0.7, g);
      strike(b, 0.003, 0.55, { freq: 69, ratios: PLATE, ring: 1, secs: 1.2, hard: 0.5 }, g);
      strike(b, 0.06, 0.36, { freq: 97, ratios: PLATE, ring: 0.8, secs: 1, hard: 0.5 }, g);
      stretch(b, 0.04, 0.4, 310, [[0, 130], [0.4, 24]], 0.4, g);
      if (take === 2) {
        // A chord nobody played, and the strings going on after the wood has stopped.
        for (const [i, n] of [98, 116.5, 146.8, 185, 233, 311, 370, 440, 587].entries()) strike(b, 0.08 + i * 0.011 + b.between(0, 0.03), 0.5, { freq: n, ratios: [1, 2.003, 3.01, 4.03, 5.06, 6.1], ring: 2.6, secs: 2.7, hard: 0.42 }, g);
        for (let i = 0; i < 5; i++) strike(b, 0.7 + i * b.between(0.12, 0.2), 0.2, { freq: b.between(420, 1100), ratios: [1, 2, 3.02, 4.05], ring: 1, secs: 1, hard: 0.4 }, g);
      } else
        for (let i = 0; i < 17; i++) {
          const t = 0.12 + 1.5 * b.rng() ** 1.7;
          strike(b, t, (take === 0 ? 0.62 : 0.46) * (1 - t * 0.4), take === 0 ? { freq: b.between(330, 820), ratios: BAR, ring: 0.14, secs: 0.22, hard: 0.5 } : { freq: b.between(1150, 2300), ratios: DISH, ring: 0.22, secs: 0.32, hard: 0.6 }, g);
        }
    },
  },
  /** She eats a wreck. Short, and one should not have been listening. */
  eat: {
    bus: "effects", takes: 3, ms: 3100, level: -2,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.3, out));
      // Two bites through plate and frames.
      for (const at of take === 1 ? [0, 0.34, 0.62] : [0, 0.42]) {
        thud(b, at, 120, 46, 0.2, 0.8, g);
        strike(b, at + 0.01, 0.4, { freq: b.between(80, 120), ratios: PLATE, ring: 0.3, secs: 0.4, hard: 0.36 }, g);
        for (let i = 0; i < 9; i++) gust(b, [[at + i * 0.021, 0], [at + i * 0.021 + 0.003, b.between(0.3, 0.75)], [at + i * 0.021 + 0.022, 0]], "bandpass", b.between(420, 1900), 1.4, g);
        wet(b, at + 0.08, at + 0.34, 240, 1000, 0.7, g);
      }
      // Down.
      const s = 0.98;
      for (const [f, z, l] of [[330, 92, 0.75], [495, 140, 0.25]] as const) {
        const v = b.gain(0, g);
        line(v.gain, [[s, 0], [s + 0.03, l], [s + 0.2, l * 0.7], [s + 0.3, 0]]);
        const o = b.osc("sine", f, s, s + 0.31, v);
        line(o.frequency, [[s, f], [s + 0.09, f * 1.12], [s + 0.3, z]]);
      }
      bubbles(b, s + 0.12, s + 0.7, 9, 130, 330, 0.34, g);
      // Several hundred people, on the whole, enjoyed that.
      people(b, 1.62, take === 2 ? [[0, 57, 1], [1, 62, 0.7], [1.7, 57, 2]] : [[0, 57, 1.2], [1.2, 62 - take * 3, 0.5], [1.7, 54, 2]], 0.62, { unit: 0.26, vowel: "mm", singers: 22, loose: 0.05, low: 0.4, breath: 0.8 }, g);
      if (take === 1) moan(b, [[2.35, 88], [2.5, 104], [2.8, 62]], [[2.35, 0], [2.4, 0.7], [2.62, 0.5], [2.8, 0]], [[190, 1.6, 1], [420, 2, 0.8], [900, 3, 0.2]], g, 0.12);
    },
  },
  /** A part grows in: it finds the place, it takes, and there is one more of them. */
  grow: {
    bus: "effects", takes: 3, ms: 3200, level: -4,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.45, out));
      stretch(b, 0, 1.25, [[0, 150], [1.25, 420]], [[0, 12], [0.7, 58], [1.15, 105], [1.25, 50]], 0.4, g);
      wet(b, 0.1, 1.3, 230, 1250, 0.6, g);
      for (let i = 0; i < 14; i++) bubble(b, 0.15 + i * 0.078 + b.between(0, 0.03), 190 * 1.1 ** i, 0.16, g);
      for (const at of [1.02, 1.12, 1.28]) strike(b, at, 0.36, { freq: 410 + take * 40, ratios: [1, 2.4, 4.1], ring: 0.06, secs: 0.1, hard: 0.6 }, g);
      thud(b, 1.28, 108, 50, 0.34, 0.75, g);
      const root = [50, 55, 52][take]!;
      for (const [i, n] of [root, root + 7, root + 12, root + 16].entries()) people(b, 1.2 + i * 0.16, [[0, n, 1.35]], 0.36, { unit: 1, vowel: "oo", singers: 7, loose: 0.05, low: 0, breath: 0.6 }, g);
    },
  },
  /** Somebody comes aboard: they hum along, a little late, and then they are not late. */
  aboard: {
    bus: "effects", takes: 3, ms: 3600, level: -7,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.5, out));
      const one = [62, 57, 66][take]!;
      people(b, 0.75, [[0, 57, 1], [1, 62, 5]], 0.4, { unit: 0.45, singers: 16, loose: 0.09, low: 0.4 }, g);
      people(b, 1.15, [[0, one - 2, 0.7], [0.7, one, 4.2]], 0.42, { unit: 0.45, singers: 1, loose: 0, low: 0, wide: 0 }, g);
    },
  },
  /** Somebody goes home: one voice goes on by itself, and walks off with the end of the line. */
  home: {
    bus: "effects", takes: 2, ms: 4300, level: -8,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.room("quay", 0.5, out));
      people(b, 0.7, [[0, 57, 1], [1, 62, 1.6]], 0.4, { unit: 0.45, singers: 14, loose: 0.08, low: 0.4 }, g);
      const off = b.gain(1, g);
      line(off.gain, [[0, 1], [2, 1], [4.1, 0.12]]);
      people(b, 0.7, [[0, 57, 1], [1, 62, 1.7], [2.7, take === 0 ? 64 : 66, 0.9], [3.6, 62, 2.6]], 0.46, { unit: 0.45, singers: 1, loose: 0, low: 0, wide: 0 }, off);
    },
  },
} as const satisfies Record<string, Drawn>;

