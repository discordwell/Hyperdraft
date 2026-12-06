// The `rewriteStep` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rules 44-45, 142: progress.rewriteStep with the acting enemy.
// Text, for example: rewrite step 2 to 3 of lens

import type { OpModule, StepKey, TextCtx } from "@yard/core";
import { caseSteps, progressSteps } from "@yard/core";
import { rewriteStep as rewrite } from "../progress.ts";
import { describeStep } from "../text.ts";

export const rewriteStep: OpModule<"rewriteStep"> = {
  execute(op, ctx, es) {
    rewrite(es, op.step, op.to, ctx.source.src === "enemy" ? ctx.source.enemy : null);
  },
  text(op, tc) {
    const which = op.step.step === "own" ? "its case's step" : `step ${stepNumber(tc, op.step.key)}`;
    if ("goals" in op.to) return `rewrite ${which} to ${describeStep(tc.game, op.to)}`;
    return `${which} asks ${op.to.grow} more${op.to.orDefeat === true ? ", or defeat this enemy" : ""}`;
  },
};

/**
 * The step's position, counted from 1 along the case, beat after beat. In an encounter it comes from the case
 * being played; outside one (the wiki), from the first case that has a step
 * with this key, since a step key is unique only within its case.
 */
function stepNumber(tc: TextCtx, key: StepKey): string {
  if (tc.combat !== null) {
    const i = progressSteps(tc.combat.es.enc.progress).findIndex((s) => s.key === key);
    if (i !== -1) return String(i + 1);
  }
  for (const c of Object.values(tc.game.content.cases)) {
    const i = caseSteps(c).findIndex((s) => s.key === key);
    if (i !== -1) return String(i + 1);
  }
  return key;
}
