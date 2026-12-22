// Dining Car: cards drawn, held and played (content/cards/dining.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { DINING_CARDS } from "../../content/cards/dining.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";

describe("the Dining Car's cards", () => {
  theCards(DINING_CARDS, {
    mail_car: { says: "Play: Draw # cards. Couple: Draw a card.", plus: "Play: Draw # cards. Couple: Draw # cards." },
    salvage_crew: {
      says: "Play: Draw a card, and one more for each carriage that dealt damage in the last pass. Couple: Whenever a carriage deals damage, draw a card.",
      plus: "Play: Draw # cards, and one more for each carriage that dealt damage in the last pass. Couple: Whenever a carriage deals damage, draw a card and gain # Block.",
      grows: [SCALE_COUNTS.hits],
    },
    dining_car: {
      says: "Play: Draw a card. Gain # energy for every # cards you've drawn this turn. Couple: Whenever you draw your third card this turn, gain # energy.",
      plus: "Play: Draw # cards. Gain # energy for every # cards you've drawn this turn. Couple: Whenever you draw your third or ninth card this turn, gain # energy.",
      grows: [SCALE_COUNTS.drawn],
    },
    whistle_stop: { says: "Play: Deal # damage for each card drawn this turn past your hand. Couple: Deal # damage for each card drawn this turn past your hand.", grows: [SCALE_COUNTS.drawnPast] },
    kitchen_car: { says: "Play: Deal # damage for each card you've played this turn. Couple: Whenever you play a card, deal # damage.", grows: [SCALE_COUNTS.cardsPlayed] },
  });
});
