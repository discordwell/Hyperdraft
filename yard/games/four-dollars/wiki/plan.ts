// What a run of Harrow, 1931 is planned from beside its pack (packages/wiki/src/plan/core.ts `OwnPlan`). The board of
// cases, the days off and what each case pays are read from the pack.

import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanLook } from "../../../packages/wiki/src/plan/look.ts";
import { ON_PAPER } from "../../../packages/wiki/src/plan/look.ts";

/** His wiki is a case's file, paper with ink on it, where his table is dark: the light words of the one can't be read on the other. */
export const look: PlanLook = ON_PAPER;

export const own: OwnPlan = {
  taken: "No case has gone sour, a case that pays by how it ends is ended for its cards, and neither what you find by an extra step nor what a morning's visitor asks or gives is counted.",
  // A case he has closed is not dealt again, and most of Act 2's hard ones have a relic of their own on the table (relics/later.ts).
  stops: { hard: { once: true } },
};
