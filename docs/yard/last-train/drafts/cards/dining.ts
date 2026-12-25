// The 13 cards to add to games/last-train/content/cards/dining.ts, each with GROW's own sentences above it: compare them
// with the words the card gets from its acts, then leave the comment out of the repository.
// Standing there already, not repeated here, and not to be overwritten (play has moved some of their numbers since GROW):
//   Mail Car, Salvage Crew, Dining Car, Whistle Stop, Kitchen Car.
import type { CardRows } from "../../mechanics/train/cards.ts";

export const DINING_CARDS = {
  // Play: Deal 8 (11) damage and draw a card.
  // Couple: Deal 3 damage; 9 (13) if you've drawn past your hand this turn.
  milk_run: {
    name: "Milk Run", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 8 }, { do: "draw", n: 1 }],
      [{ do: "hit", n: 11 }, { do: "draw", n: 1 }],
    ],
    coupled: [
      [{ do: "if", when: { count: "drawnPast" }, then: [{ do: "hit", n: 9 }], else: [{ do: "hit", n: 3 }] }],
      [{ do: "if", when: { count: "drawnPast" }, then: [{ do: "hit", n: 13 }], else: [{ do: "hit", n: 3 }] }],
    ],
  },
  // Play: Gain 5 (8) Block. The next card you play this turn costs 1 less.
  // Couple: Every third (second) card you play in a turn, gain 8 Block.
  graze: {
    name: "Graze", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "while", what: "cheaper", n: 1, till: "turnEnd", uses: 1 }],
      [{ do: "block", n: 8 }, { do: "while", what: "cheaper", n: 1, till: "turnEnd", uses: 1 }],
    ],
    coupled: [
      [{ do: "on", hears: "played", every: 3, then: [{ do: "block", n: 8 }] }],
      [{ do: "on", hears: "played", every: 2, then: [{ do: "block", n: 8 }] }],
    ],
  },
  // Play: Draw 2 cards and gain 3 (6) Heat.
  // Couple: Whenever you draw a card past your hand, generate 1 (2) Heat.
  hot_lunch: {
    name: "Hot Lunch", rarity: "common", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 2 }, { do: "heat", n: 3 }],
      [{ do: "draw", n: 2 }, { do: "heat", n: 6 }],
    ],
    coupled: [
      [{ do: "on", hears: "drawnPast", then: [{ do: "heat", n: 1 }] }],
      [{ do: "on", hears: "drawnPast", then: [{ do: "heat", n: 2 }] }],
    ],
  },
  // Play: Draw a card now and 3 (4) more next turn.
  // Couple: At the end of your turn, each energy you have left draws you a card (2 cards) next turn.
  chew_the_cud: {
    name: "Chew the Cud", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 1 }, { do: "next", what: "draw", n: 3 }],
      [{ do: "draw", n: 1 }, { do: "next", what: "draw", n: 4 }],
    ],
    coupled: [
      [{ do: "on", hears: "turnEnd", then: [{ do: "next", what: "draw", n: 1, per: "energy" }] }],
      [{ do: "on", hears: "turnEnd", then: [{ do: "next", what: "draw", n: 2, per: "energy" }] }],
    ],
    own: { played: "Draw {draw|cards} now and {next} more next turn.", coupled: "At the end of your turn, each energy you have left draws you {next|cards} next turn." },
  },
  // Play: Deal 3 (4) damage for each other card in your hand.
  // Couple: Deal 1 (2) damage for each card in your hand.
  ticket_punch: {
    name: "Ticket Punch", rarity: "uncommon", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 3, per: "hand" }],
      [{ do: "hit", n: 4, per: "hand" }],
    ],
    coupled: [
      [{ do: "hit", n: 1, per: "hand" }],
      [{ do: "hit", n: 2, per: "hand" }],
    ],
  },
  // Play: Gain 2 (3) energy. Lose 4 health.
  // Couple: You can play cards you can't pay for. Lose 3 (2) health for each energy you're short.
  dine_and_dash: {
    name: "Dine and Dash", rarity: "uncommon", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "energy", n: 2 }, { do: "loseHealth", n: 4 }],
      [{ do: "energy", n: 3 }, { do: "loseHealth", n: 4 }],
    ],
    coupled: [
      [{ do: "while", what: "oweHealth", n: 3 }],
      [{ do: "while", what: "oweHealth", n: 2 }],
    ],
  },
  // Play: Draw until you hold 6 (8) cards.
  // Couple: Whenever you draw a card past your hand, gain 3 (4) Block.
  porter: {
    name: "Porter", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "drawTo", n: 6 }],
      [{ do: "drawTo", n: 8 }],
    ],
    coupled: [
      [{ do: "on", hears: "drawnPast", then: [{ do: "block", n: 3 }] }],
      [{ do: "on", hears: "drawnPast", then: [{ do: "block", n: 4 }] }],
    ],
  },
  // Play: Discard your hand. Draw that many cards and 2 (4) more.
  // Couple: If you hold a Cinder, discard it and draw a card (2 cards).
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
  // Play: The next card you play this turn that costs energy comes back to your hand [+: and costs 1 less].
  // Couple: Your next turn starts with the last card (two cards) you played back in your hand.
  return_ticket: {
    name: "Return Ticket", rarity: "uncommon", cost: [0, 0], paint: "jade",
    played: [
      [{ do: "while", what: "comesBack", n: 0, till: "turnEnd", uses: 1 }],
      [{ do: "while", what: "comesBack", n: 1, till: "turnEnd", uses: 1 }],
    ],
    coupled: [
      [{ do: "while", what: "handBack", n: 1 }],
      [{ do: "while", what: "handBack", n: 2 }],
    ],
  },
  // Play: Draw 4 (6) cards. Laying a card costs nothing for the rest of this turn.
  // Couple: Whenever you couple a card, draw a card (2 cards).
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
  // Play: Draw 3 cards. You keep your hand at the end of this turn.
  // Couple: You keep your hand at the end of each turn.
  baggage_car: {
    name: "Baggage Car", rarity: "rare", cost: [2, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 3 }, { do: "while", what: "keepHand", till: "turnEnd" }],
      [{ do: "draw", n: 3 }, { do: "while", what: "keepHand", till: "turnEnd" }],
    ],
    coupled: [
      [{ do: "while", what: "keepHand" }],
      [{ do: "while", what: "keepHand" }],
    ],
  },
  // Play: Gain 2 (3) energy.
  // Couple: Whenever you shuffle your deck, gain 2 (3) energy.
  gravy_train: {
    name: "Gravy Train", rarity: "rare", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "energy", n: 2 }],
      [{ do: "energy", n: 3 }],
    ],
    coupled: [
      [{ do: "on", hears: "shuffled", then: [{ do: "energy", n: 2 }] }],
      [{ do: "on", hears: "shuffled", then: [{ do: "energy", n: 3 }] }],
    ],
  },
  // Play: Shuffle your discard pile into your draw pile. Draw 3 (5) cards.
  // Couple: Whenever you shuffle your deck, every other carriage activates [+: twice].
  round_trip: {
    name: "Round Trip", rarity: "rare", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "shuffle" }, { do: "draw", n: 3 }],
      [{ do: "shuffle" }, { do: "draw", n: 5 }],
    ],
    coupled: [
      [{ do: "on", hears: "shuffled", then: [{ do: "activate", who: "others" }] }],
      [{ do: "on", hears: "shuffled", then: [{ do: "activate", who: "others", times: 2 }] }],
    ],
    own: { coupled: ["Whenever you shuffle your deck, every other carriage activates.", "Whenever you shuffle your deck, every other carriage activates {activate.times|times}."] },
  },
} satisfies CardRows;
