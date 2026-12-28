// Appeal, one of the last ships of the third act (asked for so, 2026-12-23): a wall, and in it the three ships that have cost her the most, which are heard again. It has no voice of its
// own but the Court's one tone (them.ts): what is heard of it is stone that moves without a seam, a dry tick, and whoever comes out of it, as they were heard before and a shade lower
// (`sound.appeal`, mouth.ts). Nothing here is ever played faster or slower, as with all of the Court.

import { grind, near, shutters, tone } from "./them.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, inside, stretch, strike, thud } from "./flesh.ts";
import type { Bench } from "./kit.ts";
import { BAR, line } from "./kit.ts";
import { trembles } from "./bites.ts";

/** After so long the wall stands (`stone` in client/fight/entry.ts); after so long one of its niches is open. s */
const STANDS = 0.7;
export const OPENED = 0.62;

/** Stone as long as a street on stone, without a slip in it: dry, even, and it stops at once. */
function slides(b: Bench, from: number, until: number, loud: number, out: AudioNode): void {
  const g = b.gain(0, out);
  line(g.gain, [[from, 0], [from + 0.08, loud], [until - 0.02, loud], [until, 0]]);
  gust(b, [[from, 1], [until, 1]], "lowpass", 170, 0.8, g);
  gust(b, [[from, 0.34], [until, 0.42]], "bandpass", [[from, 540], [until, 610]], 2.2, g);
  for (const [f, l] of [[82.5, 0.3], [165, 0.16]] as const) b.osc("sine", f, from, until, b.gain(l, g));
}
/** And comes against stone. */
function meets(b: Bench, at: number, freq: number, loud: number, out: AudioNode): void {
  thud(b, at, freq, freq * 0.42, 0.34, loud, out);
  strike(b, at + 0.001, 0.42 * loud, { freq: freq * 1.9, ratios: BAR.slice(0, 3), ring: 0.12, secs: 0.22, hard: 0.2 }, out);
}
/** A crack in what has none: one dry line through it, that ends. */
function splits(b: Bench, from: number, secs: number, loud: number, out: AudioNode): void {
  stretch(b, from, secs, [[0, 340], [secs, 760]], [[0, 90], [secs * 0.6, 230], [secs, 60]], loud, out);
  grains(b, from, from + secs, 12, 520, 1500, 0.5 * loud, out, 1, 0.012);
}

