// Works: carriages that activate again (content/cards/works.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { WORKS_CARDS } from "../../content/cards/works.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";

describe("the Works' cards", () => {
  theCards(WORKS_CARDS, {
    trip_hammer: {
      says: "Play: Deal # damage, twice if a carriage has repeated this turn. Couple: Deal # damage. The first card you play each turn activates this carriage again.",
      plus: "Play: Deal # damage, twice if a carriage has repeated this turn. Couple: Deal # damage. The first card you play each turn activates this carriage again, and so does the second.",
      grows: [SCALE_COUNTS.cardsPlayed],
    },
    double_shift: {
      says: "Play: Activate your back carriage. Couple: Activate the preceding carriage again.",
      plus: "Play: Activate your back carriage twice. Couple: Activate the preceding carriage twice more.",
    },
    coupling_rod: {
      says: "Play: Swap your front and back carriages and activate both. Couple: Swap two carriages. Activate both.",
      plus: "Play: Swap your front and back carriages and activate both, then the front one again. Couple: Swap two carriages. Activate both, then the one nearer the front again.",
    },
    flywheel: { says: "Play: Deal # damage, and # more for each repeat this turn. Couple: Deal # damage for each repeat this turn.", grows: [SCALE_COUNTS.repeats] },
  });
});
