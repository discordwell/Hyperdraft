// What a turn is made of, apart from the horns. A ship here weighs as much as a town and is driven like a family car,
// so everything is a car's sound two or three octaves down, with something small and domestic loose on top of it.

import { REED, blow, gun, mouth } from "./horns.ts";
import type { Struck } from "./kit.ts";
import { BAR, Bench, CAP, PLATE, away, fall, hz, line, mix, struck, wave } from "./kit.ts";

type Draw = (b: Bench, take: number) => void;
export type Drawn = { readonly bus: "effects" | "ui"; readonly takes: number; readonly ms: number; readonly level: number; readonly draw: Draw };

// ---------------------------------------------------------------------------
// Pieces.

/** Something struck, at a loudness. */
function strike(b: Bench, at: number, loud: number, s: Struck, to: AudioNode = b.out, rate = 1): void {
  b.play(struck(b, s), at, b.gain(loud, to), rate);
}

/** Weight landing. */
function thud(b: Bench, at: number, from: number, to: number, secs: number, loud: number, out: AudioNode = b.out): void {
  const g = b.gain(0, out);
  line(g.gain, [[at, 0], [at + 0.005, loud], [at + secs * 0.35, loud * 0.4], [at + secs, 0]]);
  const o = b.osc("sine", from, at, at + secs + 0.01, g);
  fall(o.frequency, at, from, to, secs * 0.16);
  const s = b.gain(0, out);
  line(s.gain, [[at, 0], [at + 0.004, loud * 0.7], [at + 0.05, 0]]);
  b.noise(at, at + 0.06, b.filter("lowpass", from * 5, 0.7, s));
}

/** A breath of noise in one band, its loudness by points. */
function breath(b: Bench, points: readonly (readonly [number, number])[], type: BiquadFilterType, freq: number | readonly (readonly [number, number])[], q: number, to: AudioNode = b.out): void {
  const first = points[0]!;
  const last = points.at(-1)!;
  const g = b.gain(0, to);
  line(g.gain, points);
  const f = b.filter(type, typeof freq === "number" ? freq : freq[0]![1], q, g);
  if (typeof freq !== "number") line(f.frequency, freq);
  b.noise(first[0], last[0] + 0.01, f);
}

/** A thing falling over and over, sooner each time, until it lies still. */
function clatter(b: Bench, at: number, first: number, keep: number, loud: number, s: Struck, to: AudioNode = b.out): number {
  const one = struck(b, s);
  let t = at;
  let gap = first;
  let l = loud;
  while (gap > 0.018) {
    b.play(one, t, b.gain(l * b.between(0.7, 1), to), b.between(0.94, 1.07));
    t += gap;
    gap *= keep;
    l *= 0.86;
  }
  return t;
}

/** Rope or old wood taking a load: hundreds of small slips, closer together the harder it is pulled. */
function creak(b: Bench, at: number, secs: number, freq: number, loud: number, to: AudioNode = b.out): void {
  const one = struck(b, { freq, ratios: [1, 1.9, 3.2, 4.7], ring: 0.06, secs: 0.09, hard: 0.5 });
  const top = b.between(34, 48);
  for (let t = 0; t < secs; ) {
    const pull = Math.sin((Math.PI * t) / secs);
    b.play(one, at + t, b.gain(loud * mix(0.25, 1, pull) * b.between(0.6, 1), to), mix(0.86, 1.2, pull) * b.between(0.97, 1.03));
    t += 1 / mix(11, top, pull ** 1.5) * b.between(0.8, 1.2);
  }
}

/** A thing that slips and catches: held, then let go to somewhere else, up to `far` cents off either way. */
function slips(b: Bench, at: number, end: number, short: number, long: number, far: number): [number, number][] {
  const out: [number, number][] = [[at, 0]];
  let v = 0;
  for (let t = at; t < end; ) {
    const hold = b.between(short, long);
    out.push([t + hold, v + b.between(-0.15, 0.15) * far]);
    v = b.between(-far, far);
    out.push([t + hold + 0.012, v]);
    t += hold + 0.012;
  }
  return out;
}

/** Steel under strain, singing low: `path` is its pitch. */
function groan(b: Bench, path: readonly (readonly [number, number])[], loud: number, to: AudioNode = b.out): void {
  const [at] = path[0]!;
  const [end] = path.at(-1)!;
  const g = b.gain(0, to);
  line(g.gain, [[at, 0], [mix(at, end, 0.25), loud], [mix(at, end, 0.7), loud * 0.8], [end, 0]]);
  for (const [f, q] of [[190, 9], [330, 11], [610, 12], [1150, 9]] as const) {
    const o = b.osc("sawtooth", 80, at, end, b.filter("bandpass", b.vary(f, 0.1), q, g));
    line(o.frequency, path);
    line(o.detune, slips(b, at, end, 0.05, 0.19, 130));
  }
}

