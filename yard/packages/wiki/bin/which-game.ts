// The game a wiki command builds for: `--game <id>` (default four-dollars), read from the game's manifest, and its wiki
// as the builder takes it (build.ts `WikiGame`). The module the manifest's `wiki` names exports either the whole wiki as
// `wikiGame` (the first game's, src/game.ts) or its data as `wikiData` (pack.ts `PackWikiData`: the front page, its
// keywords, its people, its glyphs), which is built on what its pack declares (pack.ts `packWiki`: its cards, enemies,
// fights, its modules' rules, its statuses and its words). A game whose manifest names no wiki is built from its pack
// alone, never as another game's; a wiki module that exports neither is refused by name.

import { pathToFileURL } from "node:url";
import type { Game, Manifest } from "@yard/core";
import { ManifestError, gameArg, packUrl, pathIn, readManifest } from "../../core/node/manifest.ts";
import type { WikiGame } from "../src/build.ts";
import type { PackWikiData } from "../src/pack.ts";
import { loadTerms } from "../src/load-terms.ts";
import { packWiki } from "../src/pack.ts";
import { finalsIn, pointersIn } from "../src/pictures.ts";

/** Where a game's wiki came from: the module its manifest names (its whole wiki, or its data on its pack), or its pack alone. */
export type WikiFrom = { readonly manifest: Manifest; readonly game: WikiGame; readonly from: "module" | "pack" };

export const wikiOf = (argv: readonly string[], what: string): Promise<WikiFrom> => wikiFrom(readManifest(gameArg(argv)), what);

/** The game's wiki as its manifest names it, else its pack's; a ManifestError when the named module exports neither. */
export async function wikiFrom(manifest: Manifest, what: string): Promise<WikiFrom> {
  const wiki = manifest.wiki;
  if (wiki === undefined || wiki === null) return { manifest, game: await onPack(manifest, what, {}), from: "pack" };
  const mod = (await import(pathToFileURL(pathIn(manifest, wiki)).href)) as { readonly wikiGame?: WikiGame; readonly wikiData?: PackWikiData };
  if (mod.wikiGame !== undefined) return { manifest, game: mod.wikiGame, from: "module" };
  if (mod.wikiData !== undefined) return { manifest, game: await onPack(manifest, what, mod.wikiData), from: "module" };
  throw new ManifestError(`${manifest.id}'s wiki module ${wiki} exports no \`wikiGame\` (packages/wiki/src/build.ts WikiGame) and no \`wikiData\` (packages/wiki/src/pack.ts PackWikiData), so ${what} has nothing to build`);
}

/** The game's wiki on what its pack declares, under its manifest's title and hook, with its wiki module's data. */
async function onPack(manifest: Manifest, what: string, data: PackWikiData): Promise<WikiGame> {
  const pack = (await import(packUrl(manifest))) as Readonly<Record<string, Game | undefined>>;
  const game = pack[manifest.pack.export];
  if (game === undefined) throw new ManifestError(`${manifest.id}'s pack ${manifest.pack.module} exports no \`${manifest.pack.export}\`, so ${what} has no game to build`);
  // The game's registry (its wiki/terms.ts), where it has one, feeds the glossary (load-terms.ts).
  const terms = (await loadTerms(manifest)) ?? undefined;
  const wiki = packWiki({ title: manifest.title, ...(manifest.hook === undefined ? {} : { hook: manifest.hook }), game }, data, terms);
  // The art run's finals of its kept style fill the pages' pictures (src/pictures.ts); a game with none leaves them. A
  // final that is a Git LFS pointer fills nothing, and the report says how many there are.
  const art = manifest.art;
  if (art === undefined) return wiki;
  const dir = pathIn(manifest, `${art.run}/final/${art.style}`);
  return { ...wiki, finals: finalsIn(dir), pointers: pointersIn(dir) };
}
