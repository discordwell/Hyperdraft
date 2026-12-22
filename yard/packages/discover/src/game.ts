// Where a game comes from: a module (a package this one can resolve, or a path to a file) and its export; or a game's
// id, read from its manifest (`yard/games/<id>/game.json`) as every other command reads `--game`.

import { resolve } from "node:path";
import { onCore, packUrl, readManifest } from "../../core/node/manifest.ts";
import { pathToFileURL } from "node:url";
import type { Game } from "@yard/core";
import type { BotSpec, GameRef } from "@yard/sim";
import { censusT2 } from "../../sim/src/census-bot.ts";

const games = new Map<string, Game>();

/** Loads (once per thread) the game a reference names. */
export async function loadGame(ref: GameRef): Promise<Game> {
  const id = `${ref.module}#${ref.export}`;
  const known = games.get(id);
  if (known !== undefined) return known;
  const path = ref.module.startsWith(".") || ref.module.startsWith("/") ? pathToFileURL(resolve(ref.module)).href : ref.module;
  const mod = (await import(path)) as Record<string, unknown>;
  const game = mod[ref.export] as Game | undefined;
  if (game === undefined || typeof game !== "object" || !("content" in game)) throw new Error(`module ${ref.module} has no game exported as ${ref.export}`);
  games.set(id, game);
  return game;
}

/** Makes `ref` name `game` on this thread: a test's or a plant's changed game, played with no workers. */
export function knownGame(ref: GameRef, game: Game): void {
  games.set(`${ref.module}#${ref.export}`, game);
}

/** `--game`'s value as a reference: `<module>#<export>`, or a game's id, whose manifest names its pack. */
export function gameRefOf(value: string): GameRef {
  const at = value.indexOf("#");
  if (at > 0) return { module: value.slice(0, at), export: value.slice(at + 1) };
  if (value === "") throw new Error("--game <id> or --game <module>#<export> is needed");
  const m = onCore(readManifest(value));
  return { module: packUrl(m), export: m.pack.export };
}

/**
 * The shipped strongest preset for `--game`'s value: the turn search drafting by the run policy the pilot stage fitted
 * for a game named by its id (`games/<id>/players/run-policy.json`, the ladder's reference rung), else by the sim's own
 * table. Before (A5 r1, block world): the lab's reference was the bare turn search for every game, the ladder's search
 * rung (6 wins in 300 Hard runs against the reference's 96), so its whole runs, its gauntlet and its bounds were a weak
 * drafter's.
 */
export function referenceOf(value: string): BotSpec {
  if (value.indexOf("#") > 0 || value === "") return { bot: "t2" };
  return censusT2(readManifest(value));
}
