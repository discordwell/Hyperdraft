// Her hold in the new look, and what moves in it (asked for so, 2026-12-23): the blast doors along her back, a container that is let down into its cubicle or taken out of it, a
// piece of a part that is set into her strip, and a bay in which the third piece starts a machine. All of it is heard through her, from within: nothing hisses, squeaks or rings.
// Each begins with the movement, at 0.

import { rubs, slab, trembles, yields } from "./bites.ts";
import type { Drawn } from "./flesh.ts";
import { grains, gust, hit, inside, moan, stretch, thud, wet } from "./flesh.ts";
import type { Bench } from "./kit.ts";
import { line } from "./kit.ts";
import type { People } from "../peoples.ts";
import { OPENS, SHUTS } from "../../look/doors.ts";
import { bolts, engine, flurry, grind, near, shutters, sings, skin, tock, tone } from "./them.ts";

/** The doors are said so many ms ahead of what is drawn here. The player drops a sound that is ready 80 ms too late, and so these have 150, and each strike is still where the picture has it (asked for so, 2026-12-23). */
export const AHEAD = 70;
/** The blast doors are ten leaves. When the nth comes to rest, from 0 on, is told where they are drawn. */
const LEAVES = 10, lands = (way: typeof SHUTS | typeof OPENS, n: number): number => way.runs + way.each * n - AHEAD / 1000;
/** A leaf of steel as thick as a hand and as wide as a street falls shut: its edge meets the one before it, and then all of its weight lies. It is bedded in her hide, so it is dull, and she has it in her back. */
function falls(b: Bench, at: number, low: number, loud: number, out: AudioNode): void {
  slab(b, at - 0.014, low * 2.3, 0.22 * loud, out, 0.03);
  thud(b, at, low, low * 0.6, 0.15, loud, out);
  slab(b, at + 0.002, low * 1.66, 0.42 * loud, out, 0.05);
}
/** The last of them is the lock, the deepest: from here on all of her back is one piece, and she settles under it, once. */
function locks(b: Bench, at: number, f: number, out: AudioNode): void {
  slab(b, at - 0.018, 128 * f, 0.4, out, 0.05);
  thud(b, at, 57 * f, 27, 0.62, 1.7, out);
  thud(b, at + 0.012, 82 * f, 38, 0.3, 0.8, out);
  slab(b, at + 0.002, 88 * f, 0.7, out, 0.17);
  thud(b, at + 0.075, 43 * f, 26, 0.5, 0.6, out);
  yields(b, at + 0.1, at + 0.5, [[0, 92 * f], [0.4, 66 * f]], 0.22, out);
}
/** An empty container is a box of thin steel: what strikes it is dull, and a moment later all of its air answers. */
function box(b: Bench, at: number, loud: number, out: AudioNode, off = 1): void {
  const air = b.filter("peaking", 118 * off, 4, out, 9);
  slab(b, at, 163 * off, 0.5 * loud, air, 0.13);
  slab(b, at + 0.006, 97 * off, 0.45 * loud, air, 0.18);
  thud(b, at, 109 * off, 55, 0.2, 0.8 * loud, air);
}

/** A machine comes forward out of the depth of her into its bay, along the hide on both sides of it, and stands. */
const STANDS = 0.42;
function comes(b: Bench, out: AudioNode, loud = 1): void {
  rubs(b, [[0, 0], [0.1, 0.8 * loud], [STANDS * 0.8, 0.6 * loud], [STANDS + 0.04, 0]], [[0, 150], [STANDS, 290]], out, 16);
  wet(b, 0.03, STANDS + 0.05, 140, 460, 0.35 * loud, out);
  thud(b, STANDS, 88, 40, 0.34, loud, out);
  thud(b, STANDS + 0.05, 74, 37, 0.36, 0.8 * loud, out);
}

