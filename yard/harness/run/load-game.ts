// A game's pack by the game's id.

import type { Game } from "../../packages/core/src/index.ts";
import { packUrl, readManifest } from "../../packages/core/node/manifest.ts";
import { onCore } from "../../packages/core/src/manifest.ts";

/** Game `id`, from its manifest (packages/core/src/manifest.ts). An unknown id is a ManifestError that names the known ones. */
export async function loadGame(id: string): Promise<Game> {
  const m = onCore(readManifest(id));
  const mod = (await import(packUrl(m))) as Record<string, unknown>;
  const game = mod[m.pack.export] as Game | undefined;
  if (typeof game !== "object" || game === null || !("content" in game) || !("rules" in game)) throw new Error(`${m.pack.module} has no game export '${m.pack.export}'`);
  return game;
}
