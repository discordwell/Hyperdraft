// A game's manifest read from disk: `yard/games/<id>/game.json` (../src/manifest.ts holds its shape and the reading of
// `--game`). `readManifest` is the one read every command makes; an unknown id is one error that lists the known ones.
// This file is outside core/src so that core's engine keeps no platform access (core/test/determinism.test.ts);
// the commands, the loops and the harness import it by its path.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Manifest } from "../src/manifest.ts";
import { ManifestError, isGameId, parseManifest } from "../src/manifest.ts";

export * from "../src/manifest.ts";

/** The repository's root: yard/packages/core/node -> four folders up. */
const ROOT = resolve(import.meta.dirname, "../../../..");
const GAMES = join(ROOT, "yard", "games");

/** The ids of every game with a manifest, sorted. */
export function gameIds(): string[] {
  if (!existsSync(GAMES)) return [];
  return readdirSync(GAMES)
    .filter((id) => isGameId(id) && existsSync(join(GAMES, id, "game.json")))
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
}

/** The manifest of game `id`. Throws a ManifestError that names the known ids when there is no such game. */
export function readManifest(id: string): Manifest {
  const file = join(GAMES, id, "game.json");
  const shown = `yard/games/${id}/game.json`;
  if (!isGameId(id) || !existsSync(file)) throw new ManifestError(`no game '${id}'; the games are ${gameIds().join(", ")} (each one's manifest is yard/games/<id>/game.json)`);
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(file, "utf8"));
  } catch (e) {
    throw new ManifestError(`${shown} is not JSON: ${e instanceof Error ? e.message : String(e)}`);
  }
  return parseManifest(raw, id, shown, ROOT, (p) => existsSync(join(ROOT, p)));
}

/** A path of the manifest, absolute. */
export const pathIn = (m: Manifest, p: string): string => join(m.root, p);

/** The pack's module as a file URL, which `import()` loads on this thread or a worker's. */
export const packUrl = (m: Manifest): string => pathToFileURL(pathIn(m, m.pack.module)).href;
