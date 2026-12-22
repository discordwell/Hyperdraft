// Works: carriages that activate again.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const WORKS_CARDS = {
  trip_hammer: {
    name: "Trip Hammer", rarity: "common", cost: [1, 1], paint: "azure", route: "works",
    played: [[{ do: "if", when: { count: "repeatsTurn" }, then: [{ do: "hit", n: 6, times: 2 }], else: [{ do: "hit", n: 6 }] }], [{ do: "if", when: { count: "repeatsTurn" }, then: [{ do: "hit", n: 8, times: 2 }], else: [{ do: "hit", n: 8 }] }]],
    coupled: [[{ do: "hit", n: 4 }, { do: "on", hears: "played", first: 1, then: [{ do: "activate", who: "self" }] }], [{ do: "hit", n: 4 }, { do: "on", hears: "played", first: 2, then: [{ do: "activate", who: "self" }] }]],
  },
  // 2026-12-13, LN217: the owner's Double Shift, its Couple side "Activate the preceding carriage again."
  double_shift: { name: "Double Shift", rarity: "uncommon", cost: [1, 1], paint: "bone", route: "works", owner: "LN217", played: [[{ do: "activate", who: "rear" }], [{ do: "activate", who: "rear", times: 2 }]], coupled: [[{ do: "activate", who: "ahead" }], [{ do: "activate", who: "ahead", times: 2 }]] },
  // 2026-12-13, LN217: the owner's Coupling Rod, its Couple side "Swap two carriages. Activate both.": the ones either side
  // of it; at an end of the train the two nearest it, so his words hold wherever two others stand (who.ts `swapPair`).
  coupling_rod: {
    name: "Coupling Rod", rarity: "uncommon", cost: [1, 1], paint: "bone", route: "works", owner: "LN217",
    played: [[{ do: "swap", which: "ends", activate: true }], [{ do: "swap", which: "ends", activate: true, again: true }]],
    coupled: [[{ do: "swap", which: "sides", activate: true }], [{ do: "swap", which: "sides", activate: true, again: true }]],
  },
  flywheel: { name: "Flywheel", rarity: "uncommon", cost: [1, 1], paint: "azure", route: "works", played: [[{ do: "hit", n: 4, per: "repeatsTurn", plus: 4 }], [{ do: "hit", n: 6, per: "repeatsTurn", plus: 6 }]], coupled: [[{ do: "hit", n: 3, per: "repeatsTurn" }], [{ do: "hit", n: 5, per: "repeatsTurn" }]] },
} satisfies CardRows;
