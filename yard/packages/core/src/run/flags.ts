// Flags (rules 103-105). Unit: run layer (U5).

import type { CaseId, FlagId } from "../ids.ts";
import type { Condition } from "../ops.ts";
import type { RunState } from "../state.ts";
import type { Sim } from "../rules.ts";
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

/** The boss dealt for the act the run is in, by its fallback case; undefined where the act lists one alone. */
export const dealtBoss = (run: RunState): CaseId | undefined => run.deal?.places[run.act]?.boss;

/**
 * A condition read outside an encounter (a boss variant's `when`, rule 105; rules 107 and 193 for the kit; a scene's panel,
 * for the boss it comes before). Only flags, the kit and the deal exist between encounters, so any other condition is a content error.
 */
export function runCondition(run: RunState, cond: Condition): boolean {
  if (cond.cond === "flag") return hasFlag(run, cond.flag) === cond.set;
  if (cond.cond === "piece") return kitHolds(run.kit, cond.kind) === cond.held;
  if (cond.cond === "boss") return (dealtBoss(run) === cond.case) === cond.is;
  throw new Error(`condition ${cond.cond} cannot be read outside an encounter`);
}
