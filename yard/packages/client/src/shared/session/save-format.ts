// The save format this build accepts, published beside the page as
// `save-format.json` (scripts/save-format.ts, after `vite build`). A site that
// serves the build (HYPERDRAFT's roguelike shelf) reads it to tell a run the
// game will continue from a save it will refuse as "from another build", so
// it never offers to continue a run the title will not load.

import type { Game } from "@yard/core";
import { SCHEMA, dealsOf, variantsOf, withNamedTuning } from "@yard/core";
import { SAVE_KEY, STORAGE_PREFIX, hashOf } from "./save.ts";

export type SaveFormat = {
  /** The localStorage key the save lives under. */
  readonly key: string;
  /** What every key the client keeps starts with: the site's build refuses two games with one (save.ts STORAGE_PREFIX). */
  readonly storage: string;
  /** The envelope fields `readSave` checks: a save loads only when all three match. */
  readonly v: 1;
  readonly schema: number;
  /** The default variant's content hash. */
  readonly contentHash: string;
  /** Each variant's content hash by name (BUILD.md V1), and each deal's: a save carries the hash of the one it plays. */
  readonly variants: Readonly<Record<string, string>>;
  /**
   * The content hash of each build the game has retired (Game.retired). A save carrying one continues on the game as
   * it is (save.ts readSave), so the site may say Continue for it; the title still refuses one that holds a card or
   * relic the content no longer has.
   */
  readonly retired: readonly string[];
  /** The game goes on with a save of any earlier build that its content can still show (Game.anyBuild), listed above or not. */
  readonly anyBuild?: true;
};

export function saveFormat(game: Game): SaveFormat {
  const variants = Object.fromEntries([...variantsOf(game).map((v) => v.name), ...dealsOf(game).map((d) => d.tuning)].map((name) => [name, hashOf(withNamedTuning(game, name))]));
  return { key: SAVE_KEY, storage: STORAGE_PREFIX, v: 1, schema: SCHEMA, contentHash: hashOf(game), variants, retired: (game.retired ?? []).map((r) => r.contentHash), ...(game.anyBuild === true ? { anyBuild: true as const } : {}) };
}
