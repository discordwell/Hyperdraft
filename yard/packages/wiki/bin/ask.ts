// `wiki/ask.json` for a game (src/ask.ts): built from its terms (its `wiki/terms.ts`, src/load-terms.ts) for a game the
// shell draws, and from its glossary and rules for a game whose wiki is its own static site (the first game's, whose
// manifest's wiki module exports `wikiGame`). A game with neither has no file, and builds as before.
//
//   node packages/wiki/bin/ask.ts --game <id> --out DIR     writes DIR/wiki/ask.json
//
// The shell's build (packages/shell/bin/build.ts) writes it beside a shell game's page; the shelf's build
// (harness/cmd/shelf-build.ts) carries it, and writes the first game's.

import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Game, Manifest } from "@yard/core";
import { gameArg, packUrl, pathIn, readManifest } from "../../core/node/manifest.ts";
import type { AskFile } from "../src/ask.ts";
import { shellAskFile, wikiAskFile } from "../src/ask.ts";
import type { WikiGame } from "../src/build.ts";
import { loadTerms } from "../src/load-terms.ts";

/** The game's pack's `Game`, as its manifest names it. */
export async function packGame(m: Manifest): Promise<Game> {
  const pack = (await import(packUrl(m))) as Readonly<Record<string, Game | undefined>>;
  const game = pack[m.pack.export];
  if (game === undefined) throw new Error(`${m.id}'s pack ${m.pack.module} exports no \`${m.pack.export}\``);
  return game;
}

/** The game's ask file: its pack's own (`ask`), else from its terms, else from its static wiki's glossary, else none. `terms` reads another terms file (a draft's). */
export async function askFor(m: Manifest, terms?: string): Promise<AskFile | null> {
  const given = await loadTerms(m, terms);
  if (given !== null) {
    // A game with rules of its own (no core content to read) writes the file's pages itself: its pack exports `ask`.
    const { ask } = (await import(packUrl(m))) as { readonly ask?: AskFile };
    return ask ?? shellAskFile(await packGame(m), m.id, m.title, given);
  }
  if (m.wiki === undefined) return null;
  const mod = (await import(pathToFileURL(pathIn(m, m.wiki)).href)) as { readonly wikiGame?: WikiGame };
  if (mod.wikiGame === undefined) return null;
  return wikiAskFile(mod.wikiGame.source(), m.id, m.title);
}

/** Writes `<dir>/wiki/ask.json` for the game; its path, or null for a game with no file. */
export async function writeAsk(m: Manifest, dir: string): Promise<string | null> {
  const file = await askFor(m);
  if (file === null) return null;
  const at = join(dir, "wiki", "ask.json");
  mkdirSync(join(dir, "wiki"), { recursive: true });
  writeFileSync(at, `${JSON.stringify(file)}\n`);
  return at;
}

if (import.meta.main) {
  const argv = process.argv.slice(2);
  const m = readManifest(gameArg(argv));
  const outAt = argv.indexOf("--out");
  if (outAt < 0 || argv[outAt + 1] === undefined) {
    console.error("usage: node packages/wiki/bin/ask.ts --game <id> --out <dir>");
    process.exit(2);
  }
  const at = await writeAsk(m, resolve(argv[outAt + 1]!));
  console.log(at === null ? `${m.id} has no terms (yard/games/${m.id}/wiki/terms.ts) and no static wiki of its own: no ask file` : `wrote ${at}`);
}
