// Bull Bar: Block, and what it does when they hit it.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const BULL_BAR_CARDS = {
  cowcatcher: {
    name: "Cowcatcher", rarity: "common", cost: [1, 1], paint: "bone",
    played: [[{ do: "block", n: 8 }], [{ do: "block", n: 11 }]],
    coupled: [[{ do: "block", n: 3 }, { do: "on", hears: "stopped", then: [{ do: "cows", who: "self", n: 1 }] }], [{ do: "block", n: 3 }, { do: "on", hears: "stopped", then: [{ do: "cows", who: "self", n: 2 }] }]],
  },
  armour_plate: { name: "Armour Plate", rarity: "uncommon", cost: [1, 1], paint: "bone", played: [[{ do: "block", n: 6, per: "named", plus: 6 }], [{ do: "block", n: 8, per: "named", plus: 8 }]], coupled: [[{ do: "block", n: 3, per: "named", plus: 2 }], [{ do: "block", n: 5, per: "named", plus: 2 }]] },
  cow_tipping: { name: "Cow Tipping", rarity: "uncommon", cost: [1, 1], paint: "azure", played: [[{ do: "hit", n: 0, equal: { of: "block", bps: 10000 } }], [{ do: "hit", n: 0, equal: { of: "block", bps: 15000 } }]], coupled: [[{ do: "hit", n: 0, equal: { of: "block", bps: 5000 } }], [{ do: "hit", n: 0, equal: { of: "block", bps: 10000 } }]] },
  // LN211 (2026-12-13, the T4 fixer): a cow pun for a name, "Ram" before.
  ram: {
    name: "Steer Into It", rarity: "rare", cost: [2, 2], paint: "azure",
    played: [[{ do: "spend", what: "block", n: "all" }, { do: "hit", n: 2, per: "took" }], [{ do: "spend", what: "block", n: "all" }, { do: "hit", n: 3, per: "took" }]],
    coupled: [[{ do: "spend", what: "block", n: "half" }, { do: "hit", n: 3, per: "took" }], [{ do: "spend", what: "block", n: "half" }, { do: "hit", n: 4, per: "took" }]],
  },
} satisfies CardRows;
