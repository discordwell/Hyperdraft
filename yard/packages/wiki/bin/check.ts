// `pnpm wiki:check`: builds the wiki in memory and runs every check without
// writing the site. `--raise-baseline` first records today's rule coverage as
// the floor the build may never drop below. `--game ID` names the game (default four-dollars), whose wiki module its
// manifest names (which-game.ts); one whose manifest names none is built from its pack alone, and `pnpm game` lists
// this step as not run for it.

import { buildWiki, report } from "../src/build.ts";
import { wikiOf } from "./which-game.ts";

const { manifest, game, from } = await wikiOf(process.argv.slice(2), "pnpm wiki:check");
if (from === "pack") console.log(`${manifest.id}'s manifest names no wiki module: this is its pack's wiki alone (packages/wiki/src/pack.ts packWiki), with no page of its own words`);

const result = buildWiki(game, { raiseBaseline: process.argv.includes("--raise-baseline") });
console.log(report(result));
if (!result.ok) {
  console.error("wiki check failed");
  process.exit(1);
}
