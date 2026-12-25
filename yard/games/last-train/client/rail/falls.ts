// How an act's boss goes, each in his own way (beats.tsx has how long the page waits for it). The first comes off the
// rails: his nose goes down, he ploughs the earth up, his tender runs up on him, his boiler bursts, and his crane, coming
// on behind, goes over with him. The town on wheels loses its houses from the back to the front and goes down on its nose.
// The furnace's pot comes off its pins, and its own wagon runs onto it. The steamboat's boilers go, and she runs aground.
// The Copy Works casts itself on its own roof. Doctor Sulfur is thrown off his wagon, and his own medicine comes down on him.
// The Devil's horse runs out from under him, and he gets up where he fell; at the last his knees give, he falls on his
// face, and the green goes out of the sky from the horizon up. The land takes whatever lies on it, and her train runs on.
//
// A fall is drawn from a picture of the figure, struck or at rest, cut into parts, each moved by a table of its own. The tables
// go by the stage's time from the fall's own cue, so Fast has every part of it, sooner. Turns are in degrees, clockwise;
// lengths in shares of the picture's longer side.

import { Color, Container, Graphics, Sprite, Texture } from "pixi.js";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { PoseArt } from "../../../../packages/shell/src/stage/actors.ts";
import { standsOf } from "../../content/keys.ts";
import { UP_AGAIN_MS } from "../arrival.ts";
import { POPS_MS, RAMS_MS } from "../blow.ts";
import { DRAW, INK } from "../skin.tsx";
import { HOT, IRON, inked } from "./iron.ts";
import { goesBy } from "./land.ts";
import type { Point } from "./marks.ts";
import { Pen, out, over, scrap } from "./marks.ts";
import type { Outlines } from "./outline.ts";
import type { Going } from "./parts.ts";
import { onRails } from "./ride.ts";
import { GROUNDS } from "./river.ts";
import { seed } from "./smoke.ts";

type Ease = "in" | "out" | "even";
/** Where something is by when: it goes from each value to the next, `in` faster and faster as a thing falls, `out` slower and slower. */
export type Track = readonly (readonly [ms: number, value: number, ease?: Ease])[];
const EASE: Readonly<Record<Ease, (u: number) => number>> = { in: (u) => u * u, out: (u) => 1 - (1 - u) ** 2, even: (u) => u };

export function valueAt(track: Track | undefined, t: number, rest = 0): number {
  if (track === undefined) return rest;
  let was = track[0]!;
  if (t <= was[0]) return was[1];
  for (const now of track) {
    if (t < now[0]) return was[1] + (now[1] - was[1]) * EASE[now[2] ?? "even"]((t - was[0]) / (now[0] - was[0]));
    was = now;
  }
  return was[1];
}

/** A place in a picture: shares of its painted part from the left and from the top. */
type Place = readonly [u: number, v: number];
type Part = {
  readonly name: string;
  /** Its outline in the picture; absent: what the other parts of that picture leave. */
  readonly cut?: readonly number[];
  /** The picture, where it is not the one the figure falls in. */
  readonly pose?: string;
  /** What shows through a hole another part leaves in it: each under those before it, and all of them under its own paint. */
  readonly mended?: readonly { readonly shape: readonly number[]; /** The painting's own colour at a place in it, or one of the skin's. */ readonly ink: string | Place; /** With no line round it: light or shade on what lies under it. */ readonly bare?: true }[];
  /** Where in the painting the colour of the line round those is, for one whose own line is not the skin's. */
  readonly line?: Place;
  /** The point it turns about. */
  readonly about: Place;
  readonly x?: Track;
  readonly y?: Track;
  readonly turn?: Track;
  /** How high it stands, and how large, 1 as painted. */
  readonly tall?: Track;
  readonly size?: Track;
  /** It is cast in iron, and this is how white-hot it is, 1 to 0. */
  readonly cast?: Track;
  /** The part it is fixed to: it goes wherever that one goes. */
  readonly on?: string;
  /** From when until when it is drawn; absent: all along. */
  readonly from?: number;
  readonly until?: number;
  /** The land takes it: from when, and by when it goes as fast as the land. */
  readonly left?: readonly [from: number, by: number];
};
type Burst = { readonly on: string; readonly at: Place; readonly t: number; readonly ms: number; readonly r: number; /** What bursts out, white where it does not say. */ readonly ink?: string };
type Way = {
  readonly art: string;
  readonly pose: string;
  /** How many times as wide as high the painted part of that picture is: its cuts are places in it, so a new picture is cut anew. */
  readonly shape: number;
  /** When it has gone down, and a replay skipped to its end goes on from there; 0 for one who does not stay down. */
  readonly lies: number;
  /** Back to front. */
  readonly parts: readonly Part[];
  /** Where he stood on her train he falls from it to the ground beside it: from when, and by when. */
  readonly drops?: readonly [from: number, by: number];
  /** What is thrown up where a part goes through the ground. */
  readonly earth?: { readonly on: string; readonly at: Place; readonly from: number; readonly to: number };
  readonly bursts?: readonly Burst[];
  /** The steam that goes on coming out of it. */
  readonly hiss?: Burst;
  /** Its lit windows, each a round arch by the middle of its sill, that go dark one after another. */
  readonly lamps?: { readonly on: string; readonly at: readonly Place[]; readonly r: number; readonly from: number; readonly every: number };
  /** When her own train feels it. */
  readonly jolts?: readonly number[];
  /** When it is over: he stands there again, or has run off the page. */
  readonly stands?: number;
  /** What tells it, where that is not his fall: his coming, or that the train runs into it. */
  readonly how?: "comes" | "run";
};

const box = (l: number, t: number, r: number, b: number): readonly number[] => [l, t, r, t, r, b, l, b];
const px = (w: number, h: number, ...at: readonly number[]): readonly number[] => at.map((v, i) => v / (i % 2 === 0 ? w : h));

/** The land takes his whole train by the same measure, so nothing of it comes apart. */
const BRAKES = [50, 1000] as const;

const HANGMAN: Way = {
  art: "enemy/hangman",
  pose: "hit",
  shape: 2.869,
  lies: 950,
  parts: [
    {
      name: "engine",
      about: [0.65, 0.97],
      turn: [[0, 0], [40, 0.9, "out"], [217, -4.4, "in"], [310, -2.8], [430, -4.2], [640, -3.7], [710, -2.2, "out"], [950, -4.2, "in"]],
      y: [[80, 0], [217, 0.004, "in"], [640, 0.01], [710, 0.004, "out"], [950, 0.022, "in"]],
      tall: [[640, 1], [710, 1.03, "out"], [950, 0.93, "in"]],
      left: BRAKES,
    },
    { name: "stack", on: "engine", cut: px(1492, 520, 192, -6, 358, -6, 358, 54, 314, 179, 314, 219, 251, 219, 252, 179, 230, 109, 192, 70), about: [0.187, 0.21], x: [[640, 0], [1170, 0.14]], y: [[640, 0], [840, -0.15, "out"], [1170, 0.12, "in"]], turn: [[640, 0], [1170, 235]] },
    {
      name: "tender",
      cut: px(1492, 520, 1131, 234, 1503, 234, 1503, 527, 1131, 527),
      about: [0.958, 0.98],
      turn: [[0, 0], [290, 1], [470, 16, "out"], [640, 22, "out"], [840, 13, "in"], [890, 16, "out"], [950, 14, "in"]],
      x: [[217, 0], [640, -0.1, "in"], [950, -0.09]],
      y: [[290, 0], [470, -0.006, "out"], [840, 0.008, "in"]],
      left: BRAKES,
    },
    // What the blow threw out of his hands and off his head hangs there, and is left behind on the air, the lightest first.
    { name: "papers", cut: px(1492, 520, 501, 54, 565, -6, 679, -6, 679, 38, 667, 70, 655, 94, 627, 108, 623, 118, 649, 150, 655, 176, 633, 188, 585, 190, 581, 134, 565, 118, 552, 102, 501, 86), about: [0.4, 0.18], x: [[0, 0], [900, 0.3]], y: [[0, 0], [260, -0.06, "out"], [900, 0.24, "in"]], turn: [[0, 0], [900, 210]], left: [0, 300] },
    { name: "book", cut: px(1492, 520, 623, 118, 627, 108, 655, 94, 667, 70, 679, 38, 685, 70, 707, 82, 717, 116, 730, 122, 761, 116, 761, 196, 700, 210, 683, 200, 655, 176, 649, 150), about: [0.465, 0.263], x: [[0, 0], [620, 0.05]], y: [[0, 0], [120, -0.02, "out"], [620, 0.235, "in"], [680, 0.222, "out"], [740, 0.235, "in"]], turn: [[0, 0], [620, 200], [740, 180]], left: [120, 620] },
    { name: "hat", cut: px(1492, 520, 679, -6, 810, -6, 810, 64, 795, 84, 761, 116, 730, 122, 717, 116, 707, 82, 685, 70, 679, 38), about: [0.497, 0.107], x: [[0, 0], [760, 0.09]], y: [[0, 0], [180, -0.06, "out"], [760, 0.285, "in"], [820, 0.265, "out"], [880, 0.285, "in"]], turn: [[0, 0], [760, 330], [880, 345]], left: [180, 760] },
  ],
  earth: { on: "engine", at: [0.09, 0.93], from: 200, to: 880 },
  bursts: [{ on: "engine", at: [0.2, 0.5], t: 640, ms: 430, r: 0.115 }],
  hiss: { on: "engine", at: [0.187, 0.43], t: 830, ms: 1300, r: 0.032 },
  jolts: [217, 640],
};

/**
 * His crane, coupled behind and falling with him, from one cue: it runs on into his tender as he goes into the ground, its
 * rear kicks up, and its jib is torn from its stay and comes down on what stopped it.
 */
