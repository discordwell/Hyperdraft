// The 8 cards to add to games/last-train/content/cards/works.ts, each with GROW's own sentences above it: compare them
// with the words the card gets from its acts, then leave the comment out of the repository.
// Standing there already, not repeated here, and not to be overwritten (play has moved some of their numbers since GROW):
//   Trip Hammer, Double Shift, Coupling Rod, Flywheel.
import type { CardRows } from "../../mechanics/train/cards.ts";

export const WORKS_CARDS = {
  // Play: Deal 6 (9) damage. Your front carriage activates.
  // Couple: Whenever a carriage repeats, deal 2 (3) damage.
  ratchet: {
    name: "Ratchet", rarity: "common", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 6 }, { do: "activate", who: "front" }],
      [{ do: "hit", n: 9 }, { do: "activate", who: "front" }],
    ],
    coupled: [
      [{ do: "on", hears: "repeat", then: [{ do: "hit", n: 2 }] }],
      [{ do: "on", hears: "repeat", then: [{ do: "hit", n: 3 }] }],
    ],
  },
  // Play: Gain 7 (10) Block. Swap your front and back carriages.
  // Couple: Gain 2 (3) Block, and 2 (3) more each time it repeats this turn.
  switchback: {
    name: "Switchback", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 7 }, { do: "swap", which: "ends" }],
      [{ do: "block", n: 10 }, { do: "swap", which: "ends" }],
    ],
    coupled: [
      [{ do: "block", n: 2, per: "ownRepeats", plus: 2 }],
      [{ do: "block", n: 3, per: "ownRepeats", plus: 3 }],
    ],
    own: { coupled: "Gain {block.plus} Block, and {block} more each time it repeats this turn." },
  },
  // Play: Draw a card (2 cards), and one more for each repeat this turn.
  // Couple: The first repeat each turn gives you 1 energy [+: and a card].
  governor: {
    name: "Governor", rarity: "uncommon", cost: [1, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 1, per: "repeatsTurn", plus: 1 }],
      [{ do: "draw", n: 1, per: "repeatsTurn", plus: 2 }],
    ],
    coupled: [
      [{ do: "on", hears: "repeat", first: 1, then: [{ do: "energy", n: 1 }] }],
      [{ do: "on", hears: "repeat", first: 1, then: [{ do: "energy", n: 1 }, { do: "draw", n: 1 }] }],
    ],
    own: { coupled: ["The first repeat each turn gives you {energy} energy.", "The first repeat each turn gives you {energy} energy and {draw|cards}."] },
  },
  // Play: Your front two (three) carriages activate.
  // Couple: At the end of your turn, the carriage ahead activates [+: twice].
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
  // Play: Gain 2 (3) Heat, and 2 (3) more for each repeat this turn.
  // Couple: Whenever a carriage repeats, generate 1 (2) Heat for each time it has activated this turn.
  friction: {
    name: "Friction", rarity: "uncommon", cost: [1, 1], paint: "lemon",
    played: [
      [{ do: "heat", n: 2, per: "repeatsTurn", plus: 2 }],
      [{ do: "heat", n: 3, per: "repeatsTurn", plus: 3 }],
    ],
    coupled: [
      [{ do: "on", hears: "repeat", then: [{ do: "heat", n: 1, per: "itsFires" }] }],
      [{ do: "on", hears: "repeat", then: [{ do: "heat", n: 2, per: "itsFires" }] }],
    ],
  },
  // Play: Deal 4 (6) damage. It doubles for each time your front carriage has repeated this turn.
  // Couple: Deal 3 (5) damage. Each time it repeats this turn, the damage doubles.
  crankshaft: {
    name: "Crankshaft", rarity: "rare", cost: [1, 1], paint: "azure",
    played: [
      [{ do: "hit", n: 4, doubles: "frontRepeats" }],
      [{ do: "hit", n: 6, doubles: "frontRepeats" }],
    ],
    coupled: [
      [{ do: "hit", n: 3, doubles: "ownRepeats" }],
      [{ do: "hit", n: 5, doubles: "ownRepeats" }],
    ],
    own: { coupled: "Deal {hit} damage. Each time it repeats this turn, the damage doubles." },
  },
  // Play: Every carriage on your train activates.
  // Couple: Every carriage ahead of it activates again.
  double_header: {
    name: "Double-Header", rarity: "rare", cost: [3, 2], paint: "bone",
    played: [
      [{ do: "activate", who: "all" }],
      [{ do: "activate", who: "all" }],
    ],
    coupled: [
      [{ do: "activate", who: "allAhead" }],
      [{ do: "activate", who: "allAhead" }],
    ],
  },
  // Play: Draw a card for each carriage on your train.
  // Couple: Whenever a carriage repeats, draw a card.
  perpetual_mootion: {
    name: "Perpetual Mootion", rarity: "rare", cost: [2, 1], paint: "jade",
    played: [
      [{ do: "draw", n: 1, per: "cars" }],
      [{ do: "draw", n: 1, per: "cars" }],
    ],
    coupled: [
      [{ do: "on", hears: "repeat", then: [{ do: "draw", n: 1 }] }],
      [{ do: "on", hears: "repeat", then: [{ do: "draw", n: 1 }] }],
    ],
  },
} satisfies CardRows;
