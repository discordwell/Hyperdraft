// `pnpm wiki:build`: builds the wiki into packages/wiki/dist (or --out DIR),
// running every check; exits 1 if any fails. The output is plain files with
// relative links: serve the folder from any path, or open index.html. The
// build's report (checks.html) goes to report/ beside the output, never into it. `--game ID` names the game (default
// four-dollars), whose wiki module its manifest names; one whose manifest names none is built from its pack alone
// (which-game.ts). `--advise`, as the site's shelf builds it: a check that fails is said, and the pages, which are
// written by then, are not held back for it (a gate advises, 2026-12-21). The one check that plays the foes' fights, a
// minute and a half of Mothlight's, is left there to `pnpm wiki:check`: no page is made of it.

import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { picturesCache } from "../../shell/node/pictures.ts";
import { buildWiki, report } from "../src/build.ts";
import { carried } from "../src/pictures.ts";
import { loadPlan } from "../src/plan/load.ts";
import { planFaults } from "../src/plan/plan.ts";
import { wikiOf } from "./which-game.ts";

const args = process.argv.slice(2);
const { manifest, game, from } = await wikiOf(args, "pnpm wiki:build");
if (from === "pack") console.log(`${manifest.id}'s manifest names no wiki module: this is its pack's wiki alone (packages/wiki/src/pack.ts packWiki), with no page of its own words`);
const outAt = args.indexOf("--out");
const out = outAt >= 0 && args[outAt + 1] !== undefined ? resolve(args[outAt + 1]!) : fileURLToPath(new URL("../dist", import.meta.url));

// What a run gives (src/plan/), for a game that says it. A plan that cannot be read is said and holds the wiki back from nothing.
const planned = await loadPlan(manifest, game).catch((e: unknown) => (console.error(`${manifest.id}'s plan cannot be read: ${e instanceof Error ? e.message : String(e)}`), null));
for (const f of planned === null ? [] : planFaults(planned.plan)) console.error(`${manifest.id}'s plan: ${f}`);
const advise = args.includes("--advise");
const result = buildWiki(game, { fights: !advise, ...(planned === null ? {} : { plan: planned.plan }) });
rmSync(out, { recursive: true, force: true });
for (const [path, body] of result.files) {
  const file = join(out, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}
// The art run's finals the pages show (src/pictures.ts), copied beside them, a list's small; four copies are made at once.
const [toCarry, cache] = [[...result.art], picturesCache(fileURLToPath(new URL("../../shell", import.meta.url)))];
await Promise.all(
  [1, 2, 3, 4].map(async () => {
    for (let next = toCarry.pop(); next !== undefined; next = toCarry.pop()) {
      const [path, from] = next, file = join(out, path);
      mkdirSync(dirname(file), { recursive: true });
      copyFileSync(await carried(path, from, cache), file);
    }
  }),
);
// The build's report is not a page of the player's site: it is written beside the site, in report/, and its links
// reach the site's pages through a base.
const reportDir = join(dirname(out), "report");
rmSync(reportDir, { recursive: true, force: true });
mkdirSync(reportDir, { recursive: true });
const base = `${relative(reportDir, out).split("\\").join("/")}/`;
writeFileSync(join(reportDir, "checks.html"), result.report.replace("<head>", `<head>\n<base href="${base}">`));
console.log(report(result));
console.log(`wrote ${result.files.size} files to ${out}, and the build's report to ${join(reportDir, "checks.html")}`);
if (!result.ok) {
  console.error(advise ? "a check above failed: advice, the pages are written" : "wiki build failed: a check above failed");
  if (!advise) process.exit(1);
}