/** Rubber the size of a house, sliding. */
function squeal(b: Bench, at: number, secs: number, note: number, loud: number, to: AudioNode = b.out): void {
  const g = b.gain(0, to);
  // It never holds: loud where it catches, a breath where it slips.
  const grip: [number, number][] = [[at, 0], [at + 0.06, loud]];
  for (let t = 0.09; t < secs * 0.85; t += b.between(0.03, 0.09)) grip.push([at + t, loud * b.between(0.45, 1) * (1 - 0.4 * (t / secs))]);
  line(g.gain, [...grip, [at + secs, 0]]);
  const body = b.filter("peaking", 1250, 1.6, g, 7);
  const path = slips(b, at, at + secs, 0.04, 0.16, 70).map(([t, v]) => [t, v + 110 * Math.sin((Math.PI * (t - at)) / secs) - 260 * Math.max(0, (t - at) / secs) ** 2] as const);
  for (const [up, l] of [[0, 1], [3.86, 0.6], [12.1, 0.5], [19.3, 0.3]] as const) {
    // Mostly rubber: noise pressed into a narrow note. A little of a true note under it.
    const f = hz(note + up);
    const rub = b.filter("bandpass", f, 26, b.gain(l * 4.2, body));
    line(rub.detune, path);
    b.noise(at, at + secs, rub);
    line(b.osc("sawtooth", f, at, at + secs, b.gain(l * 0.13, b.filter("lowpass", 2400, 0.7, body))).detune, path);
  }
  breath(b, [[at, 0], [at + 0.08, loud * 0.9], [at + secs, 0]], "bandpass", 620, 0.8, to);
}

/** Cups, spoons and Grandma's good plates, somewhere aboard. */
function crockery(b: Bench, at: number, secs: number, many: number, loud: number, to: AudioNode = b.out): void {
  const cup = struck(b, { freq: 2100, ratios: [1, 2.32, 4.25, 6.6], ring: 0.16, secs: 0.2, hard: 0.7 });
  for (let i = 0; i < many; i++) b.play(cup, at + secs * b.rng() ** 1.6, b.gain(loud * b.between(0.3, 1), to), b.between(0.7, 1.7));
}

/** A small horn, as a word at the end of a sentence. */
function pip(b: Bench, at: number, secs: number, notes: readonly number[], loud: number, big = 0.1, to: AudioNode = b.out): void {
  const reed = wave(b.ctx, 24, REED, b.rng);
  const pipe = mouth(b, big, b.gain(loud, to));
  for (const note of notes) blow(b, { at, off: at + secs, note, big, loud: 1 }, pipe, reed);
}

// ---------------------------------------------------------------------------
// The table.

const way =
  (secs: number): Draw =>
  (b) => {
    // Slow strokes of an engine you could stand up in, and a warm fifth under them.
    const all = b.gain(1, b.strain(1.3));
    line(all.gain, [[0, 0], [0.45, 1], [secs - 1.1, 0.95], [secs - 0.02, 0]]);
    const warm = b.filter("lowpass", 210, 0.8, b.gain(0.62, all));
    line(warm.frequency, [[0, 170], [secs * 0.4, 520], [secs, 170]]);
    for (const [n, l] of [[29, 0.8], [41, 0.7], [48, 0.4], [53, 0.18]] as const) for (const d of [-6, 6]) line(b.osc("sawtooth", hz(n), 0, secs, b.gain(l * 0.4, warm)).detune, [[0, d - 90], [0.6, d], [secs - 0.8, d], [secs, d - 120]]);
    let i = 0;
    for (let t = 0.05; t < secs - 0.3; i++) {
      const pace = Math.sin((Math.PI * Math.min(1, t / (secs * 0.8))) / 1);
      const l = i % 2 === 0 ? 1 : 0.72;
      thud(b, t, 120, 55, 0.18, 0.5 * l * b.between(0.85, 1), all);
      breath(b, [[t + 0.03, 0], [t + 0.055, 0.7 * l], [t + 0.17, 0]], "bandpass", b.vary(i % 2 === 0 ? 260 : 340, 0.08), 1.1, all);
      breath(b, [[t + 0.05, 0], [t + 0.08, 0.05 * l], [t + 0.2, 0]], "bandpass", 1500, 0.6, all);
      t += 1 / mix(3.1, 5, pace);
    }
  };

