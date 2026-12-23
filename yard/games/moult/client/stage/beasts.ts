// How each beast stands, strikes, is hit and goes down: by the foe's id, its blows by the move's. The words they are
// made from are the design's own ("Moves like"). A beast or a move with no line here gets one by its weight and by the
// engine's word for how it strikes (`moveOf`).

import type { Blow } from "./blows.ts";
import type { Bent } from "./shape.ts";

const make = (b: Blow) => (more: Partial<Blow> = {}): Blow => ({ ...b, ...more });

/** It comes, with its weight. */
const rush = make({
  wind: 200, wait: 70, go: 130, stop: 90, stay: 50, back: 340, step: 1.08, leap: 0,
  draw: { x: -0.12, lean: -0.08, sy: 0.94, sx: 1.04 }, hit: { lean: 0.08, reach: 0.06, sx: 1.04 },
  poses: ["wind", "strike"], mark: "shove", at: 0.45, force: 0.55, sounds: [null, "blow.body"],
});
const bite = make({
  wind: 130, wait: 40, go: 90, stop: 70, stay: 70, back: 300, step: 1, leap: 0,
  draw: { x: -0.07, sy: 0.95, rear: 0.05 }, hit: { reach: 0.1, rear: -0.04, lean: 0.05 },
  poses: ["wind", "bite"], mark: "bite", at: 0.4, force: 0.4, sounds: [null, "bite"],
});
/** One point, straight. */
const point = make({
  wind: 190, wait: 90, go: 60, stop: 90, stay: 60, back: 280, step: 0.95, leap: 0,
  draw: { x: -0.08, lean: -0.05, bend: -0.05 }, hit: { reach: 0.2, lean: 0.06 },
  poses: ["wind", "strike"], mark: "stab", at: 0.5, force: 0.45, sounds: [null, "stab"],
});
/** Something it does that strikes nobody. */
const quiet = make({
  wind: 260, wait: 0, go: 0, stop: 0, stay: 160, back: 260, step: 0, leap: 0,
  draw: { sy: 0.96 }, hit: { sy: 0.96 }, poses: ["wind", "wind"], mark: "none", at: 0.5, force: 0,
});

/** How one goes down: over how long, the shape it ends in, the picture it lies in, and what comes with it. */
export type Fall = {
  readonly ms: number; readonly to: Bent; readonly pose: string;
  /** Up off the ground at the top of the fall, a share of its height. */
  readonly hop?: number;
  /** When it meets the ground, a share of `ms`: the table feels it. */
  readonly lands: number; readonly force: number;
  readonly how?: "sinks" | "sits" | "drops";
  /** What it does before it comes down: a great one reels. */
  readonly reels?: Bent;
  /** It stays as it came down, and does not lie flat. */
  readonly stays?: true;
};
/** `hung`, `low`: shares of the picture's width and height; `low` runs flat to its first point and on to its second. */
export type Wings = { readonly hung: readonly [u: number, v: number]; readonly low: readonly [u0: number, v0: number, u1: number, v1: number] };
export type Beast = {
  /** Its breath: how long one takes, and how much of it there is. */
  readonly breath: readonly [ms: number, deep: number];
  readonly moves: Readonly<Record<string, Blow>>;
  /** What a hit does to it at its hardest. */
  readonly hurt: Bent; readonly heavy: number;
  readonly falls: Fall;
  /** The picture it waits in while it shows a move: its wing-cases up before the charge. */
  readonly holds?: Readonly<Record<string, string>>;
  /** Off the ground at rest, a share of its height, and how far it bobs. */
  readonly hangs?: number;
  /** Its wings in its picture, beating: where they are hung, and their lower edge from one point to another (paint.ts). */
  readonly wings?: Wings;
  /** What comes off it when it is hit. */
  readonly sheds?: "chips" | "wet" | "bodies";
};

