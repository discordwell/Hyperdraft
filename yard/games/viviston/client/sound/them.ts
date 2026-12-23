// Them. There is nothing out there to carry a sound: they are heard when something of theirs strikes her, and through the
// hand she has on them. Everybody has a shield, and a shield is heard in the bone: what is fast stops at it and slides
// off, what comes slowly goes through, and in a grip it lasts for a while and then dies.

import type { Drawn } from "./flesh.ts";
import { grains, gust, hit, inside, some, strike, stretch, thud } from "./flesh.ts";
import type { Bench, Points } from "./kit.ts";
import { BAR, line, mix } from "./kit.ts";

/**
 * A shield, felt: two low notes that nearly agree, and beat against each other. `beat` is by how many turns a second they
 * differ: the more it is made to hold, the faster; at nothing it has given way.
 */
function shield(b: Bench, note: Points, beat: Points, loud: Points, to: AudioNode): void {
  const from = note[0]![0], until = note.at(-1)![0];
  const g = b.gain(0, to);
  line(g.gain, loud);
  const by = (p: Points, t: number): number => {
    const i = p.findIndex(([x]) => x >= t);
    if (i <= 0) return p[i === 0 ? 0 : p.length - 1]![1];
    return mix(p[i - 1]![1], p[i]![1], (t - p[i - 1]![0]) / (p[i]![0] - p[i - 1]![0]));
  };
  const at = [...new Set([...note, ...beat].map(([t]) => t))].sort((p, q) => p - q);
  for (const [r, l] of [[1, 0.5], [2, 0.34], [3, 0.3], [5, 0.12]] as const)
    for (const side of [0, 1]) line(b.osc("sine", 90, from, until, b.gain(l, g)).frequency, at.map((t) => [t, by(note, t) * r + side * by(beat, t)] as const));
}

const SHOTS = [
  { body: 150, low: 62, secs: 0.16, ms: 1300, drive: 1.3, bits: 7 },
  { body: 128, low: 46, secs: 0.28, ms: 1800, drive: 1.7, bits: 14 },
  { body: 104, low: 36, secs: 0.44, ms: 2500, drive: 2.2, bits: 24 },
] as const;
/** Something of theirs strikes her: a weight, the bone it went into, and what came with it. */
const shot = (size: 0 | 1 | 2): Drawn => ({
  bus: "effects", takes: 3, ms: SHOTS[size].ms, level: [-5, -2.5, 0][size]!,
  draw: (b, take, out) => {
    const how = SHOTS[size], v = 1 + (take - 1) * 0.05;
    const g = b.gain(1, out);
    g.connect(inside(b, 0.24 + size * 0.06, out));
    const hard = b.strain(how.drive, g);
    gust(b, [[0, 0], [0.002, 1.1], [0.025, 0.4], [how.secs * 0.7, 0]], "lowpass", [[0, 2300], [how.secs, 300]], 0.6, hard);
    thud(b, 0, how.body * v, how.low * v, how.secs * 1.7, 0.8, hard);
    strike(b, 0.002, 0.45, { freq: (150 - size * 22) * v, ratios: BAR, ring: 0.2 + size * 0.12, secs: 0.4 + size * 0.2, hard: 0.22 }, g);
    grains(b, 0.05, how.ms / 1000 - 0.35, how.bits, 220, 900, 0.5, g, 1.8);
    // It is some way down before it has stopped.
    stretch(b, 0.1, how.secs * 1.6, [[0, 170], [how.secs * 1.6, 110]], [[0, 70], [how.secs * 1.6, 8]], 0.3, g);
  },
});

