// The 9 cards to add to games/last-train/content/cards/ash.ts, each with GROW's own sentences above it: compare them
// with the words the card gets from its acts, then leave the comment out of the repository.
// Standing there already, not repeated here, and not to be overwritten (play has moved some of their numbers since GROW):
//   Clinker's Rake, Ash Blanket, Open Her Up, Ash Hopper, Spark Shower, Blowdown.
import type { CardRows } from "../../mechanics/train/cards.ts";

export const ASH_CARDS = {
  // Play: Deal 13 (17) damage and throw 1 Cinder onto your next draw.
  // Couple: Deal 7 (10) damage and throw 1 Cinder onto your next draw.
  slag_shot: {
    name: "Slag Shot", rarity: "common", cost: [1, 1], paint: "ash",
    played: [
      [{ do: "hit", n: 13 }, { do: "throw", n: 1 }],
      [{ do: "hit", n: 17 }, { do: "throw", n: 1 }],
    ],
    coupled: [
      [{ do: "hit", n: 7 }, { do: "throw", n: 1 }],
      [{ do: "hit", n: 10 }, { do: "throw", n: 1 }],
    ],
  },
  // Play: Deal 4 damage, and 5 (7) more for each Cinder in your hand.
  // Couple: Deal 3 damage, and 1 (2) more for each Cinder that has burned this fight.
  hot_hooves: {
    name: "Hot Hooves", rarity: "common", cost: [0, 0], paint: "azure",
    played: [
      [{ do: "hit", n: 5, per: "cinders", plus: 4 }],
      [{ do: "hit", n: 7, per: "cinders", plus: 4 }],
    ],
    coupled: [
      [{ do: "hit", n: 1, per: "burnedFight", plus: 3 }],
      [{ do: "hit", n: 2, per: "burnedFight", plus: 3 }],
    ],
  },
  // Play: Put 2 Cinders in your hand and gain 4 (7) Heat.
  // Couple: Whenever you draw a Cinder, draw a card (2 cards).
  shake_the_grate: {
    name: "Shake the Grate", rarity: "common", cost: [0, 0], paint: "ash",
    played: [
      [{ do: "throw", n: 2, to: "hand" }, { do: "heat", n: 4 }],
      [{ do: "throw", n: 2, to: "hand" }, { do: "heat", n: 7 }],
    ],
    coupled: [
      [{ do: "on", hears: "cinderDrawn", then: [{ do: "draw", n: 1 }] }],
      [{ do: "on", hears: "cinderDrawn", then: [{ do: "draw", n: 2 }] }],
    ],
  },
  // Play: Burn every Cinder in your hand. Draw a card (2 cards) for each and 1 more.
  // Couple: Burn a Cinder in your hand to draw 2 (3) cards.
  smoke_signals: {
    name: "Smoke Signals", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "burn", n: "all", each: [{ do: "draw", n: 1 }] }, { do: "draw", n: 1 }],
      [{ do: "burn", n: "all", each: [{ do: "draw", n: 2 }] }, { do: "draw", n: 1 }],
    ],
    coupled: [
      [{ do: "burn", n: 1, each: [{ do: "draw", n: 2 }] }],
      [{ do: "burn", n: 1, each: [{ do: "draw", n: 3 }] }],
    ],
    own: { played: "Burn every Cinder in your hand. Draw {draw|cards} for each and {draw#2} more." },
  },
  // Play: Burn every Cinder in your hand. Gain 1 energy and 4 (7) Block for each.
  // Couple: The first Cinder to burn each turn gives you 1 energy [+: and so does the second].
  burnt_ends: {
    name: "Burnt Ends", rarity: "uncommon", cost: [0, 0], paint: "ash",
    played: [
      [{ do: "burn", n: "all", each: [{ do: "energy", n: 1 }, { do: "block", n: 4 }] }],
      [{ do: "burn", n: "all", each: [{ do: "energy", n: 1 }, { do: "block", n: 7 }] }],
    ],
    coupled: [
      [{ do: "on", hears: "burned", first: 1, then: [{ do: "energy", n: 1 }] }],
      [{ do: "on", hears: "burned", first: 2, then: [{ do: "energy", n: 1 }] }],
    ],
  },
  // Play: Gain 8 (12) Block. Put out every fire on your train.
  // Couple: Alight carriages last a turn (two turns) longer.
  fire_drill: {
    name: "Fire Drill", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 8 }, { do: "putOut" }],
      [{ do: "block", n: 12 }, { do: "putOut" }],
    ],
    coupled: [
      [{ do: "while", what: "burnLate", n: 1 }],
      [{ do: "while", what: "burnLate", n: 2 }],
    ],
  },
  // Play: Put 2 Cinders in your hand. This turn you can play Cinders: each costs 0 and deals 7 (10) damage.
  // Couple: You can play Cinders: each costs 0 and deals 7 (10) damage.
  slingshot: {
    name: "Slingshot", rarity: "rare", cost: [1, 1], paint: "ash",
    played: [
      [{ do: "throw", n: 2, to: "hand" }, { do: "while", what: "playCinders", n: 7, till: "turnEnd" }],
      [{ do: "throw", n: 2, to: "hand" }, { do: "while", what: "playCinders", n: 10, till: "turnEnd" }],
    ],
    coupled: [
      [{ do: "while", what: "playCinders", n: 7 }],
      [{ do: "while", what: "playCinders", n: 10 }],
    ],
  },
  // Play: Put 3 Cinders in your hand, then burn every Cinder in it. Deal 5 (8) damage to every foe for each.
  // Couple: Whenever a Cinder burns, deal 4 (6) damage to every foe.
  ashes_to_ashes: {
    name: "Ashes to Ashes", rarity: "rare", cost: [2, 2], paint: "ash",
    played: [
      [{ do: "throw", n: 3, to: "hand" }, { do: "burn", n: "all", each: [{ do: "hit", n: 5, to: "all" }] }],
      [{ do: "throw", n: 3, to: "hand" }, { do: "burn", n: "all", each: [{ do: "hit", n: 8, to: "all" }] }],
    ],
    coupled: [
      [{ do: "on", hears: "burned", then: [{ do: "hit", n: 4, to: "all" }] }],
      [{ do: "on", hears: "burned", then: [{ do: "hit", n: 6, to: "all" }] }],
    ],
    own: { played: "Put {throw} Cinders in your hand, then burn every Cinder in it. Deal {hit} damage to every foe for each." },
  },
  // Play: Highball now, and again for each energy you have left. Spend it all.
  // Couple: Your Highballs make one more pass.
  till_the_cows_come_home: {
    name: "Till the Cows Come Home", rarity: "rare", cost: [2, 1], paint: "ash",
    played: [
      [{ do: "spend", what: "energy", n: "all" }, { do: "highball" }, { do: "highball", per: "took" }],
      [{ do: "spend", what: "energy", n: "all" }, { do: "highball" }, { do: "highball", per: "took" }],
    ],
    coupled: [
      [{ do: "while", what: "morePasses", n: 1 }],
      [{ do: "while", what: "morePasses", n: 1 }],
    ],
    own: { played: "Highball now, and again for each energy you have left. Spend it all." },
  },
} satisfies CardRows;
