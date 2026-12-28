// Dining Car: cards drawn, held and played.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const DINING_CARDS = {
  mail_car: { name: "Mail Car", rarity: "common", cost: [1, 1], paint: "jade", route: "dining", played: [[{ do: "draw", n: 3 }], [{ do: "draw", n: 4 }]], coupled: [[{ do: "draw", n: 1 }], [{ do: "draw", n: 2 }]] },
  // 2026-12-13, LN216: the owner's Salvage Crew, its Couple side "Whenever a carriage deals damage, draw a card."
  salvage_crew: {
    name: "Salvage Crew", rarity: "uncommon", cost: [1, 1], paint: "jade", route: "dining", owner: "LN216",
    played: [[{ do: "draw", n: 1, per: "hitCars", plus: 1 }], [{ do: "draw", n: 1, per: "hitCars", plus: 2 }]],
    coupled: [[{ do: "on", hears: "dealt", then: [{ do: "draw", n: 1 }] }], [{ do: "on", hears: "dealt", then: [{ do: "draw", n: 1 }, { do: "block", n: 2 }] }]],
  },
  // 2026-12-13, LN217: the owner's Dining Car, its Couple side "Whenever you draw your third card this turn, gain 1 energy.": the opening draw counts.
  dining_car: {
    name: "Dining Car", rarity: "uncommon", cost: [1, 1], paint: "jade", route: "dining", owner: "LN217",
    played: [[{ do: "draw", n: 1 }, { do: "next", what: "energy", n: 1, per: "drawn", every: 3 }], [{ do: "draw", n: 2 }, { do: "next", what: "energy", n: 1, per: "drawn", every: 3 }]],
    coupled: [[{ do: "on", hears: "drawn", nth: [3], then: [{ do: "energy", n: 1 }] }], [{ do: "on", hears: "drawn", nth: [3, 9], then: [{ do: "energy", n: 1 }] }]],
  },
  whistle_stop: { name: "Whistle Stop", rarity: "uncommon", cost: [1, 1], paint: "azure", route: "dining", played: [[{ do: "hit", n: 9, per: "drawnPast" }], [{ do: "hit", n: 13, per: "drawnPast" }]], coupled: [[{ do: "hit", n: 8, per: "drawnPast" }], [{ do: "hit", n: 12, per: "drawnPast" }]] },
  kitchen_car: { name: "Kitchen Car", rarity: "uncommon", cost: [1, 1], paint: "azure", route: "dining", played: [[{ do: "hit", n: 4, per: "cardsPlayed" }], [{ do: "hit", n: 6, per: "cardsPlayed" }]], coupled: [[{ do: "on", hears: "played", then: [{ do: "hit", n: 4 }] }], [{ do: "on", hears: "played", then: [{ do: "hit", n: 6 }] }]] },
  milk_run: {
    name: "Milk Run", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 9 }, { do: "draw", n: 1 }],
      [{ do: "hit", n: 12 }, { do: "draw", n: 1 }],
    ],
    coupled: [
      [{ do: "if", when: { count: "drawnPast" }, then: [{ do: "hit", n: 11 }], else: [{ do: "hit", n: 3 }] }],
      [{ do: "if", when: { count: "drawnPast" }, then: [{ do: "hit", n: 16 }], else: [{ do: "hit", n: 3 }] }],
    ],
  },
  graze: {
    name: "Graze", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 7 }, { do: "while", what: "cheaper", n: 1, till: "turnEnd", uses: 1 }],
      [{ do: "block", n: 10 }, { do: "while", what: "cheaper", n: 1, till: "turnEnd", uses: 1 }],
    ],
    coupled: [
      [{ do: "on", hears: "played", every: 3, then: [{ do: "block", n: 10 }] }],
      [{ do: "on", hears: "played", every: 2, then: [{ do: "block", n: 10 }] }],
    ],
  },
  on_the_fly: {
    name: "On the Fly", rarity: "common", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 2 }, { do: "on", hears: "pass", nth: [2], till: "turnEnd", then: [{ do: "draw", n: 2 }] }],
      [{ do: "draw", n: 2 }, { do: "on", hears: "pass", nth: [2], till: "turnEnd", then: [{ do: "draw", n: 3 }] }],
    ],
    coupled: [
      [{ do: "hit", n: 3 }, { do: "on", hears: "pass", nth: [2], then: [{ do: "draw", n: 2 }] }],
      [{ do: "hit", n: 3 }, { do: "on", hears: "pass", nth: [2], then: [{ do: "draw", n: 3 }] }],
    ],
    own: {
      played: "Draw {draw|cards}. If your train activates {on.nth|times} this turn, draw {draw#2} more.",
      coupled: "Deal {hit} damage. When your train activates {on.nth|times} in a turn, draw {draw|cards}.",
    },
  },
  hot_lunch: {
    name: "Hot Lunch", rarity: "common", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 2 }, { do: "heat", n: 5 }],
      [{ do: "draw", n: 2 }, { do: "heat", n: 8 }],
    ],
    coupled: [
      [{ do: "on", hears: "drawnPast", then: [{ do: "heat", n: 2 }] }],
      [{ do: "on", hears: "drawnPast", then: [{ do: "heat", n: 3 }] }],
    ],
  },
  chew_the_cud: {
    name: "Chew the Cud", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 2 }, { do: "next", what: "draw", n: 3 }],
      [{ do: "draw", n: 2 }, { do: "next", what: "draw", n: 5 }],
    ],
    coupled: [
      [{ do: "on", hears: "turnEnd", then: [{ do: "next", what: "draw", n: 2, per: "energy" }] }],
      [{ do: "on", hears: "turnEnd", then: [{ do: "next", what: "draw", n: 3, per: "energy" }] }],
    ],
    own: { played: "Draw {draw|cards} now and {next} more next turn.", coupled: "At the end of your turn, each energy you have left draws you {next|cards} next turn." },
  },
  ticket_punch: {
    name: "Ticket Punch", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 3, per: "hand" }],
      [{ do: "hit", n: 4, per: "hand" }],
    ],
    coupled: [
      [{ do: "hit", n: 3, per: "hand" }],
      [{ do: "hit", n: 4, per: "hand" }],
    ],
  },
  dine_and_dash: {
    name: "Dine and Dash", rarity: "uncommon", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "energy", n: 2 }, { do: "draw", n: 1 }, { do: "loseHealth", n: 3 }, { do: "away" }],
      [{ do: "energy", n: 3 }, { do: "draw", n: 1 }, { do: "loseHealth", n: 3 }, { do: "away" }],
    ],
    coupled: [
      [{ do: "while", what: "oweHealth", n: 2 }],
      [{ do: "while", what: "oweHealth", n: 1 }],
    ],
  },
  porter: {
    name: "Porter", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "drawTo", n: 7 }],
      [{ do: "drawTo", n: 9 }],
    ],
    coupled: [
      [{ do: "on", hears: "drawnPast", then: [{ do: "block", n: 6 }] }],
      [{ do: "on", hears: "drawnPast", then: [{ do: "block", n: 9 }] }],
    ],
  },
  greener_grass: {
    name: "Greener Grass", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "discard", what: "hand" }, { do: "draw", n: 1, per: "took", plus: 2 }],
      [{ do: "discard", what: "hand" }, { do: "draw", n: 1, per: "took", plus: 4 }],
    ],
    coupled: [
      [{ do: "discard", what: "cinder", then: [{ do: "draw", n: 1 }] }],
      [{ do: "discard", what: "cinder", then: [{ do: "draw", n: 2 }] }],
    ],
  },
  return_ticket: {
    name: "Return Ticket", rarity: "uncommon", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "while", what: "comesBack", n: 0, till: "turnEnd", uses: 1 }],
      [{ do: "while", what: "comesBack", n: 1, till: "turnEnd", uses: 1 }],
    ],
    coupled: [
      [{ do: "while", what: "handBack", n: 2 }],
      [{ do: "while", what: "handBack", n: 3 }],
    ],
  },
  all_aboard: {
    name: "All Aboard!", rarity: "rare", cost: [2, 2], paint: "jade",
    played: [
      [{ do: "draw", n: 4 }, { do: "while", what: "freeLays", till: "turnEnd" }],
      [{ do: "draw", n: 6 }, { do: "while", what: "freeLays", till: "turnEnd" }],
    ],
    coupled: [
      [{ do: "on", hears: "coupled", then: [{ do: "draw", n: 1 }] }],
      [{ do: "on", hears: "coupled", then: [{ do: "draw", n: 2 }] }],
    ],
  },
  baggage_car: {
    name: "Baggage Car", rarity: "rare", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 4 }, { do: "while", what: "keepHand", till: "turnEnd" }],
      [{ do: "draw", n: 5 }, { do: "while", what: "keepHand", till: "turnEnd" }],
    ],
    coupled: [
      [{ do: "while", what: "keepHand" }],
      [{ do: "while", what: "keepHand" }],
    ],
  },
  // You're Hired has its place in the offers since 24 December 2026.
  gravy_train: {
    name: "Gravy Train", rarity: "special", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "energy", n: 2 }],
      [{ do: "energy", n: 3 }],
    ],
    coupled: [
      [{ do: "on", hears: "shuffled", then: [{ do: "energy", n: 2 }] }],
      [{ do: "on", hears: "shuffled", then: [{ do: "energy", n: 3 }] }],
    ],
  },
  // Look, No Hooves has its place in the offers since 24 December 2026.
  round_trip: {
    name: "Round Trip", rarity: "special", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "shuffle" }, { do: "draw", n: 4 }],
      [{ do: "shuffle" }, { do: "draw", n: 6 }],
    ],
    coupled: [
      [{ do: "on", hears: "shuffled", then: [{ do: "activate", who: "others" }] }],
      [{ do: "on", hears: "shuffled", then: [{ do: "activate", who: "others", times: 2 }] }],
    ],
    own: { coupled: ["Whenever you shuffle, every other carriage activates.", "Whenever you shuffle, every other carriage activates {activate.times|times}."] },
  },
} satisfies CardRows;
