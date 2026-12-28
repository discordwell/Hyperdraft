// The Glasshouse, one of the last ships of the second act (asked for so, 2026-12-23): nine panes, and each of them breaks in one blow or not at all. So there are two sounds, and one
// knows with the first of them which it was: glass that creaks and holds, or glass that goes. The fewer panes are left, the more of the garden behind them is heard, and the lower they go.

import { cracks } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, hit, inside, stretch, strike, thud, wet } from "./flesh.ts";
import type { Bench } from "./kit.ts";
import { BAR, line, mix } from "./kit.ts";
import { near, sings, skin, tock } from "./them.ts";

/** A pane as large as a house: two notes that are nearly one, and a third high over them. */
const PANE = [1, 1.06, 2.71, 4.4] as const;
const pane = (b: Bench, at: number, freq: number, loud: number, ring: number, out: AudioNode): void => strike(b, at, loud, { freq, ratios: PANE, ring, secs: ring * 1.5, hard: 0.16 }, out);
/** Shards, large ones first, over one another. */
function shards(b: Bench, from: number, until: number, n: number, high: number, loud: number, out: AudioNode): void {
  for (let i = 0; i < n; i++) { const x = b.rng() ** 1.5; pane(b, mix(from, until, x), mix(high * 0.45, high, b.rng()) * (1 - 0.4 * x), loud * b.between(0.3, 1) * (1 - 0.7 * x), 0.07 + 0.12 * x, out); }
}
/** When each of the nine is in its frame as it comes, three and three and three. s */
const SETS = [0, 0.13, 0.25, 0.62, 0.74, 0.88, 1.26, 1.4, 1.56] as const;