export const APPEAL = {
  /** It stands there: the wall is slid before her and meets its other half, and there is the tone, for as long as it always is. Its niches shut under it, each by itself (`appeal.shuts`). */
  "appeal.comes": {
    bus: "effects", takes: 2, ms: 2900, level: -5.5,
    draw: (b, take, out) => {
      const g = near(b, 0.42, out);
      slides(b, 0, STANDS, 0.8, g);
      meets(b, STANDS, 92, 1.1, g);
      tone(b, STANDS + [0.2, 0.26][take]!, 2.5, 0.6, out);
    },
  },
  /** One of its three niches shuts, on somebody she knows: a tick, and stone on stone. */
  "appeal.shuts": {
    bus: "effects", takes: 3, ms: 750, level: -7,
    draw: (b, take, out) => { shutters(b, 0.002, 1, out); meets(b, 0.004, [118, 104, 88][take]!, 0.8, near(b, 0.42, out)); },
  },
  /** One of its niches opens: a tick, the stone goes aside, the tone behind it is there and stops, and what stood in there is out at `OPENED`. */
  "appeal.opens": {
    bus: "effects", takes: 2, ms: 1700, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.36, out);
      shutters(b, 0.01, 0.9, out);
      slides(b, 0.07, OPENED, 0.7, g);
      meets(b, OPENED, 101, 0.8, g);
      tone(b, 0.1, OPENED + 0.02, 0.6, out);
      gust(b, [[OPENED, 0], [OPENED + 0.12, 0.42], [[1.35, 1.5][take]!, 0]], "lowpass", [[OPENED, 260], [1.5, 90]], 0.8, inside(b, 0.5, g));
    },
  },
  /** It mends whoever is out: what was broken off goes back to where it was, piece by piece, faster and faster, and is whole with one tick. It is a breaking that is heard from its end. */
  "appeal.mends": {
    bus: "effects", takes: 2, ms: 1300, level: -7.5,
    draw: (b, take, out) => {
      const g = near(b, 0.24, out), shut = [0.74, 0.8][take]!;
      tone(b, 0.02, shut, 0.45, out);
      for (let i = 0; i < 9; i++) { const at = shut * (1 - (1 - (i + 1) / 10) ** 1.9); strike(b, at, 0.2 + 0.05 * i, { freq: [262, 330, 294, 392, 349, 440, 392, 494, 466][i]!, ratios: BAR.slice(0, 2), ring: 0.05, secs: 0.1, hard: 0.25 }, g); }
      gust(b, [[0, 0], [shut - 0.02, 0.34], [shut, 0]], "bandpass", [[0, 320], [shut, 900]], 1.4, g);
      shutters(b, shut, 1, out);
      thud(b, shut, 120, 58, 0.18, 0.7, g);
    },
  },
  /** One of the three is broken, and with it a third of the wall: a line runs through the stone, one slab leans out and is gone, and the tone goes on beside it as if nothing were. */
  "appeal.third": {
    bus: "effects", takes: 2, ms: 2600, level: -2.5,
    draw: (b, take, out) => {
      const g = near(b, 0.4, out), hard = b.strain(1.6, g), f = [1, 0.89][take]!;
      splits(b, 0, 0.34, 0.8, g);
      meets(b, 0.36, 108 * f, 1.2, hard);
      for (const [i, at] of [0.36, 0.52, 0.8].entries()) strike(b, at, 0.5 - i * 0.1, { freq: 233 * f * 0.84 ** i, ratios: BAR.slice(0, 4), ring: 0.7, secs: 1, hard: 0.24 }, g);
      grind(b, [[0.4, 41 * f], [1.2, 30 * f]], [[0.4, 0], [0.55, 0.5], [1.2, 0]], g);
      thud(b, 1.24, 72 * f, 32, 0.6, 0.9, g);
      tone(b, 0.9, 2.3, 0.5, out);
    },
  },
  /**
   * The third of them, and all of it: the tone is cut off in the middle, which it never was before; nothing, for as long as a breath; then the whole wall comes down in one
   * piece, the slabs one after another, and there is no tone behind it.
   */
  "appeal.breaks": {
    bus: "effects", takes: 2, ms: 4700, level: 1,
    draw: (b, take, out) => {
      const g = near(b, 0.42, out), hard = b.strain(2.1, g), falls = [0.86, 0.94][take]!;
      tone(b, 0, 0.42, 0.9, out);
      shutters(b, 0.42, 1, out);
      splits(b, falls - 0.3, 0.29, 0.9, g);
      thud(b, falls, 112, 28, 0.9, 1.6, hard);
      meets(b, falls + 0.004, 74, 1.3, hard);
      gust(b, [[falls, 0], [falls + 0.005, 1.1], [falls + 0.12, 0.5], [falls + 0.7, 0]], "lowpass", [[falls, 1900], [falls + 0.7, 180]], 0.6, hard);
      grind(b, [[falls + 0.05, 52], [falls + 0.9, 33], [falls + 1.8, 26]], [[falls + 0.05, 0], [falls + 0.2, 0.9], [falls + 1, 0.5], [falls + 1.8, 0]], hard);
      // Three thirds of it, and each in three.
      for (let i = 0; i < 9; i++) {
        const at = falls + 0.12 + 0.19 * i + 0.09 * Math.floor(i / 3);
        strike(b, at, 0.72 - i * 0.05, { freq: 392 * 0.84 ** i, ratios: BAR, ring: 1.2, secs: 1.5, hard: 0.28 }, g);
        thud(b, at, 124 - i * 6, 44, 0.26, 0.62 - i * 0.04, g);
      }
      grains(b, falls + 0.1, falls + 2.4, 46, 300, 1300, 0.55, g, 1.4, 0.02);
      trembles(b, [[falls, 0], [falls + 0.3, 0.9], [falls + 1.4, 0.5], [falls + 2.8, 0]], 41, g);
      gust(b, [[falls + 0.6, 0], [falls + 1.4, 0.45], [4.5, 0]], "lowpass", [[falls + 0.6, 260], [4.5, 80]], 0.8, inside(b, 0.6, g));
    },
  },
} as const satisfies Record<string, Drawn>;
