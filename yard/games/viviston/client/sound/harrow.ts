// The Harrow, the last ship of the first act, in the new look (asked for so, 2026-12-23). It is the frightening one, so most of what it does is not heard: its shadow
// goes over her in silence, its jaw opens over her in silence, and while it stands open and waits the music draws back (`sound.waits`). What is heard is
// what touches her, and the ram is the heaviest blow of the act. Seconds below are those of the board: `HARROW` in client/fight/entry.ts, `rams` in look/moves.ts,
// `SINKS` and `GIVES` in look/parting.ts. Its bite on any other turn is `harrow.look` in bites.ts.

import { rubs, slab, trembles, yields } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, inside, stretch, strike, thud, wet } from "./flesh.ts";
import type { Bench } from "./kit.ts";
import { BAR, line, mix } from "./kit.ts";
import { grind, near } from "./them.ts";

/** One bone of hers cracks: a dry blow with nothing after it, and the hollow of the rib round it. */
function cracks(b: Bench, at: number, freq: number, loud: number, out: AudioNode): void {
  strike(b, at, loud, { freq, ratios: BAR.slice(0, 3), ring: 0.045, secs: 0.09, hard: 0.55 }, out);
  gust(b, [[at, 0], [at + 0.002, 0.9 * loud], [at + 0.028, 0]], "bandpass", [[at, 1500], [at + 0.028, 620]], 1.1, out);
  thud(b, at, freq * 0.5, freq * 0.27, 0.1, 0.6 * loud, out);
}
/** For a moment after `at` nothing is heard: the blow was too much. */
const deaf = (b: Bench, at: number, secs: number, out: AudioNode): GainNode => { const g = b.gain(1, out); line(g.gain, [[0, 1], [at, 1], [at + 0.02, 0.04], [at + secs, 0.04], [at + secs + 0.05, 1]]); return g; };

/** When its hull gives, how long it comes down on her, when her hands have it, and when they are rid of it; s after it broke. */
const GIVES = [0, 0.42, 0.95] as const, DOWN = 1.2, HEAVES = [1.45, 2.5] as const;

