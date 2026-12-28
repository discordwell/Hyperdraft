// The story's paintings as a film shows them (pages.tsx): for each where the camera is and goes, who in it breathes, and what
// happens in it when. The light in them is the light they were taken in, and nothing is thrown over it (2026-12-27: film stills). A painting
// with no shot of its own here has the plain one: slowly up to the heads in it (framing.ts `PAGE_KEPT`). Pure.

import type { Size } from "../../../../packages/shell/src/game.ts";
import { AIR, PAGE_KEPT, type Box } from "../framing.ts";

/** A point of a painting, as shares of its width and height from its upper left. */
export type Spot = readonly [x: number, y: number];
/** Where the camera is: the middle of what it shows, and how much nearer than the whole painting. */
export type Eye = { readonly at: Spot; readonly near: number };
/** The one lamp in it that goes red: where, how large it is (of the painting's height), and how much brighter than as painted it is `ms` into the picture. */
export type Lamp = { readonly at: Spot; readonly far: number; readonly lit: (ms: number) => number };
/** Somebody in it who breathes: the middle of the chest, how far it carries, how deep and how slowly. */
export type Breath = { readonly at: Spot; readonly far: number; readonly deep: number; readonly ms: number };

export type Shot = {
  /** Its painting, by its art key. */
  readonly key: string;
  /** How long it takes to come in over the picture before it, ms (0: a cut); absent: as any (pages.tsx). */
  readonly comes?: number;
  readonly from: Eye;
  readonly to: Eye;
  /** Where it stands while nothing moves; absent: where it would end. */
  readonly still?: Eye;
  /** When it sets out from the one and how long it takes to the other, ms. */
  readonly goes: readonly [after: number, ms: number];
  readonly lamp?: Lamp;
  readonly breathes: readonly Breath[];
  /** When each piece of what is said comes, ms; absent: one after another, as long as each takes to say. */
  readonly says?: readonly number[];
};

/** The two in which something happens: the front door shuts, and one lamp goes red. */
export const FRONT_DOOR = "scene/a3-front-door", RED_LAMP = "scene/a3-not-this-one";
/** The front door: when its two leaves begin to go to, and when they meet. */
export const SHUTS = { from: 500, meets: 2500 } as const;
/** Its leaves in the painting, in px: where each ends as they stand open, where they meet, for he pushes harder than she, and how low they come. */
export const DOOR = { left: 877, right: 1004, meets: 980, foot: 797 } as const;
/** The second picture: when the one lamp goes red. The music stops with it, and for so long nothing is heard at all. */
export const RED_AT = 1500, STILL_MS = 1100;
const wave = (ms: number, round: number, off = 0): number => Math.sin((2 * Math.PI * (ms + off)) / round);
const SHOTS: readonly Shot[] = [
  {
    // Both of them, his open paw and all his days on the wall.
    key: "panel/intro_1",
    from: { at: [0.5, 0.5], near: 1 },
    to: { at: [0.53, 0.44], near: 1.07 },
    goes: [400, 12000],
    breathes: [],
  },
  {
    // From the hand in the cage back and back, until one sees that there is more of it than the film can take.
    key: "scene/a3-all-of-it",
    from: { at: [0.57, 0.66], near: 2.05 },
    to: { at: [0.5, 0.45], near: 1 },
    goes: [900, 7500],
    breathes: [],
  },
  {
    // From the two of them back, until one sees which cell is the open one.
    key: "scene/a3-end-last",
    from: { at: [0.6, 0.45], near: 1.45 },
    to: { at: [0.52, 0.48], near: 1.01 },
    goes: [700, 7000],
    breathes: [],
  },
  {
    key: "scene/a3-end-grass",
    from: { at: [0.5, 0.45], near: 1 },
    to: { at: [0.58, 0.42], near: 1.45 },
    goes: [600, 16000],
    breathes: [{ at: [0.58, 0.45], far: 0.3, deep: 0.005, ms: 5200 }],
  },
  {
    key: FRONT_DOOR,
    // Nearer than this the Doorman is not in it, in the cage beside the door.
    from: { at: [0.503, 0.47], near: 1.06 },
    to: { at: [0.51, 0.45], near: 1.1 },
    goes: [0, 9000],
    breathes: [{ at: [0.32, 0.42], far: 0.26, deep: 0.007, ms: 1500 }, { at: [0.78, 0.45], far: 0.14, deep: 0.007, ms: 1150 }],
    says: [3300],
  },
  {
    key: RED_LAMP,
    // A cut, on the sound of the door still in the hall.
    comes: 0,
    from: { at: [0.47, 0.47], near: 1.03 },
    // Up to the one red lamp, his face still in the picture.
    to: { at: [0.8, 0.33], near: 1.55 },
    still: { at: [0.55, 0.42], near: 1 },
    goes: [RED_AT + 250, 11000],
    lamp: { at: [0.9366, 0.4655], far: 0.0155, lit: (ms) => 1.5 + 0.7 * wave(ms - RED_AT, 1500) },
    breathes: [{ at: [0.57, 0.5], far: 0.32, deep: 0.004, ms: 3900 }, { at: [0.24, 0.45], far: 0.14, deep: 0.005, ms: 2300 }],
    says: [RED_AT + STILL_MS, RED_AT + STILL_MS + 1000, RED_AT + STILL_MS + 2700],
  },
  {
    // Down the corridor, in through what is left of the outer hatch, to the one that is shut.
    key: "scene/a3-cell-3125",
    from: { at: [0.5, 0.49], near: 1 },
    to: { at: [0.5, 0.53], near: 1.6 },
    goes: [300, 14000],
    breathes: [],
    says: [1500, 3300],
  },
  {
    // From her and the hatch back to him, who shows her in.
    key: "scene/a3-the-log",
    from: { at: [0.66, 0.42], near: 1.3 },
    to: { at: [0.53, 0.47], near: 1.03 },
    goes: [0, 11000],
    breathes: [{ at: [0.27, 0.45], far: 0.26, deep: 0.006, ms: 1900 }, { at: [0.61, 0.4], far: 0.14, deep: 0.004, ms: 3100 }],
    says: [500, 1500, 4300, 5900],
  },
];

