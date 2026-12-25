// The 18 cards to add to games/last-train/content/cards/tools.ts, each with GROW's own sentences above it: compare them
// with the words the card gets from its acts, then leave the comment out of the repository.
// Standing there already, not repeated here, and not to be overwritten (play has moved some of their numbers since GROW):
//   Rivet Gun, Semaphore.
import type { CardRows } from "../../mechanics/train/cards.ts";

export const TOOLS_CARDS = {
  // Play: Deal 5 (7) damage and Flag the foe for 1 (2).
  // Couple: Deal 2 damage; 6 (9) to a Flagged foe.
  cattle_prod: {
    name: "Cattle Prod", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 5 }, { do: "flag", n: 1 }],
      [{ do: "hit", n: 7 }, { do: "flag", n: 2 }],
    ],
    coupled: [
      [{ do: "if", when: { count: "flagged" }, then: [{ do: "hit", n: 6 }], else: [{ do: "hit", n: 2 }] }],
      [{ do: "if", when: { count: "flagged" }, then: [{ do: "hit", n: 9 }], else: [{ do: "hit", n: 2 }] }],
    ],
    own: { coupled: "Deal {hit#2} damage; {hit} to a Flagged foe." },
  },
  // Play: Gain 5 (8) Block and Rattle a foe for 1 (2).
  // Couple: Rattle the foe your train aims at (every foe) for 1.
  rattle_the_rails: {
    name: "Rattle the Rails", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "rattle", n: 1 }],
      [{ do: "block", n: 8 }, { do: "rattle", n: 2 }],
    ],
    coupled: [
      [{ do: "rattle", n: 1 }],
      [{ do: "rattle", n: 1, to: "all" }],
    ],
  },
  // Play: Clear your Drag and gain 4 (7) Block.
  // Couple: Clear 1 (2) Drag and gain 2 (3) Block.
  sand_the_rails: {
    name: "Sand the Rails", rarity: "common", cost: [0, 0], paint: "bone",
    played: [
      [{ do: "drag", n: "none" }, { do: "block", n: 4 }],
      [{ do: "drag", n: "none" }, { do: "block", n: 7 }],
    ],
    coupled: [
      [{ do: "drag", n: -1 }, { do: "block", n: 2 }],
      [{ do: "drag", n: -2 }, { do: "block", n: 3 }],
    ],
  },
  // Play: Deal 7 (9) damage; 13 (18) to a foe whose intent names a carriage.
  // Couple: Deal 3 damage; 6 (9) while a foe's intent names a carriage.
  moving_violation: {
    name: "Moving Violation", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "if", when: { count: "goesForTrain" }, then: [{ do: "hit", n: 13 }], else: [{ do: "hit", n: 7 }] }],
      [{ do: "if", when: { count: "goesForTrain" }, then: [{ do: "hit", n: 18 }], else: [{ do: "hit", n: 9 }] }],
    ],
    coupled: [
      [{ do: "if", when: { count: "named" }, then: [{ do: "hit", n: 6 }], else: [{ do: "hit", n: 3 }] }],
      [{ do: "if", when: { count: "named" }, then: [{ do: "hit", n: 9 }], else: [{ do: "hit", n: 3 }] }],
    ],
    own: { played: "Deal {hit#2} damage; {hit} to a foe that is going for a carriage." },
  },
  // Play: Deal 3 (5) damage and Rattle the foe for 1.
  // Couple: The first hit each turn lands 4 (7) softer.
  cow_pie: {
    name: "Cow Pie", rarity: "common", cost: [0, 0], paint: "azure",
    played: [
      [{ do: "hit", n: 3 }, { do: "rattle", n: 1 }],
      [{ do: "hit", n: 5 }, { do: "rattle", n: 1 }],
    ],
    coupled: [
      [{ do: "while", what: "softer", n: 4 }],
      [{ do: "while", what: "softer", n: 7 }],
    ],
  },
  // Play: Deal 12 (17) damage; 22 (31) if every carriage is loaded.
  // Couple: Deal 5 (7) damage; 11 (16) if every carriage is loaded.
  full_freight: {
    name: "Full Freight", rarity: "common", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "if", when: { count: "full" }, then: [{ do: "hit", n: 22 }], else: [{ do: "hit", n: 12 }] }],
      [{ do: "if", when: { count: "full" }, then: [{ do: "hit", n: 31 }], else: [{ do: "hit", n: 17 }] }],
    ],
    coupled: [
      [{ do: "if", when: { count: "full" }, then: [{ do: "hit", n: 11 }], else: [{ do: "hit", n: 5 }] }],
      [{ do: "if", when: { count: "full" }, then: [{ do: "hit", n: 16 }], else: [{ do: "hit", n: 7 }] }],
    ],
  },
  // Play: The next 2 (3) cards you lay this turn cost nothing.
  // Couple: Laying your first card (2 cards) each turn costs nothing.
  axle_grease: {
    name: "Axle Grease", rarity: "common", cost: [0, 0], paint: "bone",
    played: [
      [{ do: "while", what: "freeLays", till: "turnEnd", uses: 2 }],
      [{ do: "while", what: "freeLays", till: "turnEnd", uses: 3 }],
    ],
    coupled: [
      [{ do: "while", what: "freeLays", first: 1 }],
      [{ do: "while", what: "freeLays", first: 2 }],
    ],
  },
  // Play: Deal 9 (13) damage. If the foe stands on a carriage, throw it off.
  // Couple: Deal 4 (7) damage to every foe aboard. Carriages with a foe aboard activate all the same.
  get_off_my_train: {
    name: "Get Off My Train", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 9 }, { do: "throwOff" }],
      [{ do: "hit", n: 13 }, { do: "throwOff" }],
    ],
    coupled: [
      [{ do: "hit", n: 4, to: "aboard" }, { do: "while", what: "worksBoarded" }],
      [{ do: "hit", n: 7, to: "aboard" }, { do: "while", what: "worksBoarded" }],
    ],
    own: { coupled: "Deal {hit} damage to every foe aboard. Carriages with a foe aboard activate all the same." },
  },
  // Play: Deal 18 (25) damage and Flag the foe for 1.
  // Couple: Deal 18 (25) damage. It sits out the next pass.
  buffalo_gun: {
    name: "Buffalo Gun", rarity: "uncommon", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "hit", n: 18 }, { do: "flag", n: 1 }],
      [{ do: "hit", n: 25 }, { do: "flag", n: 1 }],
    ],
    coupled: [
      [{ do: "hit", n: 18 }, { do: "sitOut", who: "self" }],
      [{ do: "hit", n: 25 }, { do: "sitOut", who: "self" }],
    ],
  },
  // Play: Deal 8 (11) damage to every foe.
  // Couple: Deal 2 damage to every foe. Whenever a foe falls, deal 12 (18) damage to every other.
  buffalo_wings: {
    name: "Buffalo Wings", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 8, to: "all" }],
      [{ do: "hit", n: 11, to: "all" }],
    ],
    coupled: [
      [{ do: "hit", n: 2, to: "all" }, { do: "on", hears: "felled", then: [{ do: "hit", n: 12, to: "all" }] }],
      [{ do: "hit", n: 2, to: "all" }, { do: "on", hears: "felled", then: [{ do: "hit", n: 18, to: "all" }] }],
    ],
    own: { coupled: "Deal {hit} damage to every foe. Whenever a foe falls, deal {hit#2} damage to every other." },
  },
  // Play: Gain 2 (3) energy. Every foe gains 1 Strength.
  // Couple: Gain 1 energy [+: and draw a card]. Every foe gains 1 Strength.
  raise_the_steaks: {
    name: "Raise the Steaks", rarity: "uncommon", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "energy", n: 2 }, { do: "strength", n: 1, to: "all" }],
      [{ do: "energy", n: 3 }, { do: "strength", n: 1, to: "all" }],
    ],
    coupled: [
      [{ do: "energy", n: 1 }, { do: "strength", n: 1, to: "all" }],
      [{ do: "energy", n: 1 }, { do: "draw", n: 1 }, { do: "strength", n: 1, to: "all" }],
    ],
  },
  // Play: Deal 11 (15) damage. If this fells the foe, gain 12 (18) scrip.
  // Couple: Deal 3 damage. Whenever a foe falls, gain 5 (8) scrip.
  train_robbery: {
    name: "Train Robbery", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 11, fells: [{ do: "scrip", n: 12 }] }],
      [{ do: "hit", n: 15, fells: [{ do: "scrip", n: 18 }] }],
    ],
    coupled: [
      [{ do: "hit", n: 3 }, { do: "on", hears: "felled", then: [{ do: "scrip", n: 5 }] }],
      [{ do: "hit", n: 3 }, { do: "on", hears: "felled", then: [{ do: "scrip", n: 8 }] }],
    ],
    own: { played: "Deal {hit} damage. If this fells the foe, gain {scrip} money." },
  },
  // Play: Your front carriage works (two carriages work) as if upgraded for this fight. Draw a card.
  // Couple: The carriage ahead works (carriages either side work) as if upgraded.
  tune_up: {
    name: "Tune-Up", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "tune", who: "front" }, { do: "draw", n: 1 }],
      [{ do: "tune", who: { first: 2 } }, { do: "draw", n: 1 }],
    ],
    coupled: [
      [{ do: "while", what: "tuned", who: "ahead" }],
      [{ do: "while", what: "tuned", who: "sides" }],
    ],
  },
  // Play: Put a copy (2 copies) of your front carriage's card in your hand this fight.
  // Couple: Does what the carriage ahead of it does [+: twice].
  copycow: {
    name: "Copycow", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "copy", who: "front", n: 1 }],
      [{ do: "copy", who: "front", n: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "mirror", n: 1 }],
      [{ do: "while", what: "mirror", n: 2 }],
    ],
  },
  // Play: Couple the top 3 (5) cards of your draw pile on your empty carriages.
  // Couple: As your turn starts, couple the top card (2 cards) of your draw pile on an empty carriage (your empty carriages).
  yardmaster: {
    name: "Yardmaster", rarity: "rare", cost: [2, 2], paint: "bone",
    played: [
      [{ do: "couple", from: "draw", n: 3 }],
      [{ do: "couple", from: "draw", n: 5 }],
    ],
    coupled: [
      [{ do: "on", hears: "turnStart", then: [{ do: "couple", from: "draw", n: 1 }] }],
      [{ do: "on", hears: "turnStart", then: [{ do: "couple", from: "draw", n: 2 }] }],
    ],
  },
  // Play: Couple the rest of your hand on your empty carriages, front to back. [+: Each activates twice as it couples]
  // Couple: Cards you lay activate twice (three times) as they couple.
  loading_dock: {
    name: "Loading Dock", rarity: "rare", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "couple", from: "hand", n: "all" }],
      [{ do: "couple", from: "hand", n: "all", times: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "laidTimes", n: 2 }],
      [{ do: "while", what: "laidTimes", n: 3 }],
    ],
  },
  // Play: Pay 30 scrip to deal 30 damage.
  // Couple: Deal 1 damage for every 25 scrip you have.
  golden_calf: {
    name: "Golden Calf", rarity: "rare", cost: [2, 1], paint: "pink",
    played: [
      [{ do: "spend", what: "scrip", n: 30, then: [{ do: "hit", n: 30 }] }],
      [{ do: "spend", what: "scrip", n: 30, then: [{ do: "hit", n: 30 }] }],
    ],
    coupled: [
      [{ do: "hit", n: 1, per: "scrip", every: 25 }],
      [{ do: "hit", n: 1, per: "scrip", every: 25 }],
    ],
  },
  // Play: Lose 6 health. Draw 3 (5) cards and gain 1 energy.
  // Couple: Lose 2 health. Gain 1 energy and draw a card (2 cards).
  high_steaks: {
    name: "High Steaks", rarity: "rare", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "loseHealth", n: 6 }, { do: "draw", n: 3 }, { do: "energy", n: 1 }],
      [{ do: "loseHealth", n: 6 }, { do: "draw", n: 5 }, { do: "energy", n: 1 }],
    ],
    coupled: [
      [{ do: "loseHealth", n: 2 }, { do: "energy", n: 1 }, { do: "draw", n: 1 }],
      [{ do: "loseHealth", n: 2 }, { do: "energy", n: 1 }, { do: "draw", n: 2 }],
    ],
  },
} satisfies CardRows;
