// The fixture games (repo/README.md): their manifests read with `repo/` as the repository's root, as `readManifest`
// reads a live game's with the real one. A test that needs pictures, or writes, takes a copy (`fixtureCopy`).

import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { parseManifest } from "../../../packages/core/node/manifest.ts";

/** The fixtures' repository root. */
export const FIXTURE_ROOT = join(import.meta.dirname, "repo");

export type FixtureGame = "lamp" | "lamp-lit";

/** A fixture game's manifest, read from `root` (the fixtures' own, or a copy's). */
export function fixtureManifest(id: FixtureGame, root = FIXTURE_ROOT): Manifest {
  const shown = `yard/games/${id}/game.json`;
  return parseManifest(JSON.parse(readFileSync(join(root, shown), "utf8")), id, shown, root, (p) => existsSync(join(root, p)));
}

/** A copy of the fixtures' root in the OS temp folder, for a test that writes into it. */
export function fixtureCopy(): { readonly root: string; remove(): void } {
  const root = join(mkdtempSync(join(tmpdir(), "yard-fixtures-")), "repo");
  cpSync(FIXTURE_ROOT, root, { recursive: true });
  return { root, remove: () => rmSync(join(root, ".."), { recursive: true, force: true }) };
}
