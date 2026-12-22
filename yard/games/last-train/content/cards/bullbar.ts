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
  bull_bar: {
    name: "Bull Bar", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "hit", n: 5 }],
      [{ do: "block", n: 7 }, { do: "hit", n: 7 }],
    ],
    coupled: [
      [{ do: "block", n: 2 }, { do: "hit", n: 2, per: "blockCars" }],
      [{ do: "block", n: 2 }, { do: "hit", n: 3, per: "blockCars" }],
    ],
  },
  buffer_stop: {
    name: "Buffer Stop", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "next", what: "block", n: 5 }],
      [{ do: "block", n: 7 }, { do: "next", what: "block", n: 7 }],
    ],
    coupled: [
      [{ do: "if", when: { count: "atBack" }, then: [{ do: "block", n: 5 }], else: [{ do: "block", n: 2 }] }],
      [{ do: "if", when: { count: "atBack" }, then: [{ do: "block", n: 8 }], else: [{ do: "block", n: 2 }] }],
    ],
    own: { played: "Gain {block} Block now and {next} more next turn." },
  },
  pressure_cooker: {
    name: "Pressure Cooker", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "spend", what: "block", n: "all" }, { do: "heat", n: 1, per: "took" }],
      [{ do: "spend", what: "block", n: "all" }, { do: "heat", n: 2, per: "took" }],
    ],
    coupled: [
      [{ do: "while", what: "blockToHeat", n: 1 }],
      [{ do: "while", what: "blockToHeat", n: 2 }],
    ],
  },
  beef_up: {
    name: "Beef Up", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "while", what: "moreBlock", n: 1, till: "fight" }],
      [{ do: "while", what: "moreBlock", n: 2, till: "fight" }],
    ],
    coupled: [
      [{ do: "while", what: "moreBlock", n: 2 }],
      [{ do: "while", what: "moreBlock", n: 3 }],
    ],
  },
  barbed_wire: {
    name: "Barbed Wire", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 7 }, { do: "on", hears: "foeHits", till: "nextTurn", then: [{ do: "hit", n: 4, to: "heard" }] }],
      [{ do: "block", n: 10 }, { do: "on", hears: "foeHits", till: "nextTurn", then: [{ do: "hit", n: 7, to: "heard" }] }],
    ],
    coupled: [
      [{ do: "on", hears: ["boarded", "struck"], then: [{ do: "hit", n: 7, to: "heard" }] }],
      [{ do: "on", hears: ["boarded", "struck"], then: [{ do: "hit", n: 12, to: "heard" }] }],
    ],
    own: { played: "Gain {block} Block. Until your next turn, a foe takes {hit} damage each time it hits.", coupled: "A foe that climbs aboard a carriage, or hits one, takes {hit} damage." },
  },
  circle_the_wagons: {
    name: "Circle the Wagons", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 3, per: "cars" }],
      [{ do: "block", n: 4, per: "cars" }],
    ],
    coupled: [
      [{ do: "block", n: 1, per: "wallCars" }],
      [{ do: "block", n: 2, per: "wallCars" }],
    ],
  },
  emergency_brake: {
    name: "Emergency Brake", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 14 }, { do: "next", what: "noPass" }],
      [{ do: "block", n: 19 }, { do: "next", what: "noPass" }],
    ],
    coupled: [
      [{ do: "block", n: 6 }, { do: "sitOut", who: "behind" }],
      [{ do: "block", n: 9 }, { do: "sitOut", who: "behind" }],
    ],
  },
  iron_hide: {
    name: "Iron Hide", rarity: "rare", cost: [2, 2], paint: "bone",
    played: [
      [{ do: "multiply", what: "block", by: 2 }, { do: "while", what: "keepBlock", till: "nextTurn" }],
      [{ do: "multiply", what: "block", by: 3 }, { do: "while", what: "keepBlock", till: "nextTurn" }],
    ],
    coupled: [
      [{ do: "while", what: "keepBlock" }],
      [{ do: "while", what: "keepBlock" }, { do: "block", n: 4 }],
    ],
    own: { played: ["Double your Block, and keep it next turn.", "Triple your Block, and keep it next turn."] },
  },
  holy_cow: {
    name: "Holy Cow", rarity: "rare", cost: [3, 3], paint: "bone",
    played: [
      [{ do: "while", what: "noHits", till: "nextTurn" }],
      [{ do: "while", what: "noHits", till: "nextTurn" }, { do: "draw", n: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "saves" }],
      [{ do: "while", what: "saves", rest: true }],
    ],
    own: {
      coupled: [
        "A hit that would get past your Block destroys this carriage instead, and deals nothing.",
        "A hit that would get past your Block destroys this carriage instead, and no hit deals anything until your next turn.",
      ],
    },
  },
  cowlossus: {
    name: "Cowlossus", rarity: "rare", cost: [3, 2], paint: "bone",
    played: [
      [{ do: "hit", n: 1, per: "health", every: 2 }],
      [{ do: "hit", n: 1, per: "health", every: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "decoy" }, { do: "while", what: "holds", n: 30 }],
      [{ do: "while", what: "decoy" }, { do: "while", what: "holds", n: 50 }],
    ],
  },
} satisfies CardRows;