const CRANE: Way = {
  art: "enemy/hook_car",
  pose: "idle",
  shape: 1.928,
  lies: 950,
  parts: [
    {
      name: "flat",
      mended: [{ shape: [0.52, 0.742, 0.925, 0.742, 0.962, 0.786, 0.52, 0.786], ink: DRAW.steel }],
      about: [0.15, 0.98],
      turn: [[310, 0], [450, -6, "out"], [610, 0, "in"], [670, -1.6, "out"], [730, 0, "in"]],
      x: [[217, 0], [310, -0.05, "in"], [390, -0.035, "out"]],
      left: BRAKES,
    },
    {
      name: "house",
      on: "flat",
      cut: px(961, 497, 721, -10, 971, -10, 971, 343, 885, 343, 885, 380, 790, 380, 790, 384, 725, 384, 725, 380, 514, 380, 514, 338, 540, 338, 546, 316, 565, 290, 585, 262, 615, 245, 628, 215, 640, 190, 690, 137, 721, 137),
      mended: [{ shape: px(961, 497, 541, 345, 547, 305, 568, 262, 604, 230, 650, 215, 670, 300, 670, 345), ink: DRAW.devil }],
      about: [0.56, 0.765],
      turn: [[310, 0], [510, -4, "out"], [650, -2, "in"], [730, -3, "out"]],
    },
    {
      name: "jib",
      on: "house",
      cut: px(961, 497, -10, -10, 175, -10, 175, 28, 700, 104, 721, 104, 721, 137, 690, 137, 640, 190, 628, 215, 615, 245, 585, 262, 565, 290, 546, 316, 500, 305, 500, 286, 126, 138, 126, 170, 60, 170, -10, 170),
      about: [0.58, 0.6],
      turn: [[310, 0], [390, 3, "out"], [640, -27, "in"], [700, -20, "out"], [780, -26, "in"], [820, -24, "out"], [860, -26, "in"]],
    },
    {
      name: "hook",
      on: "jib",
      cut: px(961, 497, -10, 170, 60, 170, 126, 170, 135, 235, 135, 340, 90, 368, -10, 368),
      about: [0.085, 0.2],
      turn: [[217, 0], [390, 34, "out"], [640, 10, "in"], [750, 78, "out"], [860, 70, "in"]],
    },
  ],
  bursts: [
    { on: "flat", at: [0, 0.82], t: 310, ms: 220, r: 0.05 },
    { on: "jib", at: [0.1, 0.2], t: 640, ms: 260, r: 0.06 },
  ],
  jolts: [310],
};

/**
 * The Company Town: the row of its houses stands on a frame of iron, two of them against the rims of its wheels. Struck, it
 * has reared up and they stand askew on it: they go off it from the back to the front, and it comes down on its nose.
 */
const TOWN: Way = {
  art: "enemy/company_town",
  pose: "hit",
  shape: 1.754,
  lies: 1180,
  parts: [
    {
      name: "frame",
      about: [0.78, 0.99],
      turn: [[0, 0], [340, 0.4], [600, -0.3], [820, -7.7, "in"], [890, -5.7, "out"], [1000, -7.3, "in"]],
      y: [[700, 0], [1000, 0.01]],
      left: [660, 1360],
    },
    { name: "third", cut: px(912, 520, 544, 54, 615, 54, 761, 5, 846, 5, 846, 66, 819, 121, 919, 121, 919, 252, 876, 246, 805, 226, 807, 252, 761, 247, 730, 235, 687, 229, 645, 235, 609, 246, 566, 241, 576, 200, 582, 176, 578, 162, 571, 151, 544, 121), about: [0.881, 0.475], turn: [[0, 0], [340, 46, "in"], [410, 38, "out"], [520, 43, "in"]], x: [[0, 0], [340, 0.1]], y: [[60, 0], [340, 0.245, "in"], [410, 0.225, "out"], [520, 0.247, "in"]], left: [280, 440] },
    { name: "second", cut: px(912, 520, 355, 123, 375, 104, 487, 78, 536, 78, 544, 121, 571, 151, 578, 162, 582, 176, 576, 200, 566, 241, 340, 224, 342, 206, 357, 148), about: [0.619, 0.459], turn: [[270, 0], [360, -4, "out"], [600, 34, "in"], [670, 25, "out"], [780, 30, "in"]], x: [[270, 0], [600, 0.09]], y: [[340, 0], [600, 0.275, "in"], [670, 0.255, "out"], [780, 0.28, "in"]], left: [540, 700] },
    { name: "first", cut: px(912, 520, 105, 194, 131, 199, 152, 194, 189, 190, 225, 195, 256, 205, 274, 213, 340, 224, 342, 206, 357, 148, 355, 123, 375, 104, 312, 95, 268, 57, 250, 57, 220, 75, 216, 54, 198, -7, 114, -7, 114, 36, 85, 55, -6, 55, -6, 182, 105, 177), about: [0.121, 0.363], turn: [[600, 0], [820, -7.7, "in"], [1000, -42, "in"], [1070, -33, "out"], [1180, -38, "in"]], x: [[600, 0], [820, -0.042, "in"], [1000, -0.13]], y: [[600, 0], [820, 0.091, "in"], [1000, 0.3, "in"], [1070, 0.285, "out"], [1180, 0.31, "in"]], left: [940, 1260] },
    { name: "chimney", cut: px(912, 520, 312, 14, 393, 14, 393, 67, 375, 104, 312, 95), about: [0.385, 0.115], x: [[0, 0], [560, 0.16]], y: [[0, 0], [130, -0.05, "out"], [560, 0.47, "in"], [620, 0.45, "out"], [680, 0.47, "in"]], turn: [[0, 0], [560, 250], [680, 262]], left: [130, 560] },
  ],
  earth: { on: "frame", at: [0.2, 0.95], from: 780, to: 1320 },
  bursts: [
    { on: "third", at: [0.9, 0.45], t: 340, ms: 300, r: 0.08 },
    { on: "second", at: [0.59, 0.44], t: 600, ms: 300, r: 0.08 },
    { on: "frame", at: [0.5, 0.6], t: 1000, ms: 430, r: 0.15 },
  ],
  hiss: { on: "frame", at: [0.5, 0.54], t: 1190, ms: 1100, r: 0.04 },
  jolts: [340, 600, 1000],
};

/** A place in the Town's struck picture, in that of it once its front house has gone: the same painting, trimmed 34 px further in at the left and 9 at the top. */
const inTwo = (c: readonly number[]): number[] => c.map((v, i) => (i % 2 === 0 ? (v * 912 - 34) / 880 : (v * 520 - 9) / 511));
const spot = (at: Place): Place => inTwo(at) as unknown as Place;
/** Its second house, whose back wall is seen now. */
const SECOND = px(912, 520, 340, 105, 375, 90, 487, 74, 536, 78, 544, 121, 571, 151, 578, 162, 582, 176, 576, 200, 566, 241, 336, 223, 330, 190, 345, 148);
/** The Town once its front house has gone (rail/house.ts): the same way down, with the two it has left. */
const TOWN_TWO: Way = {
  ...TOWN,
  art: "enemy/company_town_two",
  shape: 1.722,
  parts: TOWN.parts
    .filter((p) => p.name !== "first" && p.name !== "chimney")
    .map((p) => ({ ...p, about: spot(p.about), ...(p.cut === undefined ? {} : { cut: inTwo(p.name === "second" ? SECOND : p.cut) }) })),
  earth: { ...TOWN.earth!, at: spot(TOWN.earth!.at) },
  bursts: TOWN.bursts!.map((b) => ({ ...b, at: spot(b.at) })),
  hiss: { ...TOWN.hiss!, at: spot(TOWN.hiss!.at) },
};

/** The cuts of the house it throws, in the picture of it struck. */
const HOUSE_CUTS = {
  horn: [-0.02, 0.28, 0.24, 0.28, 0.24, 0.5, 0.337, 0.685, 0.322, 0.805, 0.285, 0.815, 0.27, 0.85, -0.02, 0.85],
  roof: [0.31, 0.49, 0.415, 0.46, 0.565, 0.357, 0.66, 0.275, 0.7, 0.295, 0.83, 0.485, 0.935, 0.61, 0.935, 0.668, 0.33, 0.556, 0.31, 0.55],
  stack: [0.28, 0.08, 0.4, -0.02, 0.52, -0.02, 0.52, 0.12, 0.57, 0.28, 0.567, 0.357, 0.415, 0.46, 0.35, 0.36, 0.28, 0.26],
  pot: [0.8, 0.05, 1.02, 0.05, 1.02, 0.42, 0.8, 0.42],
  side: [0.625, 0.6, 0.935, 0.665, 0.935, 0.61, 0.83, 0.485, 0.81, 0.43, 0.97, 0.43, 0.97, 1.02, 0.6, 1.02, 0.628, 0.86, 0.602, 0.76],
} as const;
/** The house shot to bits: it folds up where it stands, and the train goes over the heap. */
const FOLDS: Way = {
  art: "enemy/company_house",
  pose: "hit",
  shape: 1.722,
  lies: 0,
  parts: [
    { name: "stack", cut: HOUSE_CUTS.stack, about: [0.47, 0.42], y: [[0, 0], [130, -0.1, "out"], [430, 0.26, "in"]], x: [[0, 0], [430, -0.05]], turn: [[0, 0], [430, -96], [470, -88, "out"], [520, -94, "in"]], left: [420, 620] },
    { name: "pot", cut: HOUSE_CUTS.pot, about: [0.91, 0.22], y: [[0, 0], [150, -0.16, "out"], [500, 0.4, "in"]], x: [[0, 0], [500, 0.12]], turn: [[0, 0], [500, 260]], left: [500, 640] },
    { name: "walls", about: [0.6, 0.97], tall: [[0, 1], [60, 1.05, "out"], [330, 0.32, "in"], [385, 0.4, "out"], [440, 0.34, "in"]], turn: [[0, 0], [60, -2], [330, 3]], left: [330, 560] },
    { name: "roof", cut: HOUSE_CUTS.roof, about: [0.62, 0.6], y: [[0, 0], [90, -0.06, "out"], [340, 0.17, "in"], [400, 0.15, "out"], [450, 0.17, "in"]], turn: [[0, 0], [90, -3], [340, 9, "in"]], left: [340, 560] },
    { name: "horn", cut: HOUSE_CUTS.horn, about: [0.3, 0.76], y: [[100, 0], [360, 0.08, "in"]], turn: [[0, 0], [110, 7], [360, -50, "in"], [420, -42, "out"], [480, -48, "in"]], left: [360, 560] },
  ],
  bursts: [
    { on: "walls", at: [0.6, 0.75], t: 70, ms: 360, r: 0.24 },
    { on: "walls", at: [0.3, 0.9], t: 330, ms: 280, r: 0.13 },
  ],
  jolts: [330],
};
/** The house run into: the cowcatcher goes in where it stands, and its boards and its horn fly over the engine. */
const RUN_INTO: Way = {
  art: FOLDS.art,
  pose: "hit",
  shape: 1.722,
  lies: 0,
  how: "run",
  parts: [
    { name: "walls", about: [0.42, 0.75], x: [[150, 0], [420, 0.22, "out"], [820, 0.5]], y: [[150, 0], [420, -0.3, "out"], [820, 0.16, "in"]], turn: [[0, 0], [150, -3], [820, 170]], left: [800, 900] },
    { name: "side", cut: HOUSE_CUTS.side, about: [0.77, 0.75], x: [[150, 0], [760, 0.95]], y: [[150, 0], [420, -0.55, "out"], [760, 0.14, "in"]], turn: [[0, 0], [150, 2], [760, -205]], left: [740, 840] },
    { name: "stack", cut: HOUSE_CUTS.stack, about: [0.42, 0.22], x: [[150, 0], [880, 1.35]], y: [[150, 0], [480, -0.75, "out"], [880, 0.42, "in"]], turn: [[150, 0], [880, 430]], left: [860, 940] },
    { name: "roof", cut: HOUSE_CUTS.roof, about: [0.62, 0.5], x: [[150, 0], [900, 1.9]], y: [[150, 0], [500, -0.8, "out"], [900, 0.3, "in"]], turn: [[150, 0], [900, 300]], left: [880, 960] },
    { name: "pot", cut: HOUSE_CUTS.pot, about: [0.91, 0.22], x: [[150, 0], [820, 2.2]], y: [[150, 0], [470, -0.5, "out"], [820, 0.44, "in"]], turn: [[150, 0], [820, 620]], left: [800, 860] },
    { name: "horn", cut: HOUSE_CUTS.horn, about: [0.12, 0.55], x: [[150, 0], [960, 2.7]], y: [[150, 0], [530, -1.05, "out"], [960, 0.24, "in"]], turn: [[150, 0], [960, 560]], left: [940, 1000] },
  ],
  bursts: [
    { on: "side", at: [0.9, 0.85], t: 150, ms: 340, r: 0.3 },
    { on: "walls", at: [0.45, 0.8], t: 210, ms: 300, r: 0.18 },
  ],
  jolts: [150, 260],
};

