// A game's whole registry: its status table's rows with its own terms over them (registry.ts `withStatusRows`). Pure and
// browser-safe: core's tables and words, the protocol's status note, the registry. Nothing here reaches the wiki's
// builder (cases.ts, @yard/sim), so a game's client takes it beside its `terms.ts`.

import type { Game } from "@yard/core";
import { statusTableOf, wordsOf } from "@yard/core";
import { statusNote } from "@yard/protocol";
import type { GameTerm, GameTerms } from "./registry.ts";
import { statusRow, withStatusRows } from "./registry.ts";

/** Each status of the game's table as a term: its name, and what it does as its note says it. */
export function statusTerms(game: Pick<Game, "statuses" | "words">): GameTerm[] {
  const w = wordsOf(game);
  return statusTableOf(game).map((d) => statusRow(d, statusNote(d, w)));
}

/** The game's terms over its status rows: every status a term, the game's own term in a row's place where it gives one. */
export function termsOf(game: Pick<Game, "statuses" | "words">, terms: GameTerms): GameTerms {
  return withStatusRows(statusTerms(game), terms);
}
