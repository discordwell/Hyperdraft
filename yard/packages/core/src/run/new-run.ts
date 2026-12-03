// Starting a run (rules 98, 128, 130, 135, 150). Unit: run layer (U5).

import type { CardId, CaseId, FlagId, RelicId, Seed } from "../ids.ts";
import type { Difficulty } from "../content.ts";
import type { Game } from "../rules.ts";
import type { ForcedRoll, GameState, RunState } from "../state.ts";
import type { RngKey } from "../rng-keys.ts";
import { notImplemented } from "../todo.ts";

export type RunSetup = {
  readonly seed: Seed;
  readonly difficulty: Difficulty;
  /** Rule 150: Act 1's cold-open variant; default the first listed. */
  readonly coldOpen?: CaseId;
  readonly forced?: Partial<Record<RngKey, ForcedRoll>>;
  // Overrides for examples and tests. Defaults: the content's starter deck (plus Hangover on Hard), max HP, start gold, nothing else.
  readonly deck?: readonly { readonly card: CardId; readonly upgraded: boolean }[];
  readonly hp?: number;
  readonly gold?: number;
  readonly relics?: readonly RelicId[];
  readonly flags?: readonly FlagId[];
};

/** The run before day 1 starts: act 1, day 1, deck cards with uids 1..n in the listed order. */
export function initialRun(game: Game, setup: RunSetup): RunState {
  return notImplemented("initialRun");
}

/** A new run on day 1, inside the cold open's encounter (rule 107). */
export function newRun(game: Game, setup: RunSetup): GameState {
  return notImplemented("newRun");
}
