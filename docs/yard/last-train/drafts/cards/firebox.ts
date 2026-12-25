// The 7 cards to add to games/last-train/content/cards/firebox.ts, each with GROW's own sentences above it: compare them
// with the words the card gets from its acts, then leave the comment out of the repository.
// Standing there already, not repeated here, and not to be overwritten (play has moved some of their numbers since GROW):
//   Coal Shovel, Hot Box, Bellows, Steam Hammer, Scalding Jet, Pressure Valve, Well Done, Firebox Blast, Stoker's Pride, Runaway Boiler.
import type { CardRows } from "../../mechanics/train/cards.ts";

export const FIREBOX_CARDS = {
  // Play: Gain 2 (4) Heat. Draw 1 more card next turn.
  // Couple: Generate 1 (2) Heat for every other carriage that has made Heat this pass.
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
  // Play: Deal 7 (9) damage and gain 2 (3) Heat.
  // Couple: Each time the carriage ahead hits a foe, generate 1 (2) Heat.
  branding_iron: {
    name: "Branding Iron", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 7 }, { do: "heat", n: 2 }],
      [{ do: "hit", n: 9 }, { do: "heat", n: 3 }],
    ],
    coupled: [
      [{ do: "on", hears: "hits", who: "ahead", then: [{ do: "heat", n: 1 }] }],
      [{ do: "on", hears: "hits", who: "ahead", then: [{ do: "heat", n: 2 }] }],
    ],
  },
  // Play: Gain 7 (9) Block; 14 (18) if you've spent Heat this turn.
  // Couple: Whenever you spend Heat, gain 3 (5) Block.
  steam_curtain: {
    name: "Steam Curtain", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "if", when: { count: "spentTurn" }, then: [{ do: "block", n: 14 }], else: [{ do: "block", n: 7 }] }],
      [{ do: "if", when: { count: "spentTurn" }, then: [{ do: "block", n: 18 }], else: [{ do: "block", n: 9 }] }],
    ],
    coupled: [
      [{ do: "on", hears: "spent", then: [{ do: "block", n: 3 }] }],
      [{ do: "on", hears: "spent", then: [{ do: "block", n: 5 }] }],
    ],
  },
  // Play: Gain back all (twice) the Heat you've spent this turn.
  // Couple: Whenever you spend Heat, half (two thirds) of it comes back, rounded up.
  condenser: {
    name: "Condenser", rarity: "uncommon", cost: [1, 1], paint: "lemon",
    played: [
      [{ do: "heat", n: 1, per: "spentTurn", back: true }],
      [{ do: "heat", n: 2, per: "spentTurn", back: true }],
    ],
    coupled: [
      [{ do: "on", hears: "spent", then: [{ do: "heat", n: 1, per: "heard", every: 2, up: true, back: true }] }],
      [{ do: "on", hears: "spent", then: [{ do: "heat", n: 2, per: "heard", every: 3, up: true, back: true }] }],
    ],
  },
  // Play: Deal 2 (3) damage for each Heat made this turn.
  // Couple: Deal 1 (2) damage for each Heat made this pass.
  slow_roast: {
    name: "Slow Roast", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 2, per: "heatTurn" }],
      [{ do: "hit", n: 3, per: "heatTurn" }],
    ],
    coupled: [
      [{ do: "hit", n: 1, per: "heatRun" }],
      [{ do: "hit", n: 2, per: "heatRun" }],
    ],
  },
  // Play: Spend 3 Heat to Rattle every foe for 2 (3) and draw a card; without it, Rattle them for 1.
  // Couple: Spend 2 (1) Heat to Rattle every foe for 1.
  steam_whistle: {
    name: "Steam Whistle", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "spend", n: 3, then: [{ do: "rattle", n: 2, to: "all" }, { do: "draw", n: 1 }], else: [{ do: "rattle", n: 1, to: "all" }] }],
      [{ do: "spend", n: 3, then: [{ do: "rattle", n: 3, to: "all" }, { do: "draw", n: 1 }], else: [{ do: "rattle", n: 1, to: "all" }] }],
    ],
    coupled: [
      [{ do: "spend", n: 2, then: [{ do: "rattle", n: 1, to: "all" }] }],
      [{ do: "spend", n: 1, then: [{ do: "rattle", n: 1, to: "all" }] }],
    ],
    own: { played: "Spend {spend} Heat to Rattle every foe for {rattle} turns and draw a card; without it, Rattle them for {rattle#2} turn." },
  },
  // Play: Spend all your Heat. Deal 3 (4) damage to every foe for each. Your whole train is set alight.
  // Couple: When this carriage is destroyed, spend all your Heat and deal 4 (6) damage to every foe for each.
  meltdown: {
    name: "Meltdown", rarity: "rare", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "spend", n: "all" }, { do: "hit", n: 3, per: "took", to: "all" }, { do: "light", who: "all" }],
      [{ do: "spend", n: "all" }, { do: "hit", n: 4, per: "took", to: "all" }, { do: "light", who: "all" }],
    ],
    coupled: [
      [{ do: "on", hears: "lost", who: "self", then: [{ do: "spend", n: "all" }, { do: "hit", n: 4, per: "took", to: "all" }] }],
      [{ do: "on", hears: "lost", who: "self", then: [{ do: "spend", n: "all" }, { do: "hit", n: 6, per: "took", to: "all" }] }],
    ],
  },
} satisfies CardRows;
