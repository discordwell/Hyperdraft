// The Muster, one of the last ships of the first act (asked for so, 2026-12-23): twelve small ones that are brave together. What is heard is how many of them there are: twelve engines
// at once are one dark ship, three that come loose are three, and the last one is hardly anything, and knows it. Said by the board (`sound.loose`, `sound.one`, mouth.ts).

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
  /** They are there, as one: a single ship, as large as any that ends an act, stops over her, and hangs; and only who listens hears that it beats against itself, for there are twelve engines in it. That it comes apart then is `muster.loose`. */
  "muster.comes": {
    bus: "effects", takes: 1, ms: 3000, level: -3,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(1.7, g), one = b.gain(0, b.filter("lowpass", 900, 0.7, g));
      thud(b, 0, 86, 29, 0.6, 1.2, hard);
      for (const [i, f] of [62, 97, 141].entries()) slab(b, 0.004 + i * 0.012, f, 0.6 - i * 0.14, hard, 0.28);
      line(one.gain, [[0, 0], [0.12, 0.8], [0.6, 0.85], [1.1, 0.5], [2.6, 0]]);
      for (let i = 0; i < 12; i++) { const f = 49 * (1 + (i - 5.5) * 0.011); for (const [r, l] of [[1, 0.13], [2, 0.12], [3, 0.09], [5, 0.04]] as const) b.osc("sine", f * r, 0, 2.61, b.gain(l, one)); }
      engine(b, 0.06, 2.2, [[0, 31], [0.6, 28], [2.2, 17]], [[0, 0.7], [0.6, 0.6], [2.2, 0.1]], one, 0.9);
      grind(b, [[0.05, 49], [0.7, 41]], [[0.05, 0], [0.12, 0.6], [0.7, 0]], g);
    },
  },
  /** One comes off it: a clamp that lets go, and a small engine that wakes, louder for not being alone. They come by threes, and are never quite alike. */
  "muster.loose": {
    bus: "effects", takes: 3, ms: 1200, level: -4.5,
    draw: (b, take, out) => {
      const g = near(b, 0.32, out), high = [1.7, 2, 1.52][take]!;
      lets(b, 0, [168, 151, 134][take]!, 0.95, g);
      wakes(b, 0.07, [1.02, 0.94, 0.98][take]!, high, 0.6, g);
      gust(b, [[0, 0], [0.25, 0.3], [1, 0]], "lowpass", [[0, 140], [0.25, 330], [1, 120]], 0.7, g);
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