const turn =
  (hard: 0 | 1): Draw =>
  (b) => {
    const secs = hard ? 1.75 : 1.05;
    const out = b.gain(1, b.strain(1.3));
    out.connect(b.room("yard", 0.25));
    squeal(b, 0.04, secs * 0.85, hard ? 58 : 62, hard ? 0.95 : 0.5, out);
    creak(b, 0, secs * 0.95, b.vary(430, 0.1), hard ? 0.5 : 0.36, out);
    groan(b, [[0.05, 62], [secs * 0.45, hard ? 98 : 82], [secs + 0.25, 55]], hard ? 1.3 : 0.7, out);
    breath(b, [[0, 0], [secs * 0.4, 0.5], [secs + 0.2, 0]], "lowpass", 170, 0.8, out);
    if (hard) crockery(b, 0.25, 1.2, 9, 0.1, out);
  };

const brakes: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("yard", 0.3));
  squeal(b, 0, 0.75, 65, 0.85, out);
  creak(b, 0.1, 0.7, 380, 0.25, out);
  thud(b, 0.78, 130, 50, 0.35, 0.6, out);
  strike(b, 0.79, 0.4, { freq: 170, ratios: PLATE, ring: 0.3, secs: 0.4, hard: 0.35 }, out);
  // The air brakes let go, and she rocks back.
  breath(b, [[0.86, 0], [0.89, 0.42], [1.05, 0.2], [1.5, 0]], "bandpass", [[0.86, 5200], [1.5, 2400]], 0.7, out);
  creak(b, 1.0, 0.4, 300, 0.14, out);
};

/** On plate: a bigger blow is a lower, longer plate with more falling off it. */
const hit =
  (much: 0 | 1 | 2): Draw =>
  (b) => {
    const out = b.gain(1.3, b.strain(2));
    out.connect(b.room("street", [0.12, 0.2, 0.32][much]!));
    const freq = b.vary([294, 196, 131][much]!, 0.06);
    thud(b, 0.002, [190, 150, 120][much]!, [70, 52, 43.65][much]!, [0.16, 0.3, 0.5][much]!, [0.2, 0.28, 0.4][much]!, out);
    breath(b, [[0, 0], [0.002, 0.8], [0.02, 0.3], [0.09 + much * 0.05, 0]], "bandpass", [[0, 3400], [0.1, 900]], 0.5, out);
    strike(b, 0.002, 1, { freq, ratios: PLATE, ring: [0.5, 0.9, 1.6][much]!, secs: [0.5, 0.9, 1.6][much]!, hard: 0.86 }, out);
    strike(b, 0.006, 0.6, { freq: freq * 2.9, ratios: PLATE, ring: [0.3, 0.5, 0.8][much]!, secs: 0.8, hard: 0.8 }, out);
    if (much > 0) strike(b, b.between(0.05, 0.08), 0.55, { freq: freq * 1.68, ratios: PLATE, ring: 0.5, secs: 0.6, hard: 0.85 }, out);
    if (much === 2) clatter(b, 0.42, 0.21, 0.72, 0.3, { freq: 620, ratios: CAP, ring: 0.35, secs: 0.4, hard: 0.6 }, out);
  };

/** You, hit: the same from inside, and the crockery. */
const hurt =
  (much: 0 | 1 | 2): Draw =>
  (b) => {
    const out = b.gain(1.2, b.strain(2));
    out.connect(b.room("yard", 0.35));
    const inside = b.filter("lowpass", [2200, 1700, 1400][much]!, 0.7, out);
    thud(b, 0.002, [150, 125, 100][much]!, [60, 46, 40][much]!, [0.25, 0.45, 0.8][much]!, 0.42, out);
    strike(b, 0.002, 1.3, { freq: b.vary([175, 131, 98][much]!, 0.05), ratios: PLATE, ring: [0.5, 0.9, 1.5][much]!, secs: [0.6, 1, 1.6][much]!, hard: 0.7 }, inside);
    crockery(b, 0.03, [0.3, 0.6, 1.1][much]!, [5, 11, 22][much]!, [0.2, 0.24, 0.28][much]!, out);
    if (much === 2) groan(b, [[0.2, 90], [0.8, 74], [1.5, 48]], 0.45, out);
  };

