// Bull Bar: Block, and what it does when they hit it (content/cards/bullbar.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { BULL_BAR_CARDS } from "../../content/cards/bullbar.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";

describe("the Bull Bar's cards", () => {
  theCards(BULL_BAR_CARDS, {
    cowcatcher: {
      says: "Play: Gain # Block. Couple: Gain # Block. Whenever your Block stops a hit completely, a cow climbs aboard this carriage.",
      plus: "Play: Gain # Block. Couple: Gain # Block. Whenever your Block stops a hit completely, # cows climb aboard this carriage.",
      grows: [SCALE_COUNTS.cows],
    },
    armour_plate: { says: "Play: Gain # Block, and # more for each carriage a foe is going for. Couple: Gain # Block, and # more for each carriage a foe is going for.", grows: [SCALE_COUNTS.named] },
    cow_tipping: {
      says: "Play: Deal damage equal to your Block. Couple: Deal damage equal to half of your Block.",
      plus: "Play: Deal damage equal to one and a half times your Block. Couple: Deal damage equal to your Block.",
      grows: [SCALE_COUNTS.block],
    },
    ram: { says: "Play: Lose all your Block. Deal # damage for each. Couple: Lose half your Block. Deal # damage for each.", grows: [SCALE_COUNTS.block] },
  });
});