export const GLASSHOUSE = {
  /** It is there: a frame of bone that spreads, and in it the panes go home, three and three and three, each a little higher; then all nine of them stand, and hum for as long as something still moves in there. */
  "glasshouse.comes": {
    bus: "effects", takes: 1, ms: 3500, level: -6,
    draw: (b, _take, out) => {
      const g = near(b, 0.44, out);
      for (const [i, at] of SETS.entries()) { pane(b, at + 0.02, 262 * 1.075 ** i, 0.5 + 0.03 * i, 0.32, g); tock(b, at, 131 * (1 + 0.04 * i), 0.55, g); if (i % 3 === 2) thud(b, at + 0.01, 108 - i * 3, 52, 0.26, 0.6, g); }
      sings(b, [[1.2, 440], [1.9, 494], [3.3, 494]], [[1.2, 0], [1.95, 0.24], [2.5, 0.15], [3.3, 0]], g);
      gust(b, [[0, 0], [1.2, 0.26], [2.6, 0]], "lowpass", [[0, 130], [1.3, 300], [2.6, 120]], 0.7, g);
      hit(b, "leaves", 0, 1.9, 0.34, b.filter("highpass", 380, 0.6, g), 1.1);
    },
  },
  /** Not enough: it bends, creaks, higher and higher, one line runs through it, and it holds. */
  "pane.creaks": {
    bus: "effects", takes: 4, ms: 850, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.24, out), f = [1, 1.12, 0.9, 1.05][take]!, at = [0.3, 0.26, 0.34, 0.29][take]!;
      thud(b, 0, 142 * f, 62, 0.16, 0.8, g);
      stretch(b, 0.02, at - 0.02, [[0, 420 * f], [at - 0.02, 980 * f]], [[0, 60], [at - 0.02, 240]], 0.55, g);
      sings(b, [[0.01, 523 * f], [at, 698 * f], [0.62, 659 * f]], [[0.01, 0], [at - 0.03, 0.34], [at + 0.02, 0.1], [0.62, 0]], g);
      strike(b, at, 0.6, { freq: 1180 * f, ratios: BAR.slice(0, 2), ring: 0.04, secs: 0.08, hard: 0.45 }, g);
      stretch(b, at + 0.01, 0.12, [[0, 1240 * f], [0.12, 760 * f]], [[0, 130], [0.12, 20]], 0.3, g);
    },
  },
  /** Enough: it goes, all of it, in one breath, and falls in upon whatever grew behind it. */
  "pane.goes": {
    bus: "effects", takes: 4, ms: 1700, level: -0.5,
    draw: (b, take, out) => {
      const g = near(b, 0.32, out), hard = b.strain(1.7, g), f = [1, 0.92, 1.1, 1.04][take]!;
      thud(b, 0, 176 * f, 48, 0.24, 1.1, hard);
      gust(b, [[0, 0], [0.002, 1.1], [0.05, 0.4], [0.18, 0]], "bandpass", [[0, 2100], [0.18, 700]], 0.6, hard);
      for (const [i, r] of [1, 1.36, 1.83].entries()) pane(b, i * 0.007, 311 * f * r, 1 - i * 0.2, 0.16, hard);
      shards(b, 0.02, 0.9, 30, 1900 * f, 0.62, g);
      grains(b, 0.05, 1.1, 18, 420, 1500, 0.5, g, 1.6, 0.02);
      const green = b.filter("highpass", 380, 0.6, g);
      hit(b, "leaves", 0, 0.34, 0.6, green, 1.2); hit(b, "drip", [81, 76, 79, 74][take]!, 1.05, 0.36, green);
    },
  },
  /** What was only cracked is whole again: the line runs back to where it came from, and there is one note, as of a glass that is set down. */
  "pane.heals": {
    bus: "effects", takes: 3, ms: 900, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), f = [1, 1.09, 0.93][take]!, at = 0.42 + take * 0.03;
      stretch(b, 0, at, [[0, 640 * f], [at, 1150 * f]], [[0, 14], [at, 190]], 0.4, g);
      gust(b, [[0, 0], [at - 0.01, 0.24], [at, 0]], "bandpass", [[0, 420], [at, 1100]], 2, g);
      pane(b, at, 523 * f, 0.8, 0.3, g);
      tock(b, at, 262 * f, 0.4, g);
    },
  },
  /** It lets go one of its planters: a stalk snaps, the shell knocks once against the bone it hung on, and its leaves are loose over her (asked for so, 2026-12-24). */
  "planter.goes": {
    bus: "effects", takes: 3, ms: 900, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.34, out), f = [1, 1.08, 0.94][take]!;
      cracks(b, 0, 210 * f, 0.4, g);
      tock(b, 0.07, 165 * f, 0.9, g);
      gust(b, [[0.05, 0], [0.16, 0.5], [0.6, 0]], "bandpass", [[0.05, 210], [0.6, 120]], 0.9, g);
      hit(b, "leaves", 0, 0.05, 0.6, b.filter("lowpass", 3200, 0.6, b.filter("highpass", 380, 0.6, g)), 1.1 * f);
    },
  },
  /** And one breaks, on her or on what it was thrown back at: a hollow shell in two halves, no glass in it; damp earth; and all that stood in it lies down. */
  "planter.breaks": {
    bus: "effects", takes: 4, ms: 1200, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.26, out), hard = b.strain(1.6, g), f = [1, 0.93, 1.07, 0.97][take]!;
      thud(b, 0, 152 * f, 58, 0.2, 0.8, hard);
      cracks(b, 0, 262 * f, 1, hard); cracks(b, [0.034, 0.041, 0.03, 0.037][take]!, 208 * f, 0.75, hard);
      tock(b, 0.004, 196 * f, 0.7, g);
      grains(b, 0.04, 0.5, 16, 130, 520, 0.6, g, 1.5, 0.02);
      gust(b, [[0.02, 0], [0.06, 0.5], [0.36, 0]], "lowpass", [[0.02, 520], [0.36, 180]], 0.7, g);
      hit(b, "leaves", 0, 0.06, 0.6, b.filter("lowpass", 3200, 0.6, b.filter("highpass", 380, 0.6, g)), 0.95 * f);
    },
  },
  /** With the last pane it is no house any more: that one goes; then what held them, bone after bone, folds inward with nothing to lean on; and all that grew in there is out, leaves, and water that runs. */
  "glasshouse.breaks": {
    bus: "effects", takes: 1, ms: 4400, level: 1.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(2, g);
      thud(b, 0, 162, 38, 0.44, 1.3, hard);
      gust(b, [[0, 0], [0.003, 1.2], [0.08, 0.5], [0.3, 0]], "bandpass", [[0, 1800], [0.3, 520]], 0.6, hard);
      for (const [i, r] of [1, 1.31, 1.72, 2.3].entries()) pane(b, i * 0.008, 247 * r, 1.1 - i * 0.18, 0.22, hard);
      shards(b, 0.03, 1.5, 46, 1700, 0.62, g);
      // The frame.
      for (const [i, at] of SETS.entries()) { const t = 0.55 + at * 0.95; tock(b, t, 262 * 0.88 ** i, 1.05 - i * 0.05, hard); if (i % 3 === 0) { skin(b, t + 0.03, 118 - i * 5, 0.8, g); thud(b, t, 128 - i * 7, 42, 0.36, 1 - i * 0.05, hard); } }
      sings(b, [[0.5, 587], [1.3, 494], [2.9, 247]], [[0.5, 0], [0.8, 0.32], [1.6, 0.2], [2.9, 0]], g);
      const green = b.filter("highpass", 380, 0.6, g), runs = b.gain(0, g);
      hit(b, "leaves", 0, 0.8, 0.8, green, 1.15); hit(b, "leaves", 0, 1.9, 0.6, green, 0.95);
      line(runs.gain, [[1.7, 0], [2.4, 0.8], [3.3, 0.5], [4.2, 0]]);
      wet(b, 1.7, 4.1, 420, 1250, 0.5, runs);
      for (const [at, n] of [[2.75, 81], [3.1, 74], [3.5, 79], [3.86, 72]] as const) hit(b, "drip", n, at, 0.42, green);
      gust(b, [[0.6, 0], [1.6, 0.3], [4, 0]], "lowpass", [[0.6, 260], [4, 90]], 0.7, inside(b, 0.5, g));
    },
  },
} as const satisfies Record<string, Drawn>;
