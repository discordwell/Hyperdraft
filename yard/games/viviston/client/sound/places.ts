// What her hands do in the new look where nobody fights (asked for so, 2026-12-23): in the drift, over what was won, and on a ship whose crew sleeps; and the
// shadow of the last ship of the act. As everywhere it is heard because it is felt: she touches it, eats it, or it lies on her.

import { finger, rubs, slab, trembles, yields } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, inside, stretch, thud, wet } from "./flesh.ts";
import { line } from "./kit.ts";
import { near } from "./them.ts";

export const PLACES = {
  /** A hand is pulled up until it is more than it was. This is one step of that way (`sound.pulls`): skin is drawn a little tighter, one tendon slips, and it holds. */
  "pull.skin": {
    bus: "effects", takes: 4, ms: 340, level: -9,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out), f = 196 + take * 11;
      rubs(b, [[0, 0], [0.03, 0.55], [0.14, 0.3], [0.24, 0]], [[0, f * 1.9], [0.24, f * 2.5]], g, 30);
      stretch(b, 0.01, 0.16, [[0, f], [0.16, f * 1.3]], [[0, 40], [0.1, 105], [0.16, 20]], 0.5, g);
      thud(b, 0.15, 92 + take * 4, 62, 0.13, 0.4, g);
    },
  },
  /** Her own hand comes to lie on her own flank, all of it, and stays there: both of them are warm. */
  palm: {
    bus: "effects", takes: 2, ms: 1300, level: -9,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out);
      thud(b, 0.01, 88 - take * 4, 48, 0.34, 0.8, g);
      for (let i = 0; i < 4; i++) finger(b, 0.07 + i * 0.045 + b.between(0, 0.012), 118 + i * 9, 0.4 - i * 0.05, g);
      rubs(b, [[0.05, 0], [0.18, 0.3], [0.5, 0.12], [0.9, 0]], [[0.05, 420], [0.9, 240]], g, 12);
      gust(b, [[0.1, 0], [0.4, 0.22], [1.2, 0]], "lowpass", 190, 0.7, inside(b, 0.4, g));
    },
  },
  /** Her jaws part for what is held before them: the joints on both sides, and what is wet between them. */
  gapes: {
    bus: "effects", takes: 2, ms: 950, level: -8,
    draw: (b, take, out) => {
      const g = near(b, 0.35, out);
      for (const at of [0.01, 0.05 + take * 0.012]) thud(b, at, 104, 62, 0.14, 0.5, g);
      stretch(b, 0.03, 0.42, [[0, 190], [0.42, 118]], [[0, 16], [0.2, 48], [0.42, 6]], 0.5, g);
      wet(b, 0.06, 0.62, 180, 640, 0.6, g);
      gust(b, [[0.1, 0], [0.4, 0.32], [0.9, 0]], "bandpass", [[0.1, 150], [0.4, 260], [0.9, 130]], 1, inside(b, 0.5, g));
    },
  },
  /** She bites a ship in two: the hull holds for a moment, then it does not; once more, smaller; and it goes down. */
  "eat.look": {
    bus: "effects", takes: 2, ms: 2300, level: -1,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), hard = b.strain(2.2, g), again = 0.56 + take * 0.05;
      for (const [at, l, f] of [[0, 1, 1], [again, 0.62, 1.16]] as const) {
        thud(b, at, 96 * f, 48, 0.16, 0.7 * l, hard);
        yields(b, at + 0.03, at + 0.15, [[0, 250 * f], [0.12, 380 * f]], 0.8 * l, g);
        // It gives.
        const gives = at + 0.15;
        thud(b, gives, 112 * f, 38, 0.32, 1.1 * l, hard);
        for (const [i, r] of [1, 1.7, 2.6].entries()) slab(b, gives + i * 0.013, 128 * f * r, (0.5 - i * 0.12) * l, hard, 0.1);
        grains(b, gives, gives + 0.2, 12, 280, 950, 0.55 * l, g, 1.4);
        wet(b, gives + 0.03, gives + 0.28, 200, 760, 0.6 * l, g);
      }
      // Down.
      for (const [at, l] of [[1.2, 0.8], [1.46, 0.45]] as const) {
        thud(b, at, 84, 42, 0.36, l, g);
        gust(b, [[at, 0], [at + 0.1, 0.32 * l], [at + 0.45, 0]], "bandpass", [[at, 290], [at + 0.45, 115]], 0.9, inside(b, 0.5, g));
      }
    },
  },
  /** A part of a ship is set against a rib: iron on bone, it turns until it sits, and skin closes round it. That it then grows in is `grow`. */
  "fits.look": {
    bus: "effects", takes: 2, ms: 1000, level: -4,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out);
      thud(b, 0.006, 124 - take * 7, 58, 0.18, 0.8, g);
      slab(b, 0.007, 176 + take * 12, 0.45, g, 0.1);
      rubs(b, [[0.1, 0], [0.16, 0.5], [0.34, 0.4], [0.4, 0]], [[0.1, 300], [0.4, 430]], g, 20);
      thud(b, 0.41, 98, 46, 0.26, 0.9, g);
      slab(b, 0.411, 121 + take * 8, 0.4, g, 0.09);
      wet(b, 0.44, 0.86, 230, 700, 0.55, g);
    },
  },
  /** She strips a ship for what is still good of it: plate after plate comes off in her fingers. The container is then set on its rack (`rack`). */
  "strips.look": {
    bus: "effects", takes: 2, ms: 1000, level: -4,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out), hard = b.strain(1.5, g);
      for (const [i, at] of [0.02, 0.17 + take * 0.02, 0.29].entries()) {
        stretch(b, at, 0.09, [[0, 270 + i * 40], [0.09, 430 + i * 60]], [[0, 70], [0.09, 190]], 0.75, g);
        thud(b, at + 0.09, 118 + i * 14, 58, 0.14, 0.7 - i * 0.12, hard);
        slab(b, at + 0.091, 150 + i * 34, 0.45 - i * 0.08, hard, 0.11);
      }
      grains(b, 0.36, 0.62, 7, 260, 800, 0.35, g, 1.3);
    },
  },
  /** Her hand lies on the hull of a ship that sleeps, and through it she feels whoever is in there breathe: in and out, twice, slow, with all that iron between them. */
  sleeper: {
    bus: "effects", takes: 2, ms: 6400, level: -13,
    draw: (b, take, out) => {
      const g = near(b, 0.15, out), hull = b.filter("peaking", 148 + take * 9, 5, g, 9), long = 2.75 + take * 0.2;
      for (let i = 0; i < 4; i++) finger(b, 0.01 + i * 0.05, 112 + i * 8, 0.45 - i * 0.07, g);
      thud(b, 0.02, 84, 50, 0.24, 0.45, g);
      for (const [n, l] of [1, 0.8].entries()) {
        const at = 0.55 + n * long;
        gust(b, [[at, 0], [at + 0.8, 0.34 * l], [at + 1.05, 0.1 * l], [at + 1.15, 0]], "bandpass", [[at, 230], [at + 1.05, 420]], 1.3, hull);
        gust(b, [[at + 1.3, 0], [at + 1.55, 0.5 * l], [at + 2.1, 0.22 * l], [at + 2.6, 0]], "bandpass", [[at + 1.3, 330], [at + 2.6, 150]], 1.1, hull);
      }
    },
  },
  /** His lance is drawn out of its bed under his nose: one step of it (`sound.pulls`). Metal in grease, and nothing that knocks. */
  "pull.iron": {
    bus: "effects", takes: 4, ms: 420, level: -13,
    draw: (b, take, out) => {
      const g = near(b, 0.12, out), f = 236 + take * 13;
      for (const [r, l] of [[1, 0.7], [2.76, 0.26]] as const) gust(b, [[0, 0], [0.09, l], [0.22, l * 0.7], [0.36, 0]], "bandpass", [[0, f * r], [0.36, f * r * 0.9]], 7, g);
      gust(b, [[0, 0], [0.08, 0.35], [0.34, 0]], "lowpass", 170, 0.7, g);
    },
  },
  /** And then it is free, and hangs in her hand with all it weighs. */
  "free.iron": {
    bus: "effects", takes: 2, ms: 900, level: -11,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out);
      thud(b, 0.012, 76 - take * 4, 47, 0.34, 0.8, g);
      stretch(b, 0.05, 0.3, [[0, 150], [0.3, 120]], [[0, 30], [0.3, 6]], 0.25, g);
      trembles(b, [[0.04, 0], [0.2, 0.35], [0.7, 0]], 58, g);
    },
  },
  /** The shadow of the Harrow falls on her. There is nothing to hear: there is one tone under everything, so low that it is felt, and it grows until he is there (asked for so, 2026-12-23). */
  "shadow.look": {
    bus: "effects", takes: 1, ms: 3600, level: -9,
    draw: (b, _take, out) => {
      const g = b.gain(0, out);
      line(g.gain, [[0, 0], [0.6, 0.6], [1.25, 1], [1.7, 0.85], [2.6, 0.3], [3.5, 0]]);
      // Two that are not quite the same: it leans on her, and leans again. What lies over them is for whoever hears nothing so low.
      for (const [f, l] of [[41, 1], [41.7, 0.8], [82, 0.3], [123.5, 0.09]] as const) b.osc("sine", f, 0, 3.6, b.gain(l, g));
    },
  },
} as const satisfies Record<string, Drawn>;
