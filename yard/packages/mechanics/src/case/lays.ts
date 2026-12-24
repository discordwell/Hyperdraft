// The man himself takes symbols (content DefeatGoal `symbolWorth`; docs/yard/four-dollars/fights.md, rule 4). Unit: case track.
//
// Once every other step of his case is full, any symbol goes on his own step too, each worth so much of his health. What is
// laid on him and what is hit off him add up, and he goes down the moment they reach his health. So his step asks what his
// health is, and that is worked out anew whenever the case settles, he mends, stands up or comes in. Block, whoever stands in
// front of him, and anything that makes a blow weaker or stronger have no say in it: it is no blow.

import type { CaseDef, DefeatGoal, EncSim, EnemyState, StepGoals, StepKey, StepState } from "@yard/core";
import { SYMBOLS, caseDef, caseSteps, fact, onHimself, openSteps, progressSteps, symbolsOfHealth } from "@yard/core";
import { settle as settleFight } from "@yard/core";
import { symbolGoalOf } from "./place.ts";

type His = { readonly key: StepKey; readonly goal: DefeatGoal; readonly alone: StepGoals; readonly worth: number; readonly both: Map<number, StepGoals> };

/** The step of a case any symbol goes on in the end, null in one that has none. `both`: its two ways for each count, so that a placement searched once is known again (place.ts keeps plans by the goal itself). */
const hisStep = fact((def: CaseDef): { readonly his: His | null } => {
  for (const s of caseSteps(def)) {
    const [goal] = s.goals;
    if (goal.goal === "defeat" && goal.symbolWorth !== undefined) return { his: { key: s.key, goal, alone: s.goals, worth: goal.symbolWorth, both: new Map() } };
  }
  return { his: null };
});

/** His step now, and himself where he stands in the row; null in a case that has none, and once it is filled. */
function hisNow(es: EncSim): { readonly his: His; readonly step: StepState; readonly he: EnemyState | undefined } | null {
  const { his } = hisStep(caseDef(es.game.content, es.enc.caseId));
  if (his === null) return null;
  const step = progressSteps(es.enc.progress).find((s) => s.key === his.key);
  return step === undefined || step.filled ? null : { his, step, he: es.enc.enemies.find((e) => e.enemy === his.goal.enemy && e.hp > 0) };
}

function bothWays({ goal, worth, both }: His, count: number): StepGoals {
  let goals = both.get(count);
  if (goals === undefined) both.set(count, (goals = [goal, { goal: "symbols", accepts: SYMBOLS as unknown as readonly [typeof SYMBOLS[number], ...typeof SYMBOLS[number][]], count, worth }]));
  return goals;
}

/** Opens his step to symbols once no other step of the case takes any and he stands there, asking what his health is now, and shuts it otherwise. What lies on it stays. */
export function renew(es: EncSim): void {
  const now = hisNow(es);
  if (now === null) return;
  const { his, step, he } = now;
  const { progress } = es.enc;
  const takes = he !== undefined && openSteps(progress).includes(step) && progressSteps(progress).every((s) => s === step || s.filled || symbolGoalOf(s.def) === null);
  const goals = takes ? bothWays(his, symbolsOfHealth(he.hp, his.worth)) : his.alone;
  if (step.def.goals !== goals) step.def = { ...step.def, goals };
}

/** What lies on him has reached his health: he goes down as from a blow, and the fight settles with it. False while it has not. */
export function givesWay(es: EncSim): boolean {
  const now = hisNow(es);
  const on = now === null ? null : onHimself(now.step.def);
  if (now?.he === undefined || on === null || now.step.placed < on.count) return false;
  const { he, step } = now;
  es.log.emit({ e: "hp", unit: { unit: "enemy", uid: he.uid }, delta: -he.hp, after: 0, cause: "damage", by: { src: "step", step: step.key } });
  he.hp = 0;
  settleFight(es);
  return true;
}
