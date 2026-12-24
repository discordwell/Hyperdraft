// Bull Bar: Block, and what it does when they hit it.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const BULL_BAR_CARDS = {
  cowcatcher: {
    name: "Cowcatcher", rarity: "common", cost: [1, 1], paint: "bone",
    played: [[{ do: "block", n: 8 }], [{ do: "block", n: 11 }]],
    coupled: [[{ do: "block", n: 3 }, { do: "on", hears: "stopped", then: [{ do: "cows", who: "self", n: 1 }] }], [{ do: "block", n: 5 }, { do: "on", hears: "stopped", then: [{ do: "cows", who: "self", n: 1 }] }]],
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
      [{ do: "block", n: 5 }, { do: "hit", n: 4 }],
      [{ do: "block", n: 7 }, { do: "hit", n: 6 }],
    ],
    coupled: [
      [{ do: "block", n: 1 }, { do: "hit", n: 2, per: "blockCars" }],
      [{ do: "block", n: 1 }, { do: "hit", n: 3, per: "blockCars" }],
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
    name: "Pressure Cooker", rarity: "uncommon", cost: [0, 0], paint: "bone",
    played: [
      [{ do: "spend", what: "block", n: "all" }, { do: "heat", n: 1, per: "took" }],
      [{ do: "spend", what: "block", n: "all" }, { do: "heat", n: 2, per: "took" }],
    ],
    coupled: [
      [{ do: "block", n: 2 }, { do: "while", what: "blockToHeat", n: 1 }],
      [{ do: "block", n: 3 }, { do: "while", what: "blockToHeat", n: 2 }],
    ],
  },
  // Block that was too much draws.
  sleeping_car: {
    name: "Sleeping Car", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 7 }, { do: "on", hears: "turnStart", uses: 1, till: "fight", then: [{ do: "if", when: { count: "blockLeft" }, then: [{ do: "draw", n: 2 }] }] }],
      [{ do: "block", n: 10 }, { do: "on", hears: "turnStart", uses: 1, till: "fight", then: [{ do: "if", when: { count: "blockLeft" }, then: [{ do: "draw", n: 2 }] }] }],
    ],
    coupled: [
      [{ do: "block", n: 2 }, { do: "on", hears: "turnStart", when: { count: "blockLeft" }, then: [{ do: "draw", n: 1 }] }],
      [{ do: "block", n: 2 }, { do: "on", hears: "turnStart", when: { count: "blockLeft" }, then: [{ do: "draw", n: 2 }] }],
    ],
    own: {
      played: "Gain {block} Block. If you still have any as your next turn starts, draw {draw|cards}.",
      coupled: "Gain {block} Block. If you still have any as your turn starts, draw {draw|cards}.",
    },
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
    own: { played: "Gain {block} Block. Until your next turn, a foe takes {hit} damage each time it hits.", coupled: "A foe that hits a carriage or climbs aboard one takes {hit} damage." },
  },
  circle_the_wagons: {
    name: "Circle the Wagons", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 2, per: "cars" }],
      [{ do: "block", n: 3, per: "cars" }],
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
      [{ do: "while", what: "keepBlock" }, { do: "block", n: 3 }],
      [{ do: "while", what: "keepBlock" }, { do: "block", n: 6 }],
    ],
    own: { played: ["Double your Block, and keep it next turn.", "Triple your Block, and keep it next turn."] },
  },
  holy_cow: {
    name: "Holy Cow", rarity: "rare", cost: [3, 3], paint: "bone",
    played: [
      [{ do: "while", what: "noHits", first: 1, inFight: true, till: "nextTurn" }],
      [{ do: "while", what: "noHits", first: 1, inFight: true, till: "nextTurn" }, { do: "draw", n: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "saves", first: 1, inFight: true }],
      [{ do: "while", what: "saves", first: 2, inFight: true }],
    ],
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
