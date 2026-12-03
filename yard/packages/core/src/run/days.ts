// The calendar (rules 106-111, 114-115, 120, 132). Unit: run layer (U5).

import type { Action } from "../actions.ts";
import type { Game, Sim } from "../rules.ts";
import type { GameState } from "../state.ts";
import { notImplemented } from "../todo.ts";

/**
 * Starts `run.day`: day 1 starts the cold open (act 1: run.coldOpen); day 12
 * starts the boss case (content BossDef by flags); days 2-11 run rule 115
 * (from day 3: leads past their last day go cold, then the day's new lead
 * arrives; day 2: the opening leads) and show the board.
 */
export function startDay(sim: Sim): void {
  notImplemented("startDay");
}

/** Ends the day's one action (rule 106): the next day, or after day 12 the next act (off-duty count reset, act-lifetime cards removed, rule 145). */
export function endDay(sim: Sim): void {
  notImplemented("endDay");
}

/**
 * The board's legal actions: follow each open lead (each route of a split
 * lead); off duty while run.offDutyLeft > 0; walkBeat only when neither exists
 * (rule 111). Day 11 with the midpoint open allows only following it (rule
 * 120); on Hard the first elite must be followed by day 10 (rule 132).
 */
export function boardActions(game: Game, state: GameState): Action[] {
  return notImplemented("boardActions");
}

/** Applies a board action: leads.followLead, rest.rest, study, fence.openFence, or a street case. */
export function boardAction(sim: Sim, action: Action): void {
  notImplemented("boardAction");
}
