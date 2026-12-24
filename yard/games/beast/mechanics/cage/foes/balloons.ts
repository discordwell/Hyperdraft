// SCP-4743 (2026-12-24, small fry of the first hallways): heaps of balloons that scream as they pop. Each one that breaks
// frightens whatever is left, and whatever is in the cage already, so which goes first is the question.

import type { Foe } from "./foe.ts";

/** How loud one screams. */
export const SCREAM = 2;

export const balloons: Foe = {
  about: "About six thousand party balloons that fly like starlings. When one is popped, it screams like a person.",
  says: () => `It pops as it breaks, and the scream is Loud ${SCREAM}.`,
  more: [
    "Everything not shut in hears it, in the cage too, but not the one that popped.",
    "It is no card of yours: nothing makes it louder, and it doesn't count in this turn's Loud.",
    "One that gets out of the cage pops again as it breaks again. One that goes in without breaking doesn't pop.",
  ],
  at: {
    ran: (x, { mine }) => {
      if (!mine || x.kit.frightOf(x.th) < x.th.nerve) return;
      x.sign("pops", { thing: x.uid }, SCREAM);
      x.kit.noise({ landed: SCREAM, rough: SCREAM, but: x.uid });
    },
  },
};
