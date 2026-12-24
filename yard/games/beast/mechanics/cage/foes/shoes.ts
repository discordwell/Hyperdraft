// SCP-966 (2026-12-22, as SCP-966 since 2026-12-24): it is in the picture for one card and gone for the next, so the order of
// his five cards is the question, and his quiet ones go where it cannot be seen.

import type { Foe } from "./foe.ts";

export const shoes: Foe = {
  says: () => "Only your camera sees it, and not all the time: every second card misses it.",
  more: [
    "The front one is out of the picture on your 2nd, 4th and 6th card of a turn. A second one goes the other way, on your 1st, 3rd and 5th. The count starts again each turn, and each keeps its beat for the whole fight.",
    "A card misses it whole: its Fright, its Loud, and whatever else it would do to it. The rest of the card still works, and so does what it does to your cage.",
    "It comes and goes in the cage too, so your noise can miss it there.",
    "Fright that no card gives lands on it all the same, as from Chills.",
    "A card aimed at one that hides still finds it, whole or not.",
  ],
  // Which beat it has (`me.own["beat"]`): 0, up on his even cards, or 1, on his odd ones.
  enters: (x) => {
    x.me.own = { beat: x.nth % 2 };
  },
  misses: ({ s, me }) => ((s.fam?.turn?.plays ?? 0) + (me.own?.["beat"] ?? 0)) % 2 === 1,
  done: (x, { missed }) => {
    if (missed?.includes(x.uid) === true) x.sign("misses", { thing: x.uid });
  },
};
