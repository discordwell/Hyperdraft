// The Capstan, one of the last ships of the first act (asked for so, 2026-12-23): its chain is in her side, five lengths of it, and it winds. One link is heard at a time, and between
// two of them there is time to be afraid of the next. Held, the chain stands and nothing moves but her own muscle; let go, a length comes in; and with the last one the press shuts,
// which has been silent until then. Said by the board (`sound.hauls`, `sound.stands`, `sound.shutsOn`, mouth.ts).

import { cracks, rubs, slab, trembles, yields } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { gust, inside, stretch, strike, thud, wet } from "./flesh.ts";
import type { Bench } from "./kit.ts";
import { PLATE, line, mix } from "./kit.ts";
import { bolts, engine, grind, near } from "./them.ts";

/** One link as long as a house goes tight, or over the drum: two pieces of iron that meet, the second in the first. */
function link(b: Bench, at: number, freq: number, loud: number, out: AudioNode): void {
  for (const [after, f, l] of [[0, 1, 1], [0.034, 1.27, 0.62]] as const) {
    strike(b, at + after, 0.8 * loud * l, { freq: freq * f, ratios: PLATE.slice(0, 7), ring: 0.2, secs: 0.34, hard: 0.24 }, out);
    thud(b, at + after, freq * 1.15 * f, freq * 0.5, 0.17, 0.8 * loud * l, out);
  }
}
/** When each of the five lengths goes tight as it comes: every one takes longer than the last, and with the fifth the ship is where it stays (client/fight/entry.ts). s */
const TIGHT = [0.06, 0.2, 0.41, 0.69, 1.05] as const;

