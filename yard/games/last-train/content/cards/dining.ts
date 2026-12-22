// Dining Car: cards drawn, held and played.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const DINING_CARDS = {
  mail_car: { name: "Mail Car", rarity: "common", cost: [1, 1], paint: "jade", route: "dining", played: [[{ do: "draw", n: 2 }], [{ do: "draw", n: 3 }]], coupled: [[{ do: "draw", n: 1 }], [{ do: "draw", n: 2 }]] },
  // 2026-12-13, LN216: the owner's Salvage Crew, its Couple side "Whenever a carriage deals damage, draw a card."
  salvage_crew: {
    name: "Salvage Crew", rarity: "uncommon", cost: [1, 1], paint: "jade", route: "dining", owner: "LN216",
    played: [[{ do: "draw", n: 1, per: "hitCars", plus: 1 }], [{ do: "draw", n: 1, per: "hitCars", plus: 2 }]],
    coupled: [[{ do: "on", hears: "dealt", then: [{ do: "draw", n: 1 }] }], [{ do: "on", hears: "dealt", then: [{ do: "draw", n: 1 }, { do: "block", n: 2 }] }]],
  },
  // 2026-12-13, LN217: the owner's Dining Car, its Couple side "Whenever you draw your third card this turn, gain 1 energy.": the opening draw counts.
  dining_car: {
    name: "Dining Car", rarity: "uncommon", cost: [1, 1], paint: "jade", route: "dining", owner: "LN217",
    played: [[{ do: "draw", n: 1 }, { do: "energy", n: 1, per: "drawn", every: 3 }], [{ do: "draw", n: 2 }, { do: "energy", n: 1, per: "drawn", every: 3 }]],
    coupled: [[{ do: "on", hears: "drawn", nth: [3], then: [{ do: "energy", n: 1 }] }], [{ do: "on", hears: "drawn", nth: [3, 9], then: [{ do: "energy", n: 1 }] }]],
  },
  whistle_stop: { name: "Whistle Stop", rarity: "uncommon", cost: [1, 1], paint: "azure", route: "dining", played: [[{ do: "hit", n: 7, per: "drawnPast" }], [{ do: "hit", n: 10, per: "drawnPast" }]], coupled: [[{ do: "hit", n: 6, per: "drawnPast" }], [{ do: "hit", n: 9, per: "drawnPast" }]] },
  kitchen_car: { name: "Kitchen Car", rarity: "uncommon", cost: [1, 1], paint: "azure", route: "dining", played: [[{ do: "hit", n: 4, per: "cardsPlayed" }], [{ do: "hit", n: 6, per: "cardsPlayed" }]], coupled: [[{ do: "on", hears: "played", then: [{ do: "hit", n: 3 }] }], [{ do: "on", hears: "played", then: [{ do: "hit", n: 5 }] }]] },
} satisfies CardRows;
