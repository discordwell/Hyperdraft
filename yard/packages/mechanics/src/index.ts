// @yard/mechanics: the case's goals, which every game on the chassis uses, and the first game's two modules behind
// core's mechanic contract (mechanic.ts): the case track's spend (`case`, defining) and drinking (`drink`, risk), plus
// their operations. `rules` is the full rule set a noir Game uses; the type checker fails it if any operation lacks
// a module.

import type { Rules } from "@yard/core";
import { coreOps } from "@yard/core";
import { caseGoals, caseModule, caseOps } from "./case/index.ts";
import { drinkModule, drinkOps } from "./drink/index.ts";

export const rules: Rules = {
  ops: { ...coreOps, ...caseOps, ...drinkOps },
  goals: caseGoals,
  mechanics: { defining: caseModule, risk: drinkModule },
};

export { caseGoals, caseModule, drinkModule };
export type { EventAt, EventChoice, EventCost, EventDef, EventGain, EventHub } from "./events/index.ts";
export { costWords, eventAt, eventFaults, eventHub, gainWords } from "./events/index.ts";
export type { CaseRoom, CaseRules, RuleSign } from "./case/rooms/rule.ts";
export type { CaseView } from "./case/index.ts";
export { endTurnSpend, hasOpenOptional, spendOptions, spendSets, spendableCards } from "./case/index.ts";
