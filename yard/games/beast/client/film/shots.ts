// The story's paintings as a film shows them (pages.tsx): for each where the camera is and goes, what light in it lives, and
// what happens in it when. How far away each point of a painting is stands in a small grey picture beside it
// (`deep.<its name>.webp`), so that the camera can go into it (film.ts); one with none is only gone nearer to. A painting with
// no shot of its own here has the plain one: slowly up to the heads in it (framing.ts `PAGE_KEPT`). Pure.

import type { Size } from "../../../../packages/shell/src/game.ts";
import { PAGE_KEPT } from "../framing.ts";

/** A point of a painting, as shares of its width and height from its upper left. */
export type Spot = readonly [x: number, y: number];
/** Where the camera is: the middle of what it shows, how much nearer than the whole painting, and how far it has gone into it: right, down and forward, by the distance of the nearest thing in the deepest picture. */
export type Eye = { readonly at: Spot; readonly near: number; readonly gone: readonly [number, number, number] };
/** A light of the painting that lives: where, how far it reaches (of the painting's height), which colour of what it lights changes with it, and how much brighter it is `ms` into the picture (0: as painted). */
export type Light = { readonly at: Spot; readonly far: number; readonly on: "warm" | "red" | "blue"; readonly lit: (ms: number) => number };
/** Somebody in it who breathes: the middle of the chest, how far it carries, how deep and how slowly. */
export type Breath = { readonly at: Spot; readonly far: number; readonly deep: number; readonly ms: number };

export type Shot = {
  /** Its painting, by its art key. */
  readonly key: string;
  /** How long it takes to come in over the picture before it, ms (0: a cut); absent: as any (pages.tsx). */
  readonly comes?: number;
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
  /** When each piece of what is said comes, ms; absent: one after another, as long as each takes to say. */
  readonly says?: readonly number[];
};

/** The two in which something happens: the front door shuts, and one lamp goes red. */
export const FRONT_DOOR = "scene/a3-front-door", RED_LAMP = "scene/a3-not-this-one";
/** The front door: when its two leaves begin to go to, and when they meet. */
export const SHUTS = { from: 500, meets: 2500 } as const;
/** The second picture: when the one lamp goes red. The music stops with it, and for so long nothing is heard at all. */
export const RED_AT = 1500, STILL_MS = 1100;
/** When the torn cable at the cell throws its sparks, in each round of so many ms, and the first of them that are heard. */
const SPARKS_EVERY = 5200, SPARKS = [700, 2300, 2650] as const;
export const SPARKS_AT: readonly number[] = [SPARKS[0], SPARKS[1], SPARKS_EVERY + SPARKS[0]];

const wave = (ms: number, round: number, off = 0): number => Math.sin((2 * Math.PI * (ms + off)) / round);
/** A lamp whose contact is bad: steady for seconds, then a dip or two, never more than two in a second. */
const bad = (ms: number, round: number, dips: readonly (readonly [at: number, ms: number, deep: number])[]): number => {
  const t = ms % round, dip = dips.find(([at, long]) => t >= at && t < at + long);
  return dip === undefined ? 0 : -dip[2];
};

