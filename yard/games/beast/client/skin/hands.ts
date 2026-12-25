// His paws by themselves on the cards (scenery.ts has what they hold): each cut out of his own body (body/paw.ts), held as
// the drawn one's hand was there. In the pieces' own units: a hundred and fifteen are his height, x to the right, y up, z to us.
//
// Which of his two a paw is follows from its thumb: with its fingers along `along` and its palm to `palm`, the thumb of the
// one at the picture's left (0) lies where `along` x `palm` points, that of the other (1) the other way.

import type * as THREE from "three";
import { bodyNow, type PawAt } from "./body/man.ts";

const across = ([x, y, z]: PawAt["at"]): PawAt["at"] => [-x, y, z];
/** Both of them, the second as the first is seen in a mirror that stands between them. */
const both = (one: PawAt): readonly PawAt[] => [one, { ...one, side: one.side === 0 ? 1 : 0, at: across(one.at), along: across(one.along), palm: across(one.palm), ...(one.arm === undefined ? {} : { arm: across(one.arm) }) }];

/** A piece that is not here keeps the drawn ones (paws.ts): of the fray one sees only what sticks out. */
export const HANDS = {
  grip: [{ side: 0, at: [-5, 0, 6], along: [1, 0.06, -0.1], palm: [0.1, 0, -1], arm: [1, 0.16, 0], long: 37, shut: [0.55, 1.05, 1.1, 1.15, 1.2] }],
  clasp: [{ side: 0, at: [-9, 0, 5], along: [1, 0, -0.05], palm: [-0.05, 0, -1], arm: [1, 0, 0.1], long: 38, shut: [1.3, 0.25, 0.25, 0.25, 0.25] }],
  phone_up: [{ side: 0, at: [-70, -12, 8], along: [1, 0.1, -0.1], palm: [-0.1, 0, -1], arm: [0.55, 0.84, 0], long: 38, shut: [0.5, 0.5, 0.5, 0.5, 0.5] }],
  wave: [{ side: 0, at: [0, 2, 0], along: [0, 1, 0], palm: [0, 0, 1], arm: [0.1, 1, 0.05], long: 50, shut: 0 }],
  cupped: both({ side: 0, at: [-26, -15, 6], along: [0.35, 0.12, 0.93], palm: [0.25, 0.95, -0.1], arm: [0.5, 0.75, 0.1], long: 42, shut: [0.1, 0.25, 0.25, 0.25, 0.25] }),
  taps: [{ side: 1, at: [26, 4, 0], along: [-1, -0.25, 0.1], palm: [0.1, -0.35, -1], arm: [-1, -0.22, 0.1], long: 50, shut: [0.9, 0, 1.4, 1.45, 1.45] }],
  grab: [{ side: 0, at: [0, 42, 0], along: [0, -0.86, 0.5], palm: [0, -0.5, -0.86], arm: [0, -1, 0.1], long: 54, shut: [0.1, 0.3, 0.3, 0.3, 0.3] }],
  shove: [{ side: 1, at: [4, 4, 0], along: [0.12, 1, 0], palm: [1, -0.12, 0.12], arm: [1, 0.3, 0], long: 46, shut: [0, 0.05, 0.05, 0.05, 0.05] }],
  sleeve: [{ side: 0, at: [0, 0, -8], along: [0, 1, 0], palm: [0, 0, 1], arm: [-0.06, 1, 0], long: 32, shut: 1.2 }],
  curtain_gap: both({ side: 0, at: [-52, 4, 14], along: [-1, 0, 0.2], palm: [-0.2, 0, -1], arm: [-0.2, 0.15, 1], long: 25, shut: [1.2, 0.3, 0.3, 0.3, 0.3], sleeve: false }),
  salver: [{ side: 0, at: [0, -14, 4], along: [0, 0.25, 0.97], palm: [0, 0.97, -0.25], arm: [0.15, 1, 0], long: 48, shut: 0.12 }],
  big_mug: [{ side: 1, at: [44, 8, 26], along: [-1, -0.05, 0.35], palm: [-0.35, 0, -1], arm: [-0.3, 0.1, 1], long: 40, shut: [1.2, 0.55, 0.55, 0.55, 0.55], sleeve: false }],
  let_go: [{ side: 1, at: [0, 12, 4], along: [0, -1, 0.15], palm: [0, 0.15, 1], arm: [0.06, -1, 0], long: 52, shut: 0.15 }],
  pouring: [{ side: 1, at: [38, 16, 20], along: [-1, -0.15, 0], palm: [0, 0, -1], arm: [-1, -0.3, 0.05], long: 46, shut: [0.6, 0.5, 0.5, 0.5, 0.5] }],
  pinch: [{ side: 1, at: [-46, 16, 34], along: [0.95, -0.05, -0.3], palm: [-0.3, -0.2, -0.95], arm: [1, -0.23, 0.05], long: 56, shut: [0.2, 0.3, 0.3, 1, 1] }],
  // The heart between them is a thing they hold (scenery.ts): two paws as thick as his leave none.
  heart_hands: both({ side: 0, at: [-52, 2, 9], along: [0.9, 0.42, 0.1], palm: [0.1, 0, -1], arm: [0.7, 0.75, -0.05], long: 31, shut: [1.1, 0.75, 0.75, 0.75, 0.75] }),
  // Palms and pads to us, so that a paw is seen to be one: from the back each was a loaf of fur (seen, 2026-12-24).
  reaches: [{ side: 0, at: [22, 2, 0], along: [-1, -0.12, 0.12], palm: [0.1, -0.12, 1], arm: [-1, -0.3, 0.05], long: 50, shut: [0.1, 0, 0.22, 0.32, 0.42] }],
  wrestles: [{ side: 0, at: [0, 8, 0], along: [0.22, 1, 0.05], palm: [0.3, 0, 1], arm: [0.12, 1, 0.05], long: 47, shut: [0.05, 0.2, 0.24, 0.28, 0.34] }],
  pays: [{ side: 1, at: [0, -4, 0], along: [1, 0.24, 0.12], palm: [-0.12, 0.55, 0.83], arm: [1, 0.42, 0.05], long: 50, shut: [0.45, 0.3, 0.3, 0.32, 0.36] }],
  // No paw: himself, on the front page he holds up.
  own_head: [{ side: 0, at: [0, 0, 0], along: [0, 1, 0], palm: [0, 0, 1], long: 44, shut: 0, head: true }],
} satisfies Readonly<Record<string, readonly PawAt[]>>;

/** His own paws for a piece that has them; null where it has none, or his body is not here. */
export function handsOf(name: string): readonly THREE.Group[] | null {
  const here = bodyNow(), paws = here?.paws ?? null;
  return paws === null ? null : (heldIn(name)?.map((at) => paws.held(here!.file, at)) ?? null);
}
/** What there is to do before they can be held, in pieces. */
export function handSteps(name: string): readonly (() => void)[] {
  const here = bodyNow(), paws = here?.paws ?? null;
  return paws === null ? [] : (heldIn(name)?.flatMap((at) => paws.steps(here!.file, at)) ?? []);
}
const heldIn = (name: string): readonly PawAt[] | undefined => (HANDS as Readonly<Record<string, readonly PawAt[]>>)[name];
