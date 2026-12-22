// Which run policy table a game's players draft by, and the refusal of another game's.
//
// A table says what this game's cards, relics and board options are worth, from labels played on this game. On another
// game its prices mean nothing: one game's player took none of the 245 cards it was offered by another game's table.
// Such a table is worse than none, so a player that names no table plays by
//   1. the shipped table (policy/run-policy.json), on the game it was fitted on;
//   2. else the game's own (games/<id>/players/run-policy.json), where it keeps one;
//   3. else the prior, which prices a card by what it prints.
// A table a player does name is refused when it is another game's.

import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import type { Game } from "@yard/core";
import type { PolicyTable, RunPolicy } from "./policy.ts";
import { RUN_POLICY, RUN_TABLE, loadTable } from "./run-policy.ts";

/** A game's own run policy table, from its folder. */
export const OWN_TABLE = "players/run-policy.json";

/** How many of `cards` are this game's, or null where most of them are. */
export function mostlyElsewhere(game: Game, cards: readonly string[]): number | null {
  const here = cards.filter((c) => Object.hasOwn(game.content.cards, c)).length;
  return here * 2 < cards.length ? here : null;
}

const CARD_KEY = "card.";

/** Why `table` is another game's, in words, or null: it says so, or most of the cards it prices are not this game's. */
export function foreignTo(game: Game, table: PolicyTable): string | null {
  if (table.fitted !== undefined && table.fitted.name !== game.content.name) return `it was fitted on ${table.fitted.game}`;
  const cards = Object.keys(table.weights).filter((k) => k.startsWith(CARD_KEY)).map((k) => k.slice(CARD_KEY.length));
  const here = mostlyElsewhere(game, cards);
  return here === null ? null : `${here} of the ${cards.length} cards it prices are this game's`;
}

/** The table a player names (`--policy`), refused by name when it is another game's. */
export function namedTable(game: Game, pathOrName: string, table: PolicyTable): PolicyTable {
  const why = foreignTo(game, table);
  if (why !== null)
    throw new Error(`the run policy table ${pathOrName} is not this game's (${game.content.name}): ${why}. Leave --policy out to play by the game's own table, or by the prior where it has none; or give --policy prior, or a table \`pnpm sim:fit\` wrote on this game`);
  return table;
}

let prior: PolicyTable | null = null;
let kept: readonly PolicyTable[] | null = null;

/** Every game's own table, read once a thread. One that does not read as a table is no table. */
function ownTables(): readonly PolicyTable[] {
  if (kept !== null) return kept;
  const games = fileURLToPath(new URL("../../../games/", import.meta.url));
  const out: PolicyTable[] = [];
  for (const id of existsSync(games) ? readdirSync(games).sort() : []) {
    const path = `${games}${id}/${OWN_TABLE}`;
    if (!existsSync(path)) continue;
    try {
      out.push(loadTable(path));
    } catch {
      continue;
    }
  }
  return (kept = out);
}

/** True where a table names the game it is for, or any card of one: without either, nothing says whose it is. */
const saysWhose = (t: PolicyTable): boolean => t.fitted !== undefined || Object.keys(t.weights).some((k) => k.startsWith(CARD_KEY));

/** The table this game's players draft by when they name none. */
export function tableFor(game: Game): PolicyTable {
  if (foreignTo(game, RUN_TABLE) === null) return RUN_TABLE;
  return ownTables().find((t) => saysWhose(t) && foreignTo(game, t) === null) ?? (prior ??= loadTable("prior"));
}

/** The run policy this game's players play by when they name none. */
export function runPolicyFor(game: Game): RunPolicy {
  const t = tableFor(game);
  return t === RUN_TABLE ? RUN_POLICY : { weights: t.weights, rates: t.rates, deckOverrides: {}, ...(t.readsDeck === true ? { readsDeck: true } : {}) };
}
