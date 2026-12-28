// Nobody goes off the air, for measuring: every boss makes each of his moves however much a turn frightens him, as before
// 2026-12-28 (mechanics/cage/off-air.ts). It is what the great turns' reward is read against.

import type { VariantFile } from "../../../packages/core/src/index.ts";

export const AIR_OFF_FILE: VariantFile = {
  title: "Nobody goes off the air",
  about: "No boss's name goes dark, so a great turn takes no move of his.",
  measure: true,
  sets: { "tuning.mech.cage.offAir": 0 },
};
