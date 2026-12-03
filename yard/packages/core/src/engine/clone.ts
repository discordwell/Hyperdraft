// One typed deep copy per step (tech-core rec 6). Not structuredClone, which
// measured 50x slower. Unit: engine (U1).

import type { GameState } from "../state.ts";
import { notImplemented } from "../todo.ts";

/** A deep copy sharing nothing mutable with `s`. Content references (ids, StepDef values from content) may be shared because nothing mutates them. */
export function cloneState(s: GameState): GameState {
  return notImplemented("cloneState");
}
