// Where a game comes from: a module (a package this one can resolve, or a path to a file) and its export; or a game's
// id, read from its manifest (`yard/games/<id>/game.json`) as every other command reads `--game`.

import { resolve } from "node:path";
import { packUrl, readManifest } from "../../core/node/manifest.ts";
import { pathToFileURL } from "node:url";
import type { Game } from "@yard/core";
import type { GameRef } from "@yard/sim";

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
  const m = readManifest(value);
  return { module: packUrl(m), export: m.pack.export };
}
