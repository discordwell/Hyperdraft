// Riders' carriages: whoever comes aboard brings a carriage of their own, and it does something for the card that is coupled on
// it (content/riders.ts `Carriage`). That is most of their help: what stays beside it is the row's `keeps`.
//
// It is built beside the game and not decided. As decided, a rider brings a plain carriage and her help is the run's.

import type { VariantFile } from "../../../packages/core/src/index.ts";

export const RIDERS_CARRIAGES_FILE: VariantFile = {
  title: "Riders' carriages",
  about: "Whoever you pick up brings a carriage of their own, and it does something for the card you couple on it.",
  sets: { "tuning.mech.train.ridersCarriages": true },
};
