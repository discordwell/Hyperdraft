// The game a wiki command builds for: `--game <id>` (default four-dollars), read from the game's manifest, and its wiki
// as the builder takes it (build.ts `WikiGame`): the module the manifest's `wiki` names exports it as `wikiGame`. A game
// whose manifest names no wiki, or whose module exports none, is refused by name, never built as another game's.

import { pathToFileURL } from "node:url";
import type { Manifest } from "@yard/core";
import { ManifestError, gameArg, needPart, pathIn, readManifest } from "../../core/node/manifest.ts";
import type { WikiGame } from "../src/build.ts";

export const wikiOf = (argv: readonly string[], what: string): Promise<{ readonly manifest: Manifest; readonly game: WikiGame }> => wikiFrom(readManifest(gameArg(argv)), what);

/** The game's wiki as its manifest names it, or a ManifestError that says what is missing. */
export async function wikiFrom(manifest: Manifest, what: string): Promise<{ readonly manifest: Manifest; readonly game: WikiGame }> {
  const wiki = needPart(manifest, "wiki", what);
  const mod = (await import(pathToFileURL(pathIn(manifest, wiki)).href)) as { readonly wikiGame?: WikiGame };
  if (mod.wikiGame === undefined) throw new ManifestError(`${manifest.id}'s wiki module ${wiki} exports no \`wikiGame\` (packages/wiki/src/build.ts WikiGame), so ${what} has nothing to build`);
  return { manifest, game: mod.wikiGame };
}
