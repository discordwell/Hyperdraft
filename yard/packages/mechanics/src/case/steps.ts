// Steps filling, on-fill effects and victory (rules 35-40, 43, 53, 138, 140).
// Unit: case track (U3).

import type { EffectCtx, EffectSource, Effect, EncSim, StepKey } from "@yard/core";
import { drive, fireHook, refreshSwappedIntents, runEffect } from "@yard/core";
import type { HookEvent } from "@yard/core";
import { currentStep, stepComplete, surviveTurns } from "./progress.ts";

/**
 * Marks a step filled and emits `stepFilled`; then rule 138 its on-fill effect
 * (source: step), then rule 140 `anyStepFilled` triggers, then V26's
 * `playerStepFilled` triggers, then pattern swaps keyed to this step take
 * effect (intents.refreshSwappedIntents), then the victory check. For the
 * optional step, rule 43's reward and then `playerStepFilled` (optional).
 *
 * Rule 39 wins over the tail: when the last step fills, its own on-fill effect
 * still happens (rule 138: the moment it fills), and then the encounter ends,
 * so no "when any step fills" reaction runs after it. A step that then becomes
 * current and is already complete (a Defeat already true) fills at once (rule 35).
 */
export function fillStep(es: EncSim, key: StepKey, optional: boolean): void {
  if (es.enc.outcome !== null) return;
  if (optional) {
    const o = es.enc.progress.optional;
    if (o === null || o.filled || o.def.key !== key) return;
    o.filled = true;
    es.log.open("caseStep", o.def.name);
    es.log.emit({ e: "stepFilled", step: key, optional: true });
    resolveAtOnce(es, o.def.reward, { src: "optional", step: key });
    fireAtOnce(es, { on: "playerStepFilled", optional: true });
    es.log.close();
    return;
  }
  const s = es.enc.progress.steps.find((x) => x.key === key);
  if (s === undefined || s.filled) return;
  s.filled = true;
  es.log.open("caseStep", s.def.name);
  es.log.emit({ e: "stepFilled", step: key, optional: false });
  resolveAtOnce(es, s.def.onFill, { src: "step", step: key });
  if (es.enc.outcome === null && currentStep(es.enc.progress) !== null) {
    fireAtOnce(es, { on: "anyStepFilled" });
    // V26: the player's reactions come after the enemies' (rule 140).
    fireAtOnce(es, { on: "playerStepFilled", optional: false });
    if (es.enc.outcome === null) refreshSwappedIntents(es);
  }
  es.log.close();
  settle(es);
}

/** Rules 35, 37, 40: fill the current step while it is a Defeat (or two-way) step that is already true, then check victory. */
export function settle(es: EncSim): void {
  if (es.enc.outcome !== null) return;
  const cur = currentStep(es.enc.progress);
  // fillStep settles again afterwards, so a run of complete steps fills in order.
  if (cur !== null && stepComplete(es, cur)) fillStep(es, cur.key, false);
  else checkVictory(es);
}

/** Rule 39: every step filled sets enc.outcome to "victory" (unless the player already lost, rule 69). */
export function checkVictory(es: EncSim): void {
  if (es.enc.outcome !== null) return;
  if (es.enc.progress.steps.every((s) => s.filled)) es.enc.outcome = "victory";
}

/** Rules 36, 53: the current Survive step gains 1, and fills when it reaches its turns. */
export function afterEnemyTurn(es: EncSim): void {
  if (es.enc.outcome !== null) return;
  const cur = currentStep(es.enc.progress);
  if (cur === null || surviveTurns(cur.def) === null) return;
  cur.survived += 1;
  es.log.emit({ e: "survived", step: cur.key, after: cur.survived });
  settle(es);
}

// ---------------------------------------------------------------------------
// Effects the case runs to completion the moment they happen (rules 43, 61, 138, 140).
// A step can fill in the middle of another effect (Deduce's Fill, a hit that
// completes a Defeat step), so these run on a stack of their own and the
// interrupted effect resumes after them.

function caseCtx(source: EffectSource): EffectCtx {
  return { source, target: null, subject: null, paired: false };
}

/** Runs a case effect to completion now, on an isolated stack. */
export function resolveAtOnce(es: EncSim, effect: Effect, source: EffectSource): void {
  runAtOnce(es, effect, caseCtx(source));
}

/** Runs an effect with this context to completion now, on an isolated stack. */
export function runAtOnce(es: EncSim, effect: Effect, ctx: EffectCtx): void {
  if (effect.length === 0 || es.enc.outcome !== null) return;
  isolated(es, () => runEffect(es, effect, ctx, null));
}

/** Fires a hook and runs every trigger it pushes to completion now, on an isolated stack. */
export function fireAtOnce(es: EncSim, event: HookEvent): void {
  if (es.enc.outcome !== null) return;
  isolated(es, () => {
    fireHook(es, event);
    drive(es);
  });
}

function isolated(es: EncSim, run: () => void): void {
  const saved = es.stack.splice(0, es.stack.length);
  run();
  es.stack.length = 0;
  es.stack.push(...saved);
}
