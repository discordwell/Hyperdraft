// Which run policy table a game's players draft by, and the refusal of another game's.
//
// A table says what this game's cards, relics and board options are worth, from labels played on this game. On another
// game its prices mean nothing: one game's player took none of the 245 cards it was offered by another game's table.
// Such a table is worse than none, so a player that names no table plays by
//   1. the shipped table (policy/run-policy.json), on the game it was fitted on;
//   2. else the game's own (games/<id>/players/run-policy.json), where it keeps one;
//   3. else the prior, which prices a card by what it prints.
// A table a player does name is refused when it is another game's, or when nothing says whose it is: the first game's
// table named no game before 2026-12-22, and passed for anybody's. The folder it is kept in says so too: a table in the
// game's own folder is its own (2026-12-22: one written by hand there was refused, and its game could not be played).

import { existsSync, readdirSync } from "node:fs";
import { join, resolve, sep } from "node:path";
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

/** The folder each loaded game came from (task.ts `loadGame`). */
const homes = new WeakMap<Game, string>();

/** Notes the folder of games a game was loaded from: `module` is the file its content is read from. */
export function livesAt(game: Game, module: string): void {
  const home = module.startsWith("file:") ? /^.*[\\/]games[\\/][^\\/]+(?=[\\/])/.exec(fileURLToPath(module))?.[0] : undefined;
  if (home !== undefined) homes.set(game, home);
}

const keptBy = (game: Game, path: string): boolean => {
  const home = homes.get(game);
  return home !== undefined && resolve(path).startsWith(home + sep);
};

/**
 * Why `table`, read from `path`, is not this game's, in words, or null. A table fitted on no game (the prior) is every
 * game's. Else it goes by the game it says it was fitted on, where it says none by whose cards it prices, and where it
 * prices none by whose folder it is in.
 */
export function foreignTo(game: Game, table: PolicyTable, path?: string): string | null {
  if (table.fitted === null) return null;
  if (table.fitted !== undefined) return table.fitted.name === game.content.name ? null : `it was fitted on ${table.fitted.game}`;
  const cards = Object.keys(table.weights).filter((k) => k.startsWith(CARD_KEY)).map((k) => k.slice(CARD_KEY.length));
  if (cards.length === 0 && path !== undefined && keptBy(game, path)) return null;
  if (cards.length === 0) return `it prices no card and does not say which game it was fitted on ("fitted": { "game": ID, "name": the content's name }, which \`pnpm sim:fit\` writes)`;
  const here = mostlyElsewhere(game, cards);
  return here === null ? null : `${here} of the ${cards.length} cards it prices are this game's`;
}

/** The table a player names (`--policy`), refused by name when it is another game's. */
export function namedTable(game: Game, pathOrName: string, table: PolicyTable): PolicyTable {
  const why = foreignTo(game, table, pathOrName);
  if (why !== null)
    throw new Error(`the run policy table ${pathOrName} is not this game's (${game.content.name}): ${why}. Leave --policy out to play by the game's own table, or by the prior where it has none; or give --policy prior, or a table \`pnpm sim:fit\` wrote on this game`);
  return table;
}

/** The folder of games. Found when it is first asked for: the client's browser runs load this file, where there is no disk. */
const gamesFolder = (): string => fileURLToPath(new URL("../../../games/", import.meta.url));

let prior: PolicyTable | null = null;
/** The tables games keep in a folder of games, and why any of them does not read, by folder: read once a thread. */
type Kept = { readonly tables: readonly { readonly path: string; readonly table: PolicyTable }[]; readonly unread: readonly string[] };
const kept = new Map<string, Kept>();

function keptIn(games: string): Kept {
  const was = kept.get(games);
  if (was !== undefined) return was;
  const tables: { path: string; table: PolicyTable }[] = [];
  const unread: string[] = [];
  for (const id of existsSync(games) ? readdirSync(games).sort() : []) {
    const path = join(games, id, OWN_TABLE);
    if (!existsSync(path)) continue;
    try {
      tables.push({ path, table: loadTable(path) });
    } catch (e) {
      unread.push(`${path}: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  const read = { tables, unread };
  kept.set(games, read);
  return read;
}

/**
 * The table this game keeps in its own folder, or null where it keeps none. A table that does not read cannot say whose
 * it is, so a game that finds no other throws on it: it would play as another player, and nothing would show it.
 */
export function ownTable(game: Game, games = gamesFolder()): PolicyTable | null {
  const { tables, unread } = keptIn(games);
  const own = tables.find((t) => t.table.fitted !== null && foreignTo(game, t.table, t.path) === null);
  if (own !== undefined) return own.table;
  if (unread.length > 0) throw new Error(`no run policy table was found for this game (${game.content.name}), and one that may be its own does not read: ${unread.join("; ")}`);
  return null;
}

/** The table this game's players draft by when they name none. */
export function tableFor(game: Game): PolicyTable {
  if (foreignTo(game, RUN_TABLE) === null) return RUN_TABLE;
  return ownTable(game) ?? (prior ??= loadTable("prior"));
}

/** The run policy this game's players play by when they name none. */
export function runPolicyFor(game: Game): RunPolicy {
  const t = tableFor(game);
  return t === RUN_TABLE ? RUN_POLICY : { weights: t.weights, rates: t.rates, deckOverrides: {}, ...(t.readsDeck === true ? { readsDeck: true } : {}) };
}