export const HARROW = {
  /** It shuts once over her before anybody has moved, and touches nothing. She feels that it did: a weight as long as a street that stops dead. Then the teeth, and her own hide, which trembles. */
  "snaps.look": {
    bus: "effects", takes: 1, ms: 1700, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.45, out), dull = b.filter("lowpass", 950, 0.7, g);
      for (const [at, f, l] of [[0, 66, 1], [0.03, 52, 0.8]] as const) {
        thud(b, at, f, f * 0.55, 0.34, l, dull);
        slab(b, at + 0.002, f * 1.9, 0.6 * l, dull, 0.1);
      }
      grains(b, 0.035, 0.17, 14, 240, 760, 0.5, dull, 1.1);
      trembles(b, [[0.12, 0], [0.26, 0.5], [0.7, 0.25], [1.3, 0]], 52, g);
    },
  },
  /** Held fast it hauls at the hands that have it: skin is drawn over bone, a tendon slips, and somewhere in there is iron that wants out. */
  "strains.look": {
    bus: "effects", takes: 3, ms: 1300, level: -8,
    draw: (b, take, out) => {
      const g = near(b, 0.28, out), f = 172 + take * 13, slips = 0.34 + take * 0.07;
      thud(b, 0.02, 84 - take * 4, 56, 0.22, 0.6, g);
      rubs(b, [[0, 0], [0.07, 0.7], [slips, 0.5], [0.9, 0]], [[0, f * 1.7], [slips, f * 2.6], [0.9, f * 1.5]], g, 19);
      stretch(b, 0.05, slips - 0.05, [[0, f], [slips - 0.05, f * 1.5]], [[0, 22], [slips - 0.05, 120]], 0.6, g);
      thud(b, slips, 126 + take * 6, 70, 0.12, 0.6, g);
      grind(b, [[0.04, 47 + take * 3], [0.8, 38]], [[0.04, 0], [0.18, 0.28], [0.8, 0]], g);
      trembles(b, [[0.1, 0], [0.3, 0.6], [0.6, 0.35], [1.05, 0]], 60 + take * 3, g);
    },
  },
  /** It tears itself open under her hands: iron that groans because it opens, wider and wider, and nothing she has holds it. The hands go one by one after it (`thrown.look`). */
  "tears.look": {
    bus: "effects", takes: 1, ms: 2100, level: -1.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.32, out), hard = b.strain(1.9, g);
      thud(b, 0, 98, 44, 0.26, 0.9, hard);
      grind(b, [[0.01, 39], [0.3, 58], [0.8, 47], [1.5, 34]], [[0.01, 0], [0.09, 0.9], [0.5, 1], [0.95, 0.5], [1.5, 0]], hard);
      yields(b, 0.03, 0.85, [[0, 118], [0.4, 205], [0.82, 142]], 1.1, g);
      for (const [i, at] of [0.13, 0.31, 0.56].entries()) slab(b, at, 104 + i * 21, 0.55 - i * 0.1, hard, 0.2);
      trembles(b, [[0.05, 0], [0.3, 0.7], [0.9, 0.5], [1.7, 0]], 50, g);
      // Then it stands open, and there is only the room of it.
      gust(b, [[0.7, 0], [1.05, 0.3], [2, 0]], "bandpass", [[0.7, 260], [2, 105]], 0.9, inside(b, 0.6, g));
    },
  },
  /** And one hand is thrown off it: the fingers are torn open, the skin comes away with a smack, and the arm swings back into its shoulder. */
  "thrown.look": {
    bus: "effects", takes: 3, ms: 750, level: -1,
    draw: (b, take, out) => {
      const g = near(b, 0.16, out), hard = b.strain(1.6, g);
      stretch(b, 0, 0.06, [[0, 330 + take * 22], [0.06, 610]], [[0, 120], [0.06, 260]], 0.8, g);
      gust(b, [[0.045, 0], [0.05, 1.1], [0.085, 0.3], [0.13, 0]], "bandpass", [[0.045, 1500 - take * 90], [0.13, 520]], 0.8, hard);
      thud(b, 0.048, 164 - take * 9, 74, 0.12, 0.8, hard);
      wet(b, 0.055, 0.2, 340, 1150, 0.6, g);
      thud(b, 0.3 + take * 0.02, 92, 50, 0.26, 0.8, g);
    },
  },
  /**
   * The ram: all of the ship at once, with its jaw open, into one bay. It is the heaviest blow of the act (asked for so, 2026-12-23): after it nothing is heard for a moment; then it is still
   * there, leans on her, and her bones go one by one; at 0.8 s it tears itself out of her; and she rings, all of her, long after it is home.
   */
  "rams.look": {
    bus: "effects", takes: 1, ms: 3900, level: 2.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.36, out), blow = deaf(b, 0.13, 0.1, g), hard = b.strain(3.4, blow);
      // One weight, from its nose to its stern.
      thud(b, 0, 58, 21, 0.85, 1.7, hard);
      thud(b, 0.002, 112, 36, 0.4, 1.3, hard);
      for (const [i, f] of [39, 57, 83, 121, 176, 254].entries()) slab(b, i * 0.002, f, 0.95 - i * 0.1, hard, 0.4 - i * 0.04);
      gust(b, [[0, 0], [0.002, 1.7], [0.05, 0.9], [0.13, 0]], "bandpass", [[0, 1350], [0.13, 300]], 0.6, hard);
      gust(b, [[0, 0], [0.004, 1], [0.13, 0]], "lowpass", 210, 0.7, hard);
      // It leans on her.
      const under = b.strain(2, g);
      thud(b, 0.27, 47, 30, 0.6, 1.2, under);
      yields(b, 0.25, 0.8, [[0, 128], [0.35, 74], [0.55, 98]], 1.5, under);
      grind(b, [[0.24, 35], [0.8, 27]], [[0.24, 0], [0.33, 0.6], [0.7, 0.7], [0.8, 0]], under);
      for (const [at, f, l] of [[0.31, 236, 0.7], [0.46, 198, 0.85], [0.53, 262, 0.6], [0.7, 171, 1.1]] as const) cracks(b, at, f, l, under);
      trembles(b, [[0.25, 0], [0.4, 1], [0.78, 1.1], [1.6, 0.3], [2.6, 0]], 39, g);
      // Out of her, and what it held shut stands open.
      wet(b, 0.78, 1.25, 170, 760, 1.4, g);
      stretch(b, 0.78, 0.2, [[0, 150], [0.2, 360]], [[0, 60], [0.2, 190]], 0.9, g);
      thud(b, 0.98, 52, 88, 0.55, 1, g);
      // She rings, one bone after another, from where it hit to both her ends.
      for (let i = 0; i < 9; i++) strike(b, 1.02 + i * 0.075 + b.between(0, 0.03), 0.3 * 0.84 ** i, { freq: mix(74, 126, i / 8), ratios: BAR.slice(0, 3), ring: 0.75, secs: 1.4, hard: 0.08 }, inside(b, 0.5, g));
    },
  },
  /**
   * It is broken. Its hull gives in three places one after another, all of it comes down on her, her hands have it from below and heave it off; then it is gone, and she is
   * lighter by a ship. Nothing of it falls out there: what is heard is what lies on her hands.
   */
  "sinks.look": {
    bus: "effects", takes: 1, ms: 3600, level: 2.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.36, out), hard = b.strain(2.2, g);
      for (const [i, at] of GIVES.entries()) {
        const l = [1, 0.7, 0.8][i]!, f = [1, 1.18, 0.86][i]!;
        thud(b, at, 104 * f, 34, 0.42, 1.2 * l, hard);
        for (const [n, r] of [1, 1.52, 2.33].entries()) slab(b, at + n * 0.009, 79 * f * r, (0.8 - n * 0.18) * l, hard, 0.26);
        yields(b, at + 0.03, at + 0.32, [[0, 210 * f], [0.29, 112 * f]], 0.9 * l, g);
        grains(b, at + 0.02, at + 0.45, 11, 210, 780, 0.6 * l, g, 1.5, 0.05);
      }
      // It lies on her hands, more and more of it.
      grind(b, [[0.5, 44], [DOWN, 30], [HEAVES[1], 36]], [[0.5, 0], [DOWN, 0.55], [2, 0.4], [HEAVES[1], 0]], g);
      thud(b, DOWN, 56, 31, 0.6, 1.25, hard);
      // She heaves: slowly, and all of her shakes with it.
      trembles(b, [[DOWN - 0.3, 0], [HEAVES[0], 0.8], [2.2, 1.1], [HEAVES[1], 0.2], [2.9, 0]], 44, g);
      rubs(b, [[HEAVES[0], 0], [1.8, 0.5], [2.35, 0.8], [HEAVES[1] + 0.05, 0]], [[HEAVES[0], 230], [HEAVES[1] + 0.05, 420]], g, 15);
      yields(b, HEAVES[0], HEAVES[1] - 0.1, [[0, 92], [0.95, 158]], 0.7, g);
      // And it is off.
      thud(b, HEAVES[1], 54, 96, 0.5, 0.8, g);
      gust(b, [[HEAVES[1] - 0.05, 0], [HEAVES[1] + 0.15, 0.5], [3.5, 0]], "bandpass", [[HEAVES[1], 320], [3.5, 95]], 0.8, inside(b, 0.6, g));
    },
  },
} as const satisfies Record<string, Drawn>;
/** So long after it broke her hands are rid of it, and her voices may close. ms */
export const OFF = 1000 * HEAVES[1] + 100;