export const HOLD = {
  /** A fight begins, and the doors along her back fall shut from her head to her tail: ten heavy leaves, each a little lower than the one before, and the last is the lock. Until the first one strikes there is only the weight that begins to move. Felt more than heard, and below the music. No door of a house, no squeak, no bell (asked for so, 2026-12-23). */
  "doors.shut": {
    bus: "effects", takes: 3, ms: 2700, level: -3.5,
    draw: (b, take, out) => {
      const g = b.filter("lowpass", 900, 0.6, near(b, 0.16, out)), f = 1 + (take - 1) * 0.035, first = lands(SHUTS, 0), last = lands(SHUTS, LEAVES - 1);
      trembles(b, [[0, 0], [first * 0.7, 0.16], [first, 0.1], [last, 0.13], [last + 0.05, 0]], 41 * f, g);
      gust(b, [[0.05, 0], [first, 0.2], [last - 0.05, 0.16], [last, 0]], "lowpass", [[0.05, 70 * f], [first, 190 * f], [last, 95 * f]], 0.8, g);
      for (let n = 0; n < LEAVES - 1; n++) falls(b, lands(SHUTS, n) + b.between(-0.005, 0.005), 138 * f * 0.48 ** (n / (LEAVES - 2)), (0.72 + 0.045 * n) * b.between(0.92, 1.06), g);
      locks(b, last, f, g);
    },
  },
  /** The same where nothing on the page moves: they are shut, and only the lock is heard, at once. */
  "doors.lock": {
    bus: "effects", takes: 2, ms: 1500, level: -3.5,
    draw: (b, take, out) => locks(b, 0.02, 1 + (take - 0.5) * 0.05, b.filter("lowpass", 900, 0.6, near(b, 0.16, out))),
  },
  /** It is won, and they open again: a breath of air as the lock lets go, and the same row the other way round, from her tail to her head, lighter: each stands, a little higher and further off than the one before (asked for so, 2026-12-23). */
  "doors.open": {
    bus: "effects", takes: 3, ms: 1900, level: -4,
    draw: (b, take, out) => {
      const g = b.filter("lowpass", 1000, 0.6, near(b, 0.16, out)), f = 1 + (take - 1) * 0.035, first = lands(OPENS, 0), last = lands(OPENS, LEAVES - 1);
      thud(b, 0.004, 47 * f, 68, 0.2, 0.9, g);
      gust(b, [[0, 0], [0.07, 0.5], [first * 0.6, 0.26], [first + 0.1, 0.07], [last, 0]], "bandpass", [[0, 300 * f], [0.14, 540 * f], [last, 340 * f]], 0.8, g);
      for (let n = 0; n < LEAVES; n++) falls(b, lands(OPENS, n) + b.between(-0.005, 0.005), 76 * f * 2 ** (n / (LEAVES - 1)), (0.6 - 0.032 * n) * b.between(0.92, 1.06), g);
    },
  },
  /** A container is let down into its cubicle: one lower edge of it touches first, then all of it stands, steel on steel, and she has its weight. Nobody drops it. */
  "box.stands": {
    bus: "effects", takes: 3, ms: 1100, level: -7,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), f = 1 + (take - 1) * 0.06, all = 0.07 + take * 0.016;
      box(b, 0, 0.4, g, 1.2 * f);
      box(b, all, 0.85, g, f);
      thud(b, all + 0.004, 71 * f, 37, 0.4, 1, g);
      // It settles by a hair, and what it stands on takes it.
      stretch(b, all + 0.05, 0.26, [[0, 214 * f], [0.26, 158 * f]], [[0, 46], [0.26, 7]], 0.3, g);
      yields(b, all + 0.08, all + 0.4, [[0, 104], [0.32, 84]], 0.35, g);
    },
  },
  /** And one is lifted out: the hand takes up its weight, it sticks for a moment, scrapes free along its corner, and is gone from there. */
  "box.leaves": {
    bus: "effects", takes: 3, ms: 1000, level: -8,
    draw: (b, take, out) => {
      const g = near(b, 0.3, out), f = 1 + (take - 1) * 0.06, free = 0.15 + take * 0.02;
      yields(b, 0, free, [[0, 96], [free, 142]], 0.5, g);
      box(b, free, 0.55, g, 1.1 * f);
      const side = b.filter("peaking", 205 * f, 3, g, 7);
      gust(b, [[free, 0], [free + 0.05, 0.4], [free + 0.2, 0.22], [free + 0.32, 0]], "bandpass", [[free, 300 * f], [free + 0.32, 470 * f]], 1.6, side);
      stretch(b, free + 0.02, 0.22, [[0, 262 * f], [0.22, 370 * f]], [[0, 90], [0.22, 24]], 0.28, side);
      // What bore it comes up again.
      thud(b, free + 0.05, 52, 78, 0.4, 0.75, g);
    },
  },
  /** A hand puts a container away in the middle of a fight: steel into its steel frame, one edge and then all of it, sixty thousandths of a second apart, dry and close, and it stands. The other way round from one that is taken out: nothing gives, scrapes or comes up, all of it goes down and is still (asked for so, 2026-12-23). */
  "stows.box": {
    bus: "effects", takes: 3, ms: 560, level: -3,
    draw: (b, take, out) => {
      const g = b.filter("lowpass", 2600, 0.6, near(b, 0.1, out)), f = 1 + (take - 1) * 0.06, all = 0.06;
      slab(b, 0, 236 * f, 0.55, g, 0.035);
      thud(b, 0, 152 * f, 92, 0.055, 0.5, g);
      slab(b, all, 171 * f, 0.8, g, 0.05);
      slab(b, all + 0.003, 112 * f, 0.4, g, 0.06);
      thud(b, all, 106 * f, 58, 0.12, 0.95, g);
      // And a little of her under it.
      thud(b, all + 0.006, 72 * f, 44, 0.2, 0.5, g);
    },
  },
  /** And a wreck: heavier, and not one thing any more. It comes down on two of its ends, what is loose in it follows, and one piece settles after all the rest (asked for so, 2026-12-23). */
  "stows.wreck": {
    bus: "effects", takes: 3, ms: 950, level: -3.5,
    draw: (b, take, out) => {
      const g = b.filter("lowpass", 2200, 0.6, near(b, 0.16, out)), f = [1, 0.93, 1.07][take]!, all = 0.085 + take * 0.008, late = [0.43, 0.49, 0.38][take]!;
      thud(b, 0, 118 * f, 58, 0.13, 0.7, g);
      slab(b, 0.001, 148 * f, 0.5, g, 0.06);
      thud(b, all, 80 * f, 35, 0.3, 1.15, g);
      for (const [after, r, l] of [[0, 97, 0.75], [0.019, 139, 0.45], [0.05, 187, 0.3]] as const) slab(b, all + after, r * f, l, g, 0.08);
      grains(b, all + 0.03, all + 0.24, 6, 170, 520, 0.4, g, 1.4);
      thud(b, late, 142 * f, 78, 0.09, 0.42, g);
      slab(b, late + 0.002, 204 * f, 0.36, g, 0.055);
    },
  },
  /** A piece of what has joined her is set into her strip: its foot goes in, slowly, to where it stops, and her hide closes round it. */
  "piece.sits": {
    bus: "effects", takes: 3, ms: 1300, level: -6,
    draw: (b, take, out) => {
      const g = near(b, 0.28, out), f = 1 + (take - 1) * 0.06;
      thud(b, 0.005, 132 * f, 72, 0.12, 0.55, g);
      slab(b, 0.007, 208 * f, 0.22, g, 0.07);
      wet(b, 0.05, 0.42, 180, 560, 0.8, g);
      yields(b, 0.06, 0.38, [[0, 172 * f], [0.32, 104 * f]], 0.6, g);
      thud(b, 0.4, 92 * f, 41, 0.3, 1, g);
      slab(b, 0.402, 121 * f, 0.3, g, 0.1);
      // The hide draws tight round it, once, and once more.
      rubs(b, [[0.46, 0], [0.56, 0.45], [0.72, 0.15], [0.82, 0.35], [1.02, 0]], [[0.46, 260], [1.02, 390 * f]], g, 12);
      trembles(b, [[0.42, 0], [0.6, 0.4], [1.05, 0]], 64 + take * 3, g);
    },
  },
  /** The Melk's machine: plate and winch. It coughs, takes up its cable, and pulls. */
  "bay.melk": {
    bus: "effects", takes: 1, ms: 2700, level: 0.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.32, out), hold = b.filter("lowpass", 2600, 0.6, g);
      comes(b, g, 0.8);
      for (const [i, at] of [STANDS + 0.02, STANDS + 0.16].entries()) slab(b, at, 86 + i * 31, 0.7 - i * 0.2, hold, 0.24);
      engine(b, 0.55, 2.4, [[0.55, 4], [0.9, 7], [1.5, 12], [2.4, 12]], [[0.55, 0.5], [0.9, 0.8], [1.5, 1.1], [1.9, 0.8], [2.4, 0]], hold);
      grind(b, [[0.7, 43], [1.35, 62], [1.6, 55], [2.4, 55]], [[0.7, 0], [1.2, 1.1], [1.6, 0.8], [2.4, 0]], hold);
      for (const [at, l, r] of [[0.74, 0.5, 0.8], [0.93, 0.7, 0.74], [1.32, 0.9, 0.66]] as const) hit(b, "chain", 0, at, l, hold, r);
      bolts(b, 1.37, 1.8, 4, 0.5, hold);
      thud(b, 1.36, 98, 42, 0.36, 1, hold);
    },
  },
  /** The Bitaxi's: springs and splinters. Many small things find their places, one after another, are drawn tight, and then it sings. */
  "bay.bitaxi": {
    bus: "effects", takes: 1, ms: 2700, level: 0.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.32, out);
      comes(b, g);
      flurry(b, 0.5, 1.3, 22, 0.6, g);
      // Each spring is wound a little further than the one before.
      for (const [i, at] of [0.58, 0.76, 0.91, 1.04, 1.15, 1.24].entries()) { tock(b, at, 196 * 1.122 ** (i * 1.5), 0.5 + i * 0.05, g); stretch(b, at + 0.01, 0.09, [[0, 240 + i * 45], [0.09, 330 + i * 70]], [[0, 80], [0.09, 200]], 0.35, g); }
      skin(b, 1.36, 104, 1, g);
      thud(b, 1.36, 92, 46, 0.3, 0.7, g);
      sings(b, [[1.3, 392], [1.55, 587], [2.5, 580]], [[1.3, 0], [1.55, 0.4], [2, 0.26], [2.5, 0]], g);
      flurry(b, 1.62, 2.35, 9, 0.28, g);
    },
  },
  /** The Court's: smooth and deep. One dry tick, and it runs as if it had always run. */
  "bay.court": {
    bus: "effects", takes: 2, ms: 2700, level: 0.5,
    draw: (b, take, out) => {
      const g = near(b, 0.32, out), runs = b.gain(0, out);
      comes(b, g, 0.55);
      shutters(b, 0.62, 0.8, out);
      if (take === 1) shutters(b, 0.5, 0.5, out);
      line(runs.gain, [[0, 0], [0.7, 0], [1.4, 1], [1.8, 0.85], [2.6, 0]]);
      tone(b, 0.7, 2.6, 1, runs);
      gust(b, [[0.7, 0], [1.4, 0.35], [2.55, 0]], "bandpass", [[0.7, 165], [1.4, 330], [2.55, 330]], 6, runs);
      thud(b, 1.4, 82, 41, 0.45, 0.8, g);
    },
  },
  /** Her own: flesh and tendon. It is drawn tight, fills, and beats; and it has a throat. */
  "bay.own": {
    bus: "effects", takes: 1, ms: 2700, level: 0.5,
    draw: (b, _take, out) => {
      const g = near(b, 0.36, out);
      comes(b, g);
      stretch(b, 0.46, 0.86, [[0, 128], [0.86, 330]], [[0, 24], [0.6, 110], [0.86, 60]], 0.8, g);
      wet(b, 0.5, 1.35, 170, 640, 0.9, g);
      trembles(b, [[0.6, 0], [1.3, 0.9], [2, 0.3], [2.5, 0]], 55, g);
      for (const [at, l] of [[1.34, 1.1], [1.52, 0.7], [2.12, 0.6], [2.29, 0.35]] as const) thud(b, at, 76, 38, 0.32, l, g);
      moan(b, [[0.95, 58], [1.4, 87], [2.45, 82]], [[0.95, 0], [1.45, 0.5], [1.9, 0.3], [2.45, 0]], [[250, 4, 1], [610, 6, 0.4]], inside(b, 0.5, g));
    },
  },
} as const satisfies Record<string, Drawn>;
/** Whose the machine is (`machineOf` in look/pieces.ts): one of theirs, or her own. */
export type Make = People | "own";
export const bayOf = (whose: Make): keyof typeof HOLD => `bay.${whose}`;
