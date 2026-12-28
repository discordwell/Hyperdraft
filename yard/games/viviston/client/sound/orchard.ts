// The Orchard, one of the last ships of the second act (asked for so, 2026-12-23): wood of glass, that bears. A fruit of it has one clear note, by what is in it, and that note is all
// one has to know: heard as it is ripe, heard under her fingers as a hand of hers picks it, and heard a fourth lower as the ship has it for itself. The notes are three of her own song,
// A, E and D, with no third between them, so that they are in tune with whatever is hummed under them. Which fruit it is, and when, the board says (`sound.orchard`, mouth.ts).

import type { Drawn } from "./flesh.ts";
import { grains, gust, hit, inside, stretch, strike, thud, wet } from "./flesh.ts";
import type { Bench, Points } from "./kit.ts";
import { BAR, hz, line, mix } from "./kit.ts";
import { finger, trembles } from "./bites.ts";
import { near, sings, tock } from "./them.ts";

/** How long after its bough begins to bend a fruit hangs still; how long after a hand reaches for it its stem snaps; and how long after the ship draws it in it is crushed. s */
export const HANGS = 0.36, PICKED = 0.13, EATEN = 0.3;

/** What a hollow glass answers with. */
const GLASS = [1, 2.32, 4.25] as const;
/** One note of glass, touched and let ring. */
const rings = (b: Bench, at: number, freq: number, loud: number, ring: number, out: AudioNode): void => strike(b, at, loud, { freq, ratios: GLASS, ring, secs: ring * 1.5, hard: 0.12 }, out);
/** A bough that takes a weight: it gives in small slips, more and more slowly, and hums while it is bent. */
function bends(b: Bench, from: number, until: number, freq: Points, loud: number, out: AudioNode): void {
  const long = until - from;
  stretch(b, from, long, freq, [[0, 60], [long * 0.5, 34], [long, 9]], loud, out);
  sings(b, freq.map(([t, f]) => [from + t, f * 1.5] as const), [[from, 0], [from + long * 0.3, 0.16 * loud], [until, 0]], out);
}
/** All its leaves touch one another, from the trunk to the tips. */
function leaves(b: Bench, from: number, until: number, n: number, loud: number, out: AudioNode): void {
  for (let i = 0; i < n; i++) {
    const x = i / n, at = mix(from, until, x ** 0.8) + b.between(0, 0.05);
    rings(b, at, mix(620, 1500, b.rng()) * (1 + 0.25 * x), loud * b.between(0.3, 1) * Math.sin(Math.PI * mix(0.12, 1, x)), 0.22, out);
  }
}

