// The save format this build accepts, published beside the page as
// `save-format.json` (scripts/save-format.ts, after `vite build`). A site that
// serves the build (HYPERDRAFT's roguelike shelf) reads it to tell a run the
// game will continue from a save it will refuse as "from another build", so
// it never offers to continue a run the title will not load.

import type { Game } from "@yard/core";
import { SCHEMA } from "@yard/core";
import { SAVE_KEY, hashOf } from "./save.ts";

export type SaveFormat = {
  /** The localStorage key the save lives under. */
  readonly key: string;
  /** The envelope fields `readSave` checks: a save loads only when all three match. */
  readonly v: 1;
  readonly schema: number;
  readonly contentHash: string;
};

export function saveFormat(game: Game): SaveFormat {
  return { key: SAVE_KEY, v: 1, schema: SCHEMA, contentHash: hashOf(game) };
}
