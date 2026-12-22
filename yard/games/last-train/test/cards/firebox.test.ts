// Firebox: Heat made, held and spent (content/cards/firebox.ts). Each card's two sides as they read, with # for every number.

import { describe } from "vitest";
import { FIREBOX_CARDS } from "../../content/cards/firebox.ts";
import { SCALE_COUNTS } from "../../mechanics/types.ts";
import { theCards } from "../helpers/cards.ts";

describe("the Firebox's cards", () => {
  theCards(FIREBOX_CARDS, {
    coal_shovel: { says: "Play: Gain # Heat. Couple: Generate # Heat." },
    steam_hammer: { says: "Play: Deal # damage, and # more for each Heat you spend, up to #. Couple: Spend # Heat to deal # damage.", grows: [SCALE_COUNTS.heat] },
    bellows: {
      says: "Play: Gain # Heat, and as much as your train made in the last pass. Couple: Generate # Heat, and # more if the carriage ahead made Heat this pass.",
      plus: "Play: Gain # Heat, and twice as much as your train made in the last pass. Couple: Generate # Heat, and # more if the carriage ahead made Heat this pass.",
      grows: [SCALE_COUNTS.heatAhead, SCALE_COUNTS.heatMade],
    },
    hot_box: { says: "Play: Gain # Heat and # Block. Couple: Generate # Heat. Gain # Block for each carriage that has made Heat this pass.", grows: [SCALE_COUNTS.heatMade] },
    scalding_jet: { says: "Play: Spend # Heat to deal # damage to every foe; without it, deal #. Couple: Spend # Heat to deal # damage to every foe." },
    pressure_valve: { says: "Play: Spend # Heat to draw # cards and gain # energy. Couple for #: Spend # Heat to draw a card and gain # energy." },
    well_done: {
      says: "Play: Deal # damage. If it fells the foe, gain # energy and draw a card. Couple: If you have # Heat or more, spend it all and deal # damage for each.",
      grows: [SCALE_COUNTS.heat],
    },
    firebox_blast: { says: "Play: Spend all your Heat. Deal # damage for each. Couple: Spend half your Heat. Deal # damage for each.", grows: [SCALE_COUNTS.heat] },
    stokers_pride: {
      says: "Play: Every carriage that made Heat in the last pass activates. Couple: Your carriages generate twice as much Heat.",
      plus: "Play: Every carriage that made Heat in the last pass activates twice. Couple: Your carriages generate three times as much Heat.",
    },
    runaway_boiler: {
      says: "Play or couple: Double your Heat. Take # damage for every # Heat remaining at end of turn.",
      plus: "Play or couple: Triple your Heat. Take # damage for every # Heat remaining at end of turn.",
      grows: [SCALE_COUNTS.heat],
    },
  });
});
