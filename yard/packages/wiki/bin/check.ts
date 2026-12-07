// `pnpm wiki:check`: builds the wiki in memory and runs every check without
// writing the site. `--raise-baseline` first records today's rule coverage as
// the floor the build may never drop below.

import { buildWiki, report } from "../src/build.ts";

const result = buildWiki({ raiseBaseline: process.argv.includes("--raise-baseline") });
console.log(report(result));
if (!result.ok) {
  console.error("wiki check failed");
  process.exit(1);
}
