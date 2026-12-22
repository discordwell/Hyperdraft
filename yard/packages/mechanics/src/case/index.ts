// The case's goals (core Rules.goals), which every game on the chassis uses, and the case track's spend, the first
// game's defining module (module.ts).

import type { CaseGoals } from "@yard/core";
import { initCase } from "./progress.ts";
import { settle } from "./steps.ts";
import { describeGoal, describeStep } from "./text.ts";

export const caseGoals: CaseGoals = {
  init: initCase,
  settle,
  describeStep,
  describeGoal,
};

export { caseOps } from "./ops/index.ts";
export * from "./module.ts";
export * from "./progress.ts";
export * from "./place.ts";
export * from "./spend.ts";
export * from "./steps.ts";
export * from "./rival.ts";
export * from "./text.ts";
export type { CaseRoom } from "./rooms/rule.ts";