/** The bumper takes it: chrome on a spring. */
const bumperHolds: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("yard", 0.3));
  thud(b, 0.002, 170, 74, 0.16, 0.7, out);
  strike(b, 0.002, 0.5, { freq: hz(65) / 2, ratios: BAR, ring: 0.9, secs: 0.9, hard: 0.5 }, out);
  const g = b.gain(0, out);
  line(g.gain, [[0.01, 0], [0.03, 0.4], [0.5, 0]]);
  const o = b.osc("triangle", 175, 0.01, 0.5, g);
  const shake = b.gain(0, g);
  shake.disconnect();
  line(shake.gain, [[0, 34], [0.5, 3]]);
  shake.connect(o.frequency);
  b.osc("sine", 13, 0, 0.5, shake);
};

/** The bumper comes off, and takes its time about it. */
const bumperFalls: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("street", 0.18));
  const chrome: Struck = { freq: b.vary(311, 0.05), ratios: [...BAR, 1.9, 3.6], ring: 0.8, secs: 0.9, hard: 0.72 };
  strike(b, 0, 0.35, { freq: 760, ratios: CAP, ring: 0.2, secs: 0.25, hard: 0.8 }, out);
  const still = clatter(b, 0.3, b.between(0.36, 0.42), 0.755, 0.75, chrome, out);
  strike(b, still + 0.02, 0.24, { ...chrome, freq: chrome.freq * 0.5, ring: 1, secs: 1, hard: 0.3 }, out);
  thud(b, 0.3, 140, 60, 0.2, 0.5, out);
};

const scrape: Draw = (b) => {
  const secs = 1.5;
  const out = b.gain(1, b.strain(1.6));
  out.connect(b.room("yard", 0.3));
  // Two hulls sliding: the plates catch about thirty times a second, and ring where they catch.
  const catches = b.gain(0, out);
  const pts: [number, number][] = [[0, 0]];
  for (let t = 0.02; t < secs; t += 1 / b.between(24, 38)) pts.push([t, Math.sin((Math.PI * t) / secs) ** 0.6 * b.between(0.5, 1)], [t + 0.012, Math.sin((Math.PI * t) / secs) * 0.18]);
  line(catches.gain, [...pts.sort((x, y) => x[0] - y[0]), [secs + 0.02, 0]]);
  for (const [f, q, l] of [[180, 5, 1.6], [430, 10, 1.7], [910, 14, 1.6], [1630, 18, 2.4], [2850, 22, 2.2]] as const) {
    const r = b.filter("bandpass", f, q, b.gain(l, catches));
    line(r.detune, slips(b, 0, secs, 0.04, 0.21, 330));
    b.noise(0, secs + 0.02, r);
  }
  groan(b, [[0, 92], [0.35, 84], [0.9, 98], [secs + 0.1, 61]], 0.8, out);
  breath(b, [[0, 0], [0.5, 0.7], [secs, 0]], "lowpass", 130, 0.9, out);
};

const crash: Draw = (b) => {
  const out = b.gain(0.8, b.strain(1.9));
  out.connect(b.room("street", 0.35));
  thud(b, 0.002, 165, 43.65, 0.9, 0.75, out);
  thud(b, 0.07, 120, 41, 0.5, 0.4, out);
  for (const [at, f, l] of [[0.002, 110, 1], [0.035, 175, 0.85], [0.085, 262, 0.75], [0.16, 147, 0.6], [0.27, 330, 0.4]] as const) strike(b, at, l, { freq: b.vary(f, 0.07), ratios: PLATE, ring: 1.3, secs: 1.4, hard: 0.86 }, out);
  breath(b, [[0, 0], [0.004, 1.2], [0.09, 0.5], [0.6, 0]], "bandpass", [[0, 3000], [0.6, 700]], 0.7, out);
  // Glass, then the crockery, then one hubcap that rolls away and thinks about it.
  const pane = struck(b, { freq: 3300, ratios: [1, 1.41, 2.2, 2.9], ring: 0.2, secs: 0.22, hard: 0.9 });
  for (let i = 0; i < 20; i++) b.play(pane, 0.06 + 0.7 * b.rng() ** 2, b.gain(b.between(0.08, 0.34), out), b.between(0.7, 1.7));
  clatter(b, 0.95, 0.24, 0.82, 0.4, { freq: b.vary(523, 0.05), ratios: CAP, ring: 0.5, secs: 0.6, hard: 0.55 }, out);
};

