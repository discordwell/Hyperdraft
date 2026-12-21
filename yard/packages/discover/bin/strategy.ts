// node packages/discover/bin/strategy.ts --pass DIR --out FILE [--with FILE ...]
//
// The strategy file (src/strategy.ts) from a pass: DIR/seed-N/report.json and DIR/pass.json. Each --with names a JSON
// object whose fields are added as they stand (the ladder, a note for each boss and elite, the drafter): what the lab
// does not read. Writes FILE (a game's `players/strategy.json`), which `pnpm yard owner-runs --strategy` takes.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { strategyOf } from "../src/index.ts";
import type { Pass, Report } from "../src/index.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const dir = flag("--pass");
const out = flag("--out");
if (dir === undefined || out === undefined) throw new Error("--pass DIR and --out FILE are needed");
const reports = readdirSync(dir)
  .filter((d) => /^seed-\d+$/.test(d) && existsSync(join(dir, d, "report.json")))
  .map((d) => JSON.parse(readFileSync(join(dir, d, "report.json"), "utf8")) as Report)
  .sort((a, b) => a.seed - b.seed);
if (reports.length === 0) throw new Error(`${dir} holds no seed-N/report.json`);
const pass = JSON.parse(readFileSync(join(dir, "pass.json"), "utf8")) as Pass;
const extra = argv.flatMap((a, i) => (a === "--with" ? [JSON.parse(readFileSync(argv[i + 1]!, "utf8")) as Record<string, unknown>] : []));
const strategy = Object.assign({}, strategyOf(reports, pass), ...extra);
// The file is committed: a path the lab wrote under this checkout (its pilot's policy) is written from the checkout's root.
writeFileSync(out, `${JSON.stringify(strategy, null, 1).split(`${resolve(".")}/`).join("")}\n`);
console.log(`wrote ${out}: ${strategy.uses.length} uses, ${strategy.upgrades.length} upgrades, ${strategy.pairs.length} pairs, ${strategy.claims.length} claims`);
