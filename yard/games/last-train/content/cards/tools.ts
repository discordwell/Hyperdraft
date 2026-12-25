// Tools: the cards any train can use.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const TOOLS_CARDS = {
  rivet_gun: {
    name: "Rivet Gun", rarity: "common", cost: [1, 1], paint: "azure",
    played: [[{ do: "hit", n: 5, timesPer: "laid" }], [{ do: "hit", n: 7, timesPer: "laid" }]],
    coupled: [
      [{ do: "hit", n: 3 }, { do: "on", hears: "coupled", who: "others", then: [{ do: "activate", who: "self" }] }],
      [{ do: "hit", n: 5 }, { do: "on", hears: "coupled", who: "others", then: [{ do: "activate", who: "self" }] }],
    ],
  },
  // The sight is the player's own (mechanics/types.ts `TrainState.aim`), so a Semaphore marks a foe and does not point the train.
  semaphore: { name: "Semaphore", rarity: "uncommon", cost: [0, 0], paint: "bone", played: [[{ do: "flag", n: 2 }], [{ do: "flag", n: 3 }]], coupled: [[{ do: "flag", n: 1 }], [{ do: "flag", n: 1, to: "all" }]] },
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
  // Both sides do again what has been done: a foe its turn, a carriage your card. A carriage does each Play line on where your
  // train aims, and never another Déjà Moo's.
  deja_moo: {
    name: "Déjà Moo", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "block", n: 5 }, { do: "again", n: 1 }],
      [{ do: "block", n: 5 }, { do: "again", n: 2 }],
    ],
    coupled: [
      [{ do: "playLine", who: "played" }],
      [{ do: "playLine", who: "played", n: 2 }],
    ],
    // 24 December 2026: the words of the order for the card, and what it leaves out: "the last card you played" was untrue
    // when that was a Déjà Moo.
    own: {
      played: ["Gain {block} Block. What a foe does this turn, it does again next turn.", "Gain {block} Block. What a foe does this turn, it does again for the next {again|word} turns."],
      coupled: ["Each turn it does the Play line of the last card you played other than Déjà Moo.", "Each turn it does the Play lines of the last {playLine|word} cards you played other than Déjà Moo."],
    },
  },
  // Déjà Moo has its place in the offers since 24 December 2026.
  rattle_the_rails: {
    name: "Rattle the Rails", rarity: "special", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "rattle", n: 1 }],
      [{ do: "block", n: 8 }, { do: "rattle", n: 2 }],
    ],
    coupled: [
      [{ do: "rattle", n: 1 }],
      [{ do: "rattle", n: 1, to: "all" }],
    ],
  },
  // 2026-12-24, the owner's own name for it, in place of Sand the Rails: nobody who doesn't know an engine sees why sand
  // takes Drag away, and Drag's sign is a brake shoe on a wheel. Keep it. The key is the one it was made under.
  sand_the_rails: {
    name: "Release the Brakes", rarity: "common", cost: [0, 0], paint: "bone",
    played: [
      [{ do: "drag", n: "none" }, { do: "block", n: 4 }],
      [{ do: "drag", n: "none" }, { do: "block", n: 7 }],
    ],
    coupled: [
      [{ do: "drag", n: -1 }, { do: "block", n: 2 }],
      [{ do: "drag", n: -2 }, { do: "block", n: 3 }],
    ],
  },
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
    own: { played: "Deal {hit#2} damage; {hit} to a foe that is going for one of your carriages." },
  },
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
  full_freight: {
    name: "Full Freight", rarity: "common", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "if", when: { count: "full" }, then: [{ do: "hit", n: 20 }], else: [{ do: "hit", n: 12 }] }],
      [{ do: "if", when: { count: "full" }, then: [{ do: "hit", n: 28 }], else: [{ do: "hit", n: 17 }] }],
    ],
    coupled: [
      [{ do: "if", when: { count: "full" }, then: [{ do: "hit", n: 9 }], else: [{ do: "hit", n: 5 }] }],
      [{ do: "if", when: { count: "full" }, then: [{ do: "hit", n: 13 }], else: [{ do: "hit", n: 7 }] }],
    ],
  },
  // Laid, it does both halves of its card in one turn: the Play line first, before it stands (lays.ts `doesBothLines`).
  milk_it: {
    name: "Milk It", rarity: "common", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "while", what: "bothLines", n: 1, till: "turnEnd", uses: 1 }],
      [{ do: "while", what: "bothLines", n: 1, till: "turnEnd", uses: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "bothLines", n: 1 }],
      [{ do: "while", what: "bothLines", n: 1 }],
    ],
    lays: [null, 0],
  },
  // Milk It has its place in the offers since 24 December 2026.
  axle_grease: {
    name: "Axle Grease", rarity: "special", cost: [0, 0], paint: "bone",
    played: [
      [{ do: "while", what: "freeLays", till: "turnEnd", uses: 2 }],
      [{ do: "while", what: "freeLays", till: "turnEnd", uses: 3 }],
    ],
    coupled: [
      [{ do: "while", what: "freeLays", first: 1 }],
      [{ do: "while", what: "freeLays", first: 2 }],
    ],
  },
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
    own: { played: "Deal {hit} damage and throw the foe off your carriage.", coupled: "Deal {hit} damage to every foe aboard. Carriages with a foe aboard still activate." },
  },
  buffalo_gun: {
    name: "Buffalo Gun", rarity: "uncommon", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "hit", n: 18 }, { do: "flag", n: 1 }],
      [{ do: "hit", n: 25 }, { do: "flag", n: 1 }],
    ],
    coupled: [
      [{ do: "hit", n: 13 }, { do: "sitOut", who: "self" }],
      [{ do: "hit", n: 19 }, { do: "sitOut", who: "self" }],
    ],
  },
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
  raise_the_steaks: {
    name: "Raise the Steaks", rarity: "uncommon", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "energy", n: 3 }, { do: "strength", n: 1, to: "all" }],
      [{ do: "energy", n: 4 }, { do: "strength", n: 1, to: "all" }],
    ],
    coupled: [
      [{ do: "energy", n: 2 }, { do: "strength", n: 1, to: "all" }],
      [{ do: "energy", n: 2 }, { do: "draw", n: 1 }, { do: "strength", n: 1, to: "all" }],
    ],
  },
  train_robbery: {
    name: "Train Robbery", rarity: "uncommon", cost: [1, 1], paint: "azure",
    // A fight of the road pays 3: a third as much again.
    inDeck: [
      [{ do: "on", hears: "won", then: [{ do: "scrip", n: 1 }] }],
      [{ do: "on", hears: "won", then: [{ do: "scrip", n: 2 }] }],
    ],
    played: [[{ do: "hit", n: 11 }], [{ do: "hit", n: 15 }]],
    coupled: [[{ do: "hit", n: 4 }], [{ do: "hit", n: 6 }]],
    own: { inDeck: "While this is in your deck, gain {scrip} more money after each fight." },
  },
  tune_up: {
    name: "Tune-Up", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "tune", who: { first: 2 } }, { do: "draw", n: 1 }],
      [{ do: "tune", who: { first: 3 } }, { do: "draw", n: 1 }],
    ],
    coupled: [
      [{ do: "while", what: "tuned", who: "sides" }],
      [{ do: "while", what: "tuned", who: "others" }],
    ],
  },
  // Dead Ringers has its place in the offers since 24 December 2026.
  copycow: {
    name: "Copycow", rarity: "special", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "copy", who: "front", n: 1 }],
      [{ do: "copy", who: "front", n: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "mirror", n: 1 }],
      [{ do: "while", what: "mirror", n: 2 }],
    ],
  },
  yardmaster: {
    name: "Yardmaster", rarity: "rare", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "couple", from: "draw", n: 3 }],
      [{ do: "couple", from: "draw", n: 5 }],
    ],
    coupled: [
      [{ do: "on", hears: "turnStart", then: [{ do: "couple", from: "draw", n: 1 }] }],
      [{ do: "on", hears: "turnStart", then: [{ do: "couple", from: "draw", n: 2 }] }],
    ],
  },
  // All Change! has its place in the offers since 24 December 2026.
  loading_dock: {
    name: "Loading Dock", rarity: "special", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "couple", from: "hand", n: "all", times: 2 }],
      [{ do: "couple", from: "hand", n: "all", times: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "laidTimes", n: 3 }],
      [{ do: "while", what: "laidTimes", n: 4 }],
    ],
  },
  all_change: {
    name: "All Change!", rarity: "rare", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "change" }],
      [{ do: "change", less: 1 }],
    ],
    coupled: [
      [{ do: "while", what: "swingLay", less: 1 }],
      [{ do: "while", what: "swingLay", less: "all" }],
    ],
  },
  // Luggage: it is aboard before anybody, with whatever was on top, and what is not used up goes along to the next turn. What
  // comes with it is off the draw pile, so nothing of the last fight decides it.
  carry_on: {
    name: "Carry On", rarity: "rare", cost: [1, 1], paint: "bone",
    inDeck: [
      [{ do: "on", hears: "fight", then: [{ do: "couple", from: "self", n: 1 }] }],
      [{ do: "on", hears: "fight", then: [{ do: "couple", from: "self", n: 2 }] }],
    ],
    played: [[{ do: "draw", n: 3 }], [{ do: "draw", n: 4 }]],
    coupled: [
      [{ do: "block", n: 2 }, { do: "while", what: "keepEnergy" }],
      [{ do: "block", n: 2 }, { do: "while", what: "keepEnergy" }],
    ],
    own: { inDeck: ["Starts each fight coupled, with the top card of your draw pile ahead of it.", "Starts each fight coupled, with the top {couple} cards of your draw pile ahead of it."] },
  },
  golden_calf: {
    name: "Golden Calf", rarity: "rare", cost: [1, 1], paint: "pink",
    played: [
      [{ do: "spend", what: "scrip", n: 6, then: [{ do: "hit", n: 30 }] }],
      [{ do: "spend", what: "scrip", n: 6, then: [{ do: "hit", n: 45 }] }],
    ],
    coupled: [
      [{ do: "hit", n: 1, per: "scrip", every: 5 }],
      [{ do: "hit", n: 1, per: "scrip", every: 3 }],
    ],
  },
  // Out of the offers since 24 December 2026: Dine and Dash gives cards and energy for health too, and has a Couple side of its own.
  high_steaks: {
    name: "High Steaks", rarity: "special", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "loseHealth", n: 3 }, { do: "draw", n: 3 }, { do: "energy", n: 1 }],
      [{ do: "loseHealth", n: 3 }, { do: "draw", n: 5 }, { do: "energy", n: 1 }],
    ],
    coupled: [
      [{ do: "loseHealth", n: 1 }, { do: "energy", n: 1 }, { do: "draw", n: 1 }],
      [{ do: "loseHealth", n: 1 }, { do: "energy", n: 1 }, { do: "draw", n: 2 }],
    ],
  },
  // You wear a foe down, and take it on in the turn it lifts its biggest blow.
  youre_hired: {
    name: "You're Hired", rarity: "rare", cost: [2, 2], paint: "azure",
    played: [
      [{ do: "hit", n: 15, fells: [{ do: "hire" }] }],
      [{ do: "hit", n: 22, fells: [{ do: "hire" }] }],
    ],
    coupled: [
      [{ do: "hit", n: 6 }, { do: "on", hears: "felled", then: [{ do: "hire" }] }],
      [{ do: "hit", n: 9 }, { do: "on", hears: "felled", then: [{ do: "hire" }] }],
    ],
    // 24 December 2026: the words of the order for the card. Coupled it hits as well: when it only waited for a foe to
    // fall, the game's own players coupled it in 5 fights of 108, for in most fights few fall and the last ends it.
    own: {
      played: "Deal {hit} damage. If that fells a foe about to hit, it joins your train and deals that blow each time it activates.",
      coupled: "Deal {hit} damage. Every foe that falls about to hit joins your train.",
    },
  },
  // The foe that You're Hired takes on: made in a fight, for that fight, and in no offer.
  hired_hand: {
    name: "Hired Hand", rarity: "special", cost: [1, 0], paint: "azure",
    played: [
      [{ do: "hit", n: 0, equal: { of: "blow", bps: 10000 } }],
      [{ do: "hit", n: 0, equal: { of: "blow", bps: 10000 } }],
    ],
    coupled: [
      [{ do: "hit", n: 0, equal: { of: "blow", bps: 10000 } }],
      [{ do: "hit", n: 0, equal: { of: "blow", bps: 10000 } }],
    ],
  },
} satisfies CardRows;
