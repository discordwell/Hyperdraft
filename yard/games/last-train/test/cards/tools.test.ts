// Tools: the cards any train can use (content/cards/tools.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { TOOLS_CARDS } from "../../content/cards/tools.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";

describe("the tools", () => {
  theCards(TOOLS_CARDS, {
    rivet_gun: {
      says: "Play: Deal # damage, and again for each card you've laid this turn. Couple: Deal # damage. Whenever you couple another card, this carriage activates again.",
      grows: [SCALE_COUNTS.laid],
    },
    semaphore: { says: "Play: Flag a foe for # turns. Couple for #: Flag the foe your train aims at for # turn.", plus: "Play: Flag a foe for # turns. Couple for #: Flag every foe for # turn." },
  });
});
