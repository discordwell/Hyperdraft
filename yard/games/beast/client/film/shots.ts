// The scene after the Doorman as a film is told: for each of its pictures where the camera is and goes, what light in it
// lives, and what happens in it when. The pictures are paintings (whole.ts `scene/<key>`); how far away each point of one is
// stands in a small grey picture beside it (`deep.scene.<key>.webp`), so that the camera can go into it (film.ts). Pure.

import type { Size } from "../../../../packages/shell/src/game.ts";

/** A point of a painting, as shares of its width and height from its upper left. */
export type Spot = readonly [x: number, y: number];
/** Where the camera is: the middle of what it shows, how much nearer than the whole painting, and how far it has gone into it: right, down and forward, by the distance of the nearest thing in the deepest picture. */
export type Eye = { readonly at: Spot; readonly near: number; readonly gone: readonly [number, number, number] };
/** A light of the painting that lives: where, how far it reaches (of the painting's height), which colour of what it lights changes with it, and how much brighter it is `ms` into the picture (0: as painted). */
export type Light = { readonly at: Spot; readonly far: number; readonly on: "warm" | "red" | "blue"; readonly lit: (ms: number) => number };
/** Somebody in it who breathes: the middle of the chest, how far it carries, how deep and how slowly. */
export type Breath = { readonly at: Spot; readonly far: number; readonly deep: number; readonly ms: number };

export type Shot = {
  readonly key: "a3-front-door" | "a3-not-this-one" | "a3-cell-3125" | "a3-the-log";
  /** The point all lines of depth run to. */
  readonly runsTo: Spot;
  readonly from: Eye;
  readonly to: Eye;
  /** Where it stands while nothing moves; absent: where it would end. */
  readonly still?: Eye;
  /** When it sets out from the one and how long it takes to the other, ms. */
  readonly goes: readonly [after: number, ms: number];
  readonly lights: readonly Light[];
  readonly breathes: readonly Breath[];
  /** Vapour over the floor: its upper and lower edge, how thick. */
  readonly mist?: { readonly from: number; readonly to: number; readonly thick: number };
  /** Where a torn cable throws sparks, how far off that is, and when in each round of so many ms. */
  readonly sparks?: { readonly at: Spot; readonly away: number; readonly every: number; readonly when: readonly number[] };
  /** When each piece of what is said comes, ms. */
  readonly says: readonly number[];
};

/** The front door: when its two leaves begin to go to, and when they meet. */
export const SHUTS = { from: 500, meets: 2500 } as const;
/** The second picture: when the one lamp goes red. The music stops with it, and for so long nothing is heard at all. */
export const RED_AT = 1500, STILL_MS = 1100;
/** After what Ruth reads out, when the two buttons come by themselves. */
export const CHOICE_AT = 7600;

const wave = (ms: number, round: number, off = 0): number => Math.sin((2 * Math.PI * (ms + off)) / round);
/** A lamp whose contact is bad: steady for seconds, then a dip or two, never more than two in a second. */
const bad = (ms: number, round: number, dips: readonly (readonly [at: number, ms: number, deep: number])[]): number => {
  const t = ms % round, dip = dips.find(([at, long]) => t >= at && t < at + long);
  return dip === undefined ? 0 : -dip[2];
};

