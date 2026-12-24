// How a body with knees gets up again from where it lies (falls.ts), by what its fall left it in: a line of poses in the words of
// a blow's (blows.ts), one after the other, and how much of its lying is left at each. The stage says how far through it he is
// (stage/director.ts `Told.felled`), and gives him as long as the row says.

import type { Hand, Pose } from "./blows.ts";

/** `at`: when, a share of all of it; `lies`: how much he still lies over, 1 to 0; `pose` null: as he stands, or, at its start, as his fall left him. `props`: how much of his weight is on the hand that lies under him; `lays`: how much of what he carries still lies there with it. */
export type Risen = { readonly at: number; readonly lies: number; readonly pose: Pose | null; readonly props: number; readonly lays: number };
export type Rise = { readonly ms: number; readonly keys: readonly Risen[] };

const hand = (at: number, out: number, aside = 0): Hand => ({ at, out, aside, up: 0 });

/** Sat up off the floor over the hand under him, his front knee drawn in. */
const PROPPED: Pose = {
  hips: { ahead: 0.02, down: 0.2, faces: 52 }, trunk: { bent: 26, turned: -10 }, head: { faces: 40, down: 24 },
  front: { ahead: 0.14, up: 0, heel: 0 }, back: { ahead: 0.02, up: 0, heel: 10 }, hand: hand(-110, 0.9, 0.1), holds: -40, other: hand(-46, 0.62),
};
/** On one knee, his weight on what he carries, its point in the floor before that knee, and his other hand on the knee that is up. */
const KNEELS: Pose = {
  hips: { ahead: 0, down: 0.29, faces: 50 }, trunk: { bent: 30, turned: 4 }, head: { faces: 44, down: 30 },
  front: { ahead: 0.22, up: 0, heel: 0 }, back: { ahead: -0.26, up: 0, heel: 66 }, hand: hand(-30, 0.8, 0.34), holds: -86, other: hand(-52, 0.66),
};
/** Half way up over it, still bent. */
const HEAVES: Pose = {
  hips: { ahead: 0.02, down: 0.09, faces: 50 }, trunk: { bent: 26, turned: 2 }, head: { faces: 40, down: 16 },
  front: { ahead: 0.13, up: 0, heel: 0 }, back: { ahead: -0.16, up: 0, heel: 26 }, hand: hand(-52, 0.8, 0.3), holds: -86, other: hand(-60, 0.8),
};

/** Off his hands and back over his knees, what he bears drawn in to him. */
const KNEELED: Pose = {
  hips: { ahead: 0, down: 0.2, faces: 58 }, trunk: { bent: 26, turned: 0 }, head: { faces: 44, down: 12 },
  front: { ahead: -0.04, up: 0, heel: 66 }, back: { ahead: -0.2, up: 0, heel: 70 }, hand: hand(-52, 0.8), holds: 6, other: hand(-96, 0.8),
};
/** One foot under him, and his trunk over that. */
const ONE_FOOT: Pose = {
  hips: { ahead: 0.02, down: 0.14, faces: 56 }, trunk: { bent: 40, turned: 0 }, head: { faces: 42, down: 4 },
  front: { ahead: 0.16, up: 0, heel: 0 }, back: { ahead: -0.16, up: 0, heel: 52 }, hand: hand(-42, 0.8), holds: 4, other: hand(-120, 0.8),
};

export const RISES = {
  /** As one who has done it too often: over a hand, on to a knee, and up along what he carries. */
  heaves: { ms: 1000, keys: [{ at: 0, lies: 1, pose: null, props: 0, lays: 1 }, { at: 0.32, lies: 0.68, pose: PROPPED, props: 1, lays: 1 }, { at: 0.6, lies: 0, pose: KNEELS, props: 0, lays: 0 }, { at: 0.8, lies: 0, pose: HEAVES, props: 0, lays: 0 }, { at: 1, lies: 0, pose: null, props: 0, lays: 0 }] },
  /** From his knees and his hands, what he bears still in the one: back over his knees, a foot under him, and up. */
  climbs: { ms: 1000, keys: [{ at: 0, lies: 1, pose: null, props: 0, lays: 0 }, { at: 0.36, lies: 0, pose: KNEELED, props: 0, lays: 0 }, { at: 0.68, lies: 0, pose: ONE_FOOT, props: 0, lays: 0 }, { at: 1, lies: 0, pose: null, props: 0, lays: 0 }] },
} as const satisfies Readonly<Record<string, Rise>>;

const soft = (u: number): number => u * u * (3 - 2 * u);
/** Between which two of a rise's poses he is `up` of the way through it, and how far from the one to the other. */
export function risenAt(rise: Rise, up: number): { readonly from: Risen; readonly to: Risen; readonly by: number } {
  const u = Math.min(1, Math.max(0, up)), next = Math.max(1, rise.keys.findIndex(({ at }) => at >= u)), from = rise.keys[next - 1]!, to = rise.keys[next]!;
  return { from, to, by: soft((u - from.at) / (to.at - from.at)) };
}
