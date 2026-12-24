// Works: carriages that activate again.

import type { CardRows } from "../../mechanics/train/cards.ts";

export const WORKS_CARDS = {
  trip_hammer: {
    name: "Trip Hammer", rarity: "common", cost: [1, 1], paint: "azure", route: "works",
    played: [[{ do: "if", when: { count: "repeatsTurn" }, then: [{ do: "hit", n: 6, times: 2 }], else: [{ do: "hit", n: 6 }] }], [{ do: "if", when: { count: "repeatsTurn" }, then: [{ do: "hit", n: 8, times: 2 }], else: [{ do: "hit", n: 8 }] }]],
    coupled: [[{ do: "hit", n: 4 }, { do: "on", hears: "played", first: 1, then: [{ do: "activate", who: "self" }] }], [{ do: "hit", n: 4 }, { do: "on", hears: "played", first: 2, then: [{ do: "activate", who: "self" }] }]],
  },
  // 2026-12-13, LN217: the owner's Double Shift, its Couple side "Activate the preceding carriage again."
  double_shift: { name: "Double Shift", rarity: "uncommon", cost: [1, 1], paint: "bone", route: "works", owner: "LN217", played: [[{ do: "activate", who: "rear" }], [{ do: "activate", who: "rear", times: 2 }]], coupled: [[{ do: "activate", who: "ahead" }], [{ do: "activate", who: "ahead", times: 2 }]] },
  // 2026-12-13, LN217: the owner's Coupling Rod, its Couple side "Swap two carriages. Activate both.": the ones either side
  // of it; at an end of the train the two nearest it, so his words hold wherever two others stand (who.ts `swapPair`).
  coupling_rod: {
    name: "Coupling Rod", rarity: "uncommon", cost: [1, 1], paint: "bone", route: "works", owner: "LN217",
    played: [[{ do: "swap", which: "ends", activate: true }], [{ do: "swap", which: "ends", activate: true, again: true }]],
    coupled: [[{ do: "swap", which: "sides", activate: true }], [{ do: "swap", which: "sides", activate: true, again: true }]],
  },
  flywheel: { name: "Flywheel", rarity: "uncommon", cost: [1, 1], paint: "azure", route: "works", played: [[{ do: "hit", n: 4, per: "repeatsTurn", plus: 4 }], [{ do: "hit", n: 6, per: "repeatsTurn", plus: 6 }]], coupled: [[{ do: "hit", n: 5, per: "repeatsSince" }], [{ do: "hit", n: 8, per: "repeatsSince" }]] },
  ratchet: {
    name: "Ratchet", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 6 }, { do: "activate", who: "front" }],
      [{ do: "hit", n: 9 }, { do: "activate", who: "front" }],
    ],
    coupled: [
      [{ do: "on", hears: "repeat", then: [{ do: "hit", n: 5 }] }],
      [{ do: "on", hears: "repeat", then: [{ do: "hit", n: 7 }] }],
    ],
  },
  moove_over: {
    name: "Moove Over", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 7 }, { do: "while", what: "moves", till: "turnEnd" }],
      [{ do: "block", n: 7 }, { do: "while", what: "moves", activate: 1, till: "turnEnd" }],
    ],
    coupled: [
      [{ do: "while", what: "moves", activate: 1 }],
      [{ do: "while", what: "moves", activate: 2 }],
    ],
  },
  // Moove Over has its place in the offers since 24 December 2026.
  switchback: {
    name: "Switchback", rarity: "special", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 7 }, { do: "swap", which: "ends" }],
      [{ do: "block", n: 10 }, { do: "swap", which: "ends" }],
    ],
    coupled: [
      [{ do: "block", n: 2, per: "ownRepeats", plus: 2 }],
      [{ do: "block", n: 3, per: "ownRepeats", plus: 3 }],
    ],
    own: { coupled: "Gain {block.plus} Block, plus {block} for each time it has repeated this turn." },
  },
  governor: {
    name: "Governor", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 1, per: "repeatsTurn", plus: 2 }],
      [{ do: "draw", n: 1, per: "repeatsTurn", plus: 3 }],
    ],
    coupled: [
      [{ do: "on", hears: "repeat", first: 1, then: [{ do: "energy", n: 1 }] }],
      [{ do: "on", hears: "repeat", first: 1, then: [{ do: "energy", n: 1 }, { do: "draw", n: 1 }] }],
    ],
    own: { coupled: ["The first repeat each turn gives you {energy} energy.", "The first repeat each turn gives you {energy} energy and draws you {draw|cards}."] },
  },
  overtime: {
    name: "Overtime", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "activate", who: { first: 2 } }],
      [{ do: "activate", who: { first: 3 } }],
    ],
    coupled: [
      [{ do: "on", hears: "turnEnd", then: [{ do: "activate", who: "ahead" }] }],
      [{ do: "on", hears: "turnEnd", then: [{ do: "activate", who: "ahead", times: 2 }] }],
    ],
    own: { coupled: ["At the end of your turn, {ahead} activates.", "At the end of your turn, {ahead} activates {activate.times|times}."] },
  },
  friction: {
    name: "Friction", rarity: "uncommon", cost: [1, 1], paint: "lemon",
    played: [
      [{ do: "hit", n: 7 }, { do: "heat", n: 3, per: "repeatsTurn" }],
      [{ do: "hit", n: 10 }, { do: "heat", n: 4, per: "repeatsTurn" }],
    ],
    coupled: [
      [{ do: "hit", n: 2 }, { do: "on", hears: "repeat", then: [{ do: "heat", n: 4 }] }],
      [{ do: "hit", n: 3 }, { do: "on", hears: "repeat", then: [{ do: "heat", n: 6 }] }],
    ],
  },
  crankshaft: {
    name: "Crankshaft", rarity: "rare", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 4, doubles: "frontRepeats" }],
      [{ do: "hit", n: 6, doubles: "frontRepeats" }],
    ],
    coupled: [
      [{ do: "hit", n: 2, doubles: "ownRepeats" }],
      [{ do: "hit", n: 4, doubles: "ownRepeats" }],
    ],
    own: { played: "Deal {hit} damage. Double it for each time your front carriage has repeated this turn.", coupled: "Deal {hit} damage. Double it for each time it has repeated this turn." },
  },
  double_header: {
    name: "Double-Header", rarity: "rare", cost: [3, 2], paint: "bone",
    played: [
      [{ do: "activate", who: "all", times: 2 }],
      [{ do: "activate", who: "all", times: 2 }],
    ],
    coupled: [
      [{ do: "activate", who: "allAhead" }],
      [{ do: "activate", who: "allAhead" }],
    ],
  },
  // A train that no longer needs her: the passes come, and the cards don't.
  look_no_hooves: {
    name: "Look, No Hooves", rarity: "rare", cost: [2, 2], paint: "bone",
    played: [
      [{ do: "next", what: "noHand" }, { do: "next", what: "passes", n: 4 }],
      [{ do: "next", what: "noHand" }, { do: "next", what: "passes", n: 6 }],
    ],
    coupled: [
      [{ do: "while", what: "noHand" }, { do: "while", what: "startPasses", n: 3 }],
      [{ do: "while", what: "noHand" }, { do: "while", what: "startPasses", n: 4 }],
    ],
    // 24 December 2026: the order for the card, its "passes" in the word every other card has for a train at work.
    own: {
      played: "Next turn you draw no hand, and your train activates {next#2|word} times.",
      // 24 December 2026, the lead: a Highball brings the hand back, so that each turn asks whether to pay for one.
      coupled: "You draw a hand only after a Highball. As each turn starts, your train activates {startPasses|word} times.",
    },
  },
  perpetual_mootion: {
    name: "Perpetual Mootion", rarity: "rare", cost: [1, 0], paint: "jade",
    played: [
      [{ do: "draw", n: 1, per: "cars" }],
      [{ do: "draw", n: 1, per: "cars" }],
    ],
    coupled: [
      [{ do: "on", hears: "repeat", then: [{ do: "draw", n: 1 }] }],
      [{ do: "on", hears: "repeat", then: [{ do: "draw", n: 1 }] }],
    ],
  },
  // Laying a card is not playing one.
  asleep_at_the_switch: {
    name: "Asleep at the Switch", rarity: "rare", cost: [2, 2], paint: "bone",
    played: [
      [{ do: "on", hears: "turnEnd", uses: 2, till: "fight", then: [{ do: "activate", who: "all" }] }],
      [{ do: "on", hears: "turnEnd", uses: 3, till: "fight", then: [{ do: "activate", who: "all" }] }],
    ],
    coupled: [
      [{ do: "on", hears: "turnEnd", then: [{ do: "if", when: { count: "cardsPlayed" }, then: [], else: [{ do: "activate", who: "all" }] }] }],
      [{ do: "on", hears: "turnEnd", then: [{ do: "if", when: { count: "cardsPlayed", least: 2 }, then: [], else: [{ do: "activate", who: "all" }] }] }],
    ],
    own: {
      played: "For {on.uses|word} turns, every carriage activates as your turn ends.",
      coupled: ["Every carriage activates as your turn ends, unless you've played a card.", "Every carriage activates as your turn ends, unless you've played {if.least|word} cards."],
    },
  },
} satisfies CardRows;
