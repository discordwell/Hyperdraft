// The 9 cards to add to games/last-train/content/cards/wreckers.ts, each with GROW's own sentences above it: compare them
// with the words the card gets from its acts, then leave the comment out of the repository.
// Standing there already, not repeated here, and not to be overwritten (play has moved some of their numbers since GROW):
//   Powder Car, Kerosene, Cut Loose, Dead Man's Switch.
import type { CardRows } from "../../mechanics/train/cards.ts";

export const WRECKERS_CARDS = {
  // Play: Gain 7 (9) Block; 13 (18) if a carriage was destroyed since your last turn.
  // Couple: However hard it's hit, this carriage takes all of it [+: and goes back to your hand].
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
  // Play: Destroy your back carriage to gain 16 (22) Block.
  // Couple: Gain 2 Block. When this carriage is destroyed, draw 2 (4) cards.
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
  },
  // Play: Destroy your back carriage. If you do, gain 2 (3) energy and draw 2 cards.
  // Couple: Whenever another carriage is destroyed, gain 1 energy and draw a card (2 cards) next turn.
  insurance_job: {
    name: "Insurance Job", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "destroy", who: "rear", then: [{ do: "energy", n: 2 }, { do: "draw", n: 2 }] }],
      [{ do: "destroy", who: "rear", then: [{ do: "energy", n: 3 }, { do: "draw", n: 2 }] }],
    ],
    coupled: [
      [{ do: "on", hears: "lost", who: "others", then: [{ do: "next", what: "energy", n: 1 }, { do: "next", what: "draw", n: 1 }] }],
      [{ do: "on", hears: "lost", who: "others", then: [{ do: "next", what: "energy", n: 1 }, { do: "next", what: "draw", n: 2 }] }],
    ],
    own: { coupled: "Whenever another carriage is destroyed, gain {next} energy and draw {next#2|cards} next turn." },
  },
  // Play: Deal 5 damage, and 5 (7) more for each carriage destroyed this fight.
  // Couple: Deal 2 (3) damage for each carriage destroyed this fight.
  scrap_heap: {
    name: "Scrap Heap", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 5, per: "lostFight", plus: 5 }],
      [{ do: "hit", n: 7, per: "lostFight", plus: 5 }],
    ],
    coupled: [
      [{ do: "hit", n: 2, per: "lostFight" }],
      [{ do: "hit", n: 3, per: "lostFight" }],
    ],
  },
  // Play: Deal 6 damage. Destroy your back carriage to deal 12 (18) more.
  // Couple: Destroy the carriage ahead to deal 14 (21) damage.
  wrecking_crane: {
    name: "Wrecking Crane", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 6 }, { do: "destroy", who: "rear", then: [{ do: "hit", n: 12 }] }],
      [{ do: "hit", n: 6 }, { do: "destroy", who: "rear", then: [{ do: "hit", n: 18 }] }],
    ],
    coupled: [
      [{ do: "destroy", who: "ahead", then: [{ do: "hit", n: 14 }] }],
      [{ do: "destroy", who: "ahead", then: [{ do: "hit", n: 21 }] }],
    ],
  },
  // Play: Couple the last 2 (3) cards in your discard pile on your empty carriages.
  // Couple: The first other carriage (Every other carriage) destroyed each turn couples again as your next turn starts.
  spare_parts: {
    name: "Spare Parts", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "couple", from: "discard", n: 2 }],
      [{ do: "couple", from: "discard", n: 3 }],
    ],
    coupled: [
      [{ do: "on", hears: "lost", who: "others", first: 1, then: [{ do: "return", who: "heard", to: "train" }] }],
      [{ do: "on", hears: "lost", who: "others", then: [{ do: "return", who: "heard", to: "train" }] }],
    ],
    own: { coupled: ["The first other carriage destroyed each turn couples again as your next turn starts.", "Every other carriage destroyed each turn couples again as your next turn starts."] },
  },
  // Play: The last 2 (3) cards destroyed this fight couple again on your empty carriages.
  // Couple: Deal 5 damage, and 5 (8) more for each time it has been destroyed this fight. When it's destroyed, it couples again as your next turn starts.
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
  },
  // Play: Set your whole train alight. Every carriage activates.
  // Couple: Alight carriages activate three times each pass, not twice.
  rolling_blaze: {
    name: "Rolling Blaze", rarity: "rare", cost: [2, 1], paint: "ash",
    played: [
      [{ do: "light", who: "all" }, { do: "activate", who: "all" }],
      [{ do: "light", who: "all" }, { do: "activate", who: "all" }],
    ],
    coupled: [
      [{ do: "while", what: "alightTimes", n: 3 }],
      [{ do: "while", what: "alightTimes", n: 3 }],
    ],
  },
  // Play: Destroy every carriage on your train. Deal 10 (15) damage to every foe for each.
  // Couple: When this carriage is destroyed, destroy every other carriage. Deal 10 (15) damage to every foe for each.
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
  },
} satisfies CardRows;
