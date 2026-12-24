// The run that takes nothing, for measuring: no card, fitting, rider's help or bill of sale is given anywhere, so what is
// played is the ten starters and the lever to the end. It is what the kinds of deck (cores.ts) are read against, and it
// should lose. Carriages, stations, money and what the shop does to a deck are the game's.

import type { VariantFile } from "../../../packages/core/src/index.ts";

export const TAKES_NOTHING_FILE: VariantFile = {
  title: "Takes nothing",
  about: "No card, fitting, rider or bill of sale is given.",
  measure: true,
  sets: {
    "economy.offerSize": 0,
    "economy.eliteRelicOffer": 0,
    "economy.fence.cards": 0,
    "economy.fence.attacks": 0,
    "economy.fence.relics": 0,
    "tuning.mech.train.gives": false,
  },
};
