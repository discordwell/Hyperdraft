// SCP-531 (2026-12-24): two of them have eyes for each other alone, so a room of them is a question of which two now and which two
// later. The rule is the Maz Hatter's of 2026-12-22. Before it, each pushed harder for every other one in the cage: four of them
// cost 27 health on Hard to somebody who minded it, and 8 with no rule. This way it is 10, and 15 for one who does not.

import type { Foe } from "./foe.ts";

/** With this many in the cage it stays out. */
const ROOM = 2;

/** It never goes in third, whoever the two in there are. */
export const neverThird: Pick<Foe, "waits"> = { waits: (x, th) => th.uid === x.uid && !x.inside && x.s.inCage.length >= ROOM };

export const brass: Foe = {
  about: "Half a ton of brass cat. Two of them look only at each other, and nobody can walk between them.",
  says: () => "It never goes in third: with two in the cage it waits once broken, and more Fright is extra push.",
  more: [
    "Anything in the cage counts, not only another of them.",
    "Once a door has shut on those two it waits no more: once broken, it runs in with the next card you play.",
    "While it waits it still makes its moves.",
  ],
  ...neverThird,
};
