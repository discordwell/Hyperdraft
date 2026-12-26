// The picture of each beat: which piece, what the game sets into it and where, where each mouth is, and what no balloon
// may cover. All places are shares of the piece. A beat without a scene is never told, so a new one is written here when
// its piece can be drawn.

import type { BeatId, Voice } from "../../../story/comic/beats.ts";
import type { Box, Lay, Point } from "../page.ts";
import { isSomebody, slimFirst, stands } from "./figures.ts";

export type Scene = {
  readonly of: string;
  /** What the piece measures, where it is a painting. */
  readonly size?: { readonly w: number; readonly h: number };
  readonly lays?: readonly Lay[];
  /** Where a voice comes from. One that is not named speaks from below, out of the picture. */
  readonly mouths?: Partial<Readonly<Record<Voice, Point>>>;
  readonly keep?: readonly Box[];
  /** What a balloon may cover where it must, before it covers a face. */
  readonly spare?: readonly Box[];
  /** What counts is at its very top: a panel that is too wide for it cuts it from below, and not from the middle. */
  readonly top?: true;
  /** The shape of panel that shows it best, width to height; left out: 1.3. */
  readonly wants?: number;
  /** So many of the beat's lines are said here; left out: all that are left. */
  readonly lines?: number;
};
type Slots = Readonly<Record<string, string | number>>;

/** The four at their table, leaning over it, hurt, and asleep: the captain left, then the first officer, the second mate, the third. */
const TABLE = { w: 1774, h: 887 } as const;
const LEANING = { size: TABLE, mouths: { C: [0.29, 0.44], F: [0.425, 0.37], S: [0.58, 0.34], T: [0.735, 0.46] }, keep: [[0.225, 0.28, 0.1, 0.23], [0.38, 0.17, 0.09, 0.26], [0.545, 0.13, 0.1, 0.26], [0.69, 0.26, 0.125, 0.25]], spare: [[0.3, 0.74, 0.4, 0.18]], wants: 1.75 } as const satisfies Partial<Scene>;
const HURT = { size: TABLE, mouths: { C: [0.2, 0.41], F: [0.393, 0.36], S: [0.625, 0.35], T: [0.8, 0.42] }, keep: [[0.14, 0.26, 0.09, 0.22], [0.34, 0.18, 0.09, 0.23], [0.555, 0.14, 0.13, 0.28], [0.74, 0.26, 0.115, 0.22]], wants: 1.9 } as const satisfies Partial<Scene>;
const ASLEEP = { size: TABLE, mouths: { C: [0.257, 0.63], F: [0.42, 0.58], S: [0.56, 0.58], T: [0.75, 0.63] }, keep: [[0.21, 0.47, 0.1, 0.22], [0.37, 0.44, 0.11, 0.22], [0.51, 0.41, 0.1, 0.24], [0.68, 0.48, 0.13, 0.22], [0.8, 0.07, 0.17, 0.37]], wants: 2 } as const satisfies Partial<Scene>;
const paper = (what: string, x: number, turn: number): Lay => ({ put: `paper:${what}`, at: [x, 0.825], w: 0.125, turn, lies: 0.5 });
/** Something in her hand: her fingers lie over it, and they are those of the very hand that is painted below. */
const held = (what: string, w = 0.44, fingers = "holding-fingers"): readonly Lay[] => [isSomebody(what.slice(what.indexOf(":") + 1)) ? /* between her fingers nobody has a floor under them */ { ...stands(what.slice(what.indexOf(":") + 1), [0.5, 0.9], 0.62).lay, put: what } : { put: what, at: [0.5, what.startsWith("ship:") ? 0.6 : 0.46], w, tall: 0.62 }, { put: fingers }];
/** Six doors of the passage, the nearest first: where somebody stands in each, and how large. */
const DOORS: readonly (readonly [Point, number])[] = [[[0.115, 0.95], 0.6], [[0.885, 0.95], 0.6], [[0.25, 0.82], 0.42], [[0.75, 0.82], 0.42], [[0.335, 0.73], 0.29], [[0.665, 0.73], 0.29]];
const she: Point = [0.96, 0.9];
/** Two halves, a little apart. */
const halves = (what: string, x: number, y: number, w: number, gap = 0.05): readonly Lay[] => [{ put: what, at: [x - 0.24 * w - gap, y], w: 0.48 * w, tall: 0.42, turn: -7, half: "left" }, { put: what, at: [x + 0.24 * w + gap, y + 0.03], w: 0.48 * w, tall: 0.42, turn: 9, half: "right" }];

