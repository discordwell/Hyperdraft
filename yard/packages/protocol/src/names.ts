// Legal actions by name, and parsing a typed command back to one (Tier 2:
// "the legal actions by name"). Unit: protocol (U7).

import type { Game, GameState, LegalAction } from "@yard/core";
import { notImplemented } from "@yard/core";

export type NamedAction = { readonly name: string; readonly legal: LegalAction };

/**
 * Stable, readable names: "play Jab #3 -> Sewer Rat 1", "spend Snoop #6 + Shot of Rye #7",
 * "end turn", "scry: window 0", "follow The Gray Homburg", "rest". Unique within a state.
 */
export function nameActions(game: Game, state: GameState, legal: readonly LegalAction[]): NamedAction[] {
  return notImplemented("nameActions");
}

export type ParseResult = { readonly ok: true; readonly legal: LegalAction } | { readonly ok: false; readonly error: string };

/** Accepts the action's number in the list, its exact name, or its ActionKey. */
export function parseCommand(input: string, named: readonly NamedAction[]): ParseResult {
  return notImplemented("parseCommand");
}
