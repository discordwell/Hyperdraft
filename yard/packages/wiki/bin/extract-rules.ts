// Writes a game's rules data from its bible's part 1 section 2 (the first game's: data/rules.json from
// docs/yard/noir/bible/01-mechanics.md). Run after the bible's rules change: `pnpm --filter @yard/wiki rules`. The
// wiki's checks fail while the data and the bible disagree. `--game ID` names the game (default four-dollars); the
// bible and the data are its wiki's (which-game.ts), and a game whose rules data is its own source has no bible to read.

import { writeFileSync } from "node:fs";
import { extractFromBible, numberingProblems } from "../src/rules.ts";
import { wikiOf } from "./which-game.ts";

const { manifest, game } = await wikiOf(process.argv.slice(2), "the wiki's rules extraction");
if (game.bible === null || typeof game.rules !== "string") {
  console.error(`${manifest.id}'s rules data (${typeof game.rules === "string" ? game.rules : game.rules.source}) is its own source: there is no bible to extract it from`);
  process.exit(1);
}
const out = game.rules;
const book = extractFromBible(game.bible);
const problems = numberingProblems(book);
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
writeFileSync(out, `${JSON.stringify(book, null, 2)}\n`);
console.log(`${book.rules.length} rules in ${book.sections.length} sections -> ${out}`);