const over: Fall = { ms: 620, to: { rot: -2.9, about: 1, y: -0.06 }, pose: "dead", hop: 0.16, lands: 0.62, force: 0.5 };
const crumple: Fall = { ms: 560, to: { sy: 0.62, sx: 1.14, bend: 0.16, lean: 0.1 }, pose: "dead", lands: 0.55, force: 0.35 };
/** A shell with nobody in it any more: it comes down where it stood. */
export const HUSK: Fall = { ms: 900, reels: { rot: 0.12, sy: 1.02 }, to: { sy: 0.52, sx: 1.14, rot: 0.2 }, pose: "dead", lands: 0.6, force: 0.9, how: "sinks", stays: true };
const PLAIN: Omit<Beast, "moves"> = { breath: [3400, 0.012], hurt: { x: -0.16, rot: -0.1, bend: -0.08, sy: 0.95 }, heavy: 1, falls: crumple };

export const BEASTS: Readonly<Record<string, Beast>> = {
  // Runs three steps, lifts off badly and arrives with its whole weight. Hit, the dome rocks and the feet scrabble.
  watchman: {
    ...PLAIN, breath: [3600, 0.014], heavy: 0.8, hurt: { x: -0.07, rot: -0.17, shake: 0.02 }, falls: { ...over, pose: "back" },
    holds: { charge: "open", back: "back" },
    moves: {
      shove: rush({ draw: { x: -0.1, sy: 0.93, lean: -0.05 }, hit: { lean: 0.12, sy: 0.97, rear: -0.05 }, poses: ["rest", "rest"], force: 0.5 }),
      wings: quiet({ wind: 420, poses: ["rest", "open"], draw: { sy: 0.9, rear: 0.05 }, hit: { sy: 1.03, rear: 0.03 }, sounds: ["wings.up", null] }),
      charge: rush({ wind: 430, wait: 60, go: 300, stop: 170, stay: 60, back: 420, step: 1.15, leap: 0.3, draw: { x: -0.2, sy: 0.88, rear: -0.06, shake: 0.012 }, hit: { rot: 0.16, lean: 0.06, rear: -0.08 }, poses: ["open", "charge"], at: 0.55, force: 1, sounds: ["wings.go", "blow.body"] }),
      back: quiet({ wind: 300, poses: ["back", "back"], draw: { shake: 0.014 }, hit: { shake: 0.01 } }),
      lunge: rush({ wind: 90, wait: 0, go: 150, step: 1.1, hit: { rot: 0.08, lean: 0.1 }, poses: ["rest", "rest"], force: 0.55 }),
    },
  },
  // No wind-up at all: open in one picture and shut in the next, and the recoil throws it back a yard.
  trapjaw: {
    ...PLAIN, breath: [2600, 0.008], heavy: 1.2, hurt: { x: -0.1, shake: 0.03, rear: 0.03 }, falls: { ...crumple, to: { rot: 0.32, sy: 0.8, y: -0.02 }, lands: 0.4 },
    holds: { stings: "shut", spent: "shut" },
    moves: {
      jaws: bite({ wind: 0, wait: 0, go: 24, stop: 60, stay: 0, back: 420, step: 1, draw: {}, hit: { reach: 0.04 }, poses: ["rest", "shut"], mark: "crush", at: 0.4, force: 0.6, sounds: [null, "jaws.go"] }),
      stings: point({ wind: 220, wait: 60, go: 90, draw: { bend: 0.12, sy: 0.92 }, hit: { bend: 0.2, reach: 0.04, sy: 0.96 }, poses: ["shut", "sting"], at: 0.3, force: 0.3 }),
      spent: quiet({ poses: ["shut", "shut"] }),
    },
  },
  // Walks up in jerks, then the beak swings out from under like a clasp knife. Hit, a corpse comes off.
  corpse_carrier: {
    ...PLAIN, breath: [4200, 0.01], heavy: 0.9, hurt: { x: -0.06, bend: -0.1, sy: 0.95 }, sheds: "bodies",
    moves: {
      stab: point({ wind: 300, wait: 170, go: 55, draw: { x: 0.12, sy: 0.93, rear: -0.04 }, hit: { reach: 0.16, rear: 0.06 }, poses: ["rest", "stab"], at: 0.45, force: 0.45 }),
      sticks: quiet({ wind: 420, stay: 260, draw: { bend: -0.16, sy: 0.93, shake: 0.01 }, hit: { bend: -0.1, sy: 0.96 }, poses: ["rest", "rest"], sounds: ["glue", null] }),
      lunge: point({ wind: 60, wait: 0, go: 150, step: 1.05, draw: {}, hit: { lean: 0.12, reach: 0.12, rot: 0.06 }, poses: ["rest", "stab"], force: 0.5 }),
    },
  },
  // Plants its feet, the rump swivels round to aim, a burst that shudders the whole body.
  bombardier: {
    ...PLAIN, breath: [3000, 0.014], hurt: { x: -0.2, rot: -0.05, rear: -0.03 },
    moves: {
      spray: point({ wind: 260, wait: 160, go: 170, stop: 60, stay: 260, back: 260, step: 0, draw: { sy: 0.9, sx: 1.05, bend: 0.05 }, hit: { sy: 0.93, x: -0.05, shake: 0.03 }, poses: ["rest", "spray"], mark: "splash", at: 0.5, force: 0.5, flies: "spray", sounds: ["spray.mix", "spray"] }),
      refills: quiet({ wind: 460, stay: 200, draw: { sy: 0.84, sx: 1.06 }, hit: { sy: 0.87, sx: 1.05, shake: 0.006 }, poses: ["rest", "rest"] }),
      lunge: rush({ wind: 80, wait: 0, go: 120, hit: { rot: -0.1, lean: 0.1 }, poses: ["rest", "rest"], at: 0.3, force: 0.4 }),
    },
  },
  // A low rush and a sideways wrench of the head.
  sexton: {
    ...PLAIN, breath: [3300, 0.013], heavy: 0.95, hurt: { x: -0.12, y: 0.025, rot: -0.13, rear: 0.07 }, falls: { ...over, to: { rot: -1.7, about: 1, y: -0.1 } },
    moves: {
      bite: bite({ go: 120, draw: { x: -0.08, sy: 0.9, rear: -0.04 }, hit: { reach: 0.08, rear: 0.09, rot: 0.03 }, poses: ["rest", "bite"], at: 0.3 }),
      digs: quiet({ wind: 420, stay: 200, draw: { sink: 0.1, rear: -0.1, rot: 0.07, shake: 0.01 }, hit: { sink: 0.14, rear: -0.1, rot: 0.08 }, poses: ["rest", "dig"], sounds: ["digs", null] }),
      buries: quiet({ wind: 460, stay: 300, draw: { rear: -0.14, sy: 0.92 }, hit: { rear: 0.1, sy: 1.04 }, poses: ["rest", "lift"], sounds: ["digs", null] }),
      lunge: bite({ wind: 60, wait: 0, go: 130, hit: { lean: 0.12, reach: 0.1, rot: 0.06 }, poses: ["rest", "bite"], at: 0.3, force: 0.5 }),
    },
  },
  grub: { ...PLAIN, sheds: "wet", breath: [1900, 0.03], heavy: 1.5, moves: { bite: bite({ wind: 90, wait: 0, go: 100, leap: 0.3, draw: { sy: 0.8, sx: 1.12 }, hit: { sy: 1.1, rear: 0.1 }, poses: ["rest", "rest"], at: 0.15, force: 0.15, sounds: [null, "bite.small"] }) } },
  // Lands and runs sideways under the edge of a plate; hit, it slips flat and the blow skids; dead, it drops like a button.
  ked: {
    ...PLAIN, breath: [900, 0.012], heavy: 1.4, hurt: { sy: 0.7, sx: 1.12, x: -0.12 }, falls: { ms: 340, to: { sy: 0.5, sx: 1.06 }, pose: "rest", hop: 0.3, lands: 0.7, force: 0.05 }, holds: { drinks: "on" },
    moves: {
      bite: bite({ wind: 70, wait: 30, go: 130, leap: 0.9, stay: 90, draw: { sy: 0.82 }, hit: { rot: 0.2 }, poses: ["rest", "rest"], at: 0.6, force: 0.12, sounds: [null, "bite.small"] }),
      drinks: bite({ wind: 120, wait: 0, go: 60, step: 0, draw: { sy: 0.94 }, hit: { sy: 1.06, sx: 0.97 }, poses: ["on", "on"], at: 0.6, force: 0.1, sounds: [null, "drinks"] }),
    },
  },
  // Runs in, holds on, sprays the place it bit; hit, it rolls and is up at once.
  pismire: {
    ...PLAIN, breath: [1500, 0.012], heavy: 1.4, hurt: { x: -0.34, rot: -0.9, about: 1 },
    moves: { bite: bite({ wind: 70, wait: 0, go: 120, stop: 50, stay: 170, back: 260, draw: { sy: 0.92 }, hit: { bend: 0.1, shake: 0.012 }, poses: ["rest", "bite"], at: 0.25, force: 0.18, sounds: [null, "bite.small"] }) },
  },
  // The body stays where it is and the face keeps coming.
  snail_hunter: {
    ...PLAIN, breath: [3000, 0.012], hurt: { x: -0.2, rear: 0.08, bend: -0.08 }, falls: { ...crumple, ms: 760, to: { rear: -0.2, rot: 0.14 }, lands: 0.4 }, holds: { reaches: "squeak" },
    moves: {
      nip: bite({ step: 0.75, hit: { reach: 0.24, rear: 0.02 }, poses: ["rest", "reach"], at: 0.45, force: 0.3 }),
      squeaks: quiet({ wind: 320, stay: 260, draw: { rear: -0.14, x: -0.12, shake: 0.016 }, hit: { rear: -0.12, x: -0.12, shake: 0.008 }, poses: ["rest", "squeak"], sounds: ["squeak", null] }),
      reaches: point({ wind: 220, wait: 200, go: 260, stop: 150, stay: 160, back: 420, step: 0.35, draw: { x: -0.05, rear: -0.1 }, hit: { reach: 0.5, rear: 0.05 }, poses: ["rest", "reach"], at: 0.62, force: 0.6 }),
      lunge: bite({ wind: 50, wait: 0, go: 110, hit: { reach: 0.16, lean: 0.08 }, poses: ["rest", "reach"], force: 0.45 }),
    },
  },
  // A careful poke at a joint, then two steps back.
  squire: {
    ...PLAIN, breath: [3000, 0.012], heavy: 1.15, hurt: { x: -0.1, bend: 0.3, sy: 0.92 }, falls: { ms: 820, to: { sy: 0.7, bend: 0.1 }, pose: "down", lands: 0.6, force: 0.15, how: "sits" }, holds: { swings: "dressed" },
    moves: {
      boathook: point({ wind: 260, wait: 140, go: 110, stay: 40, back: 360, step: 0.7, draw: { x: 0.05, lean: -0.06 }, hit: { reach: 0.14, lean: 0.06 }, poses: ["rest", "poke"], at: 0.55, force: 0.3 }),
      watches: quiet({ wind: 420, stay: 200, draw: { lean: 0.08, bend: 0.08 }, hit: { lean: 0.1, bend: 0.1 }, poses: ["rest", "rest"] }),
      swings: rush({ wind: 320, wait: 160, go: 170, stop: 130, back: 480, draw: { lean: -0.18, sy: 0.95 }, hit: { lean: 0.26, sy: 0.95, rot: 0.05 }, poses: ["dressed", "dressed-swing"], mark: "crush", force: 0.75, sounds: [null, "blow.crusher"] }),
      lunge: point({ wind: 60, wait: 0, go: 150, step: 0.9, hit: { reach: 0.12, lean: 0.16 }, poses: ["rest", "poke"], force: 0.5 }),
    },
  },
  // The head jerks back like a shovel and the sand comes over; the jaws close in one snap; hit, it sinks to the eyes.
  antlion: {
    ...PLAIN, breath: [2800, 0.012], heavy: 0.4, hurt: { sink: 0.16, sy: 0.97 }, falls: { ms: 1300, to: { sink: 0.2, rot: -0.12 }, pose: "dead", lands: 0.5, force: 0.2, how: "sinks" },
    moves: {
      sand: point({ wind: 260, wait: 60, go: 250, stop: 40, stay: 90, back: 360, step: 0, draw: { rear: -0.16, lean: 0.1 }, hit: { rear: 0.26, lean: -0.12 }, poses: ["rest", "sand"], mark: "splash", at: 0.6, force: 0.45, flies: "sand", sounds: [null, "sand"] }),
      jaws: bite({ wind: 340, wait: 320, go: 60, stop: 240, stay: 260, back: 520, step: 1, draw: { sink: 0.12, rear: -0.06, shake: 0.01 }, hit: { reach: 0.14, rear: 0.05 }, poses: ["rest", "snap"], mark: "crush", at: 0.4, force: 1, sounds: ["sand.slides", "jaws.great"] }),
    },
  },
  // Does not strike: only walks forward and keeps walking. Hit, the plates close up with a clack.
  slater: {
    ...PLAIN, breath: [4600, 0.008], heavy: 0.35, hurt: { sy: 0.93, sx: 0.97 }, falls: { ...crumple, ms: 900, to: { bend: 0.3, sy: 0.92, rot: -0.12 }, lands: 0.6 }, sheds: "chips",
    moves: {
      grows: quiet({ wind: 520, draw: { sy: 0.92 }, hit: { sy: 1.05 }, poses: ["rest", "rest"], sounds: ["shell.on", null] }),
      leans: rush({ wind: 260, wait: 0, go: 420, stop: 160, stay: 200, back: 520, step: 1.25, draw: { rear: 0.04 }, hit: { rear: 0.1, x: 0.05 }, poses: ["rest", "lean"], mark: "press", at: 0.4, force: 0.75 }),
      back: rush({ wind: 300, wait: 60, go: 360, stop: 120, step: 1.2, draw: { bend: -0.1, shake: 0.02 }, hit: { rear: 0.08 }, poses: ["rest", "lean"], mark: "press", force: 0.6 }),
      front: rush({ wind: 300, wait: 60, go: 360, stop: 120, step: 1.2, draw: { bend: 0.1, shake: 0.02 }, hit: { rear: 0.08 }, poses: ["rest", "lean"], mark: "press", force: 0.6 }),
      lunge: rush({ wind: 100, wait: 0, go: 300, step: 1.3, hit: { rear: 0.06 }, poses: ["rest", "lean"], mark: "press", force: 0.6 }),
    },
  },
  // Sets her feet first, like somebody splitting logs.
  annis: {
    ...PLAIN, breath: [3800, 0.012], heavy: 0.6, hurt: { x: -0.06, bend: -0.06, rot: -0.05 }, falls: { ms: 1500, reels: { x: -0.12, lean: -0.16, rot: -0.06, sy: 0.98 }, to: { x: -0.06, sy: 0.72, bend: 0.2, lean: 0.12 }, pose: "done", lands: 0.6, force: 0.7, how: "sits", stays: true },
    moves: {
      crusher: rush({ wind: 300, wait: 160, go: 90, stop: 130, draw: { lean: -0.14, sy: 0.95 }, hit: { lean: 0.22, sy: 0.95 }, poses: ["windup", "crush"], mark: "crush", force: 0.7, sounds: ["crusher.opens", "blow.crusher"] }),
      wedge: point({ wind: 240, wait: 120, go: 80, draw: { lean: -0.08 }, hit: { lean: 0.14, reach: 0.08 }, poses: ["windup", "cut"], force: 0.5, sounds: [null, "wedge"] }),
      mallet: rush({ wind: 460, wait: 340, go: 80, stop: 220, stay: 180, back: 560, draw: { lean: -0.26, sy: 1.03, bend: -0.12 }, hit: { lean: 0.34, sy: 0.88, sx: 1.08 }, poses: ["windup", "crush"], mark: "crush", at: 0.7, force: 1, sounds: ["crusher.opens", "blow.crusher"] }),
      pulls: point({ wind: 200, wait: 60, go: 90, stop: 160, stay: 40, back: 360, hit: { lean: 0.12, reach: 0.06 }, poses: ["rest", "cut"], mark: "rake", force: 0.4 }),
      cutter: point({ wind: 150, wait: 40, go: 60, stop: 45, stay: 40, draw: { lean: -0.05 }, hit: { lean: 0.14, reach: 0.12 }, poses: ["rest", "cut"], mark: "snip", force: 0.35, sounds: [null, "blow.cut"] }),
      cutter2: point({ wind: 170, wait: 60, go: 55, stop: 45, stay: 40, draw: { lean: -0.05 }, hit: { lean: 0.16, reach: 0.12 }, poses: ["rest", "cut"], mark: "snip", force: 0.4, sounds: [null, "blow.cut"] }),
      waits: quiet({ wind: 460, draw: { lean: -0.06, sy: 1.02 }, hit: { lean: -0.05, sy: 1.02 }, poses: ["rest", "rest"] }),
      kicks: rush({ wind: 180, wait: 40, go: 90, draw: { lean: 0.05, sy: 0.94 }, hit: { lean: -0.16, reach: 0.1 }, poses: ["rest", "rest"], mark: "butt", at: 0.12, force: 0.7, sounds: [null, "blow.kick"] }),
    },
  },
  // Slow, square, everything from the back legs; hit, he does not move, and a chip flies off.
  stag: {
    ...PLAIN, breath: [5200, 0.012], heavy: 0.18, hurt: { rear: 0.02, shake: 0.004 }, sheds: "chips",
    falls: { ms: 2100, reels: { rear: 0.34, rot: -0.1, x: -0.08, shake: 0.006 }, to: { rot: -2.62, about: 1, y: -0.06, sy: 0.94 }, pose: "dead", lands: 0.6, force: 1, how: "sinks" }, holds: { throws: "low" },
    moves: {
      shoulders: rush({ wind: 380, wait: 120, go: 230, stop: 150, stay: 90, back: 560, step: 1.05, draw: { x: -0.07, sy: 0.96, rear: -0.03 }, hit: { x: 0.02, rot: 0.05, rear: -0.06 }, poses: ["rest", "rest"], force: 0.85 }),
      under: quiet({ wind: 640, stay: 300, draw: { rear: -0.24, x: 0.05 }, hit: { rear: -0.28, x: 0.12, sy: 0.96 }, poses: ["rest", "low"] }),
      throws: rush({ wind: 260, wait: 200, go: 130, stop: 120, stay: 420, back: 620, step: 1.1, draw: { rear: -0.3, sy: 0.92 }, hit: { rear: 0.34, rot: -0.2, sy: 1.05 }, poses: ["low", "throw"], mark: "shove", at: 0.1, force: 1, sounds: [null, "stag.throws"] }),
      lands: rush({ wind: 300, wait: 60, go: 260, stop: 180, stay: 120, back: 620, step: 1.15, leap: 0.5, draw: { sy: 0.88, sx: 1.04 }, hit: { rot: 0.16, rear: -0.1 }, poses: ["rest", "land"], mark: "press", at: 0.7, force: 1 }),
      lunge: rush({ wind: 150, wait: 0, go: 190, stop: 130, step: 1.1, hit: { rear: 0.12, rot: 0.04 }, poses: ["rest", "throw"], mark: "rake", force: 0.85 }),
    },
  },
  // The whole front comes down like wet sailcloth; the dart is out and back before the horns have moved.
  wallfish: {
    ...PLAIN, breath: [6200, 0.016], sheds: "wet", heavy: 0.15, hurt: { reach: -0.05, sy: 0.985 }, falls: { ms: 2300, reels: { rot: 0.16, rear: 0.2, reach: -0.06 }, to: { rot: -1.35, about: 1, y: -0.12, sy: 0.96 }, pose: "dead", lands: 0.62, force: 1, how: "sinks", stays: true }, holds: { dart: "dart", shut: "shut" },
    moves: {
      rasps: rush({ wind: 520, wait: 120, go: 220, stop: 120, stay: 300, back: 640, step: 0.95, draw: { rear: 0.16 }, hit: { rear: -0.1, reach: 0.12 }, poses: ["rear", "rest"], mark: "rake", force: 0.6, sounds: [null, "rasp"] }),
      draws: quiet({ wind: 640, draw: { reach: -0.08, rear: 0.06 }, hit: { reach: -0.1, rear: 0.07 }, poses: ["rest", "rest"] }),
      dart: point({ wind: 200, wait: 260, go: 40, stop: 160, stay: 0, back: 160, step: 0.5, draw: { reach: -0.1 }, hit: { reach: 0.06 }, poses: ["rest", "dart"], at: 0.55, force: 0.9, flies: "dart", sounds: [null, "dart"] }),
      rolls: rush({ wind: 420, wait: 60, go: 460, stop: 200, stay: 200, back: 800, step: 1.2, draw: { rear: 0.1 }, hit: { rot: 0.16 }, poses: ["rear", "rest"], mark: "press", at: 0.6, force: 1 }),
      shut: quiet({ wind: 300, poses: ["shut", "shut"] }),
      out: quiet({ wind: 460, poses: ["shut", "rest"], draw: { shake: 0.01 }, hit: { reach: 0.06 } }),
      lunge: rush({ wind: 220, wait: 60, go: 170, stop: 170, step: 1, draw: { rear: 0.22 }, hit: { rear: -0.14, reach: 0.1 }, poses: ["rear", "rest"], mark: "press", at: 0.8, force: 0.9 }),
    },
  },
  // Swings in sideways, works at a joint with its head, and backs off carrying something; hit, it drops a yard and climbs again.
  hornet: {
    ...PLAIN, breath: [1100, 0.004], hangs: 0.16, wings: { hung: [0.43, 0.155], low: [0.62, 0.183, 0.83, 0.305] }, heavy: 0.6, hurt: { y: -0.12, rot: -0.12 }, falls: { ms: 1900, reels: { y: 0.24, rot: 0.3, shake: 0.03 }, to: { y: 0, rot: -2.95, about: 1 }, pose: "dead", lands: 0.6, force: 0.8, how: "drops", stays: true }, holds: { sting: "sting" },
    moves: {
      bites: bite({ wind: 220, wait: 40, go: 170, stop: 60, stay: 90, back: 460, leap: 0.12, draw: { y: 0.12, x: -0.12, rot: -0.1 }, hit: { rot: 0.14 }, poses: ["rest", "bite"], at: 0.7, force: 0.35 }),
      worries: bite({ wind: 180, wait: 20, go: 150, stop: 50, stay: 70, back: 460, leap: 0.12, draw: { y: 0.1, x: -0.1, rot: -0.1 }, hit: { rot: 0.16 }, poses: ["rest", "bite"], at: 0.7, force: 0.35 }),
      circles: quiet({ wind: 700, stay: 200, draw: { y: 0.3, x: -0.2, rot: -0.14 }, hit: { y: 0.12, x: 0.1 }, poses: ["rest", "rest"] }),
      sting: point({ wind: 300, wait: 180, go: 90, stop: 150, stay: 60, back: 460, step: 1, draw: { y: 0.16, rot: -0.2, bend: -0.1 }, hit: { rot: -0.14, bend: 0.14 }, poses: ["rest", "sting"], at: 0.5, force: 0.8 }),
      carries: bite({ wind: 240, wait: 60, go: 200, stop: 100, stay: 420, back: 620, draw: { y: 0.2 }, hit: { y: 0.1 }, poses: ["rest", "bite"], at: 0.7, force: 1 }),
      lunge: bite({ wind: 60, wait: 0, go: 130, stop: 50, back: 400, hit: { rot: 0.2 }, poses: ["rest", "bite"], at: 0.6, force: 0.45 }),
    },
  },

  // ---- Perkin Loy: a small man in what is not his. A step back before the step forward, and his weight on the right foot.
  loy_king: {
    ...PLAIN, breath: [4600, 0.006], heavy: 2.4, hurt: { x: -0.03, rot: -0.03, shake: 0.012 }, falls: HUSK,
    moves: {
      drags: rush({ wind: 620, wait: 160, go: 240, stop: 200, stay: 140, back: 700, step: 0.55, draw: { x: 0.05, rot: 0.05, shake: 0.004 }, hit: { x: -0.02, rot: -0.09, lean: 0.05 }, poses: ["rest", "rest"], mark: "press", at: 0.2, force: 0.9 }),
      lifts: quiet({ wind: 900, stay: 300, poses: ["rest", "lifts"], draw: { rear: 0.1, rot: 0.04, shake: 0.006 }, hit: { rear: 0.09, rot: 0.05 } }),
      arm: rush({ wind: 420, wait: 260, go: 120, stop: 240, stay: 240, back: 760, step: 0.75, draw: { rear: 0.14, rot: 0.1, shake: 0.008 }, hit: { rear: -0.12, rot: -0.16, lean: 0.08 }, poses: ["lifts", "rest"], mark: "press", at: 0.6, force: 1 }),
      lunge: rush({ wind: 260, wait: 60, go: 160, stop: 200, stay: 100, back: 640, step: 0.7, draw: { rear: 0.08, rot: 0.05 }, hit: { rear: -0.1, rot: -0.12 }, poses: ["rest", "rest"], mark: "press", at: 0.6, force: 0.9 }),
    },
  },
  loy_her: {
    ...PLAIN, breath: [3300, 0.012], heavy: 0.9, falls: HUSK,
    moves: {
      cuts: bite({ wind: 170, wait: 40, go: 60, stop: 60, stay: 60, back: 320, draw: { x: -0.12, lean: -0.08 }, hit: { lean: 0.16, reach: 0.12 }, poses: ["rest", "rest"], at: 0.62, force: 0.4 }),
      plates: bite({ wind: 220, wait: 60, go: 70, stop: 70, stay: 60, back: 320, draw: { x: -0.1, lean: -0.06, sy: 0.94 }, hit: { lean: 0.14, reach: 0.12 }, poses: ["rest", "rest"], at: 0.62, force: 0.42 }),
      crusher: rush({ wind: 340, wait: 230, go: 80, stop: 170, stay: 160, back: 480, step: 1, draw: { x: -0.14, lean: -0.24, bend: -0.12, rear: 0.08 }, hit: { lean: 0.3, reach: 0.12, sy: 0.95 }, poses: ["rest", "rest"], mark: "crush", at: 0.55, force: 1 }),
      leaves: rush({ wind: 220, wait: 90, go: 90, stop: 110, stay: 80, back: 380, draw: { x: -0.12, lean: -0.16 }, hit: { lean: 0.22, reach: 0.12 }, poses: ["rest", "rest"], at: 0.6, force: 0.6 }),
    },
  },
  loy_cast: { ...PLAIN, breath: [3000, 0.006], falls: HUSK, moves: { pokes: point({ wind: 260, wait: 120, go: 70, stop: 110, stay: 90, back: 380, draw: { x: -0.12, lean: -0.08 }, poses: ["rest", "rest"], at: 0.6, force: 0.6 }) } },
  // Out of it he is a thin old man on the floor.
  loy_open: { ...PLAIN, sheds: "wet", breath: [900, 0.02], heavy: 0.5, hurt: { x: -0.24, rot: -0.26, bend: -0.16 }, moves: { tumbles: quiet({ wind: 200, draw: { sy: 0.8, rot: 0.1 }, hit: { sy: 0.82, rot: 0.06, shake: 0.006 }, poses: ["rest", "rest"] }), runs: quiet({ wind: 60, stay: 0, back: 60, poses: ["rest", "rest"] }) } },
  loy: { ...PLAIN, sheds: "wet", breath: [2600, 0.012], heavy: 0.5, hurt: { rot: -0.08, sy: 0.94 }, falls: { ms: 1500, to: { rot: -1.35, sy: 0.86 }, pose: "dead", lands: 0.7, force: 0.05, how: "sinks", stays: true }, moves: { sits: quiet({ wind: 200, stay: 0, poses: ["rest", "rest"], draw: {}, hit: {} }) } },
};
/** Man and wife are one animal; she waits half in the ground. */
const sextonHen: Beast = { ...BEASTS["sexton"]! };

/** Loy in what she broke moves as it did, on his own feet. */
const worn = ({ hangs: _h, wings: _w, ...b }: Beast): Beast => ({ ...b, falls: HUSK });
export const beastOf = (id: string): Beast => (id === "sexton_hen" ? sextonHen : BEASTS[id] ?? (id.startsWith("loy_") && BEASTS[id.slice(4)] !== undefined ? worn(BEASTS[id.slice(4)]!) : undefined)) ?? { ...PLAIN, moves: {} };

/** A move's blow: its own line, else one by what it does: a many-hit bite, one great blow, or nothing that lands. */
export function moveOf(id: string, move: string, hits: number, most: number): Blow {
  const own = beastOf(id).moves[move];
  if (own !== undefined) return own;
  if (hits === 0) return quiet();
  return hits > 1 ? bite({ wind: 100, wait: 0 }) : most >= 15 ? rush({ wind: 320, wait: 140, stop: 140, force: 0.85 }) : rush();
}
