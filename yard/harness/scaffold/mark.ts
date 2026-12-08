// The scaffold's mark, read (BUILD.md Y1). A new game's folder starts with the scaffold's pack (content/index.ts here,
// copied by `yard new`): a stand-in that compiles and plays, not the game's content. A check that counts a game's
// cards, enemies, cases or pictures, or reads its content as the game's (the pool, the art plan, the certificate),
// calls `scaffoldIn` and does not count what it lists: while the list is not empty, the game's content is not built.

import type { Game } from "../../packages/core/src/index.ts";
import { SCAFFOLD_NAME, SCAFFOLD_PREFIX } from "./content/index.ts";

export { SCAFFOLD_NAME, SCAFFOLD_PREFIX };

export type ScaffoldLeft = {
  /** The content still carries the scaffold's name. */
  readonly named: boolean;
  /** Keys of the content's tables that are the scaffold's, as `<table>:<key>`. */
  readonly keys: readonly string[];
};

/** What of the scaffold a game still holds. Empty when the game's own content has replaced it. */
export function scaffoldIn(game: Game): ScaffoldLeft {
  const c = game.content;
  const tables = { cards: c.cards, relics: c.relics, enemies: c.enemies, cases: c.cases, leads: c.leads, people: c.people, flags: c.flags } as const;
  const keys = Object.entries(tables).flatMap(([table, rows]) => Object.keys(rows).filter((k) => k.startsWith(SCAFFOLD_PREFIX)).map((k) => `${table}:${k}`));
  return { named: c.name === SCAFFOLD_NAME, keys };
}

/** Whether a game is still the scaffold's stand-in, wholly or in part. */
export const isScaffold = (game: Game): boolean => {
  const left = scaffoldIn(game);
  return left.named || left.keys.length > 0;
};
