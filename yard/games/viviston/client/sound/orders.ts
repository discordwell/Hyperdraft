// The Orders: clockwork and manners. Everything of theirs is dry, exact and the same each time, and it is very sorry
// to trouble you. And the small sounds of the page, which belong to nobody.

import type { Drawn } from "./flesh.ts";
import { gust, people, strike, thud } from "./flesh.ts";
import type { Bench, Points } from "./kit.ts";
import { PLATE, fall, hz, line, struck } from "./kit.ts";

/** One click, black. `f` is all that ever differs. */
function click(b: Bench, at: number, f: number, loud: number, to: AudioNode): void {
  b.play(struck(b, { freq: f, ratios: [1, 1.72, 2.9], ring: 0.03, secs: 0.06, hard: 0.72 }), at, b.gain(loud, to));
}
/** Glass and good silver: a note with nothing rough in it. */
function silver(b: Bench, at: number, f: number, loud: number, secs: number, to: AudioNode): void {
  for (const [r, l, s] of [[1, 1, 1], [1.004, 0.4, 0.9], [2.71, 0.2, 0.4], [5.2, 0.05, 0.16]] as const) {
    const g = b.gain(0, to);
    line(g.gain, [[at, 0], [at + 0.003, loud * l]]);
    g.gain.setTargetAtTime(0, at + 0.003, (secs * s) / 5);
    b.osc("sine", f * r, at, at + secs, g);
  }
}
/** A reed of theirs: on, the same, and off. */
function reed(b: Bench, f: number, points: Points, top: number, to: AudioNode): void {
  const g = b.gain(0, to);
  line(g.gain, points);
  const low = b.filter("lowpass", top, 0.5, g);
  for (let k = 1; k <= 9; k++) b.osc("sine", f * k, points[0]![0], points.at(-1)![0] + 0.01, b.gain((k % 2 === 1 ? 1 : 0.4) / k ** 1.1, low));
}

const GUNS = [
  { body: 150, low: 62, secs: 0.16, top: 3600, tail: 0.5, ms: 1700, drive: 1.4 },
  { body: 128, low: 46, secs: 0.26, top: 3000, tail: 0.75, ms: 2500, drive: 1.8 },
  { body: 104, low: 34, secs: 0.42, top: 2400, tail: 1, ms: 3600, drive: 2.4 },
] as const;
/** One report, dry, and then the water has heard it too. */
const gun = (size: 0 | 1 | 2): Drawn => ({
  bus: "effects", takes: 3, ms: GUNS[size].ms, level: [-5, -2.5, 0][size]!,
  draw: (b, take, out) => {
    const how = GUNS[size];
    const v = 1 + (take - 1) * 0.05;
    const g = b.gain(1, out);
    const send = b.filter("highpass", 130, 0.6, b.room("water", how.tail * 0.8, b.filter("lowpass", 1500, 0.5, out)));
    g.connect(send);
    const hard = b.strain(how.drive, g);
    gust(b, [[0, 0], [0.0012, 1.5], [0.02, 0.7], [how.secs * 0.7, 0]], "lowpass", [[0, how.top], [how.secs, 420]], 0.6, hard);
    gust(b, [[0, 0], [0.0015, 0.8], [0.05, 0]], "bandpass", 1500 * v, 0.8, hard);
    thud(b, 0, how.body * v, how.low * v, how.secs * 1.6, 0.55, hard);
    gust(b, [[0.03, 0], [0.09, 0.07 * how.tail], [how.ms / 1000 - 0.3, 0]], "lowpass", [[0.03, 620], [1, 220]], 0.5, g);
    click(b, how.secs + 0.19, 760, 0.12, g);
  },
});

