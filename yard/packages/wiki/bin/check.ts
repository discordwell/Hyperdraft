// `pnpm wiki:check`: builds the wiki in memory and runs every check without
// writing the site. `--raise-baseline` first records today's rule coverage as
// the floor the build may never drop below. `--tuning NAME` checks it under one of the game's named tunings.

import { buildWiki, report } from "../src/build.ts";

const tuningAt = process.argv.indexOf("--tuning");
const tuning = tuningAt >= 0 ? process.argv[tuningAt + 1] : undefined;
const result = buildWiki({ raiseBaseline: process.argv.includes("--raise-baseline"), ...(tuning === undefined ? {} : { tuning }) });
console.log(report(result));
if (!result.ok) {
  console.error("wiki check failed");
  process.exit(1);
}