/** A wreck settles, and its horn, which had stuck, runs out of air. */
const wreck: Draw = (b) => {
  const out = b.gain(1, b.strain(1.4));
  out.connect(b.room("street", 0.35));
  gun(b, 0.002, 0.95, 0.85, out);
  strike(b, 0.02, 0.5, { freq: 73, ratios: PLATE, ring: 1.8, secs: 1.8, hard: 0.5 }, out);
  groan(b, [[0.25, 116], [1.1, 88], [2.1, 46]], 1.7, out);
  const reed = wave(b.ctx, 30, REED, b.rng);
  const pipe = mouth(b, 0.3, b.gain(0.32, out));
  for (const note of [65, 69]) blow(b, { at: 0.5, off: 2.05, note: note - 5, big: 0.3, loud: 0.8, bend: [[0.5, 420], [0.62, 500], [1.15, 440], [1.7, 60], [2.2, -1500]] }, pipe, reed);
  thud(b, 1.95, 90, 41, 0.6, 1, out);
  breath(b, [[1.2, 0], [1.9, 0.16], [2.2, 0.24], [3.2, 0]], "bandpass", [[1.2, 3800], [3.2, 1700]], 0.6, out);
  clatter(b, 2.2, 0.17, 0.8, 0.2, { freq: 640, ratios: CAP, ring: 0.4, secs: 0.45, hard: 0.5 }, out);
};

/** Tick is one take and tock the other. */
const signal: Draw = (b, take) => {
  const tock = take % 2 === 1;
  strike(b, 0, 0.7, { freq: tock ? 1180 : 1570, ratios: [1, 2.4, 4.4], ring: 0.05, secs: 0.09, hard: 0.7 });
  strike(b, 0.002, 0.8, { freq: tock ? 262 : 349, ratios: [1, 1.7, 2.8], ring: 0.09, secs: 0.12, hard: 0.3 });
};

const card: Draw = (b) => {
  breath(b, [[0, 0], [0.018, 0.5], [0.075, 0]], "bandpass", [[0, 1700], [0.075, 4200]], 0.9);
  breath(b, [[0.05, 0], [0.054, 0.45], [0.07, 0]], "highpass", 2600, 0.7);
  strike(b, 0.052, 0.35, { freq: b.vary(440, 0.06), ratios: [1, 2.2], ring: 0.035, secs: 0.06, hard: 0.2 });
};

/** Into a side: the slide, the breech, and the horn's own note, which goes F, A, C as the side fills. */
const load =
  (n: 0 | 1 | 2): Draw =>
  (b) => {
    const out = b.gain(1);
    out.connect(b.room("yard", 0.16));
    breath(b, [[0, 0], [0.05, 0.3], [0.1, 0]], "bandpass", [[0, 900], [0.1, 420]], 1.2, out);
    thud(b, 0.1, 150, 62, 0.16, 0.8, out);
    strike(b, 0.1, 0.55, { freq: b.vary(196, 0.04), ratios: PLATE, ring: 0.22, secs: 0.3, hard: 0.5 }, out);
    strike(b, 0.19, 0.3, { freq: b.vary(520, 0.04), ratios: PLATE, ring: 0.1, secs: 0.15, hard: 0.6 }, out);
    pip(b, 0.2, 0.15, [[65], [69], [72]][n]!, 0.34, 0.08, out);
  };

/** To the wheel: spokes past a pawl, slower and slower. */
const wheel: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("yard", 0.2));
  const peg = struck(b, { freq: 294, ratios: [1, 2.1, 3.4, 5.1], ring: 0.09, secs: 0.14, hard: 0.36 });
  let t = 0;
  for (let i = 0; i < 11; i++) {
    b.play(peg, t, b.gain(0.65 * mix(1, 0.4, i / 11) * b.between(0.85, 1), out), mix(1.18, 0.86, i / 11));
    t += 0.028 * 1.19 ** i;
  }
  creak(b, 0.08, 0.5, 300, 0.16, out);
  breath(b, [[0, 0], [0.12, 0.12], [0.5, 0]], "bandpass", 900, 0.8, out);
};

/** Undo is reverse gear, and says so the way a truck does. */
const undo: Draw = (b) => {
  for (const at of [0.03, 0.2]) {
    const g = b.gain(0);
    line(g.gain, [[at, 0], [at + 0.008, 0.6], [at + 0.085, 0.55], [at + 0.105, 0]]);
    b.osc("triangle", hz(81), at, at + 0.11, b.filter("lowpass", 2400, 0.7, g));
  }
  breath(b, [[0, 0], [0.26, 0.2], [0.29, 0]], "bandpass", [[0, 2600], [0.29, 700]], 1);
};

