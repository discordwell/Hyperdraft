// Wreckers: carriages that are destroyed, and what that does.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const WRECKERS_CARDS = {
  powder_car: { name: "Powder Car", rarity: "common", cost: [1, 1], paint: "azure", played: [[{ do: "hit", n: 6, to: "all" }], [{ do: "hit", n: 9, to: "all" }]], coupled: [[{ do: "on", hears: "lost", who: "self", then: [{ do: "hit", n: 18, to: "all" }] }], [{ do: "on", hears: "lost", who: "self", then: [{ do: "hit", n: 28, to: "all" }] }]] },
  kerosene: { name: "Kerosene", rarity: "common", cost: [0, 0], paint: "ash", played: [[{ do: "light", who: { last: 2 } }], [{ do: "light", who: { last: 3 } }]], coupled: [[{ do: "light", who: "ahead" }], [{ do: "light", who: "sides" }]] },
  cut_loose: {
    name: "Cut Loose", rarity: "uncommon", cost: [0, 0], paint: "bone", route: "works",
    played: [[{ do: "destroy", who: "rear", to: "hand", then: [{ do: "energy", n: 1, per: "tookCost" }] }], [{ do: "destroy", who: "rear", to: "hand", then: [{ do: "energy", n: 1, per: "tookCost", plus: 1 }] }]],
    coupled: [[{ do: "destroy", who: "behind", to: "hand" }], [{ do: "destroy", who: "behind", to: "hand", then: [{ do: "energy", n: 1 }] }]],
  },
  // 2026-12-13, LN217: the owner's Dead Man's Switch, its Couple side "When this carriage is destroyed, activate every other carriage."
  dead_mans_switch: {
    name: "Dead Man's Switch", rarity: "rare", cost: [1, 1], paint: "bone", route: "works", owner: "LN217",
    played: [[{ do: "destroy", who: "rear" }, { do: "activate", who: "others" }], [{ do: "destroy", who: "rear" }, { do: "activate", who: "others", times: 2 }]],
    coupled: [[{ do: "on", hears: "lost", who: "self", then: [{ do: "activate", who: "others" }] }], [{ do: "on", hears: "lost", who: "self", then: [{ do: "activate", who: "others", times: 2 }] }]],
  },
  straw_cow: {
    name: "Straw Cow", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "if", when: { count: "lostLately" }, then: [{ do: "block", n: 13 }], else: [{ do: "block", n: 7 }] }],
      [{ do: "if", when: { count: "lostLately" }, then: [{ do: "block", n: 18 }], else: [{ do: "block", n: 9 }] }],
    ],
    coupled: [
      [{ do: "while", what: "takesAll" }],
      [{ do: "while", what: "takesAll", to: "hand" }],
    ],
  },
  loose_coupling: {
    name: "Loose Coupling", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "destroy", who: "rear", then: [{ do: "block", n: 16 }] }],
      [{ do: "destroy", who: "rear", then: [{ do: "block", n: 22 }] }],
    ],
    coupled: [
      [{ do: "block", n: 2 }, { do: "on", hears: "lost", who: "self", then: [{ do: "draw", n: 2 }] }],
      [{ do: "block", n: 2 }, { do: "on", hears: "lost", who: "self", then: [{ do: "draw", n: 4 }] }],
    ],
    own: { played: "Destroy your back carriage to gain {block} Block." },
  },
  go_down_swinging: {
    name: "Go Down Swinging", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "destroy", who: "rear", then: [{ do: "playLine", who: "gone", times: 2 }] }],
      [{ do: "destroy", who: "rear", then: [{ do: "playLine", who: "gone", times: 3 }] }],
    ],
    coupled: [
      [{ do: "on", hears: "lost", who: "others", then: [{ do: "playLine", who: "heard" }] }],
      [{ do: "on", hears: "lost", who: "others", then: [{ do: "playLine", who: "heard", times: 2 }] }],
    ],
    own: { played: "Destroy your back carriage. It does its Play line {playLine.times|times} as it goes." },
  },
  // Go Down Swinging has its place in the offers since 24 December 2026.
  insurance_job: {
    name: "Insurance Job", rarity: "special", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "destroy", who: "rear", then: [{ do: "energy", n: 2 }, { do: "draw", n: 2 }] }],
      [{ do: "destroy", who: "rear", then: [{ do: "energy", n: 3 }, { do: "draw", n: 2 }] }],
    ],
    coupled: [
      [{ do: "on", hears: "lost", who: "others", then: [{ do: "next", what: "energy", n: 1 }, { do: "next", what: "draw", n: 1 }] }],
      [{ do: "on", hears: "lost", who: "others", then: [{ do: "next", what: "energy", n: 1 }, { do: "next", what: "draw", n: 2 }] }],
    ],
    own: {
      played: "Destroy your back carriage to gain {energy} energy and draw {draw|cards}.",
      coupled: "When another carriage is destroyed, gain {next} energy and draw {next#2|cards} next turn.",
    },
  },
  scrap_heap: {
    name: "Scrap Heap", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 5, per: "lostFight", plus: 5 }],
      [{ do: "hit", n: 7, per: "lostFight", plus: 5 }],
    ],
    coupled: [
      [{ do: "hit", n: 4, per: "lostFight" }],
      [{ do: "hit", n: 6, per: "lostFight" }],
    ],
  },
  wrecking_crane: {
    name: "Wrecking Crane", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 6 }, { do: "destroy", who: "rear", then: [{ do: "hit", n: 12 }] }],
      [{ do: "hit", n: 6 }, { do: "destroy", who: "rear", then: [{ do: "hit", n: 18 }] }],
    ],
    coupled: [
      [{ do: "destroy", who: "ahead", then: [{ do: "hit", n: 12 }] }],
      [{ do: "destroy", who: "ahead", then: [{ do: "hit", n: 18 }] }],
    ],
    own: { played: "Deal {hit} damage. Destroy your back carriage to deal {hit#2} more." },
  },
  // Twice Cooked has its place in the offers since 24 December 2026.
  kindling: {
    name: "Kindling", rarity: "special", cost: [1, 1], paint: "lemon",
    played: [
      [{ do: "hit", n: 8 }, { do: "heat", n: 5, per: "lostLately" }],
      [{ do: "hit", n: 11 }, { do: "heat", n: 7, per: "lostLately" }],
    ],
    coupled: [
      [{ do: "hit", n: 3 }, { do: "on", hears: "lost", then: [{ do: "heat", n: 5 }] }],
      [{ do: "hit", n: 3 }, { do: "on", hears: "lost", then: [{ do: "heat", n: 8 }] }],
    ],
    own: {
      played: "Deal {hit} damage. Each carriage destroyed since last turn generates {heat} Heat.",
      coupled: "Deal {hit} damage. Each carriage destroyed generates {heat} Heat.",
    },
  },
  twice_cooked: {
    name: "Twice Cooked", rarity: "uncommon", cost: [1, 1], paint: "ash",
    played: [
      [{ do: "tune", who: { last: 2 } }, { do: "light", who: { last: 2 } }, { do: "activate", who: { last: 2 } }],
      [{ do: "tune", who: { last: 3 } }, { do: "light", who: { last: 3 } }, { do: "activate", who: { last: 3 } }],
    ],
    coupled: [
      [{ do: "on", hears: "lost", by: "fire", who: "others", then: [{ do: "tune", who: "heard" }, { do: "return", who: "heard", to: "hand", free: "couple" }] }],
      [{ do: "on", hears: "lost", by: "fire", who: "others", then: [{ do: "tune", who: "heard" }, { do: "return", who: "heard", to: "hand", free: "both" }] }],
    ],
    // Shorter than the row says it, so that the plain card's words stand in the lines a ticket has.
    own: {
      played: ["Upgrade your two back carriages for this fight, set them alight and activate them.", "Upgrade your three back carriages for this fight, set them alight and activate them."],
      coupled: ["When another burns up, it comes back upgraded for this fight, free to couple that turn.", "When another burns up, it comes back upgraded for this fight, free that turn."],
    },
  },
  spare_parts: {
    name: "Spare Parts", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "couple", from: "discard", n: 3 }],
      [{ do: "couple", from: "discard", n: 4 }],
    ],
    coupled: [
      [{ do: "on", hears: "lost", who: "others", first: 1, then: [{ do: "return", who: "heard", to: "train" }] }],
      [{ do: "on", hears: "lost", who: "others", then: [{ do: "return", who: "heard", to: "train" }] }],
    ],
    own: { coupled: ["Once a turn, when another carriage is destroyed, it couples again next turn.", "Whenever another carriage is destroyed, it couples again next turn."] },
  },
  ghost_car: {
    name: "Ghost Car", rarity: "rare", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "couple", from: "lost", n: 2 }],
      [{ do: "couple", from: "lost", n: 3 }],
    ],
    coupled: [
      [{ do: "hit", n: 5, per: "lostSelf", plus: 5 }, { do: "on", hears: "lost", who: "self", then: [{ do: "return", who: "self", to: "train" }] }],
      [{ do: "hit", n: 8, per: "lostSelf", plus: 5 }, { do: "on", hears: "lost", who: "self", then: [{ do: "return", who: "self", to: "train" }] }],
    ],
    own: {
      played: "Your last {couple} destroyed carriages couple again.",
      coupled: "Deal {hit.plus} damage. Each time it's destroyed, it couples again next turn and deals {hit} more.",
    },
  },
  rolling_blaze: {
    name: "Rolling Blaze", rarity: "rare", cost: [1, 0], paint: "ash",
    played: [
      [{ do: "light", who: "all" }, { do: "activate", who: "all" }],
      [{ do: "light", who: "all" }, { do: "activate", who: "all" }],
    ],
    coupled: [
      [{ do: "while", what: "alightTimes", n: 3 }],
      [{ do: "while", what: "alightTimes", n: 3 }],
    ],
  },
  udder_destruction: {
    name: "Udder Destruction", rarity: "rare", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "destroy", who: "all" }, { do: "hit", n: 10, per: "took", to: "all" }],
      [{ do: "destroy", who: "all" }, { do: "hit", n: 15, per: "took", to: "all" }],
    ],
    coupled: [
      [{ do: "on", hears: "lost", who: "self", then: [{ do: "destroy", who: "others" }, { do: "hit", n: 10, per: "took", to: "all" }] }],
      [{ do: "on", hears: "lost", who: "self", then: [{ do: "destroy", who: "others" }, { do: "hit", n: 15, per: "took", to: "all" }] }],
    ],
    own: { played: "Destroy every carriage. Each deals {hit} damage to every foe.", coupled: "When it's destroyed, destroy the others. Each deals {hit} damage to every foe." },
  },
} satisfies CardRows;
