// The Maz Hatter (2026-12-22): they go in by twos, so a room of them is a question of which two now and which two later.
// No room deals him since 2026-12-24 (SCP-531 has his rule); he is here for the runs saved with him in them.

import { neverThird } from "./brass.ts";
import type { Foe } from "./foe.ts";

export const specimen: Foe = {
  says: () => "He never goes in third: with two in the cage he waits once broken, and more Fright is extra push.",
  more: [
    "Anything in the cage counts, not only another Maz Hatter.",
    "Once a door has shut on those two he waits no more: once broken, he runs in with the next card you play.",
    "While he waits he still makes his moves.",
  ],
  ...neverThird,
};
