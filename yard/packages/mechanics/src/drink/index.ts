// Drinking's slot of the engine (core rules.ts DrinkRules).

import type { DrinkRules } from "@yard/core";
import { canPlayDrink, drunkTurnStart } from "./drunk.ts";

export const drinkRules: DrinkRules = {
  canPlay: canPlayDrink,
  turnStart: drunkTurnStart,
};

export { drinkOps } from "./ops/index.ts";
export * from "./drunk.ts";