export const THEM = {
  "gun.1": shot(0),
  "gun.2": shot(1),
  "gun.3": shot(2),
  /** A hit that slides off a shield: it stiffens, it sings for a moment, and what struck it has gone by. */
  slides: {
    bus: "effects", takes: 3, ms: 1000, level: -7,
    draw: (b, take, out) => {
      const f = [118, 126, 110][take]!;
      shield(b, [[0, f], [0.05, f * 1.5], [0.32, f * 1.3], [0.95, f]], [[0, 4], [0.05, 34], [0.35, 21], [0.95, 5]], [[0, 0], [0.012, 0.9], [0.14, 0.55], [0.4, 0.2], [0.95, 0]], out);
      gust(b, [[0, 0], [0.02, 0.45], [0.16, 0.3], [0.36, 0]], "bandpass", [[0, 700], [0.08, 1500], [0.36, 520]], 1.3, out);
      thud(b, 0, 150, 96, 0.09, 0.35, out);
    },
  },
  /** A hand goes slowly through one: it is hard, and beats against the bones of the hand, slower and slower, and lets her in. */
  through: {
    bus: "effects", takes: 2, ms: 1700, level: -7,
    draw: (b, take, out) => {
      const f = 104 + take * 8;
      shield(b, [[0, f], [0.5, f * 1.12], [1.25, f * 0.94], [1.6, f * 0.9]], [[0, 15], [0.45, 11], [1.1, 3], [1.35, 0.4], [1.6, 0]], [[0, 0], [0.3, 0.62], [0.9, 0.8], [1.28, 0.6], [1.5, 0]], out);
      gust(b, [[0, 0], [0.5, 0.26], [1.2, 0.16], [1.5, 0]], "lowpass", [[0, 380], [1.5, 170]], 0.7, out);
      stretch(b, 0.1, 1.15, [[0, 160], [1.15, 225]], [[0, 12], [0.7, 48], [1.15, 14]], 0.26, out);
      thud(b, 1.3, 92, 54, 0.2, 0.5, out);
    },
  },
  /** One dies in the grip: it beats faster than it can, goes out, comes back lower, goes out, and there is only the hull under her hand. */
  dies: {
    bus: "effects", takes: 2, ms: 2300, level: -4,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      const f = 112 - take * 7;
      const loud: Points = [[0, 0], [0.12, 0.7], [0.72, 1], [0.76, 0.05], [0.86, 0.05], [0.9, 0.85], [1.12, 0.7], [1.15, 0], [1.3, 0], [1.34, 0.6], [1.46, 0.35], [1.9, 0]];
      shield(b, [[0, f], [0.72, f * 1.36], [0.9, f * 1.05], [1.12, f], [1.34, f * 0.72], [1.9, f * 0.46]], [[0, 7], [0.72, 31], [0.9, 23], [1.12, 26], [1.34, 13], [1.9, 2]], loud, b.strain(1.5, g));
      stretch(b, 0.05, 1.3, [[0, 170], [1.3, 300]], [[0, 30], [0.7, 110], [1.3, 60]], 0.34, g);
      thud(b, 1.36, 108, 44, 0.34, 1, g);
      strike(b, 1.364, 0.26, { freq: 122 + take * 10, ratios: BAR, ring: 0.3, secs: 0.45, hard: 0.2 }, g);
    },
  },
  /** They do something to her that is no blow: one of theirs takes hold, or a hand is put to sleep. */
  clicks: {
    bus: "effects", takes: 2, ms: 900, level: -7,
    draw: (b, take, out) => {
      thud(b, 0.01, 138, 80, 0.12, 0.7, out);
      grains(b, 0.02, 0.6, 14, 420, 1300, 0.6, out, 1.5, 0.02);
      stretch(b, 0.08, 0.5, [[0, 330], [0.5, 240 - take * 20]], [[0, 80], [0.5, 12]], 0.4, out);
    },
  },
  /** At arm's length they burn her: heat on the skin, without a beginning or an end to it. */
  burn: {
    bus: "effects", takes: 2, ms: 1000, level: -11,
    draw: (b, take, out) => {
      gust(b, [[0, 0], [0.25, 0.4], [0.5, 0.3], [0.95, 0]], "bandpass", [[0, 900], [0.3, 1700 + take * 200], [0.95, 800]], 0.9, out);
      grains(b, 0.1, 0.85, 22, 900, 2300, 0.3, out, 1, 0.012);
      gust(b, [[0, 0], [0.3, 0.2], [0.95, 0]], "lowpass", 210, 0.7, out);
    },
  },
  /** One of them comes alongside: nothing is heard of it, but there is a weight there now, and she leans away. */
  comes: {
    bus: "effects", takes: 2, ms: 2500, level: -8,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.5, out));
      const f = 44 - take * 4;
      const swell: Points = [[0, 0], [1, 0.8], [1.35, 1], [2.1, 0.25], [2.45, 0]];
      for (const [r, l] of [[1, 0.6], [2, 0.42], [3, 0.36], [4, 0.2], [6, 0.08]] as const) {
        const v = b.gain(0, g);
        line(v.gain, swell.map(([t, x]) => [t, x * l] as const));
        line(b.osc("sine", f * r, 0, 2.46, v).frequency, [[0, f * r * 0.94], [1.35, f * r], [2.45, f * r * 0.97]]);
      }
      gust(b, [[0, 0], [1.2, 0.34], [2.3, 0]], "lowpass", [[0, 120], [1.2, 330], [2.3, 130]], 0.7, g);
      stretch(b, 0.9, 1, [[0, 130], [1, 178]], [[0, 6], [0.5, 38], [1, 8]], 0.4, g);
    },
  },
  /** A blow lands on one she has a hand on, and it comes up her arm. */
  dent: {
    bus: "effects", takes: 3, ms: 1100, level: -5,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.18, out));
      thud(b, 0, 176 - take * 12, 74, 0.2, 0.9, b.strain(1.4, g));
      strike(b, 0.002, 0.6, { freq: [132, 118, 147][take]!, ratios: BAR, ring: 0.3, secs: 0.5, hard: 0.25 }, g);
      grains(b, 0.03, 0.75, 13, 240, 900, 0.6, g, 1.7);
    },
  },
  /** Held fast: it strains against her fingers, harder, slower, and stops. */
  caught: {
    bus: "effects", takes: 2, ms: 2600, level: -3,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.3, out));
      thud(b, 0, 124, 48, 0.3, 0.8, g);
      const turns: Points = [[0.1, 56], [0.85, 88 + take * 6], [1.25, 80], [1.85, 36]];
      const work = b.gain(0, g);
      line(work.gain, [[0.1, 0], [0.4, 0.5], [1, 0.85], [1.5, 0.6], [1.87, 0]]);
      const chop = b.gain(0.55, work);
      line(b.osc("sine", 8, 0.1, 1.88, b.into(0.45, chop.gain)).frequency, [[0.1, 8], [0.85, 15], [1.25, 11], [1.85, 2.5]]);
      for (const [f, q, l] of [[190, 1.3, 1], [470, 2, 0.5]] as const) line(b.osc("sawtooth", 56, 0.1, 1.88, b.filter("bandpass", f, q, b.gain(l, chop))).frequency, turns);
      stretch(b, 0.1, 1.75, [[0, 160], [1.1, 290], [1.75, 240]], [[0, 24], [0.9, 105], [1.4, 60], [1.75, 6]], 0.5, g);
      // And there it is: a weight in the hand, and nothing else.
      thud(b, 1.92, 92, 40, 0.42, 1, g);
      strike(b, 1.925, 0.24, { freq: 104 + take * 9, ratios: BAR, ring: 0.3, secs: 0.5, hard: 0.16 }, g);
    },
  },
  /** One breaks in her hands: the crack goes up both arms, what it held up lets go, and then it only weighs. */
  hull: {
    bus: "effects", takes: 3, ms: 4000, level: 0,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.4, out));
      const hard = b.strain(2, g);
      thud(b, 0, 180, 40, 0.42, 1, hard);
      gust(b, [[0, 0], [0.003, 0.9], [0.05, 0.3], [0.2, 0]], "lowpass", [[0, 2600], [0.2, 420]], 0.6, hard);
      for (const [i, at] of [0.05, 0.36, 0.56, 1].entries()) {
        const t = at + take * 0.03;
        strike(b, t, 0.6 - i * 0.1, { freq: [92, 121, 78, 104][i]! * (1 + take * 0.06), ratios: BAR, ring: 0.7, secs: 0.9, hard: 0.24 }, g);
        thud(b, t, 110, 38, 0.36, 0.6, g);
      }
      const bend = b.gain(0, g);
      line(bend.gain, [[0.5, 0], [0.9, 0.55], [1.7, 0.65], [2.3, 0]]);
      const o = b.osc("sawtooth", 82, 0.5, 2.3, b.filter("bandpass", 260, 1.4, bend));
      line(o.frequency, [[0.5, 78], [1.3, 70], [2.3, 40]]);
      b.noise(0.5, 2.3, b.filter("lowpass", 24, 0.7, b.into(9, o.frequency)), 0.5);
      grains(b, 0.1, 3.4, 60, 200, 1100, 0.7, g, 2.3);
      gust(b, [[0.4, 0], [1.2, 0.22], [2.2, 0.14], [3.7, 0]], "lowpass", [[0.4, 420], [3.7, 130]], 0.7, g);
      hit(b, "slab", 31 - take * 2, 1.2, 0.5, g);
    },
  },
  /** The last of them is met: all of her stops humming, one after another, and there is a low note left that is not hers. */
  dreadnought: {
    bus: "effects", takes: 1, ms: 6600, level: -3,
    draw: (b, _take, out) => {
      const g = b.gain(1, out);
      g.connect(inside(b, 0.4, out));
      for (const [n, long, l] of [[62, 1.1, 0.42], [57, 1.7, 0.42], [50, 2.3, 0.4], [57, 2.8, 0.3]] as const) some(b, 0.5, [[0, n, long]], l, { unit: 1, vowel: "oo", singers: 5, loose: 0.1, low: 0, breath: 0.8 }, g);
      const v = b.gain(0, g);
      line(v.gain, [[1.2, 0], [3.2, 0.9], [5.2, 1], [6.5, 0]]);
      for (const [r, l] of [[1, 1], [2, 0.7], [3, 0.62], [4, 0.4], [6, 0.2], [5, 0.06]] as const) for (const off of [0, 0.35]) b.osc("sine", 55 * r + off, 1.2, 6.55, b.gain(l * 0.3, v));
    },
  },
} as const satisfies Record<string, Drawn>;
