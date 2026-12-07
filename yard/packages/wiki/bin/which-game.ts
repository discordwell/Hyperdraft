// The game a wiki command builds for: `--game <id>` (default four-dollars), read from the game's manifest. The wiki
// reads one game's data today, src/game.ts (Four Dollars'), until a game's wiki data moves into its own folder
// (BUILD.md X5). A game whose manifest names no wiki, or other wiki data, is refused, never built as Four Dollars.

import { fileURLToPath } from "node:url";
import type { Manifest } from "@yard/core";
import { ManifestError, gameArg, needPart, pathIn, readManifest } from "../../core/node/manifest.ts";

export function wikiGame(argv: readonly string[], what: string): Manifest {
  const game = readManifest(gameArg(argv));
  const wiki = needPart(game, "wiki", what);
  const ours = fileURLToPath(new URL("../src/game.ts", import.meta.url));
  if (pathIn(game, wiki) !== ours) throw new ManifestError(`${game.id}'s wiki data is ${wiki}, and ${what} reads only packages/wiki/src/game.ts until a game's wiki data moves into its folder (BUILD.md X5)`);
  return game;
}
