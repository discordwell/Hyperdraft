// Writes data/rules.json from bible part 1 section 2. Run after the bible's
// rules change: `pnpm --filter @yard/wiki rules`. The wiki's checks fail while
// the JSON and the bible disagree. `--game ID` names the game (default four-dollars); the bible read is its wiki's,
// so one with no wiki is refused (which-game.ts).

import { writeFileSync } from "node:fs";
import { RULES_JSON_PATH, extractFromBible, numberingProblems } from "../src/rules.ts";
import { wikiGame } from "./which-game.ts";

wikiGame(process.argv.slice(2), "the wiki's rules extraction");

const book = extractFromBible();
const problems = numberingProblems(book);
if (problems.length > 0) {
  console.error(problems.join("\n"));
  process.exit(1);
}
writeFileSync(RULES_JSON_PATH, `${JSON.stringify(book, null, 2)}\n`);
console.log(`${book.rules.length} rules in ${book.sections.length} sections -> ${RULES_JSON_PATH}`);