export const CAPSTAN = {
  /** The first there is of it: a hook, thrown from somewhere in the dark, goes into her flank and turns in it. */
  "capstan.hooked": {
    bus: "effects", takes: 1, ms: 1000, level: -2,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(1.8, g);
      thud(b, 0, 138, 44, 0.24, 1, hard);
      slab(b, 0.002, 152, 0.7, hard, 0.1);
      wet(b, 0.03, 0.4, 260, 900, 0.7, g);
      stretch(b, 0.06, 0.32, [[0, 190], [0.32, 330]], [[0, 40], [0.32, 150]], 0.5, g);
      trembles(b, [[0.05, 0], [0.16, 0.6], [0.7, 0]], 52, g);
    },
  },
  /** Then the chain rises out of the dark behind the hook, length after length, each lower and heavier than the one before it, and draws the ship after it; and with the fifth she is drawn a hand's breadth out of her place, and it stands. */
  "capstan.comes": {
    bus: "effects", takes: 1, ms: 2900, level: -2,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(1.8, g), last = TIGHT[4];
      for (const [i, at] of TIGHT.entries()) link(b, at, 132 * 0.86 ** i, 0.56 + i * 0.11, i > 2 ? hard : g);
      yields(b, last, last + 0.7, [[0, 96], [0.45, 148], [0.7, 122]], 1, g);
      thud(b, last + 0.02, 74, 32, 0.6, 1.1, hard);
      trembles(b, [[last, 0], [last + 0.3, 0.8], [last + 0.8, 0.5], [last + 1.5, 0]], 46, g);
      grind(b, [[last, 43], [last + 0.7, 38]], [[last, 0], [last + 0.15, 0.5], [last + 0.7, 0]], g);
    },
  },
  /** Nobody holds it, and it winds: four teeth of the drum, one length over it, and all of her is dragged along. It stops as it began, all at once. */
  "capstan.hauls": {
    bus: "effects", takes: 2, ms: 1900, level: -3,
    draw: (b, take, out) => {
      const g = near(b, 0.34, out), hard = b.strain(1.8, g), f = 1 - take * 0.06, teeth = take === 0 ? [0, 0.24, 0.5, 0.79] : [0, 0.27, 0.51, 0.82], until = 1.08 + take * 0.03;
      for (const [i, at] of teeth.entries()) { strike(b, at, 0.5, { freq: 236 * f, ratios: PLATE.slice(0, 5), ring: 0.08, secs: 0.14, hard: 0.36 }, g); thud(b, at, (104 - i * 5) * f, 46, 0.18, 0.72 + i * 0.08, hard); }
      grind(b, [[0.02, 44 * f], [0.6, 53 * f], [until, 40 * f]], [[0.02, 0], [0.1, 0.7], [until - 0.06, 0.95], [until, 0]], hard);
      rubs(b, [[0.05, 0], [0.4, 0.55], [until - 0.05, 0.8], [until, 0]], [[0.05, 190], [until, 330]], g, 17);
      link(b, until, 78 * f, 1.05, hard);
      thud(b, until + 0.01, 62, 29, 0.55, 1.1, hard);
      yields(b, until, until + 0.34, [[0, 130 * f], [0.34, 92 * f]], 0.8, g);
    },
  },
  /** Her hands hold it: every link of it is at its end, one of them creaks, the drum slips back by one tooth, and something of its hull tears with it. Nothing has moved. */
  "capstan.stands": {
    bus: "effects", takes: 3, ms: 1500, level: -5,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), f = [1, 1.07, 0.93][take]!, slips = [0.72, 0.62, 0.8][take]!;
      thud(b, 0, 96 * f, 50, 0.2, 0.7, g);
      trembles(b, [[0, 0], [0.2, 0.8], [slips, 1], [slips + 0.3, 0.3], [1.4, 0]], 54 * f, g);
      stretch(b, 0.04, slips - 0.04, [[0, 168 * f], [slips - 0.04, 296 * f]], [[0, 26], [slips - 0.04, 150]], 0.62, g);
      grind(b, [[0.1, 62 * f], [slips, 84 * f]], [[0.1, 0], [slips - 0.05, 0.5], [slips, 0]], g);
      strike(b, slips, 0.6, { freq: 236 * f, ratios: PLATE.slice(0, 5), ring: 0.08, secs: 0.14, hard: 0.36 }, g);
      thud(b, slips, 128 * f, 54, 0.2, 0.8, g);
      bolts(b, slips + 0.05, slips + 0.5, 3, 0.36, g);
    },
  },
  /**
   * The last length is in, and the press shuts, which has been silent until then (`sound.waits`): both its plates are against her at once, and go on, for most of a second, and what
   * is between them gives; they open; and the whole chain runs out again.
   */
  "capstan.press": {
    bus: "effects", takes: 1, ms: 4300, level: 2,
    draw: (b, _take, out) => {
      const g = near(b, 0.36, out), hard = b.strain(3, g), under = b.strain(2, g), at = 0, opens = 1.02;
      for (const [after, f, l] of [[0, 64, 1.5], [0.028, 52, 1.6]] as const) {
        thud(b, at + after, f, 23, 0.7, l, hard);
        for (const [i, r] of [1, 1.6, 2.5, 3.9].entries()) slab(b, at + after + i * 0.002, 46 * r, 0.9 - i * 0.14, hard, 0.3 - i * 0.03);
      }
      gust(b, [[at, 0], [at + 0.003, 1.3], [at + 0.06, 0.6], [at + 0.16, 0]], "bandpass", [[at, 1200], [at + 0.16, 280]], 0.6, hard);
      grind(b, [[at + 0.1, 32], [at + 0.7, 47], [opens, 41]], [[at + 0.1, 0], [at + 0.3, 0.8], [opens - 0.08, 1], [opens, 0]], under);
      yields(b, at + 0.12, opens, [[0, 84], [0.6, 172], [0.9, 236]], 1.5, under);
      trembles(b, [[at + 0.1, 0], [at + 0.6, 1], [opens, 1.2], [opens + 0.7, 0]], 41, g);
      for (const [t, f, l] of [[0.34, 212, 0.6], [0.61, 246, 0.75], [0.78, 188, 0.9], [0.94, 164, 1.1]] as const) cracks(b, at + t, f, l, under);
      // Open again, and all of it runs out: faster and faster, and one link that is the last.
      thud(b, opens, 58, 96, 0.4, 0.9, g);
      for (let i = 0; i < 15; i++) link(b, opens + 0.2 + 1.05 * (1 - (1 - i / 15) ** 1.7), mix(92, 128, i / 14) * b.between(0.94, 1.06), 0.32 + 0.012 * i, g);
      link(b, opens + 1.5, 70, 0.95, hard);
      gust(b, [[opens + 0.2, 0], [opens + 0.9, 0.4], [4, 0]], "lowpass", [[opens, 240], [4, 80]], 0.7, inside(b, 0.5, g));
    },
  },
  /** It is broken: the chain goes first, link after link from her side to the drum, faster and faster; its end is torn out of her; the drum, which holds nothing now, runs away with itself, and the hull with it. */
  "capstan.breaks": {
    bus: "effects", takes: 1, ms: 4300, level: 1.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.36, out), hard = b.strain(2.2, g), torn = 0.66;
      for (const [i, at] of [0, 0.22, 0.38, 0.49, 0.56].entries()) link(b, at, 84 * 1.13 ** i, 0.8 + i * 0.06, hard);
      thud(b, torn, 150, 36, 0.5, 1.4, hard);
      gust(b, [[torn, 0], [torn + 0.004, 1.2], [torn + 0.09, 0.4], [torn + 0.24, 0]], "bandpass", [[torn, 1500], [torn + 0.24, 420]], 0.7, hard);
      wet(b, torn + 0.02, torn + 0.42, 300, 1000, 0.9, g);
      stretch(b, torn, 0.2, [[0, 420], [0.2, 180]], [[0, 230], [0.2, 40]], 0.8, g);
      const runs = b.gain(1, g);
      line(runs.gain, [[0.9, 1], [3.1, 0.8], [3.5, 0]]);
      engine(b, 0.92, 3.3, [[0.92, 9], [1.7, 24], [2.2, 21], [3.3, 3]], [[0.92, 0.5], [1.7, 1], [2.4, 0.7], [3.3, 0.3]], runs, 1.1);
      grind(b, [[0.9, 46], [1.75, 98], [2.3, 74], [3.1, 33]], [[0.9, 0], [1.1, 0.7], [1.8, 1], [2.4, 0.6], [3.1, 0]], hard);
      for (const [i, at] of [1.72, 1.98, 2.4].entries()) { slab(b, at, 74 - i * 10, 1 - i * 0.16, hard, 0.32); thud(b, at, 104 - i * 12, 32, 0.46, 1 - i * 0.15, hard); }
      bolts(b, 1.7, 3.2, 12, 0.42, g);
    },
  },
} as const satisfies Record<string, Drawn>;