/** The heads in a painting, or all that must stay in it where it has none. */
function headsIn(key: string): readonly Box[] {
  const kept = Object.entries(PAGE_KEPT[key] ?? {}), heads = kept.filter(([what]) => /head|face|under his cap/.test(what));
  return (heads.length > 0 ? heads : kept).map(([, b]) => b);
}
/** Their middle, as shares of the painting. */
function headsOf(key: string): Spot {
  const boxes = headsIn(key);
  if (boxes.length === 0) return [0.5, 0.42];
  const middle = (i: 0 | 1, all: number): number => (Math.min(...boxes.map((b) => b[i])) + Math.max(...boxes.map((b) => b[(i + 2) as 2 | 3]))) / 2 / all;
  return [middle(0, PAINTED.w), middle(1, PAINTED.h)];
}

const plain = new Map<string, Shot>();
/** A painting's shot: its own, or the plain one. */
export function shotOf(key: string): Shot {
  const own = SHOTS.find((s) => s.key === key) ?? plain.get(key);
  if (own !== undefined) return own;
  const [x, y] = headsOf(key);
  const made: Shot = {
    key,
    from: { at: [0.5, 0.48], near: 1.02 },
    to: { at: [0.5 + (x - 0.5) * 0.6, Math.min(0.48, y)], near: 1.14 },
    still: { at: [0.5, 0.45], near: 1 },
    goes: [0, 13000],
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

/** How a length that shows `long` of a painting `all` long lies so that it holds `from` to `to`, as near `at` as it can; where that is too much for it, from its beginning. */
const holding = (at: number, long: number, from: number, to: number): number => (to - from > long ? from : Math.min(from, Math.max(to - long, at)));
/**
 * Where the camera is in a frame of this size, so that what must stay in the picture does. Regression (a new player's phone lying down, 2026-12-27:
 * 844 by 390 shows four fifths of a painting's height): it set out from the middle, and he stood on the van without his horns. The plain shot comes no
 * nearer than it can hold them all; one of a painting's own goes as near as it is meant to, and only cuts off no head it shows at its top.
 */
function framed(shot: Shot, eye: Eye, size: Size): Eye {
  const own = shot !== plain.get(shot.key), kept = Object.values(PAGE_KEPT[shot.key] ?? {});
  if (kept.length === 0) return eye;
  const whole = shownBy({ at: [0.5, 0.5], near: 1 }, size);
  const round = (boxes: readonly Box[]) => ({ x0: Math.max(0, Math.min(...boxes.map((b) => b[0])) - AIR) / PAINTED.w, y0: Math.max(0, Math.min(...boxes.map((b) => b[1])) - AIR) / PAINTED.h, x1: Math.min(PAINTED.w, Math.max(...boxes.map((b) => b[2])) + AIR) / PAINTED.w, y1: Math.min(PAINTED.h, Math.max(...boxes.map((b) => b[3])) + AIR) / PAINTED.h });
  if (own) {
    const shown = shownBy(eye, size), seen = headsIn(shot.key).filter((b) => (b[0] + b[2]) / 2 / PAINTED.w > shown.x && (b[0] + b[2]) / 2 / PAINTED.w < shown.x + shown.w && b[3] / PAINTED.h > shown.y);
    if (seen.length === 0) return eye;
    const r = round(seen);
    return { at: [eye.at[0], holding(shown.y, shown.h, r.y0, r.y1) + shown.h / 2], near: eye.near };
  }
  const all = round(kept), fits = all.x1 - all.x0 <= whole.w && all.y1 - all.y0 <= whole.h, r = fits ? all : round(headsIn(shot.key));
  const near = Math.max(1, Math.min(eye.near, whole.w / (r.x1 - r.x0), whole.h / (r.y1 - r.y0))), shown = shownBy({ at: eye.at, near }, size);
  const wide = r.x1 - r.x0 > shown.w ? (r.x0 + r.x1 - shown.w) / 2 : holding(shown.x, shown.w, r.x0, r.x1);
  return { at: [wide + shown.w / 2, holding(shown.y, shown.h, r.y0, r.y1) + shown.h / 2], near };
}

/** Where the camera is `ms` into a picture. It never quite stands still: it goes out fast enough to be felt and comes to its end slowly. */
export function eyeAt(shot: Shot, ms: number, size: Size): Eye {
  const x = (ms - shot.goes[0]) / shot.goes[1], k = 1 - (1 - ease(x)) ** 1.5;
  const [a, b] = [framed(shot, shot.from, size), framed(shot, shot.to, size)];
  return { at: [mix(a.at[0], b.at[0], k), mix(a.at[1], b.at[1], k)], near: mix(a.near, b.near, k) };
}
/** Where it stands while nothing moves. */
export const eyeStill = (shot: Shot, size: Size): Eye => framed(shot, shot.still ?? shot.to, size);