/**
 * Old Bessemer: its pot, thrown back off its two pins by the blow, comes over and down before its own wagon and rolls, and
 * the white iron goes up out of it; the wagon runs onto it and goes down on its nose, and the wheel behind breaks off its foot
 * and goes over backward.
 */
const BESSEMER: Way = {
  art: "enemy/bessemer",
  pose: "hit",
  shape: 1.605,
  lies: 900,
  parts: [
    { name: "wheel", cut: px(878, 547, 543, 160, 828, 160, 828, 377, 761, 438, 761, 450, 610, 450, 610, 438, 576, 412, 543, 359), about: [0.86, 0.813], turn: [[0, 0], [40, -5, "out"], [420, 74, "in"], [490, 64, "out"], [600, 72, "in"]], x: [[40, 0], [420, 0.05]], y: [[40, 0], [420, 0.15, "in"], [490, 0.135, "out"], [600, 0.155, "in"]], left: [380, 600] },
    {
      name: "wagon",
      about: [0.3, 0.98],
      turn: [[0, 0], [60, 2, "out"], [360, 0, "in"], [500, 8, "out"], [720, -5, "in"], [790, -3, "out"], [900, -4.5, "in"]],
      y: [[360, 0], [500, -0.03, "out"], [720, 0.02, "in"]],
      left: [360, 1000],
    },
    { name: "pot", cut: px(878, 547, 304, 61, 315, 37, 345, 35, 403, 56, 430, 71, 450, 90, 471, 117, 488, 140, 490, 155, 485, 178, 468, 182, 458, 179, 458, 225, 450, 228, 438, 239, 435, 254, 438, 271, 444, 287, 430, 312, 425, 331, 374, 368, 367, 370, 280, 369, 182, 348, 169, 330, 153, 301, 144, 277, 157, 271, 158, 242, 144, 236, 143, 213, 153, 188, 175, 153, 192, 132, 249, 107, 253, 93, 291, 84, 304, 78), about: [0.343, 0.37], turn: [[0, 0], [60, 8, "out"], [360, -154, "in"], [900, -366, "out"]], x: [[0, 0], [360, -0.248], [900, -0.42, "out"]], y: [[0, 0], [60, -0.02, "out"], [360, 0.228, "in"], [450, 0.185, "out"], [550, 0.228, "in"]], left: [500, 1100] },
    { name: "slag", cut: px(878, 547, 419, 31, 591, -10, 688, -10, 688, 84, 623, 102, 576, 113, 515, 122, 497, 140, 488, 140, 471, 117, 450, 90, 430, 71), about: [0.63, 0.11], x: [[0, 0], [560, 0.16]], y: [[0, 0], [130, -0.05, "out"], [560, 0.42, "in"]], turn: [[0, 0], [560, 70]], size: [[380, 1], [560, 0.3, "in"]], until: 560 },
  ],
  earth: { on: "wagon", at: [0.06, 0.95], from: 680, to: 1200 },
  bursts: [
    { on: "wagon", at: [0.31, 0.72], t: 20, ms: 260, r: 0.07 },
    { on: "pot", at: [0.46, 0.2], t: 360, ms: 460, r: 0.17 },
  ],
  hiss: { on: "pot", at: [0.46, 0.2], t: 560, ms: 1200, r: 0.036 },
  jolts: [360, 720],
};

/** Old Bessemer once he has burst: the same way down, his pot cracked already. */
const BESSEMER_TWO: Way = { ...BESSEMER, art: "enemy/bessemer_two" };

/**
 * The Riverboat Queen: her boilers go, her two crowned funnels fold in on each other, her rake drops in the water, and her bow
 * runs up on the land's end (river.ts `GROUNDS`), where she stays with her lamps going out from the bow to the stern.
 */
const QUEEN: Way = {
  art: "enemy/riverboat_queen",
  pose: "hit",
  shape: 2.464,
  lies: 1250,
  parts: [
    {
      name: "boat",
      about: [0.9, 0.98],
      turn: [[0, 0], [60, 0.5], [170, 0], [250, -1.3, "out"], [450, 0.3], [650, 0], [790, 6, "out"], [930, 4, "in"], [1020, 4.9, "out"], [1110, 4.4, "in"]],
      x: [[170, 0], [650, -0.025, "in"], [790, -0.03, "out"]],
      left: GROUNDS.takes,
    },
    { name: "rake", on: "boat", cut: px(1691, 678, -14, 172, 235, 172, 235, 268, 176, 272, 177, 276, 305, 414, 290, 427, 272, 451, 123, 314, -14, 314), about: [0.185, 0.663], turn: [[50, 0], [390, -84, "in"], [470, -74, "out"], [550, -80, "in"], [650, -80], [750, -62, "out"], [910, -72, "in"]] },
    { name: "after", on: "boat", cut: px(1691, 678, 1138, 54, 1309, 54, 1309, 166, 1277, 190, 1241, 227, 1218, 267, 1210, 340, 1085, 340, 1080, 297, 1099, 287, 1111, 242, 1126, 232, 1140, 184, 1138, 125), about: [0.679, 0.490], turn: [[200, 0], [280, 6, "out"], [540, -66, "in"], [600, -57, "out"], [680, -62, "in"], [790, -58, "out"], [910, -63, "in"]] },
    { name: "fore", on: "boat", cut: px(1691, 678, 876, 199, 876, 173, 998, 127, 1012, 147, 1015, 202, 1034, 249, 1042, 272, 1066, 279, 1066, 340, 938, 340, 934, 302, 945, 287, 930, 242, 900, 209), about: [0.592, 0.490], turn: [[170, 0], [250, -6, "out"], [510, 62, "in"], [570, 53, "out"], [650, 58, "in"], [790, 54, "out"], [910, 59, "in"]] },
    { name: "cards", cut: px(1691, 678, 292, 157, 525, 157, 525, 238, 495, 287, 491, 362, 467, 432, 292, 432), about: [0.241, 0.423], x: [[0, 0], [560, -0.05]], y: [[0, 0], [90, -0.012, "out"], [560, 0.22, "in"]], turn: [[0, 0], [560, -34]], left: [300, 560], until: 640 },
    { name: "crown", cut: px(1691, 678, 885, -13, 1080, -13, 1080, 79, 980, 127, 930, 139, 892, 135, 886, 183, 870, 241, 818, 245, 818, 201, 832, 199, 838, 145, 885, 127), about: [0.580, 0.099], x: [[0, 0], [620, 0.05]], y: [[0, 0], [150, -0.04, "out"], [640, 0.32, "in"]], turn: [[0, 0], [640, 290]], left: [420, 640], until: 640 },
    { name: "hat", cut: px(1691, 678, 587, 57, 740, 17, 885, 17, 882, 127, 836, 143, 830, 201, 670, 201, 667, 232, 610, 232, 610, 187, 594, 152), about: [0.433, 0.165], x: [[0, 0], [380, -0.03], [760, 0.01], [1150, -0.03]], y: [[0, 0], [160, -0.035, "out"], [1150, 0.32]], turn: [[0, 0], [380, -16, "out"], [760, 15], [1150, -6]], left: [900, 1300] },
  ],
  earth: { on: "boat", at: [0.167, 0.912], from: 640, to: 1230 },
  bursts: [
    { on: "boat", at: [0.636, 0.506], t: 170, ms: 460, r: 0.1 },
    { on: "boat", at: [0.636, 0.331], t: 520, ms: 300, r: 0.06 },
  ],
  hiss: { on: "boat", at: [0.636, 0.497], t: 630, ms: 1500, r: 0.028 },
  lamps: { on: "boat", at: [[0.392, 0.814], [0.474, 0.814], [0.505, 0.641], [0.551, 0.814], [0.622, 0.814], [0.625, 0.641], [0.693, 0.801], [0.738, 0.632], [0.761, 0.796], [0.785, 0.464]], r: 0.0244, from: 710, every: 75 },
  jolts: [170, 650],
};