/** Somebody stands in a door of hers or of theirs, and she answers from outside the picture. */
function inDoor(of: string, id: string, foot: Point, high: number): Scene {
  const { lay, mouth } = stands(id, foot, high);
  return { of, lays: [lay], mouths: { who: mouth, she }, keep: [[foot[0] - 0.16, foot[1] - high, 0.32, high * 0.55]], spare: [[foot[0] - 0.12, foot[1] - high * 0.45, 0.24, high * 0.45]] };
}

export const SCENES: Partial<Readonly<Record<BeatId, (s: Slots) => readonly Scene[]>>> = {
  foeHurt: (s) => [{ of: "bandaged", lays: held(`ship:${s["kind"]}`, 0.74, "bandaged-fingers"), keep: [[0.12, 0.44, 0.76, 0.3]], spare: [[0.32, 0.74, 0.44, 0.24]] }],
  foeEasy: (s) => [{ of: "palm", lays: halves(`ship:${s["kind"]}`, 0.5, 0.56, 0.6), keep: [[0.2, 0.42, 0.6, 0.3]] }],
  noScratch: (s) => [{ of: "eye", lays: [{ put: `ship:${s["kind"]}`, at: [0.13, 0.85], w: 0.17, tall: 0.5, turn: -16, half: "left" }, { put: `ship:${s["other"]}`, at: [0.88, 0.83], w: 0.16, tall: 0.5, turn: 12, half: "right" }], keep: [[0.16, 0.26, 0.68, 0.48]] }],
  longFight: (s) => [{ of: "table-asleep", lays: [{ put: `ship:${s["kind"]}`, at: [0.886, 0.25], w: 0.112, tall: 0.5 }], ...ASLEEP }],
  close: () => [{ of: "table-hurt", ...HURT }],
  theyMet: (s) => [{ of: "palm-none", lays: [{ put: `ship:${s["other"]}`, at: [0.56, 0.62], w: 0.62, tall: 0.5, turn: 6 }, { put: `ship:${s["kind"]}`, at: [0.38, 0.44], w: 0.54, tall: 0.5, turn: 52 }], keep: [[0.16, 0.3, 0.7, 0.44]] }],
  cargoThrown: (s) => [{ of: "table-leaning", lays: [{ put: `list:${s["n"]}`, at: [0.5, 0.825], w: 0.15, turn: -4, lies: 0.55 }], ...LEANING }],
  robbed: (s) => [{ of: "whole-none", lays: [{ put: `ship:${s["kind"]}`, at: [0.56, 0.46], w: 0.34, tall: 0.5, turn: -8, flip: true }, { put: "box:1", at: [0.38, 0.52], w: 0.09, turn: 14 }], keep: [[0.3, 0.32, 0.5, 0.3]] }],
  wentRound: (s) => [{ of: "whole", lays: [{ put: `ship:${s["kind"]}`, at: [0.5, 0.2], w: 0.8, tall: 0.42, dark: true }], mouths: { T: [0.74, 0.6], C: [0.68, 0.7] }, keep: [[0.08, 0.5, 0.84, 0.26]], wants: 1.2 }],
  freed: (s) => [inDoor("cell", String(s["id"]), [0.56, 0.81], 0.5)],
  bossCrushed: (s) => [{ of: "two-hands", size: { w: 1524, h: 1016 }, lays: [{ put: `ship:${s["kind"]}`, at: [0.23, 0.44], w: 0.4, tall: 0.46, turn: -9, half: "left" }, { put: `ship:${s["kind"]}`, at: [0.83, 0.25], w: 0.36, tall: 0.46, turn: 9, half: "right" }], keep: [[0.0, 0.22, 0.48, 0.42], [0.58, 0.02, 0.42, 0.46]], wants: 1.6 }],
  bossFair: (s) => [{ of: "head-shut", size: { w: 1524, h: 1016 }, lays: halves(`ship:${s["kind"]}`, 0.79, 0.34, 0.36, 0.03), mouths: { C: [0.42, 0.34], F: [0.42, 0.34] }, keep: [[0.1, 0.3, 0.46, 0.46], [0.6, 0.18, 0.4, 0.34]], wants: 1.5 }],
  bossHard: (s) => [{ of: "two-hands-none", lays: halves(`ship:${s["kind"]}`, 0.5, 0.55, 0.8, 0.05), keep: [[0.1, 0.36, 0.8, 0.4]], lines: 0 }, { of: "table-hurt", ...HURT }],

  longChoice: (s) => [{ of: "table-leaning", lays: [paper(`any:${s["idA"]}`, 0.42, -9), paper(`any:${s["idB"]}`, 0.58, 8)], ...LEANING }],
  tookBack: (s) => [{ of: "holding", lays: held(`any:${s["idA"]}`), lines: 1, wants: 1, keep: [[0.26, 0.4, 0.48, 0.44]] }, { of: "holding", lays: held(`any:${s["idB"]}`), keep: [[0.26, 0.4, 0.48, 0.44]] }],
  justLooking: () => [{ of: "eye-trader", mouths: { who: [0.795, 0.735] }, keep: [[0.73, 0.66, 0.14, 0.24], [0.3, 0.28, 0.4, 0.48]], spare: [[0.24, 0.22, 0.52, 0.6], [0.5, 0.84, 0.46, 0.14]] }],
  oneThing: () => [{ of: "heap", top: true, keep: [[0.38, 0.02, 0.2, 0.3]], spare: [[0.24, 0.32, 0.52, 0.54]], wants: 1 }],
  ateIt: (s) => [{ of: "head-shut", size: { w: 1524, h: 1016 }, lays: [{ put: `lying:${s["idA"]}`, at: [0.655, 0.525], w: 0.22, tall: 0.42, turn: -4 }], mouths: { C: [0.42, 0.72] }, keep: [[0.1, 0.26, 0.46, 0.46], [0.54, 0.36, 0.26, 0.32]] }],
  overTheMap: () => [{ of: "chart", keep: [[0.5, 0.36, 0.24, 0.2]] }],

  tookIn: (s) => [inDoor("hatch", String(s["id"]), [0.555, 0.775], 0.5)],
  turnedAway: () => [{ of: "pod", keep: [[0.28, 0.28, 0.24, 0.28], [0.6, 0.54, 0.34, 0.46]], spare: [[0.14, 0.4, 0.2, 0.14]] }],
  wentHome: () => [{ of: "knee", mouths: { who: [0.63, 0.0] }, keep: [[0.26, 0.3, 0.42, 0.66]], wants: 1 }],
  fullHouse: (s) => [{ of: "passage-lit", lays: slimFirst(DOORS.map((_, i) => String(s[`id${i}`]))).map((id, i) => stands(id, ...DOORS[i]!).lay).toReversed(), keep: [[0, 0.33, 0.24, 0.6], [0.24, 0.42, 0.16, 0.42], [0.6, 0.42, 0.16, 0.42], [0.76, 0.33, 0.24, 0.6]], wants: 1.5 }],
  justUs: () => [{ of: "passage" }],
  claireFound: () => [{ of: "container", mouths: { who: [0.515, 0.29], she: [0.8, 0.03] }, keep: [[0.4, 0.2, 0.22, 0.36]], spare: [[0.36, 0.56, 0.28, 0.24], [0.44, 0, 0.56, 0.17]] }],
  claireAsked: (s) => [s["stayed"] === 1 ? { of: "white-door", size: { w: 1524, h: 1016 }, mouths: { who: [0.68, 0.79] }, keep: [[0.62, 0.74, 0.14, 0.22], [0.42, 0.36, 0.1, 0.18]], wants: 1.5 } : { of: "claire-gone", size: { w: 1524, h: 1016 }, wants: 1.5, keep: [[0.36, 0.5, 0.28, 0.4]] }],
  janeFreed: () => [{ of: "jane-door", mouths: { who: [0.53, 0.465], she: [0.96, 0.82] }, keep: [[0.32, 0.2, 0.4, 0.33]], spare: [[0.28, 0.08, 0.5, 0.12], [0.3, 0.53, 0.32, 0.2]] }],
  weightBack: () => [{ of: "stitches", mouths: { who: [0.565, 0.32], she: [0.97, 0.7] }, keep: [[0.42, 0.14, 0.22, 0.24], [0.5, 0.5, 0.24, 0.22]], spare: [[0.04, 0.54, 0.24, 0.26], [0.2, 0.3, 0.3, 0.4]] }],
  dhan: (s) => [{ of: "dhan-back", size: { w: 1536, h: 1024 }, lays: [{ put: `strokes:${s["n"]}`, at: [0.83, 0.5], w: 0.11, turn: -32 }], mouths: { who: [0.7, 0.23], she: [0.56, 0.62] }, keep: [[0.16, 0.12, 0.54, 0.62]], wants: 1.5 }],

  firstGraft: (s) => [{ of: "palm-hide", lays: [{ put: `any:${s["idA"]}`, at: [0.5, 0.54], w: 0.46 }], keep: [[0.26, 0.28, 0.48, 0.5]] }],
  isThatUs: () => [{ of: "eye-mirror", keep: [[0.3, 0.26, 0.42, 0.5], [0.58, 0.44, 0.38, 0.34]], spare: [[0.24, 0.2, 0.56, 0.64]] }],
  allAboard: (s) => [{ of: "table-leaning", lays: [{ put: `list:${s["n"]}`, at: [0.5, 0.825], w: 0.15, turn: 3, lies: 0.55 }], ...LEANING }],
  nothingLeft: () => [{ of: "bays", keep: [[0, 0.36, 1, 0.42]] }],

  stillLit: (s) => [{ of: "city-sky", lays: [{ put: `city:${s["n"]}`, at: [0.5, 0.6], w: 0.7 }], keep: [[0.16, 0.42, 0.68, 0.4]] }],
  slept: () => [{ of: "whole-asleep", mouths: { F: [0.76, 0.52], T: [0.76, 0.52] }, keep: [[0.06, 0.42, 0.88, 0.28]] }],
  goneDark: () => [{ of: "city-sky", lays: [{ put: "city:0", at: [0.5, 0.6], w: 0.7 }], keep: [[0.16, 0.42, 0.68, 0.4]] }],
  lightsBack: (s) => [{ of: "city-sky", lays: [{ put: `city:${Math.max(6, Number(s["n"]))}`, at: [0.5, 0.6], w: 0.7 }], keep: [[0.16, 0.42, 0.68, 0.4]] }],

  bait: (s) => [s["blown"] === 1 ? { of: "smoking", keep: [[0.24, 0.4, 0.5, 0.4]] } : { of: "last-stack", keep: [[0.74, 0.4, 0.2, 0.32]], spare: [[0, 0.52, 0.74, 0.22]] }],
  whoseHand: () => [{ of: "table-leaning", lays: [{ put: "loot", at: [0.5, 0.74], w: 0.17 }], ...LEANING }],
  nest: () => [{ of: "chicks", keep: [[0.24, 0.32, 0.5, 0.36]], spare: [[0.14, 0.14, 0.66, 0.6]] }],
};

/** What waits, by the boss of the next act. */
export const WAITING: Readonly<Record<string, (s: Slots) => Scene>> = {
  properDistance: () => ({ of: "wait-heron", keep: [[0.38, 0.6, 0.18, 0.16]] }),
  orchard: () => ({ of: "wait-haul", keep: [[0.42, 0.4, 0.38, 0.36]] }),
  glasshouse: () => ({ of: "wait-shieldwall", keep: [[0.38, 0.62, 0.24, 0.27]] }),
  everythingInItsPlace: () => ({ of: "wait-absolute" }),
  appeal: (s) => ({ of: "wait-appeal", lays: s["foe"] === undefined ? [] : [{ put: `name:${s["foe"]}`, at: [0.8, 0.735], w: 0.27 }], keep: [[0.64, 0.66, 0.34, 0.16]] }),
  talok: (s) => ({ of: "wait-talok", lays: s["a"] === undefined ? [] : [{ put: `any:${s["a"]}`, at: [0.373, 0.481], w: 0.15, tall: 0.2, turn: 4 }] }),
};
