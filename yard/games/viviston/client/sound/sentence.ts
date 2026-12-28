// Sentence, one of the last ships of the third act (asked for so, 2026-12-24): a wall of twelve blocks of stone that hangs over her, comes one step nearer each turn, and is down on her
// twice in the whole fight. Until then there is one low note a turn, the Court's own (them.ts), as it stands still again; in the turn it is due everything. What moves in it is stone:
// it slides and knocks, and nothing of it rings. The board says when (client/fight/voice-great.ts). Nothing here is played faster or slower.

import { cracks, rubs, trembles, yields } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { gust, inside, strike, thud } from "./flesh.ts";
import type { Bench, Points } from "./kit.ts";
import { BAR, line, mix } from "./kit.ts";
import { near, shutters, sings } from "./them.ts";

/** The note of it: it is struck, and rings out by itself, which nothing else of theirs does. */
function tolls(b: Bench, at: number, loud: number, long: number, out: AudioNode): void {
  const g = b.gain(0, out);
  line(g.gain, [[at, 0], [at + 0.012, loud], [at + long * 0.3, loud * 0.5], [at + long, 0]]);
  for (const [r, l, off] of [[1, 0.5, 0.35], [2, 0.42, -0.5], [3, 0.3, 0.6], [4, 0.2, -0.8], [6, 0.1, 1]] as const) { b.osc("sine", 55 * r, at, at + long + 0.01, b.gain(l, g)); b.osc("sine", 55 * r + off, at, at + long + 0.01, b.gain(l * 0.45, g)); }
  thud(b, at, 110, 55, 0.3, 0.6 * loud, out);
}
/** Stone slides on stone: it sticks and slips, dry, and all of its weight is in it. */
function slides(b: Bench, from: number, until: number, freq: number, loud: number, out: AudioNode): void {
  const long = until - from, much: Points = [[from, 0], [from + long * 0.25, loud], [from + long * 0.85, loud * 0.8], [until, 0]];
  rubs(b, much, [[from, freq * 0.8], [until, freq * 1.15]], out, 29);
  gust(b, much.map(([t, l]) => [t, 0.7 * l] as const), "lowpass", 130, 0.8, out);
}
/** A block of it comes away from the others, or against them: one dull knock. */
function knocks(b: Bench, at: number, low: number, loud: number, out: AudioNode): void {
  thud(b, at, low, low * 0.5, 0.2, 0.8 * loud, out);
  gust(b, [[at, 0], [at + 0.003, 0.7 * loud], [at + 0.045, 0]], "bandpass", [[at, low * 7], [at + 0.045, low * 3]], 0.9, out);
}
/** Her whole length answers, bone after bone, from the middle out; and it goes on in all of her. */
function answers(b: Bench, at: number, loud: number, g: AudioNode): void {
  const under = b.strain(2, g);
  for (let i = 0; i < 9; i++) cracks(b, at + 0.11 * i + b.between(0, 0.04), [214, 238, 189, 262, 171, 226, 156, 199, 143][i]!, loud * (0.95 - i * 0.07), under);
  for (let i = 0; i < 7; i++) strike(b, at + 0.5 + i * 0.12, 0.3 * loud * 0.84 ** i, { freq: 132 - i * 7, ratios: BAR.slice(0, 3), ring: 0.8, secs: 1.4, hard: 0.08 }, inside(b, 0.5, g));
}