/** The horse is off the page by then, five times its own length on. */
const HORSE_GOES = 1150;
/**
 * The Copy Works: the iron of all it had cast has run back into it (copies.ts `RECALLS`), and it casts once more: its arm,
 * flung up by the blow, flies round and knocks on its own roof. A smaller Copy Works grows up there, and is too heavy: the house goes down under it
 * to its eaves, and the great wheel is knocked off its wagon and rolls over all of it and away ahead of her, both oxen in it,
 * at the pace it has, till no page of any width has it.
 */
const WORKS_AT = [1800, 2450] as const;
const COPY_WORKS: Way = {
  art: "enemy/copy_works",
  pose: "cast",
  shape: 1.21,
  lies: 2450,
  parts: [
    { name: "wagon", about: [0.5, 0.98], turn: [[0, 0], [310, 0], [350, 0.5], [410, -0.4], [490, 0], [1100, 0], [1330, -1.4, "in"], [1470, 1, "out"], [1610, 0, "in"]], y: [[1330, 0], [1410, 0.008], [1550, 0]], left: WORKS_AT },
    { name: "house", cut: [0.005, 0.27, 0.135, 0.1, 0.14, 0.06, 0.16, 0.06, 0.155, -0.02, 0.255, -0.02, 0.25, 0.06, 0.275, 0.07, 0.275, 0.13, 0.305, 0.17, 0.31, 0.14, 0.365, 0.14, 0.365, 0.215, 0.402, 0.28, 0.385, 0.315, 0.368, 0.315, 0.368, 0.81, 0.03, 0.81, 0.045, 0.32, 0.005, 0.305], about: [0.2, 0.81], tall: [[850, 1], [1000, 0.97], [1100, 0.98], [1330, 0.36, "in"], [1410, 0.44, "out"], [1510, 0.38, "in"]], turn: [[830, 0], [920, 1.6], [1010, -1.8], [1100, 1.4], [1330, 0]], left: WORKS_AT },
    { name: "small", pose: "idle", cut: box(-0.02, -0.02, 1.02, 1.02), about: [0.5, 1], x: [[0, -0.283]], y: [[0, -0.725], [1100, -0.715], [1330, -0.33, "in"], [1410, -0.38, "out"], [1510, -0.34, "in"]], size: [[370, 0], [710, 0.42, "out"], [830, 0.4]], turn: [[830, 0], [920, 2.4], [1010, -3], [1100, 3], [1330, -6], [1510, -9]], cast: [[370, 1], [850, 1], [1600, 0]], from: 370, left: WORKS_AT },
    { name: "arm", pose: "idle", cut: [0.15, 0.2, 0.3, 0.11, 0.42, 0.04, 0.54, 0.03, 0.68, -0.02, 0.93, -0.02, 0.93, 0.21, 0.75, 0.21, 0.7, 0.14, 0.5, 0.265, 0.385, 0.335, 0.33, 0.34, 0.24, 0.272, 0.15, 0.27], about: [0.204, 0.24], turn: [[0, 4], [310, -168, "in"], [400, -150, "out"], [490, -162, "in"]], size: [[0, 1], [310, 0.6, "in"]], y: [[1100, 0], [1330, 0.36, "in"], [1410, 0.32, "out"], [1510, 0.355, "in"]], left: WORKS_AT },
    { name: "wheel", cut: [0.402, 0.28, 0.383, 0.235, 0.41, 0.17, 0.45, 0.12, 0.5, 0.09, 0.58, 0.04, 0.67, 0.02, 0.76, 0.035, 0.85, 0.08, 0.93, 0.16, 0.985, 0.27, 1.015, 0.4, 1.02, 0.5, 1.01, 0.6, 0.98, 0.7, 0.93, 0.76, 0.87, 0.755, 0.84, 0.81, 0.495, 0.81, 0.47, 0.755, 0.39, 0.755, 0.368, 0.757, 0.368, 0.315, 0.385, 0.315], mended: [{ shape: Array.from({ length: 32 }, (_, i) => [0.668 + 0.322 * Math.cos((i * Math.PI) / 16), 0.44 + 0.387 * Math.sin((i * Math.PI) / 16)]).flat(), ink: DRAW.iron }], about: [0.668, 0.44], turn: [[1330, 0], [2450, -400, "in"], [3230, -957]], x: [[1330, 0], [2450, -2.3, "in"], [3230, -5.5]], y: [[1330, 0], [1540, -0.26, "out"], [1910, 0.158, "in"], [1990, 0.11, "out"], [2070, 0.158, "in"]] },
  ],
  bursts: [
    { on: "house", at: [0.1, 0.2], t: 310, ms: 260, r: 0.07 },
    { on: "house", at: [0.2, 0.7], t: 1330, ms: 460, r: 0.17 },
  ],
  hiss: { on: "house", at: [0.2, 0.6], t: 1550, ms: 1100, r: 0.036 },
  jolts: [310, 1330, 1910],
};

/**
 * Doctor Sulfur's Medicine Show: the blow throws him off his own stage, once round in the air; his six bottles go off one
 * after another while he is up there, each tipping the wagon a little further back, and the last throws the great flask off
 * its top. He comes down on the road sitting, his wagon falls over on its back, and the flask comes down on his own head: all
 * that was in it is his now, and he swells up as he does on what she leaves him. Both slide along with her train until the
 * land takes them, so it is seen in the middle of the page. Regression (a stranger's look, 2026-12-24): the flask burst
 * behind the wagon, half of it past the page's edge and the rest behind the flames of a Wide open.
 */
const SHOW_BOTTLES = [
  [297, 262, 325, 260, 330, 278, 352, 295, 352, 318, 335, 332, 308, 332, 298, 312, 306, 285, 296, 272],
  [384, 298, 410, 302, 408, 318, 402, 335, 404, 352, 390, 368, 365, 362, 350, 345, 354, 326, 372, 318],
  [460, 302, 486, 312, 480, 326, 472, 338, 474, 358, 455, 371, 434, 366, 420, 345, 428, 325, 446, 320],
  [487, 338, 516, 338, 518, 352, 526, 375, 524, 394, 518, 399, 478, 394, 468, 385, 474, 362, 488, 352],
  [538, 342, 568, 345, 568, 360, 576, 385, 570, 407, 528, 401, 520, 385, 528, 365, 540, 357],
  [588, 350, 620, 353, 618, 368, 626, 395, 618, 415, 580, 409, 570, 398, 576, 372, 590, 364],
] as const;
const BOTTLES_AT = [[325, 305], [380, 338], [448, 342], [497, 372], [548, 378], [598, 386]] as const;
const FLASK = px(737, 627, 478, -8, 566, 26, 548, 58, 551, 78, 532, 88, 519, 122, 546, 160, 550, 198, 532, 232, 506, 251, 480, 241, 430, 224, 352, 213, 346, 186, 360, 142, 398, 108, 446, 96, 462, 58, 454, 44, 466, 30, 480, 30);
/** Him with all he has drunk in him, without his wagon. */
const SWOLLEN = px(1281, 1011, 322, 369, 333, 362, 349, 360, 366, 363, 383, 372, 398, 385, 410, 403, 416, 424, 417, 444, 410, 452, 397, 459, 386, 467, 382, 481, 372, 495, 358, 504, 354, 515, 358, 528, 377, 528, 395, 531, 410, 540, 419, 552, 433, 564, 446, 581, 459, 598, 469, 618, 474, 642, 470, 664, 460, 682, 443, 696, 424, 704, 420, 723, 409, 736, 408, 766, 401, 792, 391, 804, 387, 811, 92, 812, 83, 798, 63, 802, 55, 777, 59, 732, 41, 704, 33, 682, 33, 652, 40, 635, 17, 617, -3, 592, -7, 562, 1, 532, 33, 502, 71, 482, 88, 470, 97, 447, 123, 433, 157, 436, 175, 432, 177, 416, 192, 408, 213, 406, 214, 392, 231, 376, 257, 370, 283, 376, 283, 388, 264, 395, 261, 419, 287, 409, 312, 391);
/** The flask is off the wagon, and on him, ms; and the land has them. */
const FLUNG = 900;
const CROWNS = 1480;
const TAKEN = [CROWNS, 2500] as const;
const SHOW: Way = {
  art: "enemy/medicine_show",
  pose: "hit",
  shape: 1.175,
  lies: 2300,
  parts: [
    {
      name: "wagon",
      about: [0.82, 0.985],
      turn: [[0, 0], [130, 6, "out"], [260, 0, "in"], [320, 5, "out"], [380, 3, "in"], [440, 8, "out"], [500, 5, "in"], [560, 11, "out"], [620, 8, "in"], [680, 14, "out"], [740, 11, "in"], [800, 17, "out"], [860, 15, "in"], [960, 21, "out"], [1080, 22], [1480, 69, "in"], [1550, 63, "out"], [1620, 69, "in"]],
      left: TAKEN,
      mended: [
        { shape: px(737, 627, 290, 252, 625, 330, 620, 425, 295, 380), ink: [0.583, 0.727] },
        { shape: px(737, 627, 216, 296, 236, 300, 226, 445, 205, 452), ink: [0.293, 0.65] },
      ],
    },
    ...SHOW_BOTTLES.map((cut, i): Part => ({ name: `bottle${i}`, on: "wagon", cut: px(737, 627, ...cut), about: [BOTTLES_AT[i]![0] / 737, BOTTLES_AT[i]![1] / 627], y: [[0, 0], [POPS_MS[i]! - 110, 0], [POPS_MS[i]!, -0.05, "out"]], turn: [[0, 0], [POPS_MS[i]!, i % 2 === 0 ? -30 : 24]], until: POPS_MS[i]! })),
    { name: "flask", on: "wagon", cut: FLASK, about: [0.607, 0.265], until: FLUNG },
    { name: "doctor", cut: px(737, 627, -8, 330, -8, 262, 85, 260, 88, 232, 114, 212, 160, 205, 206, 233, 205, 264, 212, 288, 212, 308, 230, 322, 227, 345, 212, 352, 208, 400, 204, 446, 110, 439, 60, 433, 20, 427, -8, 398), about: [0.155, 0.54], x: [[0, 0], [900, -0.1], [1000, -0.115]], y: [[0, 0], [360, -0.33, "out"], [900, 0.258, "in"], [980, 0.215, "out"], [1060, 0.258, "in"]], turn: [[0, 0], [900, -368], [980, -352, "out"], [1060, -360, "in"]], until: CROWNS + 30, left: TAKEN },
    { name: "swollen", pose: "drink", cut: SWOLLEN, about: [0.177, 0.802], x: [[0, -0.218]], y: [[0, 0.157]], size: [[CROWNS, 0.55], [1640, 1.2, "out"], [1730, 1.02], [1820, 1.1], [1900, 1.06]], turn: [[1640, 0], [1760, -5, "out"], [1960, 4], [2140, -2], [2300, 0]], from: CROWNS, left: TAKEN },
    // Off the wagon it goes on from where that had it, tipped back as far as the last bottle left it.
    { name: "flung", cut: FLASK, about: [0.607, 0.265], x: [[FLUNG, 0.209], [CROWNS, -0.567]], y: [[FLUNG, -0.036], [1180, -0.36, "out"], [CROWNS, 0.33, "in"]], turn: [[FLUNG, 18.8], [CROWNS, -170]], from: FLUNG, until: CROWNS, left: TAKEN },
  ],
  bursts: [
    ...POPS_MS.map((t, i): Burst => ({ on: `bottle${i}`, at: [BOTTLES_AT[i]![0] / 737, BOTTLES_AT[i]![1] / 627], t, ms: 300, r: 0.055, ink: i % 2 === 0 ? DRAW.lamp : DRAW.moon })),
    { on: "flung", at: [0.607, 0.265], t: CROWNS, ms: 520, r: 0.24, ink: DRAW.lamp },
  ],
  hiss: { on: "wagon", at: [0.93, 0.24], t: 1500, ms: 900, r: 0.026 },
  jolts: [CROWNS],
};

