// The step you mark to go first (core `CaseProgress.first`). Unit: case track.
//
// Whatever comes, a spend's symbols, a Hunch, a Fill, what a relic or a Habit gives, goes there before the rules place it
// (place.ts), in your turn and in theirs, until the step is full or you take the mark off. It is an act and not part of the
// end of a turn, for most of what comes does not wait for that. `first:<step>` marks one, `first:` alone takes it off.

import type { EncSim, StepKey } from "@yard/core";
import { markable, progressSteps } from "@yard/core";

export const FIRST = "first:";

const keyOf = (payload: string): string => payload.slice(FIRST.length);

export function markProblem(es: EncSim, payload: string): string | null {
  const key = keyOf(payload);
  return key === "" || markable(es.enc.progress).some((k) => k === key) ? null : "that step takes no symbols";
}

export function markFirst(es: EncSim, payload: string): void {
  const key = keyOf(payload);
  if (key === "") delete es.enc.progress.first;
  else es.enc.progress.first = key as StepKey;
}

/** "put Talk to Roy first". */
export function markName(es: EncSim, payload: string): string {
  const { progress } = es.enc;
  const key = keyOf(payload);
  const def = progress.optional?.def.key === key ? progress.optional.def : progressSteps(progress).find((s) => s.key === key)?.def;
  return def === undefined ? "put no step first" : `put ${def.name} first`;
}
