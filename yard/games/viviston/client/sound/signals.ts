// What happens at a signal (client/signals/), heard through whatever hand or side of hers it touches. Small sounds: nobody
// is fighting. Somebody inside a container is the nearest thing in the game to a stranger's hand on her door.

import type { Drawn } from "./flesh.ts";
import { grains, gust, some, stretch, strike, thud } from "./flesh.ts";
import { BAR, PLATE } from "./kit.ts";
import { near, sings } from "./them.ts";

export const SIGNALS = {
  /** What is in a container has moved, and its weight comes against the wall. */
  jolt: {
    bus: "effects", takes: 2, ms: 900, level: -5,
    draw: (b, take, out) => {
      thud(b, 0.004, 138 - take * 12, 58, 0.2, 0.9, out);
      strike(b, 0.006, 0.34, { freq: 142 + take * 16, ratios: PLATE, ring: 0.16, secs: 0.3, hard: 0.24 }, out);
      grains(b, 0.05, 0.5, 9, 240, 820, 0.4, out, 1.6, 0.035);
      thud(b, 0.17 + take * 0.03, 118, 66, 0.12, 0.4, out);
    },
  },
  /** One knock of a fist on sheet iron, from the inside: she has it in the palm of her hand. */
  knock: {
    bus: "effects", takes: 3, ms: 420, level: 1,
    draw: (b, take, out) => {
      thud(b, 0.003, [212, 196, 184][take]!, [118, 110, 98][take]!, 0.1, 1, out);
      strike(b, 0.003, 0.62, { freq: [236, 224, 207][take]!, ratios: PLATE, ring: 0.09, secs: 0.2, hard: 0.34 }, out);
      strike(b, 0.012, 0.24, { freq: [402, 377, 351][take]!, ratios: BAR, ring: 0.05, secs: 0.1, hard: 0.3 }, out);
    },
  },
  /** A door that gives by a finger. */
  ajar: {
    bus: "effects", takes: 2, ms: 900, level: -8,
    draw: (b, take, out) => {
      strike(b, 0.004, 0.5, { freq: 318 + take * 24, ratios: BAR, ring: 0.06, secs: 0.12, hard: 0.36 }, out);
      thud(b, 0.004, 168, 96, 0.08, 0.6, out);
      stretch(b, 0.05, 0.5, [[0, 250 + take * 20], [0.3, 390], [0.5, 340]], [[0, 26], [0.25, 74], [0.5, 8]], 0.5, out);
    },
  },
  /** A fuse, in the bone round it: it flares, and burns on. */
  fuse: {
    bus: "effects", takes: 1, ms: 1500, level: -11,
    draw: (b, _take, out) => {
      const low = b.filter("lowpass", 1700, 0.6, out);
      gust(b, [[0, 0], [0.12, 0.7], [0.4, 0.32], [1.4, 0]], "bandpass", [[0, 380], [0.14, 920], [1.4, 520]], 0.9, low);
      gust(b, [[0, 0], [0.16, 0.5], [1.2, 0]], "lowpass", 150, 0.7, out);
    },
  },
  /** And one tick of it: small, hard, and in the wrong place. */
  tick: {
    bus: "effects", takes: 3, ms: 380, level: 0,
    draw: (b, take, out) => {
      strike(b, 0.003, 0.8, { freq: [288, 270, 304][take]!, ratios: [1, 3.93], ring: 0.05, secs: 0.12, hard: 0.44 }, out);
      thud(b, 0.003, 150 - take * 7, 78, 0.12, 0.8, out);
      // The bone answers a moment later.
      thud(b, 0.075, 104, 60, 0.1, 0.3, out);
    },
  },
  /** A small hard thing comes to rest in her palm. */
  trinket: {
    bus: "effects", takes: 2, ms: 620, level: -4,
    draw: (b, take, out) => {
      strike(b, 0.003, 0.5, { freq: 464 + take * 38, ratios: BAR, ring: 0.07, secs: 0.14, hard: 0.32 }, out);
      thud(b, 0.004, 156, 90, 0.09, 0.6, out);
      gust(b, [[0.03, 0], [0.07, 0.5], [0.3, 0]], "bandpass", [[0.03, 640], [0.3, 330]], 1, out);
      strike(b, 0.13 + take * 0.02, 0.2, { freq: 498 + take * 30, ratios: BAR, ring: 0.05, secs: 0.1, hard: 0.3 }, out);
    },
  },
  /** The four hundred do not agree: some of them pull up, and the others let it go. */
  halves: {
    bus: "effects", takes: 2, ms: 2600, level: -5,
    draw: (b, take, out) => {
      const root = 52 + take * 2;
      stretch(b, 0, 0.62, [[0, 170], [0.62, 330]], [[0, 24], [0.45, 110], [0.62, 40]], 0.42, out);
      some(b, 0.06, [[0, root + 5, 1], [1, root + 9, 3.6]], 0.55, { unit: 0.3, vowel: "ah", singers: 7, loose: 0.05, low: 0.2, breath: 0.8 }, out);
      some(b, 0.36, [[0, root + 5, 1], [1, root - 2, 1.6], [2.6, root - 5, 2.8]], 0.6, { unit: 0.3, vowel: "oh", singers: 7, loose: 0.09, low: 0.6, breath: 1.7 }, out);
      thud(b, 0.5, 96, 48, 0.24, 0.5, out);
      thud(b, 0.68, 88, 45, 0.24, 0.4, out);
    },
  },
  /** A steel line takes the weight of what is on it. */
  taut: {
    bus: "effects", takes: 1, ms: 700, level: -9,
    draw: (b, _take, out) => {
      const g = near(b, 0.2, out);
      thud(b, 0.004, 126, 74, 0.1, 0.5, g);
      sings(b, [[0, 176], [0.09, 246], [0.55, 236]], [[0, 0], [0.05, 0.7], [0.2, 0.3], [0.55, 0]], g);
    },
  },
  /** A Bitaxi engine is put out: what was singing sinks, and is gone, and thin bones settle. */
  winds: {
    bus: "effects", takes: 1, ms: 1500, level: -9,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out);
      sings(b, [[0, 1090], [0.3, 860], [0.75, 470], [1.1, 300]], [[0, 0], [0.04, 0.34], [0.5, 0.22], [1.1, 0]], g);
      for (const [at, freq, loud] of [[0.62, 392, 0.4], [0.94, 330, 0.3], [1.02, 494, 0.18]] as const) strike(b, at, loud, { freq, ratios: BAR, ring: 0.05, secs: 0.12, hard: 0.26 }, g);
    },
  },
  /** A great dead piece of iron comes against her, slowly, once. */
  bump: {
    bus: "effects", takes: 2, ms: 1500, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out);
      thud(b, 0.004, 104 - take * 8, 42, 0.42, 1, g);
      strike(b, 0.006, 0.6, { freq: 92 + take * 9, ratios: PLATE, ring: 0.42, secs: 0.8, hard: 0.18 }, g);
      stretch(b, 0.06, 0.4, [[0, 190], [0.4, 140]], [[0, 60], [0.4, 8]], 0.24, g);
    },
  },
} as const satisfies Record<string, Drawn>;
