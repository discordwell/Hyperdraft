// The 11 cards to add to games/last-train/content/cards/herd.ts, each with GROW's own sentences above it: compare them
// with the words the card gets from its acts, then leave the comment out of the repository.
// Standing there already, not repeated here, and not to be overwritten (play has moved some of their numbers since GROW):
//   Cowhand, Buckshot.
import type { CardRows } from "../../mechanics/train/cards.ts";

export const HERD_CARDS = {
  // Play: Put 3 (5) cows aboard your front carriage.
  // Couple: Put a cow (2 cows) aboard the carriage ahead.
  cattle_car: {
    name: "Cattle Car", rarity: "common", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "cows", who: "front", n: 3 }],
      [{ do: "cows", who: "front", n: 5 }],
    ],
    coupled: [
      [{ do: "cows", who: "ahead", n: 1 }],
      [{ do: "cows", who: "ahead", n: 2 }],
    ],
  },
  // Play: Gain 5 (7) Block. Put a cow (2 cows) aboard your back carriage.
  // Couple: Gain 2 (3) Block for each carriage with a cow aboard.
  stock_pen: {
    name: "Stock Pen", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "cows", who: "rear", n: 1 }],
      [{ do: "block", n: 7 }, { do: "cows", who: "rear", n: 2 }],
    ],
    coupled: [
      [{ do: "block", n: 2, per: "cowCars" }],
      [{ do: "block", n: 3, per: "cowCars" }],
    ],
  },
  // Play: Put a cow aboard each of your front two (three) carriages. Draw a card.
  // Couple: Whenever a cow climbs aboard another carriage, gain 2 (4) Block.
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
  // Play: Every cow climbs aboard your front carriage, and it activates [+: twice].
  // Couple: Every cow climbs aboard this carriage. Deal 3 damage [+: twice].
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
  // Play: Deal 5 (7) damage to every foe for each cow aboard your train. The cows go back to the cab.
  // Couple: Deal 1 (2) damage to every foe for each cow aboard your train.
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
  // Play: Every carriage with a cow aboard activates [+: twice].
  // Couple: Whenever a carriage repeats, a cow climbs (2 cows climb) aboard it.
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
  // Play: Gain 8 (12) Block. Until your next turn, no carriage can be boarded or destroyed.
  // Couple: Gain 2 (4) Block. The carriage ahead can't be boarded or destroyed.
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
  // Play: Put a cow (2 cows) aboard every carriage.
  // Couple: Deal 2 damage. Whenever another carriage is destroyed, 2 (3) cows climb aboard this one.
  nobody_left_behind: {
    name: "Nobody Left Behind", rarity: "uncommon", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "cows", who: "all", n: 1 }],
      [{ do: "cows", who: "all", n: 2 }],
    ],
    coupled: [
      [{ do: "hit", n: 2 }, { do: "on", hears: "lost", who: "others", then: [{ do: "cows", who: "self", n: 2 }] }],
      [{ do: "hit", n: 2 }, { do: "on", hears: "lost", who: "others", then: [{ do: "cows", who: "self", n: 3 }] }],
    ],
  },
  // Play: Put 2 cows aboard your front carriage. This turn, every cow counts as aboard every carriage.
  // Couple: Every cow counts as aboard every carriage.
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
  // Play: Each carriage gains a cow (2 cows) for every cow aboard it.
  // Couple: The carriage ahead gains a cow for every two cows (each cow) aboard it, and at least one.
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
  // Play: Deal 4 (6) damage for each time a foe has hit this fight, blocked or not.
  // Couple: Whenever a foe hits, blocked or not, this carriage deals 5 (8) damage back and a cow climbs aboard it.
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
    own: { coupled: "Whenever a foe hits, blocked or not, this carriage deals {hit} damage back and a cow climbs aboard it." },
  },
} satisfies CardRows;
