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
  says: () => "Each turn it lays an egg. Each of the two then breaks at half as much and pushes half as hard.",
  // Two sentences each at most, and the egg's says what happens next (asked for 2026-12-24).
  stands: (me, move) => {
    const small = halvedOf(me) >= HALVES;
    if (me.egg !== true) return small ? "It is too small to lay eggs. It only pecks." : null;
    if (move === null) return "This is an egg. It has lost its move, so it hatches a turn later.";
    return `This is an egg. When you end your turn it hatches, ${small ? "but it is too small to lay one" : "and lays an egg of its own"}.`;
  },
  more: [
    "One becomes two, then four, then eight. Those eight are too small to lay.",
    "The Fright on it is halved too, so none of yours is lost.",
    "Each one that has hatched pecks as hard as the first did, whatever its size. An egg pecks nobody.",
    "An egg breaks at its number, runs in and counts as one in a cell, like the rest.",
    "Take its move and it lays no egg. An egg that loses its move hatches a turn later.",
  ],
  picks: ({ me }) => {
    const small = halvedOf(me) >= HALVES;
    return me.egg === true ? (small ? BROOD.hatches : BROOD.hatchesAndLays) : small ? BROOD.pecks : BROOD.lays;
  },
};
