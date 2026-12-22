// Herd: cows aboard (content/cards/herd.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { HERD_CARDS } from "../../content/cards/herd.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";

describe("the Herd's cards", () => {
  theCards(HERD_CARDS, {
    cowhand: {
      says: "Play: Deal # damage. Put a cow aboard your front carriage. Couple: Deal # damage. Then a cow climbs aboard this carriage.",
      plus: "Play: Deal # damage. Put # cows aboard your front carriage. Couple: Deal # damage. Then # cows climb aboard this carriage.",
      grows: [SCALE_COUNTS.cows],
    },
    buckshot: { says: "Play: Deal # damage five times. Couple: Deal # damage three times.", plus: "Play: Deal # damage seven times. Couple: Deal # damage four times." },
  });
});