export const SHOTS: readonly [Shot, Shot, Shot, Shot] = [
  {
    key: "a3-front-door",
    runsTo: [0.575, 0.6],
    from: { at: [0.53, 0.47], near: 1.09, gone: [-0.1, 0, 0] },
    to: { at: [0.53, 0.43], near: 1.2, gone: [0.06, 0, 0.12] },
    goes: [0, 9000],
    lights: [
      { at: [0.078, 0.27], far: 0.3, on: "warm", lit: (ms) => 0.12 * wave(ms, 3100) },
      { at: [0.947, 0.27], far: 0.3, on: "warm", lit: (ms) => 0.12 * wave(ms, 3700, 900) },
    ],
    breathes: [{ at: [0.33, 0.42], far: 0.3, deep: 0.007, ms: 1500 }, { at: [0.77, 0.5], far: 0.16, deep: 0.008, ms: 1150 }],
    says: [3300],
  },
  {
    key: "a3-not-this-one",
    runsTo: [0.14, 0.5],
    from: { at: [0.47, 0.47], near: 1.03, gone: [0, 0, 0] },
    // Into the one red lamp, his face still in the picture.
    to: { at: [0.8, 0.3], near: 1.42, gone: [0.6, 0, 0.45] },
    still: { at: [0.55, 0.42], near: 1, gone: [0, 0, 0] },
    goes: [RED_AT + 250, 11000],
    lights: [{ at: [0.917, 0.487], far: 0.5, on: "red", lit: (ms) => 0.35 + 0.35 * wave(ms - RED_AT, 1500) }],
    breathes: [{ at: [0.58, 0.5], far: 0.32, deep: 0.004, ms: 3900 }, { at: [0.25, 0.45], far: 0.15, deep: 0.005, ms: 2300 }],
    says: [RED_AT + STILL_MS, RED_AT + STILL_MS + 1000, RED_AT + STILL_MS + 2700],
  },
  {
    key: "a3-cell-3125",
    runsTo: [0.5, 0.52],
    from: { at: [0.5, 0.49], near: 1.0, gone: [0, 0, 0] },
    // Down the corridor, in through what is left of the outer hatch, to the one that is shut.
    to: { at: [0.5, 0.52], near: 1.06, gone: [0, 0.02, 0.5] },
    goes: [300, 14000],
    lights: [
      { at: [0.503, 0.35], far: 0.42, on: "warm", lit: (ms) => 0.1 + 0.16 * wave(ms, 4300) + bad(ms, 9000, [[2600, 90, 0.5], [2900, 60, 0.4]]) },
      { at: [0.5, 0.14], far: 0.16, on: "blue", lit: (ms) => bad(ms, 6100, [[900, 70, 0.6], [1500, 110, 0.7], [4700, 60, 0.5]]) },
    ],
    breathes: [],
    mist: { from: 0.56, to: 0.97, thick: 0.5 },
    sparks: { at: [0.262, 0.24], away: 1.15, every: 5200, when: [700, 2300, 2650] },
    says: [1500, 3300],
  },
  {
    key: "a3-the-log",
    runsTo: [0.12, 0.36],
    from: { at: [0.62, 0.5], near: 1.12, gone: [0.1, 0, 0] },
    to: { at: [0.53, 0.42], near: 1.03, gone: [-0.06, 0, 0.05] },
    goes: [0, 11000],
    lights: [
      { at: [0.686, 0.11], far: 0.6, on: "warm", lit: (ms) => 0.08 + 0.13 * wave(ms, 4300) + bad(ms, 11000, [[5200, 80, 0.35]]) },
      { at: [0.14, 0.1], far: 0.3, on: "blue", lit: (ms) => bad(ms, 7300, [[2100, 70, 0.5], [2700, 100, 0.6]]) },
    ],
    breathes: [{ at: [0.33, 0.45], far: 0.3, deep: 0.006, ms: 1900 }, { at: [0.53, 0.42], far: 0.14, deep: 0.004, ms: 3100 }],
    mist: { from: 0.72, to: 1.02, thick: 0.4 },
    says: [500, 1500, 4300, 5900],
  },
];

const ease = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** How far its doors are to, 0 as painted and 1 where they have met: slow at first, for they are heavy, and with all their weight at the end. */
export const doorsAt = (ms: number): number => Math.min(1, Math.max(0, (ms - SHUTS.from) / (SHUTS.meets - SHUTS.from))) ** 2.2;

/** Where the camera is `ms` into a picture. It never quite stands still: it goes out fast enough to be felt and comes to its end slowly. */
export function eyeAt(shot: Shot, ms: number): Eye {
  const x = (ms - shot.goes[0]) / shot.goes[1], k = x <= 0 ? 0 : x >= 1 ? 1 : 1 - (1 - ease(Math.min(1, x * 1.0))) ** 1.5;
  const [a, b] = [shot.from, shot.to];
  return { at: [mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k)], near: mix(a.near, b.near, k), gone: [mix(a.gone[0], b.gone[0], k), mix(a.gone[1], b.gone[1], k), mix(a.gone[2], b.gone[2], k)] };
}

/** The part of a painting a frame shows, as shares of it: `x`, `y` its upper left. */
export type Shown = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** The paintings' own size. */
export const PAINTED: Size = { w: 1672, h: 941 };
const within = (at: number, long: number): number => Math.min(1 - long, Math.max(0, at - long / 2));
/** What a frame of this size shows from there: the whole of it filled, and never past the painting's edge. */
export function shownBy(eye: Pick<Eye, "at" | "near">, size: Size): Shown {
  const k = Math.max(size.w / PAINTED.w, size.h / PAINTED.h) * Math.max(1, eye.near), w = size.w / (PAINTED.w * k), h = size.h / (PAINTED.h * k);
  return { x: within(eye.at[0], w), y: within(eye.at[1], h), w, h };
}
