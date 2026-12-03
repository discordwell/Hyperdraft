// Scry and the window (rules 85-90). Unit: drink, scry and pairs (U4).

import type { EncSim } from "../rules.ts";
import type { EncounterState } from "../state.ts";
import { notImplemented } from "../todo.ts";

/**
 * Rule 86 plus scryBonus statics: reveals the next unseen card and pauses
 * with a `scryPlace` choice (interpreter.pause), `remaining` counting the
 * cards still to reveal after it. With no unseen card it does nothing and
 * never shuffles (rule 90).
 */
export function beginScry(es: EncSim, n: number): void {
  notImplemented("beginScry");
}

/**
 * Answers the pending scry: the revealed card goes to window index `at`
 * (0 = front, up to window length) or the discard pile. Then reveals the next
 * card, or clears `pending` and drives the restored stack (interpreter.drive).
 */
export function placeScried(es: EncSim, at: number | "discard"): void {
  notImplemented("placeScried");
}

/** The legal answers to a pending scry: 0..window.length, then "discard". */
export function scryOptions(enc: EncounterState): (number | "discard")[] {
  return notImplemented("scryOptions");
}
