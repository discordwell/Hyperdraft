// The Maz Hatter (2026-12-22): they go in by twos, so a room of them is a question of which two now and which two later.
// Before, each pushed harder for every other one in the cage: four of them cost 27 health on Hard to somebody who minded
// it, and 8 with no rule. This way it is 10, and 15 for one who does not.

import type { Foe } from "./foe.ts";

/** With this many in the cage it stays out. */
const ROOM = 2;

export const specimen: Foe = {
  says: () => "He never goes in third: with two in the cage he waits once broken, and more Fright is extra push.",
  more: [
    "Anything in the cage counts, not only another Maz Hatter.",
    "Once a door has shut on those two he waits no more: once broken, he runs in with the next card you play.",
    "While he waits he still makes his moves.",
  ],
  waits: (x, th) => th.uid === x.uid && !x.inside && x.s.inCage.length >= ROOM,
};
