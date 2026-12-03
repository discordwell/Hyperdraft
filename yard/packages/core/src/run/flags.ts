// Flags (rules 103-105). Unit: run layer (U5).

import type { FlagId } from "../ids.ts";
import type { Condition } from "../ops.ts";
import type { RunState } from "../state.ts";
import type { Sim } from "../rules.ts";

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

/**
 * A condition read outside an encounter (a boss variant's `when`, rule 105).
 * Only flags exist between encounters, so any other condition is a content error.
 */
export function runCondition(run: RunState, cond: Condition): boolean {
  if (cond.cond === "flag") return hasFlag(run, cond.flag) === cond.set;
  throw new Error(`condition ${cond.cond} cannot be read outside an encounter`);
}
