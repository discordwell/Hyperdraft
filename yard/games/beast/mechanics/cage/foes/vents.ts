// The One from the Vents (2026-12-22): two cards a turn find it, so the question is which two, and what the rest are for.
// Before, every card that frightened it swelled its push: it cost 17 health on Hard whether you minded it or not, and 3
// with no rule.

import type { Foe, FoeSelf } from "./foe.ts";

/** How many of a turn's cards reach it. */
const REACH = 2;
const left = ({ s }: Pick<FoeSelf, "s">): number => Math.max(0, REACH - (s.fam?.turn?.plays ?? 0));

export const vents: Foe = {
  says: () => "Only your first two cards a turn reach it: then it's up in the vent, and the rest miss.",
  more: [
    "Any card counts as one of the two, whatever it does.",
    "The rest miss it whole: their Fright, their Loud, and whatever else they would do to it. They still do what they do to you and your cage.",
    "It's the same in the cage, so there your third card's noise adds nothing to its push.",
    "Fright that no card gives still lands on it, as Creeped Out's does.",
  ],
  finds: left,
  misses: (x) => left(x) === 0,
  done: (x, { missed }) => {
    if (missed?.includes(x.uid) === true) x.sign("misses", { thing: x.uid });
  },
};
