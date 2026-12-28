// SCP-3199, the third of Act 2's bosses (asked for 2026-12-24): each turn every one of them lays an egg, and half of all it
// has goes into it. One becomes two, then four, then eight, and together they never need more Fright or more bars than the
// one did. What doubles is how many peck, and what the cage pays. So he decides how many he lets come.

import type { Foe, FoeSelf } from "./foe.ts";

/** How many times it halves: those of an eighth are too small to lay. */
export const HALVES = 3;
/**
 * What each of them pecks him for, by how often it has halved. An egg pecks nobody. Asked for so, 2026-12-24: "THE BIGGER IT
 * IS, THE HARDER IT PECKS", 8, 8, 6 and 3, where each pecked for 4 whatever its size: a deck that ended it in three turns
 * lost nothing to it, and one that met all eight lost 48 in a turn on Hard.
 */
export const PECKS = [8, 8, 6, 3] as const;

/** Its moves, by their names (content/act2/things.ts): of one that lays, of a quarter of it, which lays too, of one too small to, and of an egg of each. */
export const BROOD = { lays: "Peck and Lay", laysSoft: "Soft Peck and Lay", pecks: "Little Peck", hatchesAndLays: "Hatch and Lay", hatches: "Hatch" } as const;

/** Its place among them: how often it has halved. */
export const halvedOf = (me: FoeSelf["me"]): number => me.halved ?? 0;

export const scp3199: Foe = {
  says: () => "Each turn it lays an egg. Both then break at half as much and push half as hard.",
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
    "A quarter of it pecks softer, and an eighth of it softer still. An egg pecks nobody.",
    "An egg breaks at its number, runs in and counts as one in a cell, like the rest.",
    "Take its move and it lays no egg. An egg that loses its move hatches a turn later.",
    "They all share the name over the door: what frightens any of them puts letters out, and once it is dark they all lose their move.",
  ],
  onHard: "Its first egg is there as the fight opens, so there are two of them on turn one.",
  // Asked for so, 2026-12-24: on Hard it comes in with its first egg laid, so all that follows comes a turn sooner. What it
  // breaks at in all is the same, and turn one hurts no more: an egg pecks nobody. That egg has come in too, and lays none.
  enters: (x) => {
    if (x.hard && x.nth === 0) x.port.layEgg(x.uid);
  },
  picks: ({ me }) => {
    const halved = halvedOf(me), small = halved >= HALVES;
    if (me.egg === true) return small ? BROOD.hatches : BROOD.hatchesAndLays;
    return small ? BROOD.pecks : PECKS[halved]! < PECKS[0] ? BROOD.laysSoft : BROOD.lays;
  },
};
