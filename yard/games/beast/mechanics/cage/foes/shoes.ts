// Left Shoes (2026-12-22): they leap as he plays, in the air on every second card, so the order of his five cards is the
// question, and his quiet ones go where the shoes are up.

import type { Foe } from "./foe.ts";

export const shoes: Foe = {
  says: () => "The heap leaps as you play: every second card finds it in the air and misses.",
  more: [
    "The front heap is in the air on your 2nd, 4th and 6th card of a turn. A second heap leaps the other way, on your 1st, 3rd and 5th. The count starts again each turn, and a heap keeps its beat for the whole fight.",
    "It misses the heap whole: its Fright, its Loud, and whatever else it would do to it. The rest of the card still works, and so does what it does to your cage.",
    "A heap leaps in the cage too, so your noise can miss it there.",
    "Fright that no card gives lands on a heap in the air, as Creeped Out's does.",
    "A card aimed at a hiding heap in the air still finds it.",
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
