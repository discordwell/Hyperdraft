// @yard/mechanics: the case's goals, which every game on the chassis uses, and the first game's two modules behind
// core's mechanic contract (mechanic.ts): the case track's spend (`case`, defining) and drinking (`drink`, risk), plus
// their operations. `rules` is the full rule set a noir Game uses; the type checker fails it if any operation lacks
// a module.

import type { Rules } from "@yard/core";
import { caseGoals, caseModule } from "./case/index.ts";
import { chassis } from "./chassis.ts";
import { drinkModule } from "./drink/index.ts";

export const rules: Rules = {
  ...chassis,
  mechanics: { defining: caseModule, risk: drinkModule },
};

export { caseGoals, caseModule, drinkModule };
export type { EventAt, EventChoice, EventCost, EventDef, EventGain, EventHub, EventOwn } from "./events/index.ts";
export { costWords, eventAt, eventFaults, eventHub, gainWords } from "./events/index.ts";
export { roomAt, wholeRule } from "./case/rooms/rule.ts";
export type { CaseRoom, CaseRules, RuleSign } from "./case/rooms/rule.ts";
export type { CaseView } from "./case/index.ts";
export type { Strikes } from "./case/rooms/strikes.ts";
export { endTurnSpend, FIRST, hasOpenOptional, spendOptions, spendSets, spendableCards, wildSaid } from "./case/index.ts";
