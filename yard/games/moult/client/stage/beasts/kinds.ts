// What every beast's line is made from: the four ways one strikes, what one does that strikes nobody, and how one goes down.

import type { Blow } from "../blows.ts";
import type { Turned } from "../limbs.ts";
import type { Bent } from "../shape.ts";

export const make = (b: Blow) => (more: Partial<Blow> = {}): Blow => ({ ...b, ...more });

/** It comes, with its weight. */
export const rush = make({
  wind: 200, wait: 70, go: 130, stop: 90, stay: 50, back: 340, step: 1.08, leap: 0,
  draw: { x: -0.12, lean: -0.08, sy: 0.94, sx: 1.04 }, hit: { lean: 0.08, reach: 0.06, sx: 1.04 },
  poses: ["wind", "strike"], mark: "shove", at: 0.45, force: 0.55,
});
export const bite = make({
  wind: 130, wait: 40, go: 90, stop: 70, stay: 70, back: 300, step: 1, leap: 0,
  draw: { x: -0.07, sy: 0.95, rear: 0.05 }, hit: { reach: 0.1, rear: -0.04, lean: 0.05 },
  poses: ["wind", "bite"], mark: "bite", at: 0.4, force: 0.4,
});
/** One point, straight. */
export const point = make({
  wind: 190, wait: 90, go: 60, stop: 90, stay: 60, back: 280, step: 0.95, leap: 0,
  draw: { x: -0.08, lean: -0.05, bend: -0.05 }, hit: { reach: 0.2, lean: 0.06 },
  poses: ["wind", "strike"], mark: "stab", at: 0.5, force: 0.45,
});
/** Something it does that strikes nobody. */
export const quiet = make({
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
  /** `flat`: who stands upright goes over backward and lies his whole length. */
  readonly how?: "sinks" | "sits" | "drops" | "flat";
  /** What it does before it comes down: a great one reels. */
  readonly reels?: Bent;
  /** Where a picture of it lying (`pose`) takes its place as it meets the ground: how its standing one is bent by then. Without this it is pressed as low as that one is high. */
  readonly meets?: Bent;
  /** Its own lying picture does not give as it lands: a house stands round it. */
  readonly firm?: true;
  /** It stays as it came down, and does not lie flat. */
  readonly stays?: true;
  /** He is beaten and not dead, and keeps his colour: only what is to the right of this edge loses it, eight points of the picture from its top down, shares of its width and height. */
  readonly alive?: readonly (readonly [u: number, v: number])[];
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
  /** Its parts on pins (limbs.ts), in the order of its picture's: how far each sways at rest, what a hit does to it, and where it hangs when it is dead. */
  readonly limbs?: readonly { readonly sways: Turned; readonly struck: Turned; readonly hangs: Turned; /** How it is held all the while. */ readonly stands?: Turned }[];
  /** The same for a pose in which they are held otherwise, or that has parts of its own, and how much quicker they go there than it breathes. */
  readonly posed?: Readonly<Record<string, { readonly quick: number; readonly limbs: NonNullable<Beast["limbs"]> }>>;
  /** How far before its feet it strikes, a share of its picture's front: feelers go on beyond its jaws. */
  readonly strikes?: number;
  /** What comes off it when it is hit. */
  readonly sheds?: "chips" | "wet" | "bodies";
};

export const over: Fall = { ms: 620, to: { rot: -2.9, about: 1, y: -0.06 }, pose: "dead", hop: 0.16, lands: 0.62, force: 0.5 };
export const crumple: Fall = { ms: 560, to: { sy: 0.62, sx: 1.14, bend: 0.16, lean: 0.1 }, pose: "dead", lands: 0.55, force: 0.35 };
/** A shell with nobody in it any more: it comes down where it stood. */
export const HUSK: Fall = { ms: 900, reels: { rot: 0.12, sy: 1.02 }, to: { sy: 0.52, sx: 1.14, rot: 0.2 }, pose: "husk", lands: 0.6, force: 0.9, how: "sinks", stays: true };
export const PLAIN: Omit<Beast, "moves"> = { breath: [3400, 0.012], hurt: { x: -0.16, rot: -0.1, bend: -0.08, sy: 0.95 }, heavy: 1, falls: crumple };