export const ORCHARD = {
  /** It is there, and comes to rest: a bough as long as a street gives under what hangs on it, knocks once in its socket, and all its leaves go on for a while after it has stopped. What hangs on it says so itself, after this. */
  "orchard.comes": {
    bus: "effects", takes: 1, ms: 3400, level: -6,
    draw: (b, _take, out) => {
      const g = near(b, 0.42, out);
      bends(b, 0, 1.05, [[0, 214], [0.7, 158], [1.05, 128]], 1, g);
      gust(b, [[0, 0], [0.75, 0.32], [1.3, 0]], "lowpass", [[0, 120], [0.8, 300], [1.3, 130]], 0.7, g);
      thud(b, 0.98, 98, 44, 0.4, 0.8, g);
      tock(b, 0.985, 147, 0.9, g); tock(b, 1.12, 110, 0.5, g);
      leaves(b, 1.02, 2.5, 26, 0.34, g);
      // And back a little, as whatever hangs does.
      bends(b, 1.35, 2.1, [[0, 128], [0.75, 141]], 0.4, g);
    },
  },
  /** One of its boughs bends under what has become ripe on it. The note comes as it hangs still, 0.36 s later (`HANGS`). */
  "bough.bends": {
    bus: "effects", takes: 3, ms: 900, level: -13,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out), f = [196, 175, 220][take]!;
      bends(b, 0, 0.44, [[0, f], [0.44, f * 0.76]], 0.9, g);
      tock(b, HANGS - 0.02, f * 0.75, 0.4, g);
      leaves(b, HANGS, 0.75, 5, 0.16, g);
    },
  },
  /** What is in it, by its note. A container: low, and as hollow as one. */
  "fruit.box": {
    bus: "effects", takes: 2, ms: 1500, level: -6,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), f = hz(57);
      rings(b, 0, f, 1, 0.85, g);
      strike(b, 0.002, 0.3, { freq: f / 2, ratios: [1, 2, 3.98], ring: 0.4, secs: 0.6, hard: 0.05 }, g);
      thud(b, 0, f, f / 2, 0.16, 0.4, g);
      rings(b, [0.3, 0.37][take]!, f, 0.24, 0.6, g);
    },
  },
  /** Strength for a hand: in the middle, and held: it is stopped as a hand stops a glass. */
  "fruit.fist": {
    bus: "effects", takes: 2, ms: 900, level: -6,
    draw: (b, take, out) => {
      const g = near(b, 0.22, out), f = hz(64), held = b.gain(1, g), stop = [0.3, 0.36][take]!;
      line(held.gain, [[0, 1], [stop, 1], [stop + 0.03, 0.12], [0.8, 0]]);
      rings(b, 0, f, 1, 0.8, held);
      stretch(b, 0.03, stop - 0.02, [[0, f / 2], [stop - 0.02, f * 0.72]], [[0, 26], [stop - 0.02, 120]], 0.34, g);
      thud(b, stop, 118, 62, 0.13, 0.5, g);
    },
  },
  /** Blood: high, and it runs up into its note, as a drop does that falls into more of it; and there is one more. */
  "fruit.drop": {
    bus: "effects", takes: 2, ms: 1300, level: -6.5,
    draw: (b, take, out) => {
      const g = near(b, 0.34, out), f = hz(74);
      for (const [at, l] of [[0, 1], [[0.24, 0.31][take]!, 0.34]] as const) {
        const d = b.gain(0, g);
        line(d.gain, [[at, 0], [at + 0.006, 0.5 * l], [at + 0.07, 0.3 * l], [at + 0.24, 0]]);
        line(b.osc("sine", f * 0.7, at, at + 0.25, d).frequency, [[at, f * 0.7], [at + 0.05, f], [at + 0.25, f]]);
        rings(b, at + 0.045, f, 0.8 * l, 0.6, g);
      }
      wet(b, 0, 0.12, 380, 900, 0.3, g);
    },
  },
  /** A hand of hers picks it: fingers round something smooth, a stem of glass that snaps, and the bough goes back up without it. */
  "fruit.picks": {
    bus: "effects", takes: 3, ms: 850, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.18, out), at = PICKED, f = [1, 0.92, 1.08][take]!;
      finger(b, 0.004, 128 * f, 0.8, g); finger(b, 0.045 + take * 0.008, 112 * f, 0.6, g);
      stretch(b, 0.02, at - 0.02, [[0, 240 * f], [at - 0.02, 420 * f]], [[0, 50], [at - 0.02, 170]], 0.45, g);
      strike(b, at, 0.9, { freq: 880 * f, ratios: BAR.slice(0, 2), ring: 0.03, secs: 0.06, hard: 0.5 }, g);
      thud(b, at, 176 * f, 98, 0.09, 0.7, g);
      // Up it goes, and past its place, and back.
      sings(b, [[at + 0.02, 160 * f], [at + 0.2, 268 * f], [at + 0.36, 236 * f], [at + 0.52, 246 * f]], [[at + 0.02, 0], [at + 0.06, 0.3], [at + 0.3, 0.16], [at + 0.52, 0]], g);
      leaves(b, at + 0.05, at + 0.5, 7, 0.24, g);
    },
  },
  /** Nobody did, and the ship has it: the bough draws it in, it is crushed in there, and goes down into the wood, which is a little larger for it. Its note comes with the crushing (`EATEN`). */
  "fruit.eaten": {
    bus: "effects", takes: 2, ms: 1500, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.34, out), at = EATEN, f = 1 - take * 0.07;
      bends(b, 0, at, [[0, 150 * f], [at, 226 * f]], 0.7, g);
      thud(b, at, 116 * f, 46, 0.24, 0.9, g);
      grains(b, at, at + 0.26, 16, 420, 1300, 0.6, g, 1.5, 0.02);
      wet(b, at + 0.02, at + 0.34, 240, 720, 0.7, g);
      // It goes down.
      for (const [i, t] of [0.34, 0.5, 0.7].entries()) thud(b, at + t, (92 - i * 13) * f, (56 - i * 8) * f, 0.2, 0.62 - i * 0.12, g);
      trembles(b, [[at + 0.3, 0], [at + 0.75, 0.5], [1.4, 0]], 58 * f, g);
    },
  },
  /** Half of it is gone, and it bears as a tree does that dies: everything in it runs out into the boughs, all of them bend at once, and none of them stops. The notes come one after another over it. */
  "orchard.bears": {
    bus: "effects", takes: 1, ms: 2900, level: -4,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(1.5, g);
      thud(b, 0, 84, 36, 0.5, 0.9, hard);
      tock(b, 0.004, 118, 0.9, hard);
      trembles(b, [[0, 0], [0.4, 0.7], [1.2, 0.5], [2.4, 0]], 49, g);
      for (const [i, from] of [0.1, 0.24, 0.42].entries()) bends(b, from, from + 0.7 + i * 0.2, [[0, 236 - i * 34], [0.7 + i * 0.2, 130 - i * 17]], 0.85, g);
      gust(b, [[0, 0], [0.6, 0.5], [2.2, 0]], "bandpass", [[0, 180], [0.7, 520], [2.2, 200]], 0.8, g);
      leaves(b, 0.35, 2.4, 30, 0.3, g);
    },
  },
  /** It is broken: a crack runs through it from the root to the tips, faster and faster; for a moment nothing; then all the glass there was in it comes down through itself, for a long time, and water drips. */
  "orchard.breaks": {
    bus: "effects", takes: 1, ms: 4200, level: 1.5,
    draw: (b, _take, out) => {
      const g = b.gain(1, out), run = near(b, 0.36, g), hard = b.strain(2, run), open = 0.52;
      thud(b, 0, 168, 42, 0.4, 1.1, hard);
      tock(b, 0.003, 104, 1.2, hard);
      for (let i = 0; i < 11; i++) tock(b, open * (1 - (1 - i / 11) ** 1.8) + b.between(0, 0.012), 130 * 1.2 ** i * b.between(0.94, 1.06), 0.62 + 0.03 * i, hard);
      stretch(b, 0.02, open - 0.04, [[0, 140], [open - 0.04, 520]], [[0, 40], [open - 0.04, 210]], 0.7, run);
      // It parts.
      thud(b, open, 132, 30, 0.7, 1.4, hard);
      for (const [i, f] of [87, 124, 171, 233].entries()) tock(b, open + i * 0.006, f, 1.1 - i * 0.15, hard);
      gust(b, [[open, 0], [open + 0.004, 1], [open + 0.09, 0.4], [open + 0.3, 0]], "lowpass", [[open, 2200], [open + 0.3, 300]], 0.6, hard);
      // And comes down.
      const falls = near(b, 0.5, out);
      sings(b, [[open + 0.1, 440], [open + 0.9, 370], [3.2, 220]], [[open + 0.1, 0], [open + 0.3, 0.3], [open + 1.2, 0.2], [3.2, 0]], falls);
      for (let i = 0; i < 54; i++) { const x = b.rng() ** 1.4; rings(b, open + 0.12 + 2.5 * x, mix(1650, 420, x) * b.between(0.7, 1.3), 0.62 * b.between(0.3, 1) * (1 - 0.72 * x), 0.2 + 0.3 * x, falls); }
      grains(b, open + 0.1, open + 1.9, 40, 360, 1400, 0.6, falls, 1.6, 0.02);
      for (const [i, t] of [0.62, 1.15, 1.7].entries()) thud(b, t + 0.25, 96 - i * 14, 40, 0.36, 0.72 - i * 0.16, falls);
      for (const [at, n] of [[2.7, 81], [3.12, 76], [3.72, 74]] as const) hit(b, "drip", n, at, 0.4, falls);
      gust(b, [[open + 0.3, 0], [open + 0.8, 0.3], [3.9, 0]], "lowpass", [[open, 240], [3.9, 90]], 0.7, inside(b, 0.5, falls));
    },
  },
} as const satisfies Record<string, Drawn>;
