// `pnpm wiki:build`: builds the wiki into packages/wiki/dist (or --out DIR; --tuning NAME for one of the game's named
// tunings, BRIEF 5.11),
// running every check; exits 1 if any fails. The output is plain files with
// relative links: serve the folder from any path, or open index.html.

import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildWiki, report } from "../src/build.ts";

const args = process.argv.slice(2);
const outAt = args.indexOf("--out");
const out = outAt >= 0 && args[outAt + 1] !== undefined ? resolve(args[outAt + 1]!) : fileURLToPath(new URL("../dist", import.meta.url));

const tuningAt = args.indexOf("--tuning");
const result = buildWiki(tuningAt >= 0 && args[tuningAt + 1] !== undefined ? { tuning: args[tuningAt + 1]! } : {});
rmSync(out, { recursive: true, force: true });
for (const [path, body] of result.files) {
  const file = join(out, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, body);
}
console.log(report(result));
console.log(`wrote ${result.files.size} files to ${out}`);
if (!result.ok) {
  console.error("wiki build failed: a check above failed");
  process.exit(1);
}
