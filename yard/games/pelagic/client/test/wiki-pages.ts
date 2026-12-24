// The pages Pelagic's in-game wiki holds, as the build writes them beside the page (packages/wiki/bin/ask.ts: the game's
// terms, cards, keepsakes, foes and rules), for the tests that hold every thing the client draws to a page the wiki has.

import type { EnemyDef } from "../../../../packages/core/src/index.ts";
import { shellAskFile, spoilerFoe } from "../../../../packages/wiki/src/ask.ts";
import { game } from "../../content/index.ts";
import manifest from "../../game.json" with { type: "json" };
import { terms } from "../../wiki/terms.ts";

/** Every page id of the wiki file. */
export const WIKI_PAGES: ReadonlySet<string> = new Set(shellAskFile(game, manifest.id, manifest.title, terms).pages.map((p) => p.id));

/** A foe's page the wiki hides until asked (one first met in the last act): named on its plate, with no way to it yet. */
export function hiddenFoe(page: string): boolean {
  if (!page.startsWith("e:")) return false;
  const def = (game.content.enemies as Readonly<Record<string, EnemyDef | undefined>>)[page.slice(2)];
  return def !== undefined && spoilerFoe(game, def);
}
