// The case's goals as core asks for them (core Rules.goals).

import type { CaseGoals } from "@yard/core";
import { layGiven } from "./given.ts";
import { initCase } from "./progress.ts";
import { renew } from "./lays.ts";
import { settle } from "./steps.ts";
import { describeGoal, describeStep } from "./text.ts";

export const caseGoals: CaseGoals = {
  init: initCase,
  settle,
  renew,
  layWaiting: layGiven,
  describeStep,
  describeGoal,
};
