// The four rules for where a Highball's Cinders go, for measuring them against each other (mechanics/types.ts
// `AshTuning`). `ash-pan-2` is the game's own, so it sets nothing. Three of them go once the count
// has settled it, and the switches only they use with them.
//
// Where no pan keeps Cinders, the two cards that count them and burn none have the numbers made for the few a hand holds.

import type { VariantFile } from "../../../packages/core/src/index.ts";

const FOR_A_HAND = {
  "cards.ash_blanket.mech.train.played.0.0.n": 5,
  "cards.ash_blanket.mech.train.played.1.0.n": 7,
  "cards.hot_hooves.mech.train.played.0.0.n": 6,
  "cards.hot_hooves.mech.train.played.1.0.n": 9,
  "cards.hot_hooves.mech.train.played.1.0.plus": 4,
};

const arm = (title: string, about: string, sets: VariantFile["sets"]): VariantFile => ({ title, about, measure: true, sets });

/** Each by its variant's name. */
export const ASH_ARMS: Readonly<Record<string, VariantFile>> = {
  "ash-top": arm("Cinders on top", "Cinders land on top of the draw pile as the next turn starts.", { "tuning.mech.ash.lands": "top", ...FOR_A_HAND }),
  "ash-pan-2": arm("Ash pan, one for two", "Cinders drop into the ash pan and come back with a shuffle, one for every two carriages.", {}),
  "ash-pan-1": arm("Ash pan, one for one", "The same, one for every carriage.", { "tuning.mech.ash.per": 1 }),
  "ash-burn": arm("Cinders that stay", "Cinders go to the discard pile and stay for the fight; each burns her every turn it is held.", { "tuning.mech.ash.lands": "discard", "tuning.mech.ash.cinders": "stay", ...FOR_A_HAND }),
};