export const ORDERS = {
  /** Before they fire. One is given notice. */
  bell: {
    bus: "effects", takes: 2, ms: 2200, level: -9,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.room("office", 0.5, out));
      silver(b, 0.005, hz(86), 0.5, 2, g);
      silver(b, take === 0 ? 0.24 : 0.21, hz(81), 0.36, 1.9, g);
      click(b, 0, 1500, 0.08, g);
    },
  },
  /** Something is counted, and put in its place. */
  clicks: {
    bus: "effects", takes: 2, ms: 1000, level: -5,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.room("office", 0.35, out));
      const n = take === 0 ? 5 : 4;
      for (let i = 0; i < n; i++) click(b, i * 0.095, 1180, 0.6, g);
      click(b, n * 0.095, 620, 0.9, g);
      thud(b, n * 0.095, 130, 90, 0.05, 0.4, g);
    },
  },
  /** Two chords, as from a door held open. */
  chord: {
    bus: "effects", takes: 2, ms: 2500, level: -9,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.room("office", 0.5, out));
      const [one, two] = take === 0 ? ([[50, 57, 62, 64], [50, 57, 61, 64]] as const) : ([[43, 59, 62, 67], [50, 57, 62, 66]] as const);
      for (const n of one) reed(b, hz(n), [[0, 0], [0.05, 0.13], [0.62, 0.13], [0.7, 0]], 1500, g);
      for (const n of two) reed(b, hz(n), [[0.72, 0], [0.77, 0.12], [1.7, 0.12], [1.85, 0]], 1300, g);
      for (const at of [0, 0.72]) click(b, at, 900, 0.09, g);
    },
  },
  "gun.1": gun(0),
  "gun.2": gun(1),
  "gun.3": gun(2),
  /** Something lands on a hull of theirs, which rings, and holds. */
  dent: {
    bus: "effects", takes: 3, ms: 1300, level: -4,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.filter("highpass", 150, 0.6, b.room("water", 0.22, b.filter("lowpass", 1700, 0.5, out))));
      thud(b, 0, 190 - take * 12, 92, 0.16, 0.42, b.strain(1.5, g));
      gust(b, [[0, 0], [0.002, 0.8], [0.06, 0.2], [0.13, 0]], "bandpass", 900, 0.7, g);
      strike(b, 0.002, 1.5, { freq: [152, 134, 171][take]!, ratios: PLATE, ring: 0.8, secs: 1, hard: 0.5 }, g);
      // What was on the shelves.
      for (let i = 0; i < 4; i++) click(b, 0.13 + i * b.between(0.05, 0.11), b.between(700, 1300), 0.4 * 0.8 ** i, g);
    },
  },
  /** Held fast: the hull locks, the engine goes on trying for a while, and is told to stop. */
  caught: {
    bus: "effects", takes: 2, ms: 2900, level: -3,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.filter("highpass", 120, 0.6, b.room("water", 0.3, b.filter("lowpass", 1500, 0.5, out))));
      thud(b, 0, 124, 48, 0.3, 0.9, g);
      strike(b, 0.004, 0.75, { freq: 66 + take * 7, ratios: PLATE, ring: 1.3, secs: 1.5, hard: 0.24 }, g);
      strike(b, 0.21, 0.5, { freq: 91 + take * 7, ratios: PLATE, ring: 0.9, secs: 1.1, hard: 0.24 }, g);
      const turns: Points = [[0.25, 58], [0.95, 96 + take * 6], [1.3, 88], [1.95, 34]];
      const work = b.gain(0, g);
      line(work.gain, [[0.25, 0], [0.5, 0.5], [1.1, 0.8], [1.6, 0.6], [1.97, 0]]);
      const chop = b.gain(0.55, work);
      const beat = b.osc("sine", 9, 0.25, 1.98, b.into(0.45, chop.gain));
      line(beat.frequency, [[0.25, 9], [0.95, 17], [1.3, 14], [1.95, 3]]);
      for (const [f, q, l] of [[210, 1.4, 1], [560, 2.2, 0.6]] as const) {
        const o = b.osc("sawtooth", 58, 0.25, 1.98, b.filter("bandpass", f, q, b.gain(l, chop)));
        line(o.frequency, turns);
      }
      gust(b, [[0.3, 0], [1, 0.2], [1.9, 0]], "bandpass", [[0.3, 300], [1, 620], [1.9, 200]], 1.2, chop);
      click(b, 2.12, 760, 0.6, g);
      silver(b, 2.2, hz(74), 0.16, 0.6, g);
    },
  },
  /** A hull breaks: the crack, what it held up, the water coming in, and the clock in the wardroom running down. */
  hull: {
    bus: "effects", takes: 3, ms: 4600, level: 0,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.filter("highpass", 120, 0.6, b.room("water", 0.45, b.filter("lowpass", 1700, 0.5, out))));
      const hard = b.strain(2, g);
      thud(b, 0, 180, 40, 0.4, 1, hard);
      gust(b, [[0, 0], [0.002, 1], [0.05, 0.3], [0.2, 0]], "lowpass", 3400, 0.6, hard);
      for (const [i, at] of [0.03, 0.34, 0.52, 0.95].entries()) {
        strike(b, at + take * 0.03, 0.62 - i * 0.1, { freq: [58, 77, 49, 66][i]! * (1 + take * 0.06), ratios: PLATE, ring: 2.2, secs: 2.2, hard: 0.3 }, g);
        thud(b, at + take * 0.03, 110, 38, 0.36, 0.6, g);
      }
      // The keel gives.
      const bend = b.gain(0, g);
      line(bend.gain, [[0.5, 0], [0.9, 0.7], [1.7, 0.85], [2.3, 0]]);
      const f = b.filter("bandpass", 300, 1.6, bend);
      const o = b.osc("sawtooth", 82, 0.5, 2.3, f);
      line(o.frequency, [[0.5, 82], [1.3, 74], [2.3, 39]]);
      b.noise(0.5, 2.3, b.filter("lowpass", 24, 0.7, b.into(9, o.frequency)), 0.5);
      gust(b, [[0.7, 0], [1.5, 0.24], [2.4, 0.17], [4.2, 0]], "bandpass", [[0.7, 700], [2, 360], [4.2, 160]], 0.7, g);
      let t = 2.1;
      for (let i = 0; i < 7; i++) {
        click(b, t, i % 2 === 0 ? 1180 : 760, 0.3 * 0.86 ** i, g);
        t += 0.13 * 1.27 ** i;
      }
    },
  },
  /** The dreadnought: one note. It does not get louder and it does not stop; you do. */
  dreadnought: {
    bus: "effects", takes: 1, ms: 7000, level: -3,
    draw: (b, _take, out) => {
      const g = b.gain(0, out);
      line(g.gain, [[0, 0], [1.1, 1], [5, 1], [6.9, 0]]);
      for (const [r, l] of [[1, 1], [2, 0.62], [3, 0.36], [4, 0.13], [5, 0.1], [6, 0.035], [7, 0.03]] as const) b.osc("sine", 55 * r, 0, 7, b.gain(l * 0.5, g));
      gust(b, [[0, 0], [1.1, 0.04], [5, 0.04], [6.9, 0]], "lowpass", 160, 0.6, out);
    },
  },
} as const satisfies Record<string, Drawn>;

