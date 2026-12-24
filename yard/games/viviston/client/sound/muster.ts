// The Muster, one of the last ships of the first act (asked for so, 2026-12-23): twelve small ones that are brave together. What is heard is how many of them there are: twelve engines
// at once are one dark ship, three that come loose are three, and the last one is hardly anything, and knows it. Said by the board (`sound.threes`, `sound.one`, mouth.ts).

import { slab } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, strike, thud } from "./flesh.ts";
import type { Bench } from "./kit.ts";
import { DISH, PLATE, line, mix } from "./kit.ts";
import { bolts, engine, grind, near } from "./them.ts";

/** A small engine comes awake: it coughs, catches, and runs, `pitch` times as high as one of a whole ship. */
function wakes(b: Bench, at: number, secs: number, pitch: number, loud: number, out: AudioNode): void {
  strike(b, at, 0.5 * loud, { freq: 210 * pitch, ratios: PLATE.slice(0, 5), ring: 0.06, secs: 0.12, hard: 0.4 }, out);
  engine(b, at + 0.1, at + secs, [[at, 5], [at + 0.3, 15], [at + secs * 0.7, 18], [at + secs, 12]], [[at, 0.3 * loud], [at + 0.3, loud], [at + secs * 0.8, 0.8 * loud], [at + secs, 0]], out, pitch);
}
/** A clamp that has held one of them lets go. */
function lets(b: Bench, at: number, freq: number, loud: number, out: AudioNode): void {
  thud(b, at, freq, freq * 0.42, 0.18, loud, out);
  strike(b, at + 0.002, 0.6 * loud, { freq: freq * 1.7, ratios: PLATE.slice(0, 6), ring: 0.12, secs: 0.2, hard: 0.3 }, out);
}

export const MUSTER = {
  /** They are there, as one: twelve engines so close together that they are a single one, which grows, and beats against itself; it stands over her; then three clamps let go, and out of the one come three. */
  "muster.comes": {
    bus: "effects", takes: 1, ms: 3800, level: -3,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), one = b.gain(0, b.filter("lowpass", 900, 0.7, g));
      line(one.gain, [[0, 0], [1.5, 0.75], [2.1, 0.8], [3.4, 0]]);
      for (let i = 0; i < 12; i++) { const f = 49 * (1 + (i - 5.5) * 0.011); for (const [r, l] of [[1, 0.13], [2, 0.12], [3, 0.09], [5, 0.04]] as const) b.osc("sine", f * r, 0, 3.41, b.gain(l, one)); }
      engine(b, 0.02, 2.1, [[0, 13], [1.4, 31], [2.1, 27]], [[0, 0.1], [1.4, 0.6], [2.1, 0.5]], one, 0.9);
      grind(b, [[0.3, 40], [1.5, 49], [2.1, 44]], [[0.3, 0], [1.4, 0.5], [2.1, 0]], g);
      thud(b, 1.62, 82, 34, 0.5, 0.9, g);
      for (const [i, at] of [2.06, 2.3, 2.48].entries()) { lets(b, at, 168 - i * 17, 0.9, g); wakes(b, at + 0.06, 1.1 - i * 0.08, [1.7, 2, 1.52][i]!, 0.5, g); }
    },
  },
  /** Three more come off it: three clamps, never quite even, and three small engines that are louder for not being alone. */
  "muster.threes": {
    bus: "effects", takes: 3, ms: 1600, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.32, out), when = [[0, 0.2, 0.33], [0, 0.13, 0.35], [0, 0.17, 0.41]][take]!, high = [[1.7, 2, 1.52], [1.9, 1.5, 1.72], [1.55, 1.8, 2.05]][take]!;
      for (const [i, at] of when.entries()) { lets(b, at, [168, 151, 134][i]!, 0.95, g); wakes(b, at + 0.07, 1.05 - i * 0.06, high[i]!, 0.6, g); }
      gust(b, [[0, 0], [0.4, 0.4], [1.4, 0]], "lowpass", [[0, 140], [0.4, 330], [1.4, 120]], 0.7, g);
    },
  },
  /** One of them breaks: it is a tin with an engine in it. A dent, a lid that comes off and turns, three rivets; and that was all of it. */
  "muster.one": {
    bus: "effects", takes: 4, ms: 900, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.24, out), hard = b.strain(1.7, g), f = [1, 1.12, 0.91, 1.05][take]!;
      thud(b, 0, 184 * f, 58, 0.2, 1, hard);
      strike(b, 0.001, 0.8, { freq: 196 * f, ratios: DISH.slice(0, 6), ring: 0.16, secs: 0.3, hard: 0.34 }, hard);
      slab(b, 0.03 + take * 0.006, 141 * f, 0.6, hard, 0.09);
      // The lid turns, faster and flatter, until it lies.
      for (let i = 0; i < 6; i++) strike(b, 0.16 + 0.42 * (1 - 0.72 ** (i + take * 0.3)) / (1 - 0.72 ** 6), 0.3 - i * 0.035, { freq: (322 + i * 9) * f, ratios: DISH.slice(0, 4), ring: 0.07, secs: 0.12, hard: 0.3 }, g);
      bolts(b, 0.05, 0.6, 3, 0.3, g);
      grains(b, 0.01, 0.35, 8, 380, 1200, 0.4, g, 1.4, 0.02);
    },
  },
  /** The last of the twelve, alone: its engine runs, notices, stumbles, stops; tries once more; and gives up. What breaks then breaks of itself, and is not much. */
  "muster.last": {
    bus: "effects", takes: 1, ms: 3500, level: -1,
    draw: (b, _take, out) => {
      const g = near(b, 0.34, out);
      engine(b, 0, 1.15, [[0, 14], [0.5, 11], [0.85, 6], [1.15, 3]], [[0, 0.8], [0.6, 0.7], [1.15, 0.45]], g, 1.8);
      // Once more.
      strike(b, 1.56, 0.4, { freq: 378, ratios: PLATE.slice(0, 5), ring: 0.06, secs: 0.12, hard: 0.4 }, g);
      engine(b, 1.62, 2.02, [[1.62, 9], [2.02, 4]], [[1.62, 0.6], [2.02, 0.3]], g, 1.72);
      strike(b, 2.34, 0.26, { freq: 356, ratios: PLATE.slice(0, 5), ring: 0.06, secs: 0.12, hard: 0.3 }, g);
      // And the lid.
      thud(b, 2.58, 172, 62, 0.16, 0.7, g);
      for (let i = 0; i < 5; i++) strike(b, 2.6 + 0.09 * i * (1 - i * 0.07), mix(0.4, 0.14, i / 4), { freq: 300 + i * 8, ratios: DISH.slice(0, 5), ring: 0.09, secs: 0.16, hard: 0.3 }, g);
    },
  },
} as const satisfies Record<string, Drawn>;
