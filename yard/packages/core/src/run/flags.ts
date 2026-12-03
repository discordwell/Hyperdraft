// Flags (rules 103-105). Unit: run layer (U5).

import type { FlagId } from "../ids.ts";
import type { RunState } from "../state.ts";
import type { Sim } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export function hasFlag(run: RunState, flag: FlagId): boolean {
  return notImplemented("hasFlag");
}

/** Sets a flag once and emits `flag`. Returns false if it was already set. */
export function setFlag(sim: Sim, flag: FlagId): boolean {
  return notImplemented("setFlag");
}