/** The city's half of the song, a note to a day: whoever wastes six of them has heard it go out. */
const OTHER = [81, 83, 81, 78, 76, 74] as const;

export const PAGE = {
  /** A card taken up: skin off skin. */
  take: {
    bus: "ui", takes: 3, ms: 220, level: -2,
    draw: (b, take, out) => {
      gust(b, [[0, 0], [0.02, 0.5], [0.09, 0]], "bandpass", [[0, 700 + take * 60], [0.09, 1500]], 1.2, out);
      const g = b.gain(0, out);
      line(g.gain, [[0.01, 0], [0.018, 0.34], [0.07, 0]]);
      fall(b.osc("sine", 250, 0.01, 0.08, g).frequency, 0.01, 250 + take * 18, 420, 0.03);
    },
  },
  /** And laid down. */
  lay: {
    bus: "ui", takes: 3, ms: 300, level: 0,
    draw: (b, take, out) => {
      thud(b, 0.004, 190 - take * 10, 88, 0.12, 0.9, out);
      gust(b, [[0, 0], [0.006, 0.6], [0.07, 0]], "bandpass", [[0, 1100], [0.07, 380]], 1, out);
    },
  },
  /** As if it had not been. */
  undo: {
    bus: "ui", takes: 1, ms: 420, level: -5,
    draw: (b, _take, out) => {
      gust(b, [[0, 0], [0.2, 0.4], [0.225, 0]], "bandpass", [[0, 380], [0.22, 1150]], 1.1, out);
      thud(b, 0.225, 150, 105, 0.09, 0.6, out);
    },
  },
  /** One light goes out: the glass is touched, it rings, and before it has finished it is stopped. */
  day: {
    bus: "effects", takes: 6, ms: 2300, level: -10,
    draw: (b, take, out) => {
      const g = b.gain(1, out);
      g.connect(b.room("water", 0.2, b.filter("lowpass", 1800, 0.5, out)));
      const lamp = b.gain(1, g);
      line(lamp.gain, [[0, 1], [0.86, 1], [0.94, 0]]);
      const f = hz(OTHER[take % 6]!);
      for (const [r, l, s] of [[1, 0.5, 3], [1.0022, 0.24, 2.6], [2.005, 0.1, 1.4], [2.76, 0.05, 0.7]] as const) {
        const v = b.gain(0, lamp);
        line(v.gain, [[0, 0], [0.012, l]]);
        v.gain.setTargetAtTime(0, 0.012, s / 4);
        const o = b.osc("sine", f * r, 0, 1.2, v);
        line(o.frequency, [[0, f * r], [0.76, f * r], [0.94, f * r * 0.95]]);
      }
      gust(b, [[0.84, 0], [0.92, 0.07], [1.2, 0]], "bandpass", [[0.84, 900], [1.2, 300]], 1.2, g);
    },
  },
  /** A choice made: two of them say so. */
  choice: {
    bus: "ui", takes: 2, ms: 1100, level: -2,
    draw: (b, take, out) => {
      thud(b, 0.004, 150, 80, 0.14, 0.7, out);
      people(b, 0.1, [[0, 57, 0.6], [0.6, take === 0 ? 62 : 64, 1.7]], 0.5, { unit: 0.3, singers: 5, loose: 0.02, low: 0.3, breath: 0.3, vowel: "mm" }, out);
    },
  },
  /** It can't be done, and nobody is cross. */
  no: {
    bus: "ui", takes: 1, ms: 300, level: -4,
    draw: (b, _take, out) => {
      for (const at of [0, 0.1]) thud(b, at + 0.004, 128, 84, 0.09, 0.8, out);
    },
  },
} as const satisfies Record<string, Drawn>;
