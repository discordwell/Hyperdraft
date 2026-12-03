// An Observation as plain text for a person or a model player (bible part 3
// Tier 2). Unit: protocol (U7).

import type { Observation } from "@yard/core";
import { notImplemented } from "@yard/core";

/**
 * The whole screen: run line (act, day, HP, gold, Drunk), the case track with
 * the current step marked, enemies with intents and computed numbers, the
 * hand left to right with Paired marks, the window, and the numbered legal
 * actions by name.
 */
export function renderObservation(obs: Observation): string {
  return notImplemented("renderObservation");
}
