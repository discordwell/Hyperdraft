// The fixture games (repo/README.md): their manifests read with `repo/` as the repository's root, as `readManifest`
// reads a live game's with the real one.

import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Manifest } from "../../../packages/core/node/manifest.ts";
import { parseManifest } from "../../../packages/core/node/manifest.ts";

/** The fixtures' repository root. */
const ROOT = join(import.meta.dirname, "repo");

export type FixtureGame = "lamp" | "lamp-lit";

/** A fixture game's manifest. */
export function fixtureManifest(id: FixtureGame): Manifest {
  const shown = `yard/games/${id}/game.json`;
  return parseManifest(JSON.parse(readFileSync(join(ROOT, shown), "utf8")), id, shown, ROOT, (p) => existsSync(join(ROOT, p)));
}