/**
 * The Devil at his table: his train has gone on without him (diner.ts), so nothing pulls his carriage any more. It falls
 * back past every carriage of hers, him standing in it, and grows small on the line behind.
 */
const TABLE: Way = {
  art: "enemy/devil_table",
  pose: "fall",
  shape: 1.26,
  lies: 2700,
  parts: [{ name: "table", about: [0.5, 0.99], x: [[0, 0], [260, -0.05, "out"], [900, 0.1, "in"]], y: [[900, 0], [2700, -0.34, "in"]], size: [[900, 1], [2700, 0.42, "in"]], turn: [[0, 0], [120, 1.2, "out"], [260, -0.8], [420, 0.4], [560, 0]], left: [260, 1300] }],
};

/**
 * The Devil's horse, that rears where it stands and bolts, on ahead of the train and out of the page. Its rider is on it
 * until he is thrown (`THROWN`), and goes from it whole: under him are its saddle, the cloth under that, its girth and its
 * belly, in the painting's own colours and line; the reins go with him from where they leave its neck. Regression (films,
 * 2026-12-24): the land took it back over him as he got up, and at Fast he was behind it until he stood on the train.
 */
const HORSE: Way = {
  art: "enemy/devil",
  pose: "hit",
  shape: 0.96,
  lies: 0,
  stands: HORSE_GOES,
  parts: [
    {
      name: "horse",
      line: [0.2454, 0.5855],
      mended: [
        // The mane where the front rein crossed it, and its lock before the other.
        { shape: px(976, 1017, 381, 271, 384, 271, 387, 272, 391, 272, 395, 273, 398, 274, 402, 276, 405, 278, 409, 280, 414, 281, 419, 283, 424, 284, 426, 285, 425, 287, 421, 288, 416, 290, 413, 292, 411, 294, 410, 296, 409, 299, 408, 300, 409, 309, 369, 309, 369, 271), ink: [0.3970, 0.2670] },
        { shape: px(976, 1017, 371, 340, 374, 340, 379, 341, 383, 342, 387, 343, 389, 345, 391, 348, 393, 351, 395, 353, 398, 355, 402, 357, 406, 358, 407, 360, 406, 362, 403, 363, 399, 365, 395, 367, 392, 370, 388, 373, 385, 377, 383, 379, 371, 379), ink: [0.3929, 0.3515] },
        // The saddle's seat, up to its horn.
        { shape: px(976, 1017, 359, 380, 362, 378, 366, 376, 370, 373, 374, 372, 377, 372, 381, 373, 383, 374, 386, 376, 388, 378, 390, 381, 391, 384, 392, 387, 392, 390, 392, 394, 392, 397, 393, 401, 395, 405, 397, 409, 400, 413, 403, 417, 407, 420, 412, 424, 417, 427, 423, 429, 429, 431, 435, 433, 442, 434, 449, 435, 458, 434, 468, 432, 477, 430, 484, 429, 484, 465, 464, 469, 419, 469, 387, 461, 387, 461, 384, 459, 380, 455, 376, 452, 371, 447, 366, 441, 359, 434, 354, 428, 350, 423), ink: [0.4462, 0.4440] },
        // Its flap, light along the edge.
        { shape: px(976, 1017, 313, 465, 316, 466, 321, 468, 327, 471, 331, 475, 334, 480, 336, 487, 338, 494, 341, 500, 345, 505, 349, 510, 354, 514, 359, 517, 364, 519, 370, 521, 376, 521, 381, 521, 385, 519, 389, 516, 392, 512, 394, 510, 409, 550, 387, 554, 364, 553, 339, 544, 319, 528, 307, 509, 306, 487), ink: [0.4093, 0.5069], bare: true },
        { shape: px(976, 1017, 346, 425, 342, 428, 336, 432, 330, 436, 325, 441, 321, 446, 317, 452, 313, 457, 311, 461, 309, 466, 306, 473, 304, 480, 302, 487, 301, 493, 301, 499, 302, 505, 303, 510, 305, 515, 308, 520, 311, 525, 315, 530, 320, 535, 325, 540, 331, 544, 337, 548, 343, 551, 350, 554, 357, 556, 364, 557, 370, 558, 376, 558, 381, 558, 387, 558, 393, 557, 399, 556, 405, 554, 409, 553, 439, 495, 419, 469, 387, 459, 364, 439), ink: [0.3940, 0.4971] },
        // The cloth, in the flap's shade.
        { shape: px(976, 1017, 279, 495, 319, 515, 379, 555, 409, 565, 399, 583, 383, 579, 359, 574, 329, 565, 304, 553, 285, 541), ink: [0.4810, 0.5757], bare: true },
        { shape: px(976, 1017, 279, 475, 399, 535, 379, 599, 359, 595, 329, 584, 291, 567, 264, 550), ink: [0.4349, 0.5610] },
        // The girth, and the belly's line under it.
        { shape: px(976, 1017, 281, 555, 381, 585, 380, 601, 365, 629, 348, 657, 322, 650, 289, 635, 257, 612), ink: [0.3735, 0.5954] },
      ],
      about: [0.54, 0.98],
      turn: [[0, 0], [230, 9, "out"], [300, 9], [420, -10, "in"], [550, 1, "out"], [680, -13, "in"], [810, -1, "out"], [940, -13, "in"], [1070, -1, "out"]],
      y: [[0, 0], [230, -0.01, "out"], [420, 0], [500, -0.06, "out"], [600, 0, "in"], [700, -0.08, "out"], [810, 0, "in"], [910, -0.09, "out"], [1030, 0, "in"]],
      x: [[300, 0], [HORSE_GOES, -5, "in"]],
    },
    {
      name: "rider",
      on: "horse",
      cut: px(976, 1017, 432, 283, 441, 261, 476, 257, 482, 269, 486, 251, 509, 207, 439, 145, 437, 131, 463, 93, 505, 57, 520, 59, 568, 25, 599, 15, 613, 19, 617, 13, 633, -4, 657, -10, 670, 3, 659, 21, 685, 25, 683, 17, 672, 3, 681, -9, 713, 9, 723, 37, 719, 53, 731, 66, 729, 81, 771, 97, 785, 120, 763, 143, 715, 143, 707, 149, 691, 158, 682, 161, 678, 171, 689, 173, 709, 198, 729, 233, 705, 243, 695, 239, 701, 245, 683, 271, 660, 315, 643, 341, 668, 349, 691, 341, 743, 303, 800, 289, 842, 293, 888, 314, 919, 343, 947, 346, 975, 330, 983, 347, 968, 384, 926, 403, 867, 406, 841, 421, 863, 425, 915, 449, 947, 449, 976, 429, 986, 450, 954, 494, 911, 506, 863, 495, 825, 508, 758, 538, 721, 545, 679, 549, 633, 538, 599, 513, 558, 500, 525, 483, 511, 471, 521, 458, 527, 442, 525, 431, 518, 423, 505, 420, 448, 440, 390, 460, 393, 469, 384, 477, 387, 508, 381, 527, 368, 569, 353, 614, 346, 632, 351, 663, 347, 707, 292, 707, 243, 696, 223, 676, 235, 654, 248, 650, 257, 630, 273, 610, 282, 601, 303, 529, 315, 525, 315, 499, 323, 491, 323, 457, 332, 435, 369, 403, 376, 387, 386, 373, 400, 357, 415, 341, 430, 325, 440, 312, 436, 304, 422, 305, 409, 305, 394, 304, 379, 303, 374, 302, 374, 277, 394, 279, 414, 279, 427, 278, 435, 271, 436, 263),
      about: [0.5, 0.5],
      until: 330,
    },
  ],
};

/** The car he gets up on rolls in from behind on its own rail, how much of its way is left by when, and is under him as he does. */
const CAR_COMES: Track = [[0, 1], [500, 0, "out"]];
/** The Devil thrown: from the saddle, over the grass, and up again on the car that runs after him. */
const THROWN: Way = {
  art: "enemy/devil_aboard",
  pose: "hit",
  shape: 0.66,
  lies: 0,
  how: "comes",
  stands: UP_AGAIN_MS,
  parts: [
    { name: "falls", about: [0.5, 0.55], turn: [[0, 8], [230, 96, "in"], [470, 330], [520, 348]], y: [[0, 0], [90, -0.08, "out"], [230, 0.3, "in"], [350, 0.24, "out"], [470, 0.2, "in"], [520, 0.12]], size: [[0, 0.86], [230, 0.92], [520, 1]], until: 520 },
    { name: "stands", pose: "idle", about: [0.45, 1], tall: [[520, 0.62], [660, 1.04, "out"], [710, 1], [745, 0.955, "out"], [780, 1], [810, 0.97], [850, 1]], turn: [[520, -9], [660, 2, "out"], [710, 0], [745, 4], [780, -3], [815, 3], [850, 0]], y: [[520, 0.02], [660, 0.02], [700, 0]], from: 520 },
  ],
};

