// The pages: her fingertips, a day, the radio.

import type { Drawn } from "./flesh.ts";
import { gust, some, stretch, strike, thud } from "./flesh.ts";
import type { Bench } from "./kit.ts";
import { PLATE, fall, hz, line, radio } from "./kit.ts";

/** What is on the radio between two knocks: `from` it opens, `until` it shuts. */
function open(b: Bench, from: number, until: number, loud: number, to: AudioNode): void {
  gust(b, [[from, 0], [from + 0.004, loud], [until, loud], [until + 0.006, 0]], "bandpass", 1300, 0.7, to);
  for (const at of [from, until]) gust(b, [[at, 0], [at + 0.001, loud * 9], [at + 0.012, 0]], "bandpass", 1500, 0.8, to);
}

/** The city's half of the song, a note to a day: whoever wastes six of them has heard it go out. */
const OTHER = [69, 71, 69, 66, 64, 62] as const;
/** So long somebody hums before a light is dark (`dark` of `sailing` in look/city/burns.ts), and then nobody does any more. s */
export const CUT = 0.56;

export const PAGE = {
  /** Her hand closes on the title, and there is only water in it: skin, tendon, and it is shut. It is drawn before anybody presses, for it answers the first press there is. */
  closes: {
    bus: "ui", takes: 3, ms: 700, level: -1,
    draw: (b, take, out) => {
      thud(b, 0.006, 124 + take * 7, 60, 0.13, 0.6, out);
      gust(b, [[0, 0], [0.02, 0.5], [0.1, 0.16], [0.26, 0]], "bandpass", [[0, 640], [0.26, 280]], 0.9, out);
      stretch(b, 0.02, 0.42, [[0, 150 + take * 13], [0.42, 270 + take * 22]], [[0, 26], [0.16, 110], [0.25, 48], [0.42, 6]], 0.5, out);
      thud(b, 0.2 + take * 0.014, 104 - take * 5, 46, 0.24, 0.85, out);
    },
  },
  /** Something taken up: skin on skin. */
  take: {
    bus: "ui", takes: 3, ms: 220, level: -2,
    draw: (b, take, out) => {
      gust(b, [[0, 0], [0.02, 0.5], [0.09, 0]], "bandpass", [[0, 700 + take * 60], [0.09, 1500]], 1.2, out);
      const g = b.gain(0, out);
      line(g.gain, [[0.01, 0], [0.018, 0.34], [0.07, 0]]);
      fall(b.osc("sine", 250, 0.01, 0.08, g).frequency, 0.01, 250 + take * 18, 420, 0.03);
    },
  },
  /** And laid down, or pressed. */
  lay: {
    bus: "ui", takes: 3, ms: 300, level: 0,
    draw: (b, take, out) => {
      thud(b, 0.004, 190 - take * 10, 88, 0.12, 0.9, out);
      gust(b, [[0, 0], [0.006, 0.6], [0.07, 0]], "bandpass", [[0, 1100], [0.07, 380]], 1, out);
    },
  },
  /** As if it had not been. */
  undo: {
    bus: "ui", takes: 1, ms: 420, level: -5,
    draw: (b, _take, out) => {
      gust(b, [[0, 0], [0.2, 0.4], [0.225, 0]], "bandpass", [[0, 380], [0.22, 1150]], 1.1, out);
      thud(b, 0.225, 150, 105, 0.09, 0.6, out);
    },
  },
  /**
   * A light of the city goes out, and nothing in the game is quieter (asked for so, 2026-12-24): far off somebody hums one note of the tune over the radio, alone, and stops in the middle
   * of it as the light is dark (`CUT`). The radio stays open a moment longer, and nobody is there. No blow, no click, and she doesn't answer: there is nothing she could feel.
   */
  day: {
    bus: "effects", takes: 6, ms: 1100, level: -29,
    draw: (b, take, out) => {
      const on = radio(b, out), one = b.gain(1, on);
      gust(b, [[0, 0], [0.06, 0.05], [0.84, 0.05], [1.04, 0]], "bandpass", 1100, 0.7, on);
      line(one.gain, [[0, 1], [CUT - 0.03, 1], [CUT, 0]]);
      some(b, 0.05, [[0, OTHER[take % 6]!, 3]], 0.9, { unit: 1, vowel: "oo", singers: 1, loose: 0, low: 0, breath: 0.35, wide: 0 }, one);
    },
  },
  /** One of them has power again: the radio opens and the note is there, and nobody cuts it off. A stand-in (2026-12-24). */
  "lights.on": {
    bus: "effects", takes: 6, ms: 1500, level: -13,
    draw: (b, take, out) => {
      const on = radio(b, out);
      open(b, 0.01, 1.2, 0.04, on);
      some(b, 0.04, [[0, OTHER[take % 6]! + 12, 3]], 0.8, { unit: 1, vowel: "oo", singers: 3, loose: 0.04, low: 0, breath: 0.5, wide: 0.1 }, on);
    },
  },
  /** The radio: it opens, somebody says something, and it shuts. */
  radio: {
    bus: "effects", takes: 2, ms: 3000, level: -11,
    draw: (b, take, out) => {
      const on = radio(b, out);
      open(b, 0.02, 2.8, 0.06, on);
      b.later({ of: "talk", how: { note: take === 0 ? 57 : 50, size: take === 0 ? 0.94 : 1.06, quick: 1.04, lively: 0.6, much: 1 }, secs: 2.9, take }, ([one]) => {
        const g = b.gain(0, on);
        line(g.gain, [[0.04, 0], [0.06, 1.1], [2.7, 1.1], [2.79, 0]]);
        b.play(one!, 0.05, g);
      });
    },
  },
  /** One of the city's quarters says that it is about to: the radio, one word. */
  word: {
    bus: "effects", takes: 2, ms: 700, level: -11,
    draw: (b, take, out) => {
      const on = radio(b, out);
      open(b, 0.02, 0.5, 0.06, on);
      const g = b.gain(1, on);
      line(g.gain, [[0, 1], [0.44, 1], [0.49, 0]]);
      some(b, 0.1, [[0, 57 + take * 4, 0.3]], 1, { unit: 1, vowel: "ah", singers: 1, loose: 0, low: 0, breath: 0.5, wide: 0 }, g);
    },
  },
  /** A choice made: some of them say so. */
  choice: {
    bus: "ui", takes: 2, ms: 1100, level: -2,
    draw: (b, take, out) => {
      thud(b, 0.004, 150, 80, 0.14, 0.7, out);
      some(b, 0.1, [[0, 57, 0.6], [0.6, take === 0 ? 62 : 64, 1.7]], 0.5, { unit: 0.3, singers: 5, loose: 0.02, low: 0.3, breath: 0.3, vowel: "mm" }, out);
    },
  },
  /** She has not got that one: one dull knock on a container, and only the air in it answers. */
  empty: {
    bus: "ui", takes: 1, ms: 420, level: -3,
    draw: (b, _take, out) => {
      thud(b, 0.003, 142, 88, 0.1, 0.85, out);
      strike(b, 0.004, 0.3, { freq: 187, ratios: PLATE, ring: 0.12, secs: 0.26, hard: 0.2 }, out);
      thud(b, 0.045, 96, 82, 0.26, 0.42, out);
    },
  },
  /** It can't be done, and nobody is cross. */
  no: {
    bus: "ui", takes: 1, ms: 300, level: -4,
    draw: (b, _take, out) => {
      for (const at of [0, 0.1]) thud(b, at + 0.004, 128, 84, 0.09, 0.8, out);
    },
  },
} as const satisfies Record<string, Drawn>;
