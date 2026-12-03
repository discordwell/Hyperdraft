// Rest and Study (rule 110). Unit: run layer (U5).

import type { Action } from "../actions.ts";
import type { Game, Sim } from "../rules.ts";
import type { GameState } from "../state.ts";
import { notImplemented } from "../todo.ts";

/** Rest: heal 30% of max HP rounded down, spend an off-duty action, end the day. */
export function rest(sim: Sim): void {
  notImplemented("rest");
}

/** Study: spend an off-duty action and show the study screen with economy.studyUpgrades upgrades to make. */
export function openStudy(sim: Sim): void {
  notImplemented("openStudy");
}

/** upgrade per not-yet-upgraded playable card, and finishStudy. */
export function studyActions(game: Game, state: GameState): Action[] {
  return notImplemented("studyActions");
}

/** Upgrades one card (rule 11); the day ends when none are left or on finishStudy. */
export function studyAction(sim: Sim, action: Action): void {
  notImplemented("studyAction");
}
