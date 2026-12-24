// Flags (rules 103-105). Unit: run layer (U5).

import type { CaseId, FlagId } from "../ids.ts";
import type { Condition } from "../ops.ts";
import type { RunState } from "../state.ts";
import type { Game, Sim } from "../rules.ts";
import { casesOfBoss, dealtAct } from "./deal.ts";
import { kitHolds } from "./kit.ts";

export function hasFlag(run: RunState, flag: FlagId): boolean {
  return run.flags.includes(flag);
}

/** Sets a flag once and emits `flag`. Returns false if it was already set. */
export function setFlag(sim: Sim, flag: FlagId): boolean {
  const run = sim.state.run;
  if (hasFlag(run, flag)) return false;
  run.flags.push(flag);
  sim.log.emit({ e: "flag", flag });
  return true;
}

/** Whether this run was dealt that boss for his act (run/deal.ts): one whose act lists nobody else always was. */
export const dealtBoss = (game: Game, run: Pick<RunState, "deal">, kase: CaseId): boolean => game.content.acts.some((a) => casesOfBoss(dealtAct(a, run).boss).includes(kase));

/**
 * A condition read outside an encounter (a boss variant's `when`, rule 105; rules 107 and 193 for the kit). Only flags,
 * the kit and who was dealt to the run exist between encounters, so any other condition is a content error.
 */
export function runCondition(game: Game, run: RunState, cond: Condition): boolean {
  if (cond.cond === "boss") return dealtBoss(game, run, cond.case) === cond.dealt;
  if (cond.cond === "flag") return hasFlag(run, cond.flag) === cond.set;
  if (cond.cond === "piece") return kitHolds(run.kit, cond.kind) === cond.held;
  throw new Error(`condition ${cond.cond} cannot be read outside an encounter`);
}
