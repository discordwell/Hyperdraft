// Sentence, one of the last ships of the third act (asked for so, 2026-12-23): it strikes once in the whole fight. Until then there is one low note a turn, the Court's own (them.ts),
// swung as a pendulum is, from one side of her and from the other, and each is nearer than the one before; and in the turn it is due, everything. Nothing here is played faster or slower.

import { cracks, slab, trembles, yields } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, inside, strike, thud } from "./flesh.ts";
import type { Bench } from "./kit.ts";
import { BAR, line } from "./kit.ts";
import { grind, near, shutters, tone } from "./them.ts";

/** The note of it: it is struck, and rings out by itself, which nothing else of theirs does. */
function tolls(b: Bench, at: number, loud: number, long: number, out: AudioNode): void {
  const g = b.gain(0, out);
  line(g.gain, [[at, 0], [at + 0.012, loud], [at + long * 0.3, loud * 0.5], [at + long, 0]]);
  for (const [r, l, off] of [[1, 0.5, 0.35], [2, 0.42, -0.5], [3, 0.3, 0.6], [4, 0.2, -0.8], [6, 0.1, 1]] as const) { b.osc("sine", 55 * r, at, at + long + 0.01, b.gain(l, g)); b.osc("sine", 55 * r + off, at, at + long + 0.01, b.gain(l * 0.45, g)); }
  thud(b, at, 110, 55, 0.3, 0.6 * loud, out);
}

export const SENTENCE = {
  /** It is there, and says nothing: a tick, a long way off; then what hangs in it is let go for the first time. */
  "sentence.comes": {
    bus: "effects", takes: 2, ms: 3900, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.44, out);
      shutters(b, 0.02, 0.8, out);
      gust(b, [[0.5, 0], [[1.24, 1.3][take]!, 0.4], [[1.4, 1.46][take]!, 0.1], [2.2, 0]], "lowpass", [[0.5, 90], [1.3, 260], [2.2, 90]], 0.8, g);
      tolls(b, [1.32, 1.38][take]!, 0.95, 2.3, g);
    },
  },
  /** One more turn is over: it swings through, once, and there is the note. The first take comes from one side, the other from the other. */
  "sentence.tolls": {
    bus: "effects", takes: 2, ms: 2500, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.36, out), at = 0.34;
      gust(b, take === 0 ? [[0, 0], [at, 0.42], [at + 0.3, 0.06], [0.9, 0]] : [[0, 0], [at - 0.12, 0.12], [at + 0.02, 0.42], [0.9, 0]], "lowpass", take === 0 ? [[0, 110], [at, 290], [0.9, 120]] : [[0, 260], [at, 200], [0.9, 90]], 0.8, g);
      tolls(b, at, 0.95, 2, g);
      shutters(b, [1.2, 1.42][take]!, 0.22, out);
    },
  },
  /**
   * What was written over it from the first turn on. It touches her everywhere at once: the note, with all there is in it, and after it nothing, for longer than one can bear; then her
   * whole length answers, bone after bone, from the middle out; and the tone goes on, as it did before, and stops.
   */
  "sentence.falls": {
    bus: "effects", takes: 1, ms: 5400, level: 3,
    draw: (b, _take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(3.4, g), under = b.strain(2, g), back = 0.95;
      for (const [f, l] of [[55, 1.7], [82.5, 1.2], [110, 1]] as const) thud(b, 0, f, f * 0.4, 0.62, l, hard);
      for (const [i, f] of [55, 73, 110, 147, 220, 330].entries()) slab(b, i * 0.0015, f, 1 - i * 0.11, hard, 0.3 - i * 0.03);
      gust(b, [[0, 0], [0.002, 1.6], [0.07, 0.8], [0.42, 0.2], [0.5, 0]], "bandpass", [[0, 1500], [0.5, 240]], 0.6, hard);
      grind(b, [[0.02, 55], [0.44, 38]], [[0.02, 0], [0.06, 1], [0.4, 0.7], [0.44, 0]], hard);
      // Nothing; and then she knows.
      thud(b, back, 48, 24, 0.9, 1.2, under);
      yields(b, back, back + 1.1, [[0, 118], [0.6, 74], [1.1, 96]], 1.4, under);
      trembles(b, [[back, 0], [back + 0.3, 1.1], [back + 1.4, 0.7], [back + 2.6, 0]], 39, g);
      for (let i = 0; i < 9; i++) cracks(b, back + 0.1 + 0.15 * i + b.between(0, 0.05), [214, 238, 189, 262, 171, 226, 156, 199, 143][i]!, 0.95 - i * 0.06, under);
      for (let i = 0; i < 8; i++) strike(b, back + 0.9 + i * 0.11, 0.3 * 0.86 ** i, { freq: 132 - i * 7, ratios: BAR.slice(0, 3), ring: 0.8, secs: 1.4, hard: 0.08 }, inside(b, 0.5, g));
      tone(b, 3.1, 4.7, 0.7, out);
    },
  },
  /** It is broken before it was said, or after it: what hangs in it stops in the middle of a swing, the note begins, and does not end as it should but falls, further than it ever went; and then its staves. */
  "sentence.breaks": {
    bus: "effects", takes: 1, ms: 4700, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.42, out), hard = b.strain(1.9, g), at = 0.62;
      gust(b, [[0, 0], [0.3, 0.5], [0.34, 0]], "lowpass", [[0, 110], [0.3, 300]], 0.8, g);
      shutters(b, 0.34, 1, out);
      thud(b, at, 124, 30, 0.8, 1.5, hard);
      gust(b, [[at, 0], [at + 0.004, 1], [at + 0.1, 0.4], [at + 0.5, 0]], "lowpass", [[at, 1900], [at + 0.5, 200]], 0.6, hard);
      const falls = b.gain(0, g);
      line(falls.gain, [[at, 0], [at + 0.02, 0.9], [at + 1.4, 0.6], [at + 2.6, 0]]);
      for (const [r, l] of [[1, 0.5], [2, 0.4], [3, 0.3], [4, 0.2], [6, 0.1]] as const) line(b.osc("sine", 55 * r, at, at + 2.61, b.gain(l, falls)).frequency, [[at, 55 * r], [at + 0.3, 55 * r], [at + 2.6, 27.5 * r]]);
      for (let i = 0; i < 6; i++) { strike(b, at + 0.3 + i * 0.29, 0.66 - i * 0.06, { freq: 349 * 0.86 ** i, ratios: BAR, ring: 1.4, secs: 1.7, hard: 0.28 }, g); thud(b, at + 0.3 + i * 0.29, 112 - i * 6, 46, 0.24, 0.5, g); }
      grains(b, at, at + 1.6, 26, 300, 1200, 0.5, g, 1.5, 0.02);
    },
  },
} as const satisfies Record<string, Drawn>;