export const SENTENCE = {
  /** A line is drawn in the dark, from the middle to both ends; twelve blocks are drawn over it, one after the other; and then the stone is there, with its note. */
  "sentence.comes": {
    bus: "effects", takes: 2, ms: 3900, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.44, out);
      for (const to of [330, 146.7]) sings(b, [[0.04, 220], [0.8, to]], [[0.04, 0], [0.2, 0.12], [0.72, 0.16], [0.8, 0]], g);
      rubs(b, [[0.04, 0], [0.15, 0.1], [0.75, 0.16], [0.8, 0]], [[0.04, 330], [0.8, 560]], g, 60);
      for (let i = 0; i < 11; i++) knocks(b, 0.66 + 0.05 * i, [171, 158, 184, 149, 166, 139, 176, 152, 143, 161, 134][(i + 4 * take) % 11]!, 0.13 + 0.012 * i, g);
      tolls(b, [1.32, 1.36][take]!, 0.95, 2.3, g);
    },
  },
  /** One more turn is over: it comes a step nearer, and stands, and there is the note. */
  "sentence.tolls": {
    bus: "effects", takes: 2, ms: 2500, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.36, out), at = 0.34;
      gust(b, take === 0 ? [[0, 0], [at - 0.03, 0.44], [at, 0]] : [[0, 0], [at * 0.5, 0.16], [at - 0.02, 0.44], [at + 0.01, 0]], "lowpass", take === 0 ? [[0, 100], [at, 290]] : [[0, 130], [at, 250]], 0.8, g);
      tolls(b, at, 0.95, 2, g);
      shutters(b, [1.2, 1.42][take]!, 0.22, out);
    },
  },
  /** A twelfth of it is off, and one of its blocks comes out of the wall between the others: from there on it drifts, and is heard no more. */
  "sentence.sheds": {
    bus: "effects", takes: 4, ms: 800, level: -4,
    draw: (b, take, out) => {
      const g = near(b, 0.2, out), f = [1, 0.9, 1.08, 0.95][take]!, until = [0.29, 0.31, 0.27, 0.3][take]!;
      knocks(b, 0.004, 148 * f, 0.6, g);
      slides(b, 0.01, until, 330 * f, 1, g);
      knocks(b, until, 104 * f, 0.9, g);
    },
  },
  /** What was written over it from the first turn on. It touches her everywhere at once: the note, with all there is in it, and after it nothing, for longer than one can bear. */
  "sentence.falls": {
    bus: "effects", takes: 2, ms: 1500, level: 3,
    draw: (b, take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(3.4, g);
      for (const [f, l] of [[55, 1.7], [82.5, 1.2], [110, 1]] as const) thud(b, 0, f, f * 0.4, 0.62, l, hard);
      for (const [i, f] of [73, 96, 131, 174, 220].entries()) knocks(b, i * 0.002, f * [1, 0.94][take]!, 1 - i * 0.12, hard);
      gust(b, [[0, 0], [0.002, 1.6], [0.07, 0.8], [0.42, 0.2], [0.5, 0]], "bandpass", [[0, 1500], [0.5, 240]], 0.6, hard);
      slides(b, 0.03, 0.46, 210, 1.1, hard);
    },
  },
  /** The first time it does not stay: it lies on her, and all of her shakes under it (0.6 s, `RESTS` in fight/blocks.ts); it lifts off, and what was pressed together in her comes apart again; and it draws itself up, further and further away. */
  "sentence.lifts": {
    bus: "effects", takes: 2, ms: 3200, level: -2,
    draw: (b, take, out) => {
      const g = near(b, 0.42, out), off = 0.6;
      trembles(b, [[0, 0], [0.25, 0.8], [off, 1.2], [off + 0.35, 0]], [39, 41][take]!, g);
      slides(b, off - 0.03, off + 0.5, 190, 0.8, g);
      yields(b, off, off + 0.7, [[0, 78], [0.7, 132]], 0.9, g);
      answers(b, off + 0.08, 0.7, g);
      gust(b, [[off, 0], [off + 0.5, 0.5], [off + 1.1, 0.24], [2.5, 0]], "lowpass", [[off, 90], [off + 1.1, 260], [2.5, 130]], 0.8, g);
      for (const r of [1, 2, 3]) sings(b, [[off + 0.3, 55 * r], [2.6, 55 * r]], [[off + 0.3, 0], [off + 0.8, 0.5 / r], [2.6, 0]], g);
    },
  },
  /** The second time it is broken on her: she gives, and then answers from the middle out, and block after block parts from the others and slides off her. */
  "sentence.slides": {
    bus: "effects", takes: 1, ms: 4000, level: -1,
    draw: (b, _take, out) => {
      const g = near(b, 0.42, out), under = b.strain(2, g);
      thud(b, 0, 48, 24, 0.9, 1.1, under);
      yields(b, 0, 1, [[0, 118], [0.55, 74], [1, 96]], 1.2, under);
      answers(b, 0.1, 0.9, g);
      for (let i = 0; i < 8; i++) { const at = 0.22 + 0.27 * i - 0.006 * i * i, l = 1 - 0.09 * i; slides(b, at, at + mix(0.34, 0.5, i / 7), [260, 214, 290, 236, 198, 272, 222, 184][i]!, 0.8 * l, g); knocks(b, at + 0.3, [118, 98, 127, 106, 91, 112, 95, 84][i]!, 0.8 * l, g); }
      trembles(b, [[0, 0], [0.3, 0.9], [1.4, 0.6], [2.7, 0]], 39, g);
    },
  },
  /** It is broken by her hands, before it was said: its light goes out in the middle of the note, which does not end as it should but falls, further than it ever went; and what it was built of comes apart. */
  "sentence.breaks": {
    bus: "effects", takes: 1, ms: 4700, level: 0,
    draw: (b, _take, out) => {
      const g = near(b, 0.42, out), hard = b.strain(1.9, g), at = 0.62;
      knocks(b, 0.004, 132, 0.8, g); slides(b, 0.01, 0.33, 300, 1, g);
      shutters(b, 0.34, 1, out);
      thud(b, at, 124, 30, 0.8, 1.5, hard);
      gust(b, [[at, 0], [at + 0.004, 1], [at + 0.1, 0.4], [at + 0.5, 0]], "lowpass", [[at, 1900], [at + 0.5, 200]], 0.6, hard);
      const falls = b.gain(0, g);
      line(falls.gain, [[at, 0], [at + 0.02, 0.9], [at + 1.4, 0.6], [at + 2.6, 0]]);
      for (const [r, l] of [[1, 0.5], [2, 0.4], [3, 0.3], [4, 0.2], [6, 0.1]] as const) line(b.osc("sine", 55 * r, at, at + 2.61, b.gain(l, falls)).frequency, [[at, 55 * r], [at + 0.3, 55 * r], [at + 2.6, 27.5 * r]]);
      for (let i = 0; i < 7; i++) { const t = at + 0.22 + i * 0.27, l = 1 - i * 0.09; slides(b, t, t + 0.36, 300 - i * 17, 0.7 * l, g); knocks(b, t + 0.28, 128 - i * 6, 0.9 * l, g); }
    },
  },
} as const satisfies Record<string, Drawn>;
