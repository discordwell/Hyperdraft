// What her hands do at a signal in the new look (asked for so, 2026-12-23): an answer that is a deed is done with her hand on the thing itself, and is heard
// through that hand. Which of them belongs to which answer is in mouth.ts (`there`); what else is heard there was heard before (signals.ts, strikes.ts, places.ts).

import { finger, lies, rises, rubs, slab, trembles, yields } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, inside, stretch, strike, thud, wet } from "./flesh.ts";
import { PLATE } from "./kit.ts";
import { MEETS, creaks } from "./often.ts";
import { grind, near, tock } from "./them.ts";

/** The hull that is dragged is over the rib: its sparks are seen then (`haulsOn` in stage.ts). */
const OVER = MEETS.drag;
/** The slab is there. */
const SHUT = MEETS.slab;

export const DEEDS = {
  /** A loose piece of a ship of the Court is down in its place, and stays there (`stone` in mouth.ts). */
  "stone.lies": { bus: "effects", takes: 3, ms: 1000, level: 0, draw: (b, take, out) => lies(b, [1, 0.96, 1.04][take]!, near(b, 0.16, out)) },
  /** Or it slides level along the stone until it shuts what is behind it: a long dry scrape, and a dull knock with no fall in it (asked for so, 2026-12-24). */
  "stone.slides": {
    bus: "effects", takes: 2, ms: 1300, level: -4,
    draw: (b, take, out) => {
      const g = near(b, 0.16, out), f = [1, 0.94][take]!;
      rubs(b, [[0, 0], [0.12, 0.7], [0.5, 1], [SHUT - 0.03, 0.75], [SHUT, 0]], [[0, 230 * f], [0.45, 420 * f], [SHUT, 300 * f]], g, 26);
      gust(b, [[0, 0], [0.2, 0.5], [SHUT - 0.05, 0.6], [SHUT, 0]], "lowpass", [[0, 90], [SHUT, 140]], 0.8, g);
      const hard = b.strain(1.6, g);
      for (const [low, l] of [[74, 1], [128, 0.6]] as const) thud(b, SHUT, low * f, low * 0.6, 0.2, l, hard);
      gust(b, [[SHUT, 0], [SHUT + 0.002, 0.7], [SHUT + 0.03, 0]], "bandpass", [[SHUT, 760], [SHUT + 0.03, 420]], 1, hard);
    },
  },
  /** And where it goes up again: that way alone. */
  "stone.rises": { bus: "effects", takes: 2, ms: 1400, level: -18, draw: (b, take, out) => rises(b, 0, [1, 0.94][take]!, near(b, 0.16, out)) },
  /** A ship is dragged along her, past one bay (Keelhaul): its keel squeals up a rib of hers, falls off the far side of it with all its tons, and slides on, lower and lower (asked for so, 2026-12-24). */
  "drags": {
    bus: "effects", takes: 3, ms: 900, level: -1,
    draw: (b, take, out) => {
      const g = near(b, 0.28, out), f = 1 - take * 0.06, hollow = b.filter("peaking", 210 * f, 3.5, g, 9);
      // Steel over bone squeals, highest just before it is over, and lower and lower as it slides down the other side.
      const steel = b.filter("peaking", 2100 * f, 1.6, g, 7);
      creaks(b, 0, [[0, 1.7 * f], [OVER, 2.7 * f], [OVER + 0.05, 2.3 * f], [0.5, 1.15 * f]], [[0, 44], [OVER, 60], [0.5, 26]], [[0, 0.2], [OVER - 0.01, 1.5], [OVER + 0.05, 1], [0.38, 0.85], [0.5, 0]], { freq: 900, ratios: [1, 1.51, 2.07, 2.76], ring: 0.05, secs: 0.09, hard: 0.6 }, steel);
      rubs(b, [[0, 0], [0.02, 0.8], [OVER, 1.9], [OVER + 0.04, 1], [0.36, 0.9], [0.52, 0]], [[0, 1900 * f], [OVER, 3000 * f], [0.52, 1300 * f]], g, 46);
      // All its tons lie on her meanwhile.
      grind(b, [[0, 62 * f], [OVER, 84 * f], [0.55, 44 * f]], [[0, 0], [0.03, 0.55], [OVER, 0.9], [0.4, 0.65], [0.55, 0]], hollow);
      // It is over, and falls: all of a hull, hollow.
      thud(b, OVER, 84 * f, 34, 0.32, 1.25, g);
      strike(b, OVER, 0.6, { freq: 96 * f, ratios: PLATE.slice(0, 6), ring: 0.2, secs: 0.3, hard: 0.24 }, hollow);
    },
  },
  /** A missile is drawn out of her side, or goes deeper into it: one step of that way (`sound.pulls`). Flesh holds it, wet, and gives a finger's width. */
  "pull.flesh": {
    bus: "effects", takes: 4, ms: 420, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out), f = 148 + take * 9;
      stretch(b, 0.01, 0.2, [[0, f], [0.2, f * 1.35]], [[0, 50], [0.13, 150], [0.2, 15]], 0.7, g);
      wet(b, 0.06, 0.32, 210, 780, 0.8, g);
      thud(b, 0.2, 104 + take * 5, 58, 0.14, 0.5, g);
    },
  },
  /** It is out: the wound lets go of it, softly, and closes on nothing. */
  "free.flesh": {
    bus: "effects", takes: 2, ms: 1000, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out);
      stretch(b, 0, 0.09, [[0, 190], [0.09, 300]], [[0, 160], [0.09, 40]], 0.6, g);
      thud(b, 0.09, 132 - take * 8, 52, 0.24, 0.9, g);
      wet(b, 0.09, 0.42, 240, 900, 1, g);
      yields(b, 0.34, 0.6, [[0, 150], [0.26, 104]], 0.35, g);
      thud(b, 0.6, 78, 46, 0.3, 0.4, g);
    },
  },
  /** It sits, deeper than it was: dull, and nothing of it rings. */
  "sits.flesh": {
    bus: "effects", takes: 2, ms: 900, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out);
      thud(b, 0.01, 92 - take * 5, 40, 0.4, 1.1, g);
      wet(b, 0.02, 0.26, 170, 520, 0.7, g);
      trembles(b, [[0.05, 0], [0.16, 0.4], [0.6, 0]], 50, g);
    },
  },
  /** The door of a container gives under her finger: the bar jumps out of its catch, sheet iron swings, and air that was in there for a long time comes out. */
  door: {
    bus: "effects", takes: 2, ms: 1500, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), hard = b.strain(1.4, g);
      stretch(b, 0, 0.12, [[0, 230], [0.12, 340]], [[0, 60], [0.12, 170]], 0.5, g);
      thud(b, 0.12, 138, 66, 0.16, 0.9, hard);
      slab(b, 0.122, 214 + take * 14, 0.55, hard, 0.12);
      stretch(b, 0.24, 0.42, [[0, 168], [0.42, 122]], [[0, 26], [0.2, 60], [0.42, 8]], 0.4, g);
      thud(b, 0.7, 88, 52, 0.26, 0.6, g);
      slab(b, 0.702, 131, 0.3, g, 0.14);
      gust(b, [[0.16, 0], [0.42, 0.5], [1.4, 0]], "bandpass", [[0.16, 420], [1.4, 210]], 0.8, inside(b, 0.5, g));
    },
  },
  /** Her palm on the iron wall, and her blood goes through it to those behind: two beats of it, and then they have it. */
  shares: {
    bus: "effects", takes: 2, ms: 2400, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.35, out);
      thud(b, 0.01, 96, 54, 0.24, 0.7, g);
      slab(b, 0.012, 158 + take * 10, 0.16, g, 0.1);
      for (const [at, l] of [[0.5, 1], [1.28, 0.75]] as const) {
        thud(b, at, 74, 44, 0.3, 0.9 * l, g);
        wet(b, at + 0.04, at + 0.5, 180, 560, 0.8 * l, g);
        gust(b, [[at, 0], [at + 0.18, 0.3 * l], [at + 0.62, 0]], "lowpass", 260, 0.7, inside(b, 0.5, g));
      }
    },
  },
  /** Her large hand closes round a hand that is not hers, finger after finger, and holds it: warm, and it gives back. */
  clasp: {
    bus: "effects", takes: 2, ms: 1300, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out);
      for (let i = 0; i < 5; i++) finger(b, 0.01 + i * 0.05 + b.between(0, 0.01), 108 + i * 11 + take * 4, 0.7 - i * 0.07, g);
      rubs(b, [[0.04, 0], [0.16, 0.4], [0.4, 0]], [[0.04, 480], [0.4, 300]], g, 14);
      yields(b, 0.3, 0.56, [[0, 122], [0.26, 146]], 0.35, g);
      // Pressed once more, and it was meant.
      thud(b, 0.58, 90, 56, 0.3, 0.7, g);
      gust(b, [[0.5, 0], [0.7, 0.2], [1.2, 0]], "lowpass", 220, 0.7, inside(b, 0.4, g));
    },
  },
  /** A hammer as large as a house, and it falls the last bit: all of its weight comes into her palm, and she goes down under it a little and up again. */
  "falls.iron": {
    bus: "effects", takes: 2, ms: 1900, level: -1,
    draw: (b, take, out) => {
      const g = near(b, 0.35, out), hard = b.strain(1.8, g);
      thud(b, 0.01, 108 - take * 4, 34, 0.5, 1.2, hard);
      for (const [i, r] of [1, 1.62].entries()) slab(b, 0.012 + i * 0.014, 97 * r, 0.5 - i * 0.14, hard, 0.2);
      yields(b, 0.06, 0.42, [[0, 138], [0.36, 90]], 0.7, g);
      trembles(b, [[0.06, 0], [0.2, 0.6], [0.9, 0]], 44, g);
      thud(b, 0.62, 56, 78, 0.42, 0.45, g);
      grains(b, 0.1, 0.6, 7, 180, 620, 0.35, g, 1.5);
    },
  },
  /** Two containers are set down in a case of leather and wood: one, and the other beside it. */
  cases: {
    bus: "effects", takes: 2, ms: 1200, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.25, out);
      for (const [at, l, f] of [[0.01, 1, 1], [0.24 + take * 0.02, 0.8, 1.12]] as const) {
        thud(b, at, 126 * f, 62, 0.18, 0.9 * l, g);
        tock(b, at + 0.004, 236 * f, 0.4 * l, g);
        slab(b, at + 0.006, 182 * f, 0.18 * l, g, 0.08);
      }
      rubs(b, [[0.3, 0], [0.42, 0.45], [0.8, 0]], [[0.3, 380], [0.8, 250]], g, 18);
    },
  },
  /** An arm is laid into its hollow: leather takes it, and creaks once under what it weighs. */
  hollow: {
    bus: "effects", takes: 2, ms: 1300, level: -4,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out);
      thud(b, 0.01, 86 - take * 4, 46, 0.36, 0.9, g);
      rubs(b, [[0.03, 0], [0.12, 0.5], [0.46, 0]], [[0.03, 420], [0.46, 260]], g, 16);
      stretch(b, 0.42, 0.34, [[0, 212], [0.2, 176], [0.34, 190]], [[0, 12], [0.15, 44], [0.34, 5]], 0.45, g);
      thud(b, 0.78, 118, 74, 0.14, 0.3, g);
    },
  },
} as const satisfies Record<string, Drawn>;
