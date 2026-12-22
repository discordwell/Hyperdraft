// Ash: Highballs, and the Cinders they throw (content/cards/ash.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { ASH_CARDS } from "../../content/cards/ash.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";

describe("the Ash cards", () => {
  theCards(ASH_CARDS, {
    clinkers_rake: { says: "Play: Burn a Cinder in your hand to deal # damage and draw a card; without one, deal # damage. Couple for #: Burn a Cinder in your hand to deal # damage and draw a card." },
    ash_blanket: { says: "Play: Gain # Block, and # more for each Cinder in your hand. Couple: Gain # Block. Whenever a Cinder burns, gain # Block.", grows: [SCALE_COUNTS.cinders] },
    open_her_up: {
      says: "Play: Highball now. Couple: Activate the next carriage and throw # Cinder onto your next draw.",
      plus: "Play: Highball now. It throws no Cinders. Couple: Activate the next carriage twice and throw # Cinder onto your next draw.",
    },
    ash_hopper: {
      says: "Play: Burn every Cinder in your hand. Deal # damage for each; without one, deal #. Couple: Burn every Cinder in your hand. Deal # damage for each.",
      grows: [SCALE_COUNTS.cinders],
    },
    spark_shower: {
      says: "Play: Burn every Cinder in your hand. Deal # damage to every foe for each; without one, deal #. Couple: Burn a Cinder in your hand to deal # damage to every foe.",
      grows: [SCALE_COUNTS.cinders],
    },
    blowdown: {
      says: "Play: Throw # Cinders onto your next draw and gain # energy. Couple for #: Throw # Cinder onto your next draw and gain # energy.",
      plus: "Play: Throw # Cinders onto your next draw and gain # energy. Couple for #: Throw # Cinder onto your next draw, gain # energy and draw a card.",
    },
  });
});
