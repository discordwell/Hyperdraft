// Where a game comes from: a module (a package this one can resolve, or a path to a file) and its export.

import { resolve } from "node:path";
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
