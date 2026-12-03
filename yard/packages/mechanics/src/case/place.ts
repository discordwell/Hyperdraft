// Placing symbols (rules 27, 28, 33, 38, 42). Unit: case track (U3).

import type { CaseProgress, Sym, StepKey } from "@yard/core";
import { notImplemented } from "@yard/core";

/** What a spend puts on the case: real symbols (wilds from cards already removed) and wilds. */
export type Pool = { readonly symbols: readonly Sym[]; readonly wilds: number };

/** Where symbols go: the optional step first if chosen, then steps left to right. */
export type Allocation = {
  readonly optional: number;
  readonly steps: readonly { readonly key: StepKey; readonly n: number }[];
  /** Rule 28: symbols the case cannot use this turn. */
  readonly lost: number;
};

/**
 * Rule 27, as a pure function: the allocation that fills the most steps, then
 * leaves the most progress on the step that ends up current. Order of cards
 * never matters. Only the current step takes progress (31); a filled step
 * passes the rest on (33), and a following non-symbol step stops them unless
 * it would fill at once (a Defeat already true; `defeatDoneKeys` lists those).
 * With `optionalFirst`, the optional step takes what it can first (42).
 */
export function planPlacement(progress: CaseProgress, pool: Pool, optionalFirst: boolean, defeatDoneKeys: readonly StepKey[]): Allocation {
  return notImplemented("planPlacement");
}
