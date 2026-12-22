// Firebox: Heat made, held and spent.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const FIREBOX_CARDS = {
  // 2026-12-13, LN216: the owner's Coal Shovel, its Couple side "Generate 2 Heat."; 3 since 2026-12-22 (cards.ts `OWNER_WORDS` says why)
  coal_shovel: { name: "Coal Shovel", rarity: "common", cost: [1, 1], paint: "lemon", route: "firebox", owner: "LN216", played: [[{ do: "heat", n: 5 }], [{ do: "heat", n: 8 }]], coupled: [[{ do: "heat", n: 3 }], [{ do: "heat", n: 5 }]] },
  // 2026-12-13, LN216: the owner's Steam Hammer, its Couple side "Spend 2 Heat to deal 12 damage."; 16 since 2026-12-22
  steam_hammer: {
    name: "Steam Hammer", rarity: "common", cost: [1, 1], paint: "azure", route: "firebox", owner: "LN216",
    played: [[{ do: "spend", n: 5, upTo: true }, { do: "hit", n: 4, per: "took", plus: 5 }], [{ do: "spend", n: 5, upTo: true }, { do: "hit", n: 6, per: "took", plus: 5 }]],
    coupled: [[{ do: "spend", n: 2, then: [{ do: "hit", n: 16 }] }], [{ do: "spend", n: 2, then: [{ do: "hit", n: 24 }] }]],
  },
  bellows: {
    name: "Bellows", rarity: "common", cost: [1, 1], paint: "lemon", route: "firebox",
    played: [[{ do: "heat", n: 1, per: "heatRun", plus: 2 }], [{ do: "heat", n: 2, per: "heatRun", plus: 2 }]],
    coupled: [[{ do: "heat", n: 4, per: "aheadHeat", plus: 2 }], [{ do: "heat", n: 6, per: "aheadHeat", plus: 2 }]],
  },
  hot_box: {
    name: "Hot Box", rarity: "common", cost: [1, 1], paint: "lemon", route: "firebox",
    played: [[{ do: "heat", n: 2 }, { do: "block", n: 5 }], [{ do: "heat", n: 3 }, { do: "block", n: 7 }]],
    coupled: [[{ do: "heat", n: 1 }, { do: "block", n: 2, per: "heatCars" }], [{ do: "heat", n: 1 }, { do: "block", n: 3, per: "heatCars" }]],
  },
  scalding_jet: {
    name: "Scalding Jet", rarity: "common", cost: [1, 1], paint: "azure", route: "firebox",
    played: [[{ do: "spend", n: 2, then: [{ do: "hit", n: 12, to: "all" }], else: [{ do: "hit", n: 4, to: "all" }] }], [{ do: "spend", n: 2, then: [{ do: "hit", n: 17, to: "all" }], else: [{ do: "hit", n: 5, to: "all" }] }]],
    coupled: [[{ do: "spend", n: 2, then: [{ do: "hit", n: 7, to: "all" }] }], [{ do: "spend", n: 2, then: [{ do: "hit", n: 10, to: "all" }] }]],
  },
  pressure_valve: {
    name: "Pressure Valve", rarity: "common", cost: [0, 0], paint: "jade", route: "dining",
    played: [[{ do: "spend", n: 3, then: [{ do: "draw", n: 2 }, { do: "energy", n: 1 }] }], [{ do: "spend", n: 2, then: [{ do: "draw", n: 2 }, { do: "energy", n: 1 }] }]],
    coupled: [[{ do: "spend", n: 3, then: [{ do: "draw", n: 1 }, { do: "energy", n: 1 }] }], [{ do: "spend", n: 2, then: [{ do: "draw", n: 1 }, { do: "energy", n: 1 }] }]],
  },
  well_done: {
    name: "Well Done", rarity: "common", cost: [2, 2], paint: "azure", route: "firebox",
    played: [[{ do: "hit", n: 15, fells: [{ do: "energy", n: 2 }, { do: "draw", n: 1 }] }], [{ do: "hit", n: 20, fells: [{ do: "energy", n: 2 }, { do: "draw", n: 1 }] }]],
    coupled: [
      [{ do: "if", when: { count: "heat", least: 12 }, then: [{ do: "spend", n: "all" }, { do: "hit", n: 4, per: "took" }] }],
      [{ do: "if", when: { count: "heat", least: 12 }, then: [{ do: "spend", n: "all" }, { do: "hit", n: 6, per: "took" }] }],
    ],
  },
  firebox_blast: {
    name: "Firebox Blast", rarity: "uncommon", cost: [2, 2], paint: "azure", route: "firebox",
    played: [[{ do: "spend", n: "all" }, { do: "hit", n: 4, per: "took" }], [{ do: "spend", n: "all" }, { do: "hit", n: 5, per: "took" }]],
    coupled: [[{ do: "spend", n: "half" }, { do: "hit", n: 4, per: "took" }], [{ do: "spend", n: "half" }, { do: "hit", n: 5, per: "took" }]],
  },
  stokers_pride: { name: "Stoker's Pride", rarity: "rare", cost: [2, 2], paint: "lemon", route: "firebox", played: [[{ do: "heat", n: 9 }], [{ do: "heat", n: 13 }]], coupled: [[{ do: "on", hears: "heats", who: "others", then: [{ do: "heat", n: 2 }] }], [{ do: "on", hears: "heats", who: "others", then: [{ do: "heat", n: 3 }] }]] },
  // 2026-12-13, LN217: the owner's Runaway Boiler, its Couple side "Double your Heat. Take 1 damage for every 5 Heat remaining at end of turn."
  runaway_boiler: { name: "Runaway Boiler", rarity: "rare", cost: [1, 1], paint: "lemon", route: "firebox", owner: "LN217", played: [[{ do: "multiply", what: "heat", by: 2 }, { do: "boiler" }], [{ do: "multiply", what: "heat", by: 3 }, { do: "boiler" }]], coupled: [[{ do: "multiply", what: "heat", by: 2 }, { do: "boiler" }], [{ do: "multiply", what: "heat", by: 3 }, { do: "boiler" }]] },
} satisfies CardRows;
