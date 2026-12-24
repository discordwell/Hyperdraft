// SCP-3199, the third of Act 2's bosses (asked for 2026-12-24): each turn every one of them lays an egg, and half of all it
// has goes into it. One becomes two, then four, then eight, and together they never need more Fright or more bars than the
// one did. What doubles is how many peck, and what the cage pays. So he decides how many he lets come.

import type { Foe, FoeSelf } from "./foe.ts";

/** How many times it halves: those of an eighth are too small to lay. */
export const HALVES = 3;
/** What each of them pecks him for, whatever its size. An egg pecks nobody. */
export const PECK = 4;

/** Its moves, by their names (content/act2/things.ts): of one that lays and of one too small to, and of an egg of each. */
export const BROOD = { lays: "Peck and Lay", pecks: "Peck", hatchesAndLays: "Hatch and Lay", hatches: "Hatch" } as const;

/** Its place among them: how often it has halved. */
export const halvedOf = (me: FoeSelf["me"]): number => me.halved ?? 0;

export const scp3199: Foe = {
  says: () => "Each turn it lays an egg, and half of it goes into the egg: half its Fright bar and half its push.",
  today: (move) => (move === BROOD.hatchesAndLays ? "This one is an egg. It hatches as this turn ends, and lays an egg too." : move === BROOD.hatches ? "This one is an egg. It hatches as this turn ends." : move === BROOD.pecks ? "This one is too small to lay." : null),
  more: [
    "One becomes two, then four, then eight. Those eight are too small to lay.",
    "The Fright on it is halved too, so none of yours is lost.",
    `Each one that has hatched pecks you for ${PECK}, whatever its size. An egg pecks nobody.`,
    "An egg breaks at its number, runs in and counts as one in a cell, like the rest.",
    "Take its move and it lays no egg. An egg that loses its move hatches a turn later.",
  ],
  picks: ({ me }) => {
    const small = halvedOf(me) >= HALVES;
    return me.egg === true ? (small ? BROOD.hatches : BROOD.hatchesAndLays) : small ? BROOD.pecks : BROOD.lays;
  },
};