/** The light goes green: a relay, a lamp warming up, and two notes that lean forward. */
const green: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("yard", 0.3));
  strike(b, 0, 0.7, { freq: 220, ratios: PLATE, ring: 0.12, secs: 0.2, hard: 0.6 }, out);
  thud(b, 0, 140, 65, 0.12, 0.6, out);
  for (const [at, n, l] of [[0.09, 72, 0.4], [0.21, 77, 0.55]] as const) strike(b, at, l, { freq: hz(n), ratios: [1, 4, 10], ring: 1.1, secs: 1, hard: 0.12 }, out);
  const lamp = b.gain(0, b.filter("lowpass", 700, 0.7, out));
  line(lamp.gain, [[0.02, 0], [0.18, 0.09], [0.9, 0]]);
  b.osc("sawtooth", hz(41), 0.02, 0.92, lamp);
};

/** Ka-THUNK, on a clipboard. */
const stamp =
  (heavy: boolean): Draw =>
  (b) => {
    const out = b.gain(1, b.strain(1.5));
    out.connect(b.room("yard", heavy ? 0.45 : 0.22));
    strike(b, 0, 0.32, { freq: 900, ratios: [1, 1.8, 2.9], ring: 0.03, secs: 0.05, hard: 0.6 }, out);
    const at = 0.085;
    thud(b, at, heavy ? 150 : 185, heavy ? 48 : 72, heavy ? 0.38 : 0.2, 1.2, out);
    strike(b, at, 0.75, { freq: heavy ? 165 : 230, ratios: [1, 1.62, 2.35, 3.3], ring: 0.09, secs: 0.14, hard: 0.35 }, out);
    breath(b, [[at, 0], [at + 0.003, 0.7], [at + 0.05, 0]], "lowpass", 2600, 0.7, out);
    // The clip on the clipboard; and, for an item done, the examiner's small bell, which she didn't mean to press.
    strike(b, at + 0.05, 0.13, { freq: 2300, ratios: CAP, ring: 0.12, secs: 0.16, hard: 0.7 }, out);
    if (!heavy) for (const [i, n] of [84, 89].entries()) strike(b, at + 0.16 + i * 0.09, 0.2, { freq: hz(n), ratios: [1, 2.76, 5.4], ring: 0.9, secs: 0.8, hard: 0.25 }, out);
  };

const coins =
  (many: number, from = 0.005, loud = 1): Draw =>
  (b) => {
    const out = b.gain(loud);
    out.connect(b.room("tiles", 0.1));
    let t = from;
    for (let i = 0; i < many; i++) {
      const f = b.pick([hz(101), hz(105), hz(108), hz(110)]) * b.between(0.985, 1.015);
      const l = b.between(0.45, 0.9);
      strike(b, t, l * 0.5, { freq: f, ratios: [1, 1.58, 2.33, 2.9], ring: 0.4, secs: 0.45, hard: 0.55 }, out);
      strike(b, t, l * 0.45, { freq: b.vary(870, 0.05), ratios: CAP, ring: 0.12, secs: 0.16, hard: 0.4 }, out);
      if (b.rng() < 0.6) strike(b, t + b.between(0.045, 0.08), l * 0.2, { freq: f * 1.01, ratios: [1, 1.58, 2.33], ring: 0.25, secs: 0.3, hard: 0.5 }, out);
      t += b.between(0.05, 0.13);
    }
  };

/** The garage: the gun, the hammer, and she tries the horn. */
const repair: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("tiles", 0.2));
  for (const [at, secs] of [[0, 0.3], [0.4, 0.42]] as const) {
    const g = b.gain(0, out);
    const pts: [number, number][] = [[at, 0]];
    for (let t = 0; t < secs; t += 1 / 27) pts.push([at + t + 0.004, 0.5], [at + t + 0.026, 0.14]);
    line(g.gain, [...pts, [at + secs + 0.03, 0]]);
    const f = b.filter("bandpass", 1300, 0.7, g);
    const o = b.osc("sawtooth", 130, at, at + secs + 0.04, f);
    line(o.frequency, [[at, 90], [at + 0.08, 150], [at + secs, 128]]);
    b.noise(at, at + secs + 0.04, b.gain(0.5, f));
  }
  for (const at of [1.02, 1.2, 1.38]) strike(b, at, at > 1.3 ? 0.7 : 0.5, { freq: b.vary(622, 0.02), ratios: BAR, ring: 0.5, secs: 0.6, hard: 0.7 }, out);
  pip(b, 1.75, 0.1, [77, 81], 0.4, 0.05, out);
};

