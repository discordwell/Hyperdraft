// Building and running examples. Unit: protocol (U7).

import type { Game } from "../rules.ts";
import type { GameState } from "../state.ts";
import type { EventBlock } from "../events.ts";
import type { Check, Example, ExampleSetup } from "./types.ts";
import { notImplemented } from "../todo.ts";

export type ExampleFailure = {
  /** Index into the script. */
  readonly at: number;
  readonly check: Check | null;
  /** What was found instead, or the rejection / error message. */
  readonly actual: string;
};

export type ExampleReport = {
  readonly id: string;
  readonly ok: boolean;
  readonly failures: readonly ExampleFailure[];
  readonly events: readonly EventBlock[];
};

/**
 * The example's starting state: initialRun with the setup's deck, HP, gold,
 * relics and flags; forced rolls from `shuffles` (rngKeys.shuffle(enc, i+1))
 * and `picks` (rngKeys.intent); then encounter.startEncounter on the case.
 */
export function buildExampleState(game: Game, setup: ExampleSetup): GameState {
  return notImplemented("buildExampleState");
}

/** Runs every step through the real `step`, checking each `expect`. A rejected action is a failure; the run stops there. */
export function runExample(game: Game, example: Example): ExampleReport {
  return notImplemented("runExample");
}
