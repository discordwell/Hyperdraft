// `pnpm wiki:check`: builds the wiki in memory and runs every check without
// writing the site. `--raise-baseline` first records today's rule coverage as
// the floor the build may never drop below. `--game ID` names the game (default four-dollars), whose wiki module its
// manifest names (which-game.ts); one with no wiki is refused, and `pnpm game` lists this step as not run for it.

import { buildWiki, report } from "../src/build.ts";
import { wikiOf } from "./which-game.ts";

const { game } = await wikiOf(process.argv.slice(2), "pnpm wiki:check");

const result = buildWiki(game, { raiseBaseline: process.argv.includes("--raise-baseline") });
console.log(report(result));
if (!result.ok) {
  console.error("wiki check failed");
  process.exit(1);
}