/** A road flare catches. */
const flare: Draw = (b) => {
  breath(b, [[0, 0], [0.05, 0.9], [0.2, 0.35], [0.9, 0]], "bandpass", [[0, 500], [0.08, 2600], [0.9, 900]], 0.6);
  breath(b, [[0, 0], [0.06, 0.8], [0.5, 0]], "lowpass", 240, 0.8);
  for (let i = 0; i < 14; i++) strike(b, 0.12 + b.rng() * 0.75, b.between(0.05, 0.2), { freq: b.between(1200, 3000), ratios: [1, 1.7], ring: 0.012, secs: 0.03, hard: 1 });
};

/** A traffic cone goes over: hollow, and a bit rude. */
const cone: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("yard", 0.25));
  for (const [at, l, f] of [[0, 0.9, 262], [0.17, 0.45, 311], [0.29, 0.28, 290]] as const) strike(b, at, l, { freq: b.vary(f, 0.05), ratios: [1, 2.02, 3.1], ring: 0.1, secs: 0.16, hard: 0.12 }, out);
  thud(b, 0, 210, 90, 0.12, 0.5, out);
};

/** The tow rope: thrown, caught, tight. */
const tow: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("yard", 0.3));
  breath(b, [[0, 0], [0.16, 0.35], [0.24, 0]], "bandpass", [[0, 500], [0.24, 1500]], 1.4, out);
  strike(b, 0.25, 0.6, { freq: 415, ratios: PLATE, ring: 0.3, secs: 0.4, hard: 0.7 }, out);
  creak(b, 0.3, 0.6, 250, 0.4, out);
  const g = b.gain(0, out);
  line(g.gain, [[0.62, 0], [0.63, 0.6], [1.25, 0]]);
  const o = b.osc("triangle", hz(41), 0.62, 1.26, g);
  line(o.detune, [[0.62, 260], [0.72, 0], [1.25, -60]]);
};

/** A press on anything that is only a button. */
const press: Draw = (b) => {
  strike(b, 0, 0.7, { freq: 523, ratios: [1, 2.3, 3.9], ring: 0.05, secs: 0.08, hard: 0.3 });
  strike(b, 0.028, 0.3, { freq: 700, ratios: [1, 2.3], ring: 0.03, secs: 0.05, hard: 0.4 });
};

/** Not there: a horn with a hand over it. */
const no: Draw = (b) => pip(b, 0, 0.07, [53, 54], 0.8, 0.35, b.filter("lowpass", 620, 0.7));

/** The way is clear. The small horns say the first half of the oldest joke there is, and the big ones the rest. */
const won: Draw = (b, take) => {
  const out = b.gain(0.6, b.strain(1.5));
  out.connect(b.room("street", 0.3));
  const beat = 0.21;
  const first = [[0, 77], [1, 72], [1.5, 72], [2, 74], [3, 72]] as const;
  const start = take % 2 === 1 ? 0 : 5 * beat;
  if (start > 0) for (const [t, n] of first) pip(b, 0.01 + t * beat, t === 1 || t === 1.5 ? 0.07 : 0.13, [n], 0.6, 0.1, out);
  const reed = wave(b.ctx, 36, REED, b.rng);
  for (const [t, notes, long] of [[0, [64, 60, 48, 36], 0.12], [1, [65, 69, 60, 53, 41, 29], 0.5]] as const) {
    const at = 0.01 + start + t * beat;
    for (const [i, note] of notes.entries()) {
      const big = Math.min(1, (72 - note) / 40);
      blow(b, { at: at + i * 0.012, off: at + long, note, big, loud: 0.9 }, mouth(b, big, out), reed);
    }
    gun(b, at, 0.8, 0.6, out);
  }
  // A fight won is paid at once.
  coins(6, 0.01 + start + beat + 0.62, 0.5)(b, take);
};

/** You are towed: the horn sags, and a tow truck comes backwards for you. */
const lost: Draw = (b) => {
  const out = b.gain(1);
  out.connect(b.room("street", 0.35));
  const reed = wave(b.ctx, 30, REED, b.rng);
  const pipe = mouth(b, 0.6, b.gain(0.9, out));
  for (const note of [53, 57, 41]) blow(b, { at: 0, off: 1.9, note, big: 0.6, loud: 0.8, bend: [[0, -200], [0.1, 0], [0.6, -20], [1.2, -320], [2.1, -1700]] }, pipe, reed);
  for (let i = 0; i < 4; i++) {
    const at = 2.05 + i * 0.42;
    const g = b.gain(0, out);
    line(g.gain, [[at, 0], [at + 0.01, 0.16 + i * 0.03], [at + 0.2, 0.15 + i * 0.03], [at + 0.22, 0]]);
    b.osc("triangle", hz(81), at, at + 0.23, g);
  }
  strike(b, 3.75, 0.5, { freq: 175, ratios: PLATE, ring: 0.5, secs: 0.7, hard: 0.6 }, out);
};

