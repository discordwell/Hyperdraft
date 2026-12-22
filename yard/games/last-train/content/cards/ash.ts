// Ash: Highballs, and the Cinders they throw.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const ASH_CARDS = {
  clinkers_rake: {
    name: "Clinker's Rake", rarity: "common", cost: [0, 0], paint: "ash", route: "ash",
    played: [[{ do: "burn", n: 1, each: [{ do: "hit", n: 9 }, { do: "draw", n: 1 }], else: [{ do: "hit", n: 3 }] }], [{ do: "burn", n: 1, each: [{ do: "hit", n: 13 }, { do: "draw", n: 1 }], else: [{ do: "hit", n: 4 }] }]],
    coupled: [[{ do: "burn", n: 1, each: [{ do: "hit", n: 7 }, { do: "draw", n: 1 }] }], [{ do: "burn", n: 1, each: [{ do: "hit", n: 10 }, { do: "draw", n: 1 }] }]],
  },
  ash_blanket: { name: "Ash Blanket", rarity: "common", cost: [1, 1], paint: "bone", route: "ash", played: [[{ do: "block", n: 5, per: "cinders", plus: 7 }], [{ do: "block", n: 7, per: "cinders", plus: 9 }]], coupled: [[{ do: "block", n: 2 }, { do: "on", hears: "burned", then: [{ do: "block", n: 6 }] }], [{ do: "block", n: 3 }, { do: "on", hears: "burned", then: [{ do: "block", n: 9 }] }]] },
  open_her_up: { name: "Open Her Up", rarity: "uncommon", cost: [1, 1], paint: "ash", route: "ash", played: [[{ do: "highball" }], [{ do: "highball", clean: true }]], coupled: [[{ do: "activate", who: "behind" }, { do: "throw", n: 1 }], [{ do: "activate", who: "behind", times: 2 }, { do: "throw", n: 1 }]] },
  ash_hopper: {
    name: "Ash Hopper", rarity: "uncommon", cost: [1, 1], paint: "ash", route: "ash",
    played: [[{ do: "burn", n: "all", each: [{ do: "hit", n: 16 }], else: [{ do: "hit", n: 6 }] }], [{ do: "burn", n: "all", each: [{ do: "hit", n: 23 }], else: [{ do: "hit", n: 8 }] }]],
    coupled: [[{ do: "burn", n: "all", each: [{ do: "hit", n: 13 }] }], [{ do: "burn", n: "all", each: [{ do: "hit", n: 19 }] }]],
  },
  spark_shower: {
    name: "Spark Shower", rarity: "uncommon", cost: [1, 1], paint: "ash", route: "ash",
    played: [[{ do: "burn", n: "all", each: [{ do: "hit", n: 8, to: "all" }], else: [{ do: "hit", n: 5, to: "all" }] }], [{ do: "burn", n: "all", each: [{ do: "hit", n: 12, to: "all" }], else: [{ do: "hit", n: 7, to: "all" }] }]],
    coupled: [[{ do: "burn", n: 1, each: [{ do: "hit", n: 9, to: "all" }] }], [{ do: "burn", n: 1, each: [{ do: "hit", n: 13, to: "all" }] }]],
  },
  blowdown: { name: "Blowdown", rarity: "uncommon", cost: [0, 0], paint: "ash", route: "ash", played: [[{ do: "throw", n: 2 }, { do: "energy", n: 2 }], [{ do: "throw", n: 2 }, { do: "energy", n: 3 }]], coupled: [[{ do: "throw", n: 1 }, { do: "energy", n: 1 }], [{ do: "throw", n: 1 }, { do: "energy", n: 1 }, { do: "draw", n: 1 }]] },
} satisfies CardRows;
