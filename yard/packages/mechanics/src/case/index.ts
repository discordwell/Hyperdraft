// The case track's slot of the engine (core rules.ts CaseTrack).

import type { CaseTrack } from "@yard/core";
import { initCase } from "./progress.ts";
import { spendLimit, endTurnSpend } from "./spend.ts";
import { settle, afterEnemyTurn } from "./steps.ts";
import { describeGoal, describeStep } from "./text.ts";

export const caseTrack: CaseTrack = {
  init: initCase,
  spendLimit,
  hasOpenOptional: (es) => es.enc.progress.optional !== null && !es.enc.progress.optional.filled,
  endTurnSpend,
  afterEnemyTurn,
  settle,
  describeStep,
  describeGoal,
};

export { caseOps } from "./ops/index.ts";
export * from "./progress.ts";
export * from "./place.ts";
export * from "./spend.ts";
export * from "./steps.ts";
export * from "./rival.ts";
export * from "./text.ts";
