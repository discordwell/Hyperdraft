// The `rewriteStep` operation (bible part 1 section 8). Unit: case track (U3).
// Execute: Rules 44-45, 142: progress.rewriteStep with the acting enemy.
// Text, for example: rewrite step 2 to 3 of lens; with Words.rewriteBy "name", "Out the side door" turns into "Back away
// from the mirror" (4 of book)

import type { EnemyUid, OpModule, RewriteStepOp, StepDef, StepGrowth, StepKey, TextCtx } from "@yard/core";
import { EVERYTHING, asked, goesByName, caseSteps, enemyByUid, enemyDef, midSentence, progressSteps, stepAt, wordsOf } from "@yard/core";
import { rewriteStep as rewrite } from "../progress.ts";
import { describeStep } from "../text.ts";

/** "1 more", "1 fewer". */
const moreBy = (n: number): string => (n < 0 ? `${-n} fewer` : `${n} more`);

/** What a growth does to a step, by whatever name it goes: "takes 2 off X", "X asks 2 more", "X takes the other symbols". */
function growthSaid(which: string, to: StepGrowth, who: string): string {
  const parts = [
    ...(to.back === undefined ? [] : [`takes ${to.back >= EVERYTHING ? "everything" : to.back} off ${which}`]),
    ...(to.turned === true ? [`${which} takes the other symbols`] : []),
    ...(to.grow === 0 ? [] : [`${which} asks ${moreBy(to.grow)}`]),
  ];
  return `${parts.join(", and ")}${to.orDefeat === true ? `, or defeat ${who}` : ""}`;
}

export const rewriteStep: OpModule<"rewriteStep"> = {
  execute(op, ctx, es) {
    rewrite(es, op.step, op.to, ctx.source.src === "enemy" ? ctx.source.enemy : null);
  },
  text(op, tc) {
    if (wordsOf(tc.game).rewriteBy === "name") return byName(op, tc);
    const which = op.step.step === "own" ? "its case's step" : op.step.step === "open" ? "the open step" : `step ${stepNumber(tc, op.step.key)}`;
    if ("goals" in op.to) return `rewrite ${which} to ${stepAsked(tc, op.to)}`;
    return growthSaid(which, op.to, "this enemy");
  },
};

/** What the new step asks: in a fight what it asks at this run's setting, outside one both numbers (SymbolsGoal `hardCount`). */
const stepAsked = (tc: TextCtx, to: StepDef): string => describeStep(tc.game, tc.combat === null ? to : asked(tc.game, to, tc.combat.es.run.difficulty));

/**
 * A Rewrite as a person says it (Words.rewriteBy "name"; Her Mark 4d, item 3): the step by its own name, quoted as its
 * tile shows it, and what it turns into or asks now. '"Out the side door" turns into "Back away from the mirror" (4 of
 * book)'; '"The paymaster's book" now asks 6 of lens or book', where the step keeps its name; '"The payroll figure" asks
 * 1 more, or defeat the Bookkeeper', a growth (rule 142). A step that cannot be named here (an enemy's own step outside
 * an encounter, as the wiki reads it) is "its case's step", rule 142's words.
 */
function byName(op: RewriteStepOp, tc: TextCtx): string {
  const now = stepNow(tc, op);
  const which = now !== null ? `"${now.name}"` : op.step.step === "open" ? "the open step" : "its case's step";
  if ("goals" in op.to) {
    const asks = stepAsked(tc, op.to);
    if (now !== null && now.name === op.to.name) return op.to.goals.every((g) => g.goal === "symbols") ? `${which} now asks ${asks}` : `${which} is now ${asks}`;
    return `${which} turns into "${op.to.name}" (${asks})`;
  }
  return growthSaid(which, op.to, actorName(tc));
}

/** The step the Rewrite aims at as it stands: in an encounter, the case being played's; outside one, as stepNumber finds it. */
function stepNow(tc: TextCtx, op: RewriteStepOp): StepDef | null {
  const c = tc.combat;
  const key: StepKey | null = op.step.step === "key" ? op.step.key : c === null ? null : stepAt(c.es.enc, op.step, c.ctx.source.src === "enemy" ? c.ctx.source.enemy : null);
  if (key === null) return null;
  if (c !== null) {
    const s = progressSteps(c.es.enc.progress).find((x) => x.key === key);
    if (s !== undefined) return s.def;
  }
  for (const k of Object.values(tc.game.content.cases)) {
    const s = caseSteps(k).find((x) => x.key === key);
    if (s !== undefined) return s;
  }
  return null;
}

/**
 * Who a growth's Defeat way names, as a sentence says him: the acting enemy by his cast ("the numbers man"), by name if
 * one of a kind ("Big Sal") or by his kind ("the Bookkeeper"); "this enemy" outside an encounter.
 */
function actorName(tc: TextCtx): string {
  const c = tc.combat;
  const uid: EnemyUid | null = c !== null && c.ctx.source.src === "enemy" ? c.ctx.source.enemy : null;
  const e = uid === null || c === null ? null : enemyByUid(c.es, uid);
  if (e === null || e === undefined) return "this enemy";
  if (e.cast !== null) return e.cast;
  const def = enemyDef(tc.game.content, e.enemy);
  if (def.name.startsWith("The ")) return midSentence(def.name);
  return goesByName(def) ? def.name : `the ${def.name}`;
}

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
