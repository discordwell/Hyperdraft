// Herd: cows aboard.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const HERD_CARDS = {
  cowhand: { name: "Cowhand", rarity: "common", cost: [1, 1], paint: "azure", played: [[{ do: "hit", n: 6 }, { do: "cows", who: "front", n: 1 }], [{ do: "hit", n: 8 }, { do: "cows", who: "front", n: 2 }]], coupled: [[{ do: "hit", n: 2 }, { do: "cows", who: "self", n: 1 }], [{ do: "hit", n: 4 }, { do: "cows", who: "self", n: 1 }]] },
  buckshot: { name: "Buckshot", rarity: "uncommon", cost: [1, 1], paint: "azure", played: [[{ do: "hit", n: 2, times: 5 }], [{ do: "hit", n: 2, times: 7 }]], coupled: [[{ do: "hit", n: 1, times: 3 }], [{ do: "hit", n: 1, times: 4 }]] },
  cattle_car: {
    name: "Cattle Car", rarity: "common", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "cows", who: "front", n: 2 }],
      [{ do: "cows", who: "front", n: 4 }],
    ],
    coupled: [
      [{ do: "cows", who: "ahead", n: 1 }],
      [{ do: "cows", who: "ahead", n: 2 }],
    ],
  },
  stock_pen: {
    name: "Stock Pen", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "cows", who: "rear", n: 1 }],
      [{ do: "block", n: 7 }, { do: "cows", who: "rear", n: 2 }],
    ],
    coupled: [
      [{ do: "block", n: 0, equal: { of: "cowCars", bps: 30000 } }],
      [{ do: "block", n: 0, equal: { of: "cowCars", bps: 40000 } }],
    ],
  },
  hay_wagon: {
    name: "Hay Wagon", rarity: "common", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "cows", who: { first: 2 }, n: 1 }, { do: "draw", n: 1 }],
      [{ do: "cows", who: { first: 3 }, n: 1 }, { do: "draw", n: 1 }],
    ],
    coupled: [
      [{ do: "on", hears: "cowAboard", who: "others", then: [{ do: "block", n: 2 }] }],
      [{ do: "on", hears: "cowAboard", who: "others", then: [{ do: "block", n: 4 }] }],
    ],
  },
  round_up: {
    name: "Round Up", rarity: "uncommon", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "gather", who: "front" }, { do: "activate", who: "front" }],
      [{ do: "gather", who: "front" }, { do: "activate", who: "front", times: 2 }],
    ],
    coupled: [
      [{ do: "gather", who: "self" }, { do: "hit", n: 3 }],
      [{ do: "gather", who: "self" }, { do: "hit", n: 3, times: 2 }],
    ],
    own: { played: ["Every cow climbs aboard {front}, and it activates.", "Every cow climbs aboard {front}, and it activates {activate.times|times}."] },
  },
  stampede: {
    name: "Stampede", rarity: "uncommon", cost: [2, 2], paint: "pink",
    played: [
      [{ do: "hit", n: 5, per: "cows", to: "all" }, { do: "gather", who: "cab" }],
      [{ do: "hit", n: 7, per: "cows", to: "all" }, { do: "gather", who: "cab" }],
    ],
    coupled: [
      [{ do: "hit", n: 1, per: "cows", to: "all" }],
      [{ do: "hit", n: 2, per: "cows", to: "all" }],
    ],
  },
  barn_dance: {
    name: "Barn Dance", rarity: "uncommon", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "activate", who: "cowed" }],
      [{ do: "activate", who: "cowed", times: 2 }],
    ],
    coupled: [
      [{ do: "on", hears: "repeat", then: [{ do: "cows", who: "heard", n: 1 }] }],
      [{ do: "on", hears: "repeat", then: [{ do: "cows", who: "heard", n: 2 }] }],
    ],
    own: { coupled: ["Whenever a carriage repeats, {cows|cows} climbs aboard it.", "Whenever a carriage repeats, {cows|cows} climb aboard it."] },
  },
  sacred_cow: {
    name: "Sacred Cow", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 8 }, { do: "while", what: "safe", who: "all", till: "nextTurn" }],
      [{ do: "block", n: 12 }, { do: "while", what: "safe", who: "all", till: "nextTurn" }],
    ],
    coupled: [
      [{ do: "block", n: 2 }, { do: "while", what: "safe", who: "ahead" }],
      [{ do: "block", n: 4 }, { do: "while", what: "safe", who: "ahead" }],
    ],
  },
  nobody_left_behind: {
    name: "Nobody Left Behind", rarity: "uncommon", cost: [2, 2], paint: "pink",
    played: [
      [{ do: "cows", who: "all", n: 1 }],
      [{ do: "cows", who: "all", n: 2 }],
    ],
    coupled: [
      [{ do: "hit", n: 2 }, { do: "on", hears: "lost", who: "others", then: [{ do: "cows", who: "self", n: 2 }] }],
      [{ do: "hit", n: 2 }, { do: "on", hears: "lost", who: "others", then: [{ do: "cows", who: "self", n: 3 }] }],
    ],
    own: { coupled: "Deal {hit} damage. Whenever another carriage is destroyed, {cows|cows} climb aboard this carriage." },
  },
  herd_instinct: {
    name: "Herd Instinct", rarity: "rare", cost: [2, 1], paint: "pink",
    played: [
      [{ do: "cows", who: "front", n: 2 }, { do: "while", what: "sharedHerd", till: "turnEnd" }],
      [{ do: "cows", who: "front", n: 2 }, { do: "while", what: "sharedHerd", till: "turnEnd" }],
    ],
    coupled: [
      [{ do: "while", what: "sharedHerd" }],
      [{ do: "while", what: "sharedHerd" }],
    ],
  },
  calving_season: {
    name: "Calving Season", rarity: "rare", cost: [2, 2], paint: "pink",
    played: [
      [{ do: "cows", who: "cowed", n: 1, per: "cowsThere" }],
      [{ do: "cows", who: "cowed", n: 2, per: "cowsThere" }],
    ],
    coupled: [
      [{ do: "cows", who: "ahead", n: 1, per: "cowsThere", every: 2, least: 1 }],
      [{ do: "cows", who: "ahead", n: 1, per: "cowsThere", least: 1 }],
    ],
    own: { played: "Each carriage gains {cows|cows} for every cow aboard it.", coupled: ["The carriage ahead gains {cows|cows} for every {cows.every|word} cows aboard it, and at least {cows.least|word}.", "The carriage ahead gains {cows|cows} for each cow aboard it, and at least {cows.least|word}."] },
  },
  cow_chips: {
    name: "Cow Chips", rarity: "common", cost: [1, 1], paint: "lemon",
    played: [
      [{ do: "hit", n: 6 }, { do: "heat", n: 1, per: "cows" }],
      [{ do: "hit", n: 6 }, { do: "heat", n: 2, per: "cows" }],
    ],
    coupled: [
      [{ do: "hit", n: 2 }, { do: "heat", n: 1, per: "ownCows", plus: 2 }],
      [{ do: "hit", n: 3 }, { do: "heat", n: 1, per: "ownCows", plus: 3 }],
    ],
    own: { played: "Deal {hit} damage, and generate {heat} Heat for each cow aboard." },
  },
  // Cowpower has its place in the offers since 24 December 2026.
  chuck_wagon: {
    name: "Chuck Wagon", rarity: "special", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "draw", n: 1, per: "cowCars", plus: 2 }],
      [{ do: "draw", n: 1, per: "cowCars", plus: 3 }],
    ],
    coupled: [
      [{ do: "hit", n: 2 }, { do: "on", hears: "drawnPast", then: [{ do: "cows", who: "self", n: 1 }] }],
      [{ do: "hit", n: 4 }, { do: "on", hears: "drawnPast", then: [{ do: "cows", who: "self", n: 1 }] }],
    ],
    own: { coupled: "Deal {hit} damage. Whenever you draw an extra card, a cow climbs aboard." },
  },
  // 24 December 2026, the words of the order for the card.
  cowpower: {
    name: "Cowpower", rarity: "uncommon", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "while", what: "cowsGive", till: "turnEnd" }, { do: "cows", who: "front", n: 2 }, { do: "activate", who: "front" }],
      [{ do: "while", what: "cowsGive", till: "turnEnd" }, { do: "cows", who: "front", n: 4 }, { do: "activate", who: "front" }],
    ],
    coupled: [
      [{ do: "while", what: "cowsGive", who: "ahead" }],
      [{ do: "while", what: "cowsGive" }],
    ],
    own: { played: "This turn, cows add to Heat and cards too. {cows|cows} climb aboard your front carriage, and it activates." },
  },
  mad_cow: {
    name: "Mad Cow", rarity: "rare", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "hit", n: 4, per: "foeHits" }],
      [{ do: "hit", n: 6, per: "foeHits" }],
    ],
    coupled: [
      [{ do: "on", hears: "foeHits", then: [{ do: "hit", n: 5, to: "heard" }, { do: "cows", who: "self", n: 1 }] }],
      [{ do: "on", hears: "foeHits", then: [{ do: "hit", n: 8, to: "heard" }, { do: "cows", who: "self", n: 1 }] }],
    ],
    own: { coupled: "Whenever a foe hits, blocked or not, this carriage deals {hit} back and gains {cows|cows}." },
  },
} satisfies CardRows;
