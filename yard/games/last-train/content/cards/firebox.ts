// Firebox: Heat made, held and spent.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const FIREBOX_CARDS = {
  // 2026-12-13, LN216: the owner's Coal Shovel, its Couple side "Generate 2 Heat."; 3 since 2026-12-22 (cards.ts `OWNER_WORDS` says why)
  coal_shovel: { name: "Coal Shovel", rarity: "common", cost: [1, 1], paint: "lemon", route: "firebox", owner: "LN216", played: [[{ do: "heat", n: 5 }, { do: "draw", n: 1 }], [{ do: "heat", n: 8 }, { do: "draw", n: 1 }]], coupled: [[{ do: "heat", n: 3 }], [{ do: "heat", n: 5 }]] },
  // 2026-12-13, LN216: the owner's Steam Hammer, its Couple side "Spend 2 Heat to deal 12 damage."; 16 since 2026-12-22
  steam_hammer: {
    name: "Steam Hammer", rarity: "common", cost: [1, 1], paint: "azure", route: "firebox", owner: "LN216",
    played: [[{ do: "spend", n: 5, upTo: true }, { do: "hit", n: 4, per: "took", plus: 5 }], [{ do: "spend", n: 5, upTo: true }, { do: "hit", n: 6, per: "took", plus: 5 }]],
    coupled: [[{ do: "spend", n: 2, then: [{ do: "hit", n: 16 }] }], [{ do: "spend", n: 2, then: [{ do: "hit", n: 24 }] }]],
  },
  bellows: {
    name: "Bellows", rarity: "common", cost: [1, 1], paint: "lemon", route: "firebox",
    played: [[{ do: "heat", n: 1, per: "heatRun", plus: 4 }], [{ do: "heat", n: 2, per: "heatRun", plus: 4 }]],
    coupled: [[{ do: "heat", n: 4, per: "aheadHeat", plus: 4 }], [{ do: "heat", n: 6, per: "aheadHeat", plus: 4 }]],
  },
  hot_box: {
    name: "Hot Box", rarity: "common", cost: [1, 1], paint: "lemon", route: "firebox",
    played: [[{ do: "heat", n: 2 }, { do: "block", n: 6 }], [{ do: "heat", n: 3 }, { do: "block", n: 9 }]],
    coupled: [[{ do: "heat", n: 2 }, { do: "block", n: 2, per: "heatCars" }], [{ do: "heat", n: 2 }, { do: "block", n: 3, per: "heatCars" }]],
  },
  scalding_jet: {
    name: "Scalding Jet", rarity: "common", cost: [1, 1], paint: "azure", route: "firebox",
    played: [[{ do: "spend", n: 2, then: [{ do: "hit", n: 15, to: "all" }], else: [{ do: "hit", n: 4, to: "all" }] }], [{ do: "spend", n: 2, then: [{ do: "hit", n: 21, to: "all" }], else: [{ do: "hit", n: 5, to: "all" }] }]],
    coupled: [[{ do: "spend", n: 2, then: [{ do: "hit", n: 9, to: "all" }] }], [{ do: "spend", n: 2, then: [{ do: "hit", n: 13, to: "all" }] }]],
  },
  pressure_valve: {
    name: "Pressure Valve", rarity: "common", cost: [0, 0], paint: "jade", route: "dining",
    played: [[{ do: "spend", n: 2, then: [{ do: "draw", n: 2 }, { do: "energy", n: 1 }] }], [{ do: "spend", n: 1, then: [{ do: "draw", n: 2 }, { do: "energy", n: 1 }] }]],
    coupled: [[{ do: "spend", n: 2, then: [{ do: "draw", n: 1 }, { do: "energy", n: 1 }] }], [{ do: "spend", n: 1, then: [{ do: "draw", n: 1 }, { do: "energy", n: 1 }] }]],
  },
  well_done: {
    name: "Well Done", rarity: "common", cost: [2, 2], paint: "azure", route: "firebox",
    played: [[{ do: "hit", n: 17, fells: [{ do: "energy", n: 2 }, { do: "draw", n: 1 }] }], [{ do: "hit", n: 23, fells: [{ do: "energy", n: 2 }, { do: "draw", n: 1 }] }]],
    coupled: [
      [{ do: "heat", n: 2 }, { do: "if", when: { count: "heat", least: 8 }, then: [{ do: "spend", n: "all" }, { do: "hit", n: 5, per: "took" }] }],
      [{ do: "heat", n: 2 }, { do: "if", when: { count: "heat", least: 8 }, then: [{ do: "spend", n: "all" }, { do: "hit", n: 7, per: "took" }] }],
    ],
  },
  // 1 energy, not 2, since 2026-12-23: at 2 it beat two Steam Hammers only above 10 Heat, and was played one turn in thirty that it could be.
  firebox_blast: {
    name: "Firebox Blast", rarity: "uncommon", cost: [1, 1], paint: "azure", route: "firebox",
    played: [[{ do: "spend", n: "all" }, { do: "hit", n: 5, per: "took" }], [{ do: "spend", n: "all" }, { do: "hit", n: 7, per: "took" }]],
    coupled: [[{ do: "spend", n: "half" }, { do: "hit", n: 5, per: "took" }], [{ do: "spend", n: "half" }, { do: "hit", n: 7, per: "took" }]],
  },
  // Its own Heat is doubled with the rest: 4 a pass by itself.
  stokers_pride: {
    name: "Stoker's Pride", rarity: "rare", cost: [1, 1], paint: "lemon", route: "firebox",
    played: [[{ do: "activate", who: "heaters" }], [{ do: "activate", who: "heaters", times: 2 }]],
    coupled: [[{ do: "heat", n: 2 }, { do: "while", what: "moreHeat", n: 2 }], [{ do: "heat", n: 2 }, { do: "while", what: "moreHeat", n: 3 }]],
    own: { coupled: "Generate {heat} Heat. Your carriages generate {moreHeat|times} as much Heat." },
  },
  // 2026-12-13, LN217: the owner's Runaway Boiler, its Couple side "Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn."
  runaway_boiler: { name: "Runaway Boiler", rarity: "rare", cost: [1, 1], paint: "lemon", route: "firebox", owner: "LN217", played: [[{ do: "multiply", what: "heat", by: 2 }, { do: "boiler" }], [{ do: "multiply", what: "heat", by: 3 }, { do: "boiler" }]], coupled: [[{ do: "multiply", what: "heat", by: 2 }, { do: "boiler" }], [{ do: "multiply", what: "heat", by: 3 }, { do: "boiler" }]] },
  handful_of_coal: {
    name: "Handful of Coal", rarity: "common", cost: [0, 0], paint: "lemon",
    played: [
      [{ do: "heat", n: 2 }, { do: "next", what: "draw", n: 1 }],
      [{ do: "heat", n: 4 }, { do: "next", what: "draw", n: 1 }],
    ],
    coupled: [
      [{ do: "heat", n: 1, per: "otherHeatCars" }],
      [{ do: "heat", n: 2, per: "otherHeatCars" }],
    ],
  },
  branding_iron: {
    name: "Branding Iron", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 7 }, { do: "heat", n: 2 }],
      [{ do: "hit", n: 9 }, { do: "heat", n: 3 }],
    ],
    coupled: [
      [{ do: "hit", n: 3 }, { do: "on", hears: "hits", who: "ahead", then: [{ do: "heat", n: 1 }] }],
      [{ do: "hit", n: 3 }, { do: "on", hears: "hits", who: "ahead", then: [{ do: "heat", n: 2 }] }],
    ],
  },
  steam_curtain: {
    name: "Steam Curtain", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "if", when: { count: "spentTurn" }, then: [{ do: "block", n: 16 }], else: [{ do: "block", n: 8 }] }],
      [{ do: "if", when: { count: "spentTurn" }, then: [{ do: "block", n: 22 }], else: [{ do: "block", n: 11 }] }],
    ],
    coupled: [
      [{ do: "on", hears: "spent", then: [{ do: "block", n: 4 }] }],
      [{ do: "on", hears: "spent", then: [{ do: "block", n: 6 }] }],
    ],
  },
  condenser: {
    name: "Condenser", rarity: "uncommon", cost: [0, 0], paint: "lemon",
    played: [
      [{ do: "heat", n: 1, per: "spentTurn", back: true }],
      [{ do: "heat", n: 2, per: "spentTurn", back: true }],
    ],
    coupled: [
      [{ do: "on", hears: "spent", then: [{ do: "heat", n: 1, per: "heard", every: 2, up: true, back: true }] }],
      [{ do: "on", hears: "spent", then: [{ do: "heat", n: 2, per: "heard", every: 3, up: true, back: true }] }],
    ],
  },
  slow_roast: {
    name: "Slow Roast", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 3, per: "heatTurn" }],
      [{ do: "hit", n: 4, per: "heatTurn" }],
    ],
    coupled: [
      [{ do: "heat", n: 2 }, { do: "hit", n: 2, per: "heatRun" }],
      [{ do: "heat", n: 2 }, { do: "hit", n: 3, per: "heatRun" }],
    ],
  },
  steam_whistle: {
    name: "Steam Whistle", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "spend", n: 3, then: [{ do: "rattle", n: 2, to: "all" }, { do: "draw", n: 2 }], else: [{ do: "rattle", n: 1, to: "all" }] }],
      [{ do: "spend", n: 3, then: [{ do: "rattle", n: 3, to: "all" }, { do: "draw", n: 2 }], else: [{ do: "rattle", n: 1, to: "all" }] }],
    ],
    coupled: [
      [{ do: "spend", n: 2, then: [{ do: "rattle", n: 1, to: "all" }] }],
      [{ do: "spend", n: 1, then: [{ do: "rattle", n: 1, to: "all" }] }],
    ],
    own: { played: "Spend {spend} Heat to Rattle every foe for {rattle} turns and draw {draw|cards}; without it, Rattle them for {rattle#2} turn." },
  },
  meltdown: {
    name: "Meltdown", rarity: "rare", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "spend", n: "all" }, { do: "hit", n: 4, per: "took", to: "all" }],
      [{ do: "spend", n: "all" }, { do: "hit", n: 6, per: "took", to: "all" }],
    ],
    coupled: [
      [{ do: "heat", n: 2 }, { do: "on", hears: "lost", who: "self", then: [{ do: "spend", n: "all" }, { do: "hit", n: 4, per: "took", to: "all" }] }],
      [{ do: "heat", n: 3 }, { do: "on", hears: "lost", who: "self", then: [{ do: "spend", n: "all" }, { do: "hit", n: 6, per: "took", to: "all" }] }],
    ],
    own: {
      played: "Spend all your Heat. Each deals {hit} damage to every foe.",
      coupled: "Generate {heat} Heat. When it's destroyed, spend all your Heat, each for {hit} damage to every foe.",
    },
  },
  // A shovel's worth the first time and four of them by the tenth: it counts its own activations, by the card.
  blast_pipe: {
    name: "Blast Pipe", rarity: "rare", cost: [1, 1], paint: "lemon", route: "firebox",
    played: [
      [{ do: "heat", n: 2, per: "cars" }],
      [{ do: "heat", n: 3, per: "cars" }],
    ],
    coupled: [
      [{ do: "heat", n: 1, per: "worked", plus: 2 }],
      [{ do: "heat", n: 2, per: "worked", plus: 2 }],
    ],
  },
} satisfies CardRows;
