// Each foe is worth more the longer it has stood, in the fight it stands in. What a win leaves is all that a fight with one foe
// gives back: without it, a test player won none of forty runs (2026-12-23). Its rules, the Flame foes start with and who has
// it after, are mechanics/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { relicId } from "../../../packages/core/src/index.ts";
import { CARRIED, THEIRS } from "../mechanics/deals.ts";

export const STOLEN_LIGHT: DealFile = {
  name: "Stolen Light",
  face: `Every foe starts with ${THEIRS} more Flame, except at a beacon. When one falls, you gain all its Flame. Win, and you carry ${CARRIED} Flame into your next fight.`,
  sets: {},
  // The relic that says the same.
  leaves: [relicId("moth_snuffer")],
};