/** The Devil at the last. */
const LAST: Way = {
  art: "enemy/devil_aboard",
  pose: "hit",
  shape: 0.66,
  lies: 760,
  parts: [
    { name: "legs", cut: box(-0.02, 0.745, 1.02, 1.02), about: [0.55, 1], tall: [[0, 1], [300, 0.42, "in"], [700, 0.3, "in"]], x: [[300, 0], [700, -0.12]], left: [480, 900] },
    { name: "body", cut: box(-0.02, -0.02, 1.02, 0.79), about: [0.42, 0.75], y: [[0, 0], [300, 0.148, "in"], [480, 0.145], [700, 0.185, "in"], [745, 0.17, "out"], [790, 0.185, "in"]], turn: [[0, 0], [300, 5, "in"], [420, 1, "out"], [700, -82, "in"], [745, -75, "out"], [790, -81, "in"]], left: [480, 900] },
  ],
  drops: [330, 700],
  bursts: [{ on: "body", at: [0.42, 0.3], t: 700, ms: 220, r: 0.07 }],
  jolts: [700],
};

/** One with no way of his own yet: he goes down on his nose, whole, and the land takes him. */
const DOWN: Omit<Way, "art"> = {
  pose: "hit",
  shape: 0,
  lies: 1200,
  parts: [{ name: "all", about: [0.12, 0.98], turn: [[0, 0], [90, 1], [200, -1], [560, -9, "in"], [700, -6, "out"], [900, -11, "in"], [980, -9.5, "out"], [1200, -11, "in"]], y: [[200, 0], [560, 0.02, "in"], [900, 0.07, "in"], [1200, 0.09]], left: [200, 1100] }],
  earth: { on: "all", at: [0.08, 0.95], from: 520, to: 1130 },
  bursts: [{ on: "all", at: [0.35, 0.5], t: 900, ms: 430, r: 0.13 }],
  hiss: { on: "all", at: [0.4, 0.45], t: 1080, ms: 1300, r: 0.035 },
  jolts: [560, 900],
};
const downs = new Map<string, Way>();
/** How whoever is drawn by `art` goes: his own way, or for a boss with none yet (content/foes/rows.ts `stands`) the plain one. */
export function fallOf(art: string): Way | undefined {
  if (FALLS[art] !== undefined || standsOf(art.replace(/^enemy\//, "")) === undefined) return FALLS[art];
  if (!downs.has(art)) downs.set(art, { ...DOWN, art });
  return downs.get(art);
}

/** The ways by what tells them (beats.tsx): whose they are, and by his fall, his coming, or the train's running into it. */
export const FALLS: Readonly<Record<string, Way>> = { [HANGMAN.art]: HANGMAN, [CRANE.art]: CRANE, [TOWN.art]: TOWN, [TOWN_TWO.art]: TOWN_TWO, [FOLDS.art]: FOLDS, [BESSEMER.art]: BESSEMER, [COPY_WORKS.art]: COPY_WORKS, [BESSEMER_TWO.art]: BESSEMER_TWO, [QUEEN.art]: QUEEN, [SHOW.art]: SHOW, [TABLE.art]: TABLE, [HORSE.art]: HORSE, [LAST.art]: LAST };
export const COMES: Readonly<Record<string, Way>> = { [THROWN.art]: THROWN };
export const RUNS: Readonly<Record<string, Way>> = { [RUN_INTO.art]: RUN_INTO };
const wayOf = (art: string, how: "falls" | "comes" | "run"): Way | undefined => (how === "falls" ? fallOf(art) : how === "comes" ? COMES[art] : RUNS[art]);
/** Whoever has a way of his own is cut up before it is wanted. */
const waysOf = (art: string): readonly Way[] => [fallOf(art), COMES[art], ...(art === HORSE.art ? [LAST, THROWN] : art === TOWN.art ? [TOWN_TWO, FOLDS, RUN_INTO] : art === FOLDS.art ? [RUN_INTO] : art === BESSEMER.art ? [BESSEMER_TWO] : [])].filter((w): w is Way => w !== undefined);

/**
 * Whether she leaves it behind where a fight is won: all but the last of them, whom the dark keeps, and one who gets up.
 * Regression (a player's look, 2026-12-24): only what lay whole was reckoned, and of a fight won by running into the
 * house, or by shooting it to pieces, its walls stood among the prizes.
 */
export const isLeftBehind = (w: Way): boolean => w !== LAST && w.stands === undefined;
/**
 * How many times as quick as the land it goes by, for all of it to be off the page as she stands: it has `needs` px of her
 * way to go, and she goes `goes`. A long train is slow to gather speed, and at her hardest pull does not come past what
 * lies at the page's far end.
 */
export const quickerBy = (needs: number, goes: number): number => (needs <= goes ? 1 : (1.03 * needs) / Math.max(1, goes));

/** The dark that comes up over the act's sky as its last boss lies: from when, and by when it is all there. */
const DARK = { from: 620, by: 1400 } as const;
/** How far under the rail he lies who fell from her train, by his own height. */
const BESIDE = 0.62;
/** The clods of earth: how many ms one after another, and how long each is seen. */
const CLOD = { every: 34, ms: 620 } as const;
const HISS_EVERY = 90;

/** A part cut out: its own piece of the picture, where that lies in it, and where the picture's painted part does; cast in iron, `hot` is the same white-hot. */
type Cut = { readonly texture: Texture; readonly hot?: Texture; readonly art: PoseArt; readonly x: number; readonly y: number };
type Base = { readonly x: number; readonly y: number; readonly turn: number; readonly k: number };
type Under = { readonly way: Way; readonly who: FigureId; readonly base: Base; from: number; readonly sprites: ReadonlyMap<string, Container>; readonly far: Map<string, number>; readonly clods: Point[]; readonly lead: Point; readonly drop: number; readonly rail: number; readonly room: number; shook: number; ran: number; /** Once she comes to a stand and would not come past it (`quickerBy`): all of it goes by so much quicker. */ quick: number | null };

/** The page something lies on, as `goesBy` (land.ts) has it, and its right edge. */
type Lies = { readonly rail: number; readonly height: number; readonly scale: number; readonly right: number };

/** How far what she runs into goes before her cowcatcher until it bursts, `now` ms after she sets out for it. */
const pushedBy = (u: Pick<Under, "room">, now: number): number => u.room * EASE.in(over(now, 0, RAMS_MS));

const long = (art: PoseArt): number => Math.max(art.right - art.left, art.bottom - art.top);

export class Falls {
  /** Behind the train and before the sky's own country: the dark. */
  readonly sky = new Graphics();
  /** On the ground under the figures: the shadow of each that falls, in place of the shell's, which goes with its own picture. */
  readonly back = new Graphics();
  /** Over the figures. */
  readonly front = new Container();
  private readonly g = new Graphics();
  private readonly pen = new Pen(this.g);
  private readonly outlines: Outlines;
  private readonly cuts = new Map<string, Cut>();
  /** Drawn once out of sight, so that each is on the graphics card before it is wanted. */
  private readonly shown: { readonly sprite: Sprite; left: number }[] = [];
  private wanted: readonly Way[] = [];
  private under: Under[] = [];
  /** Those who are off the page already: the shell has their picture until the fight is over, and it is drawn no more. */
  private readonly went = new Set<FigureId>();
  /** Who goes in a moment, as the blow that felled him lets go of him: he stands in his struck picture until then. */
  private next: { readonly who: FigureId; readonly art: string; readonly t: number; readonly rail: number }[] = [];
  private readonly saw = new Map<FigureId, Base>();
  /** Where the man was thrown from. */
  private saddle: Point | null = null;
  private drawn = false;
  private dusk = 0;
  private skipped = false;
  /** The train's way as the last frame was drawn; null while the page stands still. */
  private way: number | null = null;

  constructor(outlines: Outlines) {
    this.outlines = outlines;
    this.front.addChild(this.g);
  }

  /** The foes that stand: those with a way of their own to go are cut up, a part a frame. */
  place(arts: readonly string[]): void {
    this.wanted = [...new Set(arts)].flatMap(waysOf);
    for (const w of this.wanted) for (const p of w.parts) void this.outlines.load(w.art, p.pose ?? w.pose);
  }

  private static key(w: Way, p: Part): string {
    return `${w.art}|${w.how ?? "falls"}|${p.name}`;
  }

  /** Cuts the next part that is not cut yet. */
  private prepare(): void {
    for (const s of this.shown) s.left--;
    for (const s of this.shown.filter((x) => x.left < 0)) {
      s.sprite.destroy();
      this.shown.splice(this.shown.indexOf(s), 1);
    }
    for (const w of this.wanted)
      for (const p of w.parts) {
        const key = Falls.key(w, p);
        const o = this.cuts.has(key) ? null : this.outlines.of(w.art, p.pose ?? w.pose);
        if (o === null) continue;
        const plain = cutOut(o.art, w, p);
        const whole = { texture: plain.texture, left: 0, top: 0, right: plain.texture.width, bottom: plain.texture.height };
        const cut: Cut = p.cast === undefined ? plain : { ...plain, texture: inked(whole, IRON), hot: inked(whole, HOT) };
        this.cuts.set(key, cut);
        const sprite = this.front.addChild(new Sprite(cut.texture));
        sprite.position.set(-9000, -9000);
        this.shown.push({ sprite, left: 1 });
        return;
      }
  }

  /** Whether anyone goes by a way of his own now on a track beside hers. */
  get on(): boolean {
    return this.under.some((u) => u.drop === 0 && onRails(u.way.art));
  }

  /** How far the dark has come, 0 to 1. */
  get dark(): number {
    return this.dusk;
  }

  /** Whether `who` goes by a way of his own, drawn here now, or has gone by it. */
  has(who: FigureId): boolean {
    return this.went.has(who) || this.under.some((u) => u.who === who);
  }

  /** How far her train has pushed `who` before it at `t`, px: what lands on it lands there. Null for one she doesn't run into. */
  pushed(who: FigureId, t: number): number | null {
    const u = this.under.find((x) => x.who === who && x.way.how === "run");
    return u === undefined ? null : pushedBy(u, t - u.from);
  }

  /** Whether `who` falls from her train, with no car of his own under him. */
  offHers(who: FigureId): boolean {
    return this.under.some((u) => u.who === who && u.drop > 0);
  }

  /** How much of the way in from the page's right end `right` is left to the car the one thrown will stand on, 1 to 0, and that in px; null while nobody is thrown. */
  rolls(t: number, right: number): { readonly left: number; readonly px: number } | null {
    const u = this.under.find((x) => x.way === THROWN);
    if (u === undefined) return null;
    const left = valueAt(CAR_COMES, t - u.from);
    return { left, px: left * (right - u.base.x + this.unit(u)) };
  }

  /** Where the shell draws `who` now, his picture's scale with it. */
  seen(who: FigureId, x: number, y: number, turn: number, k: number): void {
    this.saw.set(who, { x, y, turn, k });
  }

  /** How far the land has yet to take it until all of it is off the page, px. The dark over the last one stays, and he with it. */
  private onPage(u: Under, right: number): number {
    if (u.way === LAST) return Number.POSITIVE_INFINITY;
    return right + this.unit(u) - u.base.x - u.ran - Math.min(...u.way.parts.flatMap((p) => (p.left === undefined ? [] : [u.far.get(p.name) ?? 0])));
  }

  /** The same as px of her way at scale 1. */
  private needs(u: Under, g: Lies): number {
    return this.onPage(u, g.right) / goesBy(Math.max(u.base.y, u.rail), { ...g, rail: u.rail });
  }

  /** The most of it that anything has that she leaves behind. */
  behind(g: Lies): number {
    return Math.max(0, ...this.under.filter((u) => isLeftBehind(u.way)).map((u) => this.needs(u, g)));
  }

  /** She comes to a stand `goes` px of her way on: what would lie on the page then goes by quicker. */
  stands(g: Lies, goes: number): void {
    for (const u of this.under) {
      const by = isLeftBehind(u.way) ? quickerBy(this.needs(u, g), goes) : 1;
      if (by > 1) u.quick = by;
    }
  }

  private unit(u: Under): number {
    const cut = this.cuts.get(Falls.key(u.way, u.way.parts[0]!));
    return cut === undefined ? 0 : long(cut.art) * u.base.k;
  }

  /** `who` goes at `t`, by his own way from where he is drawn then. */
  goes(who: FigureId, art: string, t: number, rail: number): void {
    this.next.push({ who, art, t, rail });
  }

  /** `who` goes at `t`, or comes (the man thrown), by his own way from where he was last drawn, or is run into with `room` px between; false where he has none, or it is not cut. */
  start(who: FigureId, art: string, how: "falls" | "comes" | "run", t: number, rail: number, room = 0): boolean {
    const way = wayOf(art, how);
    const at = this.saw.get(who);
    if (way === undefined || at === undefined || way.parts.some((p) => !this.cuts.has(Falls.key(way, p)))) return false;
    const sprites = new Map<string, Container>();
    const root = this.front.addChildAt(new Container(), 0);
    root.position.set(at.x, at.y);
    root.rotation = at.turn;
    root.scale.set(at.k);
    for (const p of way.parts) {
      const { texture, hot, art: a, x, y } = this.cuts.get(Falls.key(way, p))!;
      const [ax, ay] = [a.left + p.about[0] * (a.right - a.left), a.top + p.about[1] * (a.bottom - a.top)];
      const part = new Container();
      const s = part.addChildAt(new Sprite(texture), 0);
      s.position.set(x - ax, y - ay);
      if (hot !== undefined) part.addChild(new Sprite(hot)).position.copyFrom(s.position);
      const on = p.on === undefined ? undefined : sprites.get(p.on);
      (on ?? root).addChild(part);
      sprites.set(p.name, part);
    }
    // His middle comes out of the saddle.
    const { art: a } = this.cuts.get(Falls.key(way, way.parts[0]!))!;
    const high = at.k * (1 - way.parts[0]!.about[1]) * (a.bottom - a.top);
    const lead = way === THROWN && this.saddle !== null ? { x: this.saddle.x - at.x, y: this.saddle.y - at.y + high } : { x: 0, y: 0 };
    const drop = way.drops === undefined ? 0 : Math.max(0, rail + BESIDE * at.k * (a.bottom - a.top) - at.y);
    this.under.push({ way, who, base: at, from: t, sprites, far: new Map(), clods: [], lead, drop, rail, room, shook: 0, ran: 0, quick: null });
    return true;
  }

  /** The page stands still: whoever falls lies there, and nothing moves. */
  lies(who: FigureId, art: string, rail: number): void {
    if ((fallOf(art)?.lies ?? 0) > 0) this.start(who, art, "falls", Number.NEGATIVE_INFINITY, rail);
  }

  clear(): void {
    for (const u of this.under) this.drop(u);
    this.under = [];
    this.went.clear();
    this.next = [];
    this.saw.clear();
    this.saddle = null;
  }

  /** The replay is skipped to its end: whoever falls lies there now, and whoever is thrown or runs off is there, or gone. */
  snap(): void {
    this.begins(Number.POSITIVE_INFINITY);
    for (const u of this.under) if (u.way.lies === 0) this.drop(u);
    this.under = this.under.filter((u) => u.way.lies > 0);
    this.skipped = true;
  }

  private begins(t: number): void {
    for (const n of this.next) if (n.t <= t) this.start(n.who, n.art, "falls", n.t, n.rail);
    this.next = this.next.filter((n) => n.t > t);
  }

  private drop(u: Under): void {
    [...u.sprites.values()][0]?.parent?.destroy({ children: true });
  }

  /** How often her train has felt a fall since it was last asked. */
  jolted(t: number): number {
    let n = 0;
    for (const u of this.under) {
      const felt = (u.way.jolts ?? []).filter((at) => t >= u.from + at).length;
      n += Math.max(0, felt - u.shook);
      u.shook = Math.max(u.shook, felt);
    }
    return n;
  }

  /** A place in a part's picture, on the stage. */
  private at(u: Under, name: string, [x, y]: Place): Point {
    const p = u.way.parts.find((q) => q.name === name)!;
    const { art: a } = this.cuts.get(Falls.key(u.way, p))!;
    let c: Container = u.sprites.get(name)!;
    let q = { x: (x - p.about[0]) * (a.right - a.left), y: (y - p.about[1]) * (a.bottom - a.top) };
    // Up to the layer all of them stand in.
    while (c !== this.front && c.parent !== null) {
      const [cos, sin] = [Math.cos(c.rotation), Math.sin(c.rotation)];
      const [sx, sy] = [q.x * c.scale.x, q.y * c.scale.y];
      q = { x: c.x + sx * cos - sy * sin, y: c.y + sx * sin + sy * cos };
      c = c.parent;
    }
    return q;
  }

  /** `t` is the stage's time. */
  draw(g: Going, t: number): void {
    this.prepare();
    this.begins(t);
    // What lies on the ground goes by with it, and rests where she stands.
    const gone = g.moving && this.way !== null ? g.way - this.way : 0;
    this.way = g.moving ? g.way : null;
    if (this.skipped) for (const u of this.under) if (t - u.from < u.way.lies || !Number.isFinite(u.from)) u.from = t - u.way.lies;
    this.skipped = false;
    if (this.drawn) {
      this.g.clear();
      this.sky.clear();
      this.back.clear();
    }
    this.drawn = this.under.length > 0;
    this.dusk = 0;
    if (!this.drawn) return;
    this.under = this.under.filter((u) => {
      const done = g.moving && (u.way.stands === undefined ? this.onPage(u, g.view.right) < 0 : t - u.from >= u.way.stands);
      if (done) this.drop(u);
      if (done && u.way.stands === undefined) this.went.add(u.who);
      return !done;
    });
    const thrown = this.under.some((u) => u.way === THROWN);
    for (const u of this.under) {
      const now = g.moving ? t - u.from : Number.POSITIVE_INFINITY;
      const unit = this.unit(u);
      const root = [...u.sprites.values()][0]!.parent!;
      const { drops } = u.way;
      const feet = u.base.y + (drops === undefined ? 0 : u.drop * EASE.in(over(now, drops[0], drops[1] - drops[0])));
      root.y = feet + g.rail - u.rail;
      const by = goesBy(Math.max(feet, g.rail), { rail: g.rail, height: g.view.height, scale: g.scale });
      const land = g.speed * by;
      if (u.way.how === "run") u.ran = pushedBy(u, now);
      for (const p of u.way.parts) {
        const c = u.sprites.get(p.name)!;
        const far = (u.far.get(p.name) ?? 0) + (p.left === undefined ? 0 : gone * by * (u.quick ?? over(now, p.left[0], p.left[1] - p.left[0])));
        u.far.set(p.name, far);
        const { art: a } = this.cuts.get(Falls.key(u.way, p))!;
        const parent = p.on === undefined ? null : u.way.parts.find((q) => q.name === p.on)!;
        const [ox, oy] = parent === null ? [a.left - a.feetX, a.top - a.bottom] : [-parent.about[0] * (a.right - a.left), -parent.about[1] * (a.bottom - a.top)];
        const l = long(a);
        // Thrown, he comes down out of the saddle as he turns over.
        const lead = 1 - over(now, 0, 230);
        c.position.set(
          ox + p.about[0] * (a.right - a.left) + valueAt(p.x, now) * l + (far + u.ran + u.lead.x * lead) / u.base.k,
          oy + p.about[1] * (a.bottom - a.top) + valueAt(p.y, now) * l + (u.lead.y * lead) / u.base.k,
        );
        c.rotation = (valueAt(p.turn, now) * Math.PI) / 180;
        const size = valueAt(p.size, now, 1);
        c.scale.set(size, size * valueAt(p.tall, now, 1));
        if (p.cast !== undefined) c.children[1]!.alpha = valueAt(p.cast, now);
        c.visible = (p.from === undefined || now >= p.from) && (p.until === undefined || now < p.until) && !(p.name === "rider" && thrown);
      }
      this.shadow(u, now, g.rail - u.rail);
      if (u.way === HORSE && now < 330) this.saddle = this.at(u, "horse", [0.62, 0.42]);
      if (u.way === LAST) this.night(g, g.moving ? over(now, DARK.from, DARK.by - DARK.from) : 1);
      this.lamps(u, now, unit);
      if (!g.moving) continue;
      this.earth(u, now, unit, land);
      for (const b of u.way.bursts ?? []) this.burst(u, b, now, unit);
      this.hiss(u, now, unit, land);
    }
  }

  /** It lies under him from the blow until the land has taken him, as wide as the shell has it (its actors.ts); under one thrown from her train it comes up as he comes down to it, and under one run into it goes as the pieces fly. */
  private shadow(u: Under, now: number, dy: number): void {
    if (u.way === THROWN) return;
    // What is left of him once the rest is cut away is what stands on the ground.
    const first = u.way.parts.find((p) => p.cut === undefined) ?? u.way.parts[0]!;
    const { art: a } = this.cuts.get(Falls.key(u.way, first))!;
    const down = u.way.how === "run" ? 1 - over(now, RAMS_MS, 300) : u.drop > 0 ? over(now, u.way.drops![0], u.way.drops![1] - u.way.drops![0]) : 1;
    // One that goes off into the distance has it under him, as small as he is.
    const wide = 0.42 * (a.right - a.left) * u.base.k * (u.way === LAST ? 1 + 0.6 * down : u.way === TABLE ? valueAt(first.size, now, 1) : 1);
    const away = u.way === TABLE ? valueAt(first.y, now) * this.unit(u) : 0;
    const x = u.base.x + u.ran + (u.far.get(first.name) ?? 0) + valueAt(first.x, now) * this.unit(u);
    if (down > 0) this.back.ellipse(x, u.base.y + u.drop + dy + away, wide * down, Math.max(3, 0.12 * wide) * down).fill({ color: INK.plumDeep, alpha: 0.55 });
  }

  /** The earth heaped before what ploughs it, and the clods that fly from it. */
  private earth(u: Under, now: number, unit: number, land: number): void {
    const e = u.way.earth;
    if (e === undefined || now < e.from) return;
    const line = 0.005 * unit;
    const at = this.at(u, e.on, e.at);
    // The heap: it grows while he goes through it, and stays with him.
    const big = out(over(now, e.from, e.to - e.from)) * 0.11 * unit;
    const heap = [-1.25, 0.32, -1.02, -0.1, -0.72, -0.2, -0.5, -0.62, -0.18, -0.5, 0.05, -0.8, 0.32, -0.42, 0.62, -0.5, 0.86, -0.12, 1.3, 0.05, 1.7, 0.32];
    if (big > 1) this.pen.at(at.x, at.y + 0.16 * big, 0, big).poly(heap, DRAW.patch, line).poly([-0.9, 0.05, -0.5, -0.36, -0.2, -0.24, -0.45, 0.02], DRAW.muzzle).poly([0.12, -0.44, 0.3, -0.22, 0.6, -0.3, 0.42, 0], DRAW.muzzle);
    const born = Math.min(Math.floor((Math.min(now, e.to) - e.from) / CLOD.every), 60);
    while (u.clods.length <= born) u.clods.push(at);
    for (let i = 0; i <= born; i++) {
      const from = e.from + i * CLOD.every;
      const ms = now - from;
      if (ms < 0 || ms > CLOD.ms) continue;
      const [a, b, c] = [seed(i + 11), seed(i + 97), seed(i + 193)];
      const v = (0.55 + 0.75 * b) * 0.0017 * unit;
      const turn = -Math.PI / 2 - 0.75 + 1.35 * a;
      const fell = Math.min(0.1 * unit, Math.sin(turn) * v * ms + 0.0000052 * unit * ms * ms);
      const small = 1 - over(ms, CLOD.ms * 0.72, CLOD.ms * 0.28);
      const { x, y } = u.clods[i]!;
      this.pen.at(x + Math.cos(turn) * v * ms + land * ms * 0.8, y + fell, a * 6 + ms * 0.009 * (b - 0.5), small).poly(scrap(i, (0.011 + 0.02 * c) * unit), i % 5 === 4 ? DRAW.steel : i % 3 === 0 ? DRAW.muzzle : DRAW.patch, line * 0.8);
    }
  }

  /** Its windows that are out. */
  private lamps(u: Under, now: number, unit: number): void {
    const l = u.way.lamps;
    if (l === undefined || now < l.from) return;
    const r = l.r * unit;
    const arch = Array.from({ length: 9 }, (_, i) => [-Math.cos((i * Math.PI) / 8), -0.98 * Math.sin((i * Math.PI) / 8)]).flat();
    for (const [i, place] of l.at.entries()) {
      if (now < l.from + i * l.every) break;
      const { x, y } = this.at(u, l.on, place);
      this.pen.at(x, y, u.sprites.get(l.on)!.rotation, r).poly([...arch, 1, 0.62, -1, 0.62], DRAW.line);
    }
  }

  /** One white puff, all at once, that thins to nothing. */
  private burst(u: Under, b: Burst, now: number, unit: number): void {
    if (now < b.t || now >= b.t + b.ms) return;
    const v = over(now, b.t, b.ms);
    const at = this.at(u, b.on, b.at);
    const r = b.r * unit;
    const grown = out(Math.min(1, v / 0.3));
    const rounds = Array.from({ length: 9 }, (_, i): readonly [number, number, number] => {
      const a = (i / 8) * Math.PI * 2 + 0.7 * seed(i + 5);
      const thin = Math.max(0, 1 - Math.max(0, v - 0.24 - 0.14 * seed(i + 77)) / 0.56);
      const d = i === 8 ? 0 : (0.62 + 0.5 * seed(i + 31)) * r * (0.35 + 0.65 * grown) * (0.55 + 0.45 * thin);
      return [Math.cos(a) * d, Math.sin(a) * d * 0.8 - 0.55 * r * v, (i === 8 ? 0.95 : 0.5 + 0.22 * seed(i + 63)) * r * grown * thin];
    });
    this.pen.at(at.x, at.y).puff(rounds.filter(([, , size]) => size > 0.13 * r), b.ink ?? DRAW.white, 0.006 * unit);
  }

  /** Small puffs out of what burst, one after another, each left where it came out. */
  private hiss(u: Under, now: number, unit: number, land: number): void {
    const h = u.way.hiss;
    if (h === undefined || now < h.t) return;
    const at = this.at(u, h.on, h.at);
    for (let i = 0; h.t + i * HISS_EVERY < Math.min(now, h.t + h.ms); i++) {
      const v = over(now, h.t + i * HISS_EVERY, 460);
      if (v >= 1) continue;
      const r = h.r * unit * (0.5 + 0.7 * out(v)) * (1 - v * v) * (1 - 0.6 * over(h.t + i * HISS_EVERY, h.t, h.ms));
      this.pen.at(at.x + 0.12 * unit * v * (0.3 + seed(i + 3)) - 0.15 * land * v, at.y - 0.13 * unit * out(v)).puff([[0, 0, r], [r * 0.85, r * 0.25, r * 0.65]], DRAW.white, 0.005 * unit);
    }
  }

  /** The sky goes out from the horizon up: one flat dark with a cut edge. */
  private night(g: Going, u: number): void {
    this.dusk = Math.max(this.dusk, u);
    if (u <= 0) return;
    const [l, r] = [g.view.left - 20, g.view.right + 20];
    const top = g.rail * (1 - u ** 1.4 * 1.12);
    const n = 14;
    const edge = Array.from({ length: n + 1 }, (_, i) => [l + ((r - l) * i) / n, top - (i % 2 === 0 ? 0 : 0.06 + 0.07 * seed(i + 17)) * g.rail * Math.min(1, 3 * u)]).flat();
    this.sky.poly([...edge, r, g.rail + 10, l, g.rail + 10]).fill({ color: DRAW.line });
  }

  destroy(): void {
    this.front.destroy({ children: true });
    this.sky.destroy();
    this.back.destroy();
    for (const c of this.cuts.values()) {
      c.texture.destroy(true);
      c.hot?.destroy(true);
    }
  }
}

/** Px round a part's picture, so that its line is whole at the edge. */
const PAD = 4;

/** One part of a picture: inside its outline, or what the outlines of the others leave. */
function cutOut(art: PoseArt, way: Way, part: Part): Cut {
  const [w, h] = [art.right - art.left, art.bottom - art.top];
  const spans = (from: 0 | 1, long: number): readonly [least: number, most: number] => {
    const at = part.cut?.filter((_, i) => i % 2 === from).map((v) => v * long) ?? [0, long];
    return [Math.floor(Math.max(0, Math.min(...at))) - PAD, Math.ceil(Math.min(long, Math.max(...at))) + PAD];
  };
  const [[left, right], [top, bottom]] = [spans(0, w), spans(1, h)];
  const at = { art, x: art.left + left, y: art.top + top };
  const c = document.createElement("canvas");
  c.width = right - left;
  c.height = bottom - top;
  const g = c.getContext("2d", { willReadFrequently: true });
  if (g === null) return { ...at, texture: Texture.EMPTY };
  const trace = (shape: readonly number[]): void => {
    g.beginPath();
    for (let i = 0; i < shape.length; i += 2) g.lineTo(shape[i]! * w - left, shape[i + 1]! * h - top);
    g.closePath();
  };
  g.save();
  if (part.cut !== undefined) {
    trace(part.cut);
    g.clip();
  }
  g.drawImage(art.texture.source.resource as HTMLCanvasElement, at.x, at.y, c.width, c.height, 0, 0, c.width, c.height);
  g.restore();
  const colourOf = (ink: string | Place): string => (typeof ink === "string" ? ink : new Color(g.getImageData(ink[0] * w - left, ink[1] * h - top, 1, 1).data).toHex());
  const inks = (part.mended ?? []).map(({ ink }) => colourOf(ink));
  const line = colourOf(part.line ?? DRAW.line);
  g.globalCompositeOperation = "destination-out";
  for (const p of part.cut === undefined ? way.parts : []) {
    if (p.cut === undefined || (p.pose ?? way.pose) !== (part.pose ?? way.pose)) continue;
    trace(p.cut);
    g.fill();
  }
  g.globalCompositeOperation = "destination-over";
  g.lineWidth = Math.max(2, 0.0042 * w);
  g.lineJoin = "round";
  g.strokeStyle = line;
  for (const [i, { shape, bare }] of (part.mended ?? []).entries()) {
    trace(shape);
    if (bare !== true) g.stroke();
    g.fillStyle = inks[i]!;
    g.fill();
  }
  return { ...at, texture: Texture.from(c) };
}
