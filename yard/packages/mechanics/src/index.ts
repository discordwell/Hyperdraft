// @yard/mechanics: the case track and drinking, plugged into core through the
// CaseTrack and DrinkRules slots, plus their operations. `rules` is the full
// rule set a noir Game uses; the type checker fails it if any operation lacks
// a module.

import type { Rules } from "@yard/core";
import { coreOps } from "@yard/core";
import { caseTrack, caseOps } from "./case/index.ts";
import { drinkRules, drinkOps } from "./drink/index.ts";

export const rules: Rules = {
  ops: { ...coreOps, ...caseOps, ...drinkOps },
  caseTrack,
  drink: drinkRules,
};

export * as caseTrackModule from "./case/index.ts";
export * as drinkModule from "./drink/index.ts";
