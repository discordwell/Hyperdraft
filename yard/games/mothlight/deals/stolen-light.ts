// Each foe is worth more the longer it has stood, and which is left for last is a choice. What the last one leaves is all that a
// fight with one foe gives back: without it, a test player won none of forty runs (2026-12-23). Its rules, the Flame foes start
// with and who has it after, are mechanics/deals.ts.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { THEIRS } from "../mechanics/deals.ts";

export const STOLEN_LIGHT: DealFile = {
  name: "Stolen Light",
  face: `Every foe starts with ${THEIRS} more Flame, except at a beacon. When one falls, you gain all its Flame. You carry the last one's into your next fight.`,
  sets: {},
};
