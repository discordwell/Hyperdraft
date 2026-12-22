// Wreckers: carriages that are destroyed, and what that does.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const WRECKERS_CARDS = {
  powder_car: { name: "Powder Car", rarity: "common", cost: [1, 1], paint: "azure", played: [[{ do: "hit", n: 6, to: "all" }], [{ do: "hit", n: 9, to: "all" }]], coupled: [[{ do: "on", hears: "lost", who: "self", then: [{ do: "hit", n: 15, to: "all" }] }], [{ do: "on", hears: "lost", who: "self", then: [{ do: "hit", n: 24, to: "all" }] }]] },
  kerosene: { name: "Kerosene", rarity: "common", cost: [0, 0], paint: "ash", played: [[{ do: "light", who: { last: 2 } }], [{ do: "light", who: { last: 3 } }]], coupled: [[{ do: "light", who: "ahead" }], [{ do: "light", who: "sides" }]] },
  cut_loose: {
    name: "Cut Loose", rarity: "uncommon", cost: [0, 0], paint: "bone", route: "works",
    played: [[{ do: "destroy", who: "rear", to: "hand", then: [{ do: "energy", n: 1 }] }], [{ do: "destroy", who: "rear", to: "hand", then: [{ do: "energy", n: 2 }] }]],
    coupled: [[{ do: "destroy", who: "behind", to: "hand" }], [{ do: "destroy", who: "behind", to: "hand", then: [{ do: "energy", n: 1 }] }]],
  },
  // 2026-12-13, LN217: the owner's Dead Man's Switch, its Couple side "When this carriage is destroyed, activate every other carriage."
  dead_mans_switch: {
    name: "Dead Man's Switch", rarity: "rare", cost: [1, 1], paint: "bone", route: "works", owner: "LN217",
    played: [[{ do: "destroy", who: "rear" }, { do: "activate", who: "others" }], [{ do: "destroy", who: "rear" }, { do: "activate", who: "others", times: 2 }]],
    coupled: [[{ do: "on", hears: "lost", who: "self", then: [{ do: "activate", who: "others" }] }], [{ do: "on", hears: "lost", who: "self", then: [{ do: "activate", who: "others", times: 2 }] }]],
  },
} satisfies CardRows;