export const ROAD = {
  "way.short": { bus: "effects", takes: 2, ms: 2300, level: -11, draw: way(2.3) },
  "way.long": { bus: "effects", takes: 2, ms: 4200, level: -11, draw: way(4.2) },
  "turn.soft": { bus: "effects", takes: 3, ms: 1500, level: -12, draw: turn(0) },
  "turn.hard": { bus: "effects", takes: 3, ms: 2300, level: -8, draw: turn(1) },
  brakes: { bus: "effects", takes: 2, ms: 1900, level: -10, draw: brakes },
  "hit.1": { bus: "effects", takes: 4, ms: 900, level: -9, draw: hit(0) },
  "hit.2": { bus: "effects", takes: 4, ms: 1500, level: -6, draw: hit(1) },
  "hit.3": { bus: "effects", takes: 3, ms: 2500, level: -3, draw: hit(2) },
  "hurt.1": { bus: "effects", takes: 3, ms: 900, level: -8, draw: hurt(0) },
  "hurt.2": { bus: "effects", takes: 3, ms: 1500, level: -5, draw: hurt(1) },
  "hurt.3": { bus: "effects", takes: 2, ms: 2300, level: -2, draw: hurt(2) },
  "bumper.holds": { bus: "effects", takes: 3, ms: 1100, level: -8, draw: bumperHolds },
  "bumper.falls": { bus: "effects", takes: 2, ms: 3000, level: -7, draw: bumperFalls },
  scrape: { bus: "effects", takes: 3, ms: 1900, level: -8, draw: scrape },
  crash: { bus: "effects", takes: 3, ms: 3300, level: -2, draw: crash },
  wreck: { bus: "effects", takes: 3, ms: 4200, level: -3, draw: wreck },
  flare: { bus: "effects", takes: 2, ms: 1000, level: -11, draw: flare },
  cone: { bus: "effects", takes: 3, ms: 600, level: -10, draw: cone },
  tow: { bus: "effects", takes: 2, ms: 1500, level: -9, draw: tow },
  "load.1": { bus: "effects", takes: 2, ms: 700, level: -10, draw: load(0) },
  "load.2": { bus: "effects", takes: 2, ms: 700, level: -10, draw: load(1) },
  "load.3": { bus: "effects", takes: 2, ms: 700, level: -10, draw: load(2) },
  wheel: { bus: "effects", takes: 2, ms: 900, level: -9, draw: wheel },
  card: { bus: "ui", takes: 4, ms: 130, level: -6, draw: card },
  press: { bus: "ui", takes: 2, ms: 130, level: -6, draw: press },
  no: { bus: "ui", takes: 2, ms: 260, level: -9, draw: no },
  signal: { bus: "ui", takes: 2, ms: 160, level: -4, draw: signal },
  undo: { bus: "ui", takes: 1, ms: 380, level: -13, draw: undo },
  green: { bus: "ui", takes: 1, ms: 1300, level: 0, draw: green },
  stamp: { bus: "effects", takes: 2, ms: 1200, level: -6, draw: stamp(false) },
  "stamp.fail": { bus: "effects", takes: 2, ms: 1100, level: -3, draw: stamp(true) },
  "coins.few": { bus: "ui", takes: 3, ms: 800, level: -2, draw: coins(3) },
  "coins.many": { bus: "ui", takes: 2, ms: 1700, level: 0, draw: coins(11) },
  repair: { bus: "effects", takes: 1, ms: 2300, level: -8, draw: repair },
  won: { bus: "effects", takes: 2, ms: 3400, level: -3, draw: won },
  lost: { bus: "effects", takes: 1, ms: 4800, level: -4, draw: lost },
} as const satisfies Record<string, Drawn>;

/** One sound of the road, with its tail let go in its own time. */
export function road(ctx: BaseAudioContext, id: keyof typeof ROAD, seed: number, take: number): void {
  const d: Drawn = ROAD[id];
  d.draw(new Bench(ctx, seed, away(ctx, d.ms, 0.6)), take);
}
