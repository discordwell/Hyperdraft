// `pnpm wiki:build`: builds the wiki into packages/wiki/dist (or --out DIR),
// running every check; exits 1 if any fails. The output is plain files with
// relative links: serve the folder from any path, or open index.html. The
// build's report (checks.html) goes to report/ beside the output, never into it. `--game ID` names the game (default
// four-dollars), whose wiki module its manifest names; one whose manifest names none is built from its pack alone
// (which-game.ts).

import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildWiki, report } from "../src/build.ts";
import { wikiOf } from "./which-game.ts";

const args = process.argv.slice(2);
const { manifest, game, from } = await wikiOf(args, "pnpm wiki:build");
if (from === "pack") console.log(`${manifest.id}'s manifest names no wiki module: this is its pack's wiki alone (packages/wiki/src/pack.ts packWiki), with no page of its own words`);
const outAt = args.indexOf("--out");
const out = outAt >= 0 && args[outAt + 1] !== undefined ? resolve(args[outAt + 1]!) : fileURLToPath(new URL("../dist", import.meta.url));

const result = buildWiki(game);
rmSync(out, { recursive: true, force: true });
for (const [path, body] of result.files) {
  const file = join(out, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}
// The art run's finals the pages show (src/pictures.ts), copied beside them.
for (const [path, from] of result.art) {
  const file = join(out, path);
  mkdirSync(dirname(file), { recursive: true });
  copyFileSync(from, file);
}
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
  console.error("wiki build failed: a check above failed");
  process.exit(1);
}
