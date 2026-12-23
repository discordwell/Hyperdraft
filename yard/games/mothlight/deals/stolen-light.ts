// Each foe is worth more the longer it has stood. Its rules, the Flame foes start with and who has it after, are mechanics/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { THEIRS } from "../mechanics/deals.ts";

export const STOLEN_LIGHT: DealFile = {
  name: "Stolen Light",
  face: `Every foe starts with ${THEIRS} more Flame. When one falls, you gain all the Flame it has.`,
  sets: {},
};
