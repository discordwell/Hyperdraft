// The 10 cards to add to games/last-train/content/cards/bullbar.ts, each with GROW's own sentences above it: compare them
// with the words the card gets from its acts, then leave the comment out of the repository.
// Standing there already, not repeated here, and not to be overwritten (play has moved some of their numbers since GROW):
//   Cowcatcher, Armour Plate, Cow Tipping, Steer Into It.
import type { CardRows } from "../../mechanics/train/cards.ts";

export const BULL_BAR_CARDS = {
  // Play: Gain 5 (7) Block and deal 5 (7) damage.
  // Couple: Gain 2 Block. Deal 2 (3) damage for each carriage that has gained you Block this pass.
  bull_bar: {
    name: "Bull Bar", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "hit", n: 5 }],
      [{ do: "block", n: 7 }, { do: "hit", n: 7 }],
    ],
    coupled: [
      [{ do: "block", n: 2 }, { do: "hit", n: 2, per: "blockCars" }],
      [{ do: "block", n: 2 }, { do: "hit", n: 3, per: "blockCars" }],
    ],
  },
  // Play: Gain 5 (7) Block now and 5 (7) more next turn.
  // Couple: Gain 2 Block; 5 (8) if this is your back carriage.
  buffer_stop: {
    name: "Buffer Stop", rarity: "common", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 5 }, { do: "next", what: "block", n: 5 }],
      [{ do: "block", n: 7 }, { do: "next", what: "block", n: 7 }],
    ],
    coupled: [
      [{ do: "if", when: { count: "atBack" }, then: [{ do: "block", n: 5 }], else: [{ do: "block", n: 2 }] }],
      [{ do: "if", when: { count: "atBack" }, then: [{ do: "block", n: 8 }], else: [{ do: "block", n: 2 }] }],
    ],
    own: { played: "Gain {block} Block now and {next} more next turn." },
  },
  // Play: Lose all your Block and gain 1 (2) Heat for each.
  // Couple: Block you still have as your turn starts becomes Heat [+: 2 for each].
  pressure_cooker: {
    name: "Pressure Cooker", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "spend", what: "block", n: "all" }, { do: "heat", n: 1, per: "took" }],
      [{ do: "spend", what: "block", n: "all" }, { do: "heat", n: 2, per: "took" }],
    ],
    coupled: [
      [{ do: "while", what: "blockToHeat", n: 1 }],
      [{ do: "while", what: "blockToHeat", n: 2 }],
    ],
  },
  // Play: For the rest of this fight, whenever you gain Block, gain 1 (2) more.
  // Couple: Whenever you gain Block, gain 2 (3) more.
  beef_up: {
    name: "Beef Up", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "while", what: "moreBlock", n: 1, till: "fight" }],
      [{ do: "while", what: "moreBlock", n: 2, till: "fight" }],
    ],
    coupled: [
      [{ do: "while", what: "moreBlock", n: 2 }],
      [{ do: "while", what: "moreBlock", n: 3 }],
    ],
  },
  // Play: Gain 7 (10) Block. Until your next turn, a foe takes 4 (7) damage each time it hits.
  // Couple: A foe that climbs aboard a carriage, or hits one, takes 7 (12) damage.
  barbed_wire: {
    name: "Barbed Wire", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 7 }, { do: "on", hears: "foeHits", till: "nextTurn", then: [{ do: "hit", n: 4, to: "heard" }] }],
      [{ do: "block", n: 10 }, { do: "on", hears: "foeHits", till: "nextTurn", then: [{ do: "hit", n: 7, to: "heard" }] }],
    ],
    coupled: [
      [{ do: "on", hears: ["boarded", "struck"], then: [{ do: "hit", n: 7, to: "heard" }] }],
      [{ do: "on", hears: ["boarded", "struck"], then: [{ do: "hit", n: 12, to: "heard" }] }],
    ],
    own: { played: "Gain {block} Block. Until your next turn, a foe takes {hit} damage each time it hits.", coupled: "A foe that climbs aboard a carriage, or hits one, takes {hit} damage." },
  },
  // Play: Gain 3 (4) Block for each carriage on your train.
  // Couple: Gain 1 (2) Block for each carriage on your train that makes Block.
  circle_the_wagons: {
    name: "Circle the Wagons", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 3, per: "cars" }],
      [{ do: "block", n: 4, per: "cars" }],
    ],
    coupled: [
      [{ do: "block", n: 1, per: "wallCars" }],
      [{ do: "block", n: 2, per: "wallCars" }],
    ],
  },
  // Play: Gain 14 (19) Block. Your train makes no pass as your next turn starts.
  // Couple: Gain 6 (9) Block. The carriage behind sits out this pass.
  emergency_brake: {
    name: "Emergency Brake", rarity: "uncommon", cost: [1, 1], paint: "bone",
    played: [
      [{ do: "block", n: 14 }, { do: "next", what: "noPass" }],
      [{ do: "block", n: 19 }, { do: "next", what: "noPass" }],
    ],
    coupled: [
      [{ do: "block", n: 6 }, { do: "sitOut", who: "behind" }],
      [{ do: "block", n: 9 }, { do: "sitOut", who: "behind" }],
    ],
  },
  // Play: Double (Triple) your Block, and keep it next turn.
  // Couple: You keep your Block between turns [+: Gain 4 Block].
  iron_hide: {
    name: "Iron Hide", rarity: "rare", cost: [2, 2], paint: "bone",
    played: [
      [{ do: "multiply", what: "block", by: 2 }, { do: "while", what: "keepBlock", till: "nextTurn" }],
      [{ do: "multiply", what: "block", by: 3 }, { do: "while", what: "keepBlock", till: "nextTurn" }],
    ],
    coupled: [
      [{ do: "while", what: "keepBlock" }],
      [{ do: "while", what: "keepBlock" }, { do: "block", n: 4 }],
    ],
  },
  // Play: Until your next turn, foes' hits deal nothing to you or your train [+: Draw 2 cards].
  // Couple: When a hit would get past your Block, this carriage is destroyed and the hit deals nothing [+: Neither does any other hit until your next turn].
  holy_cow: {
    name: "Holy Cow", rarity: "rare", cost: [3, 3], paint: "bone",
    played: [
      [{ do: "while", what: "noHits", till: "nextTurn" }],
      [{ do: "while", what: "noHits", till: "nextTurn" }, { do: "draw", n: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "saves" }],
      [{ do: "while", what: "saves", rest: true }],
    ],
  },
  // Play: Deal 1 damage for every 2 health you have.
  // Couple: Foes that name a carriage name this one. It isn't destroyed until it has taken 30 (50).
  cowlossus: {
    name: "Cowlossus", rarity: "rare", cost: [3, 2], paint: "bone",
    played: [
      [{ do: "hit", n: 1, per: "health", every: 2 }],
      [{ do: "hit", n: 1, per: "health", every: 2 }],
    ],
    coupled: [
      [{ do: "while", what: "decoy" }, { do: "while", what: "holds", n: 30 }],
      [{ do: "while", what: "decoy" }, { do: "while", what: "holds", n: 50 }],
    ],
  },
} satisfies CardRows;
