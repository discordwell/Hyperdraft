// Ash: Highballs, and the Cinders they put in the discard pile (mechanics/ash/cinders.ts).

import type { CardRows } from "../../mechanics/train/cards.ts";

export const ASH_CARDS = {
  clinkers_rake: {
    name: "Clinker's Rake", rarity: "common", cost: [0, 0], paint: "ash", route: "ash",
    played: [[{ do: "burn", n: 1, each: [{ do: "hit", n: 9 }, { do: "draw", n: 1 }], else: [{ do: "hit", n: 3 }] }], [{ do: "burn", n: 1, each: [{ do: "hit", n: 13 }, { do: "draw", n: 1 }], else: [{ do: "hit", n: 4 }] }]],
    coupled: [[{ do: "burn", n: 1, each: [{ do: "hit", n: 7 }, { do: "heat", n: 3 }] }], [{ do: "burn", n: 1, each: [{ do: "hit", n: 10 }, { do: "heat", n: 4 }] }]],
  },
  // It burns none: with three Cinders 16 Block, with eight 31.
  ash_blanket: { name: "Ash Blanket", rarity: "common", cost: [1, 1], paint: "bone", route: "ash", played: [[{ do: "block", n: 3, per: "cinders", plus: 7 }], [{ do: "block", n: 4, per: "cinders", plus: 9 }]], coupled: [[{ do: "block", n: 2 }, { do: "on", hears: "burned", then: [{ do: "block", n: 6 }] }], [{ do: "block", n: 3 }, { do: "on", hears: "burned", then: [{ do: "block", n: 9 }] }]] },
  open_her_up: { name: "Open Her Up", rarity: "uncommon", cost: [1, 1], paint: "ash", route: "ash", played: [[{ do: "highball" }], [{ do: "highball", clean: true }]], coupled: [[{ do: "activate", who: "behind" }, { do: "throw", n: 1 }], [{ do: "activate", who: "behind", times: 2 }, { do: "throw", n: 1 }]] },
  ash_hopper: {
    name: "Ash Hopper", rarity: "uncommon", cost: [1, 1], paint: "ash", route: "ash",
    played: [[{ do: "burn", n: "all", each: [{ do: "hit", n: 18 }], else: [{ do: "hit", n: 6 }] }], [{ do: "burn", n: "all", each: [{ do: "hit", n: 26 }], else: [{ do: "hit", n: 8 }] }]],
    coupled: [[{ do: "burn", n: "all", each: [{ do: "hit", n: 15 }] }], [{ do: "burn", n: "all", each: [{ do: "hit", n: 22 }] }]],
  },
  spark_shower: {
    name: "Spark Shower", rarity: "uncommon", cost: [1, 1], paint: "ash", route: "ash",
    played: [[{ do: "burn", n: "all", each: [{ do: "hit", n: 8, to: "all" }], else: [{ do: "hit", n: 5, to: "all" }] }], [{ do: "burn", n: "all", each: [{ do: "hit", n: 12, to: "all" }], else: [{ do: "hit", n: 7, to: "all" }] }]],
    coupled: [[{ do: "burn", n: 1, each: [{ do: "hit", n: 9, to: "all" }] }], [{ do: "burn", n: 1, each: [{ do: "hit", n: 13, to: "all" }] }]],
  },
  // 2026-12-24: Blowdown before, a word of the trade that everyone took to clear Cinders away; it drops one.
  blowdown: { name: "Second Wind", rarity: "uncommon", cost: [0, 0], paint: "ash", route: "ash", played: [[{ do: "energy", n: 2 }, { do: "draw", n: 1 }, { do: "throw", n: 1 }], [{ do: "energy", n: 3 }, { do: "draw", n: 1 }, { do: "throw", n: 1 }]], coupled: [[{ do: "throw", n: 1 }, { do: "energy", n: 1 }], [{ do: "throw", n: 1 }, { do: "energy", n: 1 }, { do: "draw", n: 1 }]] },
  slag_shot: {
    name: "Slag Shot", rarity: "common", cost: [1, 1], paint: "ash",
    played: [
      [{ do: "hit", n: 13 }, { do: "throw", n: 1 }],
      [{ do: "hit", n: 17 }, { do: "throw", n: 1 }],
    ],
    coupled: [
      [{ do: "hit", n: 8 }, { do: "throw", n: 1 }],
      [{ do: "hit", n: 11 }, { do: "throw", n: 1 }],
    ],
  },
  // As Ash Blanket, and it costs nothing: with three Cinders 16 damage, with eight 36.
  hot_hooves: {
    name: "Hot Hooves", rarity: "common", cost: [0, 0], paint: "azure",
    played: [
      [{ do: "hit", n: 4, per: "cinders", plus: 4 }],
      [{ do: "hit", n: 5, per: "cinders", plus: 6 }],
    ],
    coupled: [
      [{ do: "hit", n: 2, per: "burnedFight", plus: 3 }],
      [{ do: "hit", n: 3, per: "burnedFight", plus: 3 }],
    ],
  },
  // One card for a Cinder: at two, a Highball fills the hand in any deck.
  shake_the_grate: {
    // 2026-12-24: Shake the Grate before, which is how one gets rid of Cinders; it puts two in the hand.
    name: "Hot Potato", rarity: "common", cost: [0, 0], paint: "ash",
    played: [
      [{ do: "throw", n: 2, to: "hand" }, { do: "heat", n: 6 }],
      [{ do: "throw", n: 2, to: "hand" }, { do: "heat", n: 9 }],
    ],
    coupled: [
      [{ do: "on", hears: "cinderDrawn", then: [{ do: "draw", n: 1 }] }],
      [{ do: "on", hears: "cinderDrawn", then: [{ do: "draw", n: 2 }] }],
    ],
  },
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
    own: { played: "Burn every Cinder you have. Draw {draw#2|cards}, plus {draw} for each." },
  },
  burnt_ends: {
    name: "Burnt Ends", rarity: "uncommon", cost: [0, 0], paint: "ash",
    played: [
      [{ do: "burn", n: "all", each: [{ do: "energy", n: 1 }, { do: "block", n: 6 }] }],
      [{ do: "burn", n: "all", each: [{ do: "energy", n: 1 }, { do: "block", n: 9 }] }],
    ],
    coupled: [
      [{ do: "on", hears: "burned", first: 2, then: [{ do: "energy", n: 1 }] }],
      [{ do: "on", hears: "burned", first: 2, then: [{ do: "energy", n: 1 }] }],
    ],
    own: { coupled: "The first {on.first|word} Cinders to burn each turn give you {energy} energy each." },
  },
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
  // 26 December 2026, the owner: "maybe the train part also you pay 1 they just do more damage". Coupled it adds to what the
  // Gloves do: 12, not 7 as when a Cinder was free and thrown undrawn. With Gloves, Pan and this one, six carriages that Highball
  // every turn throw 3 or 4 a turn from the third turn on, for about 55 damage beside the train's own; a Hot Potato on the train
  // doubles that.
  // Played, its own two Cinders cost 2 more energy, so for that turn each does more still.
  slingshot: {
    name: "Slingshot", rarity: "rare", cost: [1, 1], paint: "ash",
    played: [
      [{ do: "throw", n: 2, to: "hand" }, { do: "while", what: "playCinders", n: 14, till: "turnEnd" }],
      [{ do: "throw", n: 2, to: "hand" }, { do: "while", what: "playCinders", n: 20, till: "turnEnd" }],
    ],
    coupled: [
      [{ do: "while", what: "playCinders", n: 12 }],
      [{ do: "while", what: "playCinders", n: 16 }],
    ],
  },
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
    own: { played: "Put {throw} Cinders in your hand, then burn all you have, each for {hit} damage to every foe." },
  },
  // 24 December 2026, the words of the order for the card. Its Cinders stand at the back, where a hit or Drag finds them, and
  // each that is destroyed goes to the discard pile to be drawn.
  dead_ringers: {
    name: "Dead Ringers", rarity: "uncommon", cost: [1, 1], paint: "ash",
    played: [
      [{ do: "couple", from: "cinder", n: 2 }],
      [{ do: "couple", from: "cinder", n: 3 }],
    ],
    coupled: [
      [{ do: "while", what: "deadMirror" }],
      [{ do: "while", what: "deadMirror", better: true }],
    ],
  },
  till_the_cows_come_home: {
    name: "Till the Cows Come Home", rarity: "rare", cost: [1, 1], paint: "ash",
    played: [
      [{ do: "spend", what: "energy", n: "all" }, { do: "highball" }, { do: "highball", per: "took" }],
      [{ do: "spend", what: "energy", n: "all" }, { do: "highball" }, { do: "highball", per: "took" }],
    ],
    coupled: [
      [{ do: "while", what: "morePasses", n: 1 }],
      [{ do: "while", what: "morePasses", n: 2 }],
    ],
    own: { played: "Spend all your energy. Highball once, plus once for each energy spent." },
  },
} satisfies CardRows;