const SHOTS: readonly Shot[] = [
  {
    // Up from his camera under the boot to everybody who runs.
    key: "scene/a1-open",
    runsTo: [0.355, 0.42],
    from: { at: [0.32, 0.62], near: 1.4, gone: [0, 0, 0.05] },
    to: { at: [0.52, 0.42], near: 1.03, gone: [0, 0, 0] },
    goes: [150, 3200],
    lights: [],
    breathes: [],
  },
  {
    // From the hand in the cage and the two beside it, back and back, until one sees whose it is; and it looks at him.
    key: "scene/a3-all-of-it",
    runsTo: [0.56, 0.12],
    from: { at: [0.56, 0.68], near: 2.05, gone: [0, 0, 0.04] },
    to: { at: [0.5, 0.45], near: 1, gone: [0, 0, 0] },
    goes: [900, 7500],
    lights: [{ at: [0.565, 0.18], far: 0.9, on: "red", lit: (ms) => 0.12 + 0.18 * wave(ms, 4100) }],
    breathes: [],
  },
  {
    key: "scene/a3-end-grass",
    runsTo: [0.55, 0.45],
    from: { at: [0.5, 0.45], near: 1, gone: [0, 0, 0] },
    to: { at: [0.56, 0.42], near: 1.45, gone: [0, 0, 0.08] },
    goes: [600, 16000],
    lights: [],
    breathes: [{ at: [0.54, 0.45], far: 0.3, deep: 0.005, ms: 5200 }],
  },
  {
    key: FRONT_DOOR,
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
    key: RED_LAMP,
    // A cut, on the sound of the door still in the hall.
    comes: 0,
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
    key: "scene/a3-cell-3125",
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
    sparks: { at: [0.262, 0.24], away: 1.15, every: SPARKS_EVERY, when: SPARKS },
    says: [1500, 3300],
  },
  {
    key: "scene/a3-the-log",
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

/** The middle of the heads in a painting, or of all that must stay in it, as shares of it. */
function headsOf(key: string): Spot {
  const kept = Object.entries(PAGE_KEPT[key] ?? {}), heads = kept.filter(([what]) => /head|face|under his cap/.test(what)), boxes = (heads.length > 0 ? heads : kept).map(([, b]) => b);
  if (boxes.length === 0) return [0.5, 0.42];
  const middle = (i: 0 | 1, all: number): number => (Math.min(...boxes.map((b) => b[i])) + Math.max(...boxes.map((b) => b[(i + 2) as 2 | 3]))) / 2 / all;
  return [middle(0, PAINTED.w), middle(1, PAINTED.h)];
}

const plain = new Map<string, Shot>();
/** A painting's shot: its own, or the plain one. */
export function shotOf(key: string): Shot {
  const own = SHOTS.find((s) => s.key === key) ?? plain.get(key);
  if (own !== undefined) return own;
  const [x, y] = headsOf(key), side = x < 0.5 ? 1 : -1;
  const made: Shot = {
    key,
    runsTo: [0.5, 0.5],
    from: { at: [0.5, 0.48], near: 1.02, gone: [-0.045 * side, 0, 0] },
    to: { at: [0.5 + (x - 0.5) * 0.6, Math.min(0.48, y)], near: 1.14, gone: [0.055 * side, 0, 0.06] },
    still: { at: [0.5, 0.45], near: 1, gone: [0, 0, 0] },
    goes: [0, 13000],
    lights: [],
    breathes: [],
  };
  plain.set(key, made);
  return made;
}

/** The least a piece of what is said stands before the next comes, ms, and what each of its letters adds. */
const BREATH = 550, LETTER = 42;
/** When each piece of each line comes. */
export function saidAt(shot: Shot, lines: readonly (readonly string[])[]): readonly (readonly number[])[] {
  let ms = shot.says?.[0] ?? 450, i = 0;
  return lines.map((pieces) =>
    pieces.map((x) => {
      const at = shot.says?.[i++] ?? ms;
      ms = at + BREATH + LETTER * x.length;
      return at;
    }),
  );
}

/** How red the one lamp is `ms` into its picture: not before its moment; 1 in every other. */
export const isRed = (key: string, ms: number): number => (key === RED_LAMP ? Math.min(1, Math.max(0, (ms - RED_AT) / 40)) : 1);
/** How far the picture is shaken out of its place `ms` into it, as shares of it: as the front door's leaves meet. */
export const shakeAt = (key: string, ms: number): Spot => {
  const t = ms - SHUTS.meets;
  if (key !== FRONT_DOOR || t < 0 || t > 420) return [0, 0];
  const far = 0.0055 * (1 - t / 420) ** 2;
  return [far * Math.cos(ms / 11), far * Math.sin(ms / 9)];
};

const ease = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;

/** How far its doors are to, 0 as painted and 1 where they have met: slow at first, for they are heavy, and with all their weight at the end. */
export const doorsAt = (ms: number): number => Math.min(1, Math.max(0, (ms - SHUTS.from) / (SHUTS.meets - SHUTS.from))) ** 2.2;

/** Where the camera is `ms` into a picture. It never quite stands still: it goes out fast enough to be felt and comes to its end slowly. */
export function eyeAt(shot: Shot, ms: number): Eye {
  const x = (ms - shot.goes[0]) / shot.goes[1], k = 1 - (1 - ease(x)) ** 1.5;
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
