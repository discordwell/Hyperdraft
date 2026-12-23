// Past the hand: fork dining-car (bible/forks.json), kept open by T5 r1 as a named variant. A coupled Dining Car pays its
// energy on the third card drawn in a turn past the opening hand, not on the opening hand's third card.
//
// Why it is open: the forks' job could not read it (its drafter took Dining Car 0 of 11 times on both arms), and in play
// the owner's wording, coupled, is 1 energy every turn; players took it at first sight, and the census and the strength
// measure rate it the best jade card.
//
// What settles it (forks.json `settled.settles`): the job again on both arms with a measuring player that takes train
// cards: Dining Car's pick share and payback turn against Mail Car, Salvage Crew and Pressure Valve.

import type { VariantFile } from "../../../packages/core/src/index.ts";

export const PAST_HAND_FILE: VariantFile = {
  title: "Dining Car Counts Extra Draws",
  about: "A coupled Dining Car gives its energy on the third card you draw past your hand in a turn.",
  sets: {
    "cards.dining_car.mech.train.coupled.0.0.hears": "drawnPast",
    "cards.dining_car.mech.train.coupled.1.0.hears": "drawnPast",
  },
};
