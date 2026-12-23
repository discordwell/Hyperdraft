// node packages/discover/bin/draft.ts --pass DIR --policy IN --scale K [--add] --out OUT
//
// The lab's drafter (src/draft.ts): reads the pass's reports (DIR/seed-N/report.json), sets each card's own weight in
// the run policy IN to K times its lab worth a copy (HP left at a gauntlet fight's end), or with --add adds that to the
// weight it has, and writes the policy to OUT
// with a note in its `about` of where the weights came from. Prints each card's worth, best first.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cardWorths, draftWeights } from "../src/index.ts";
import type { Report } from "../src/index.ts";

const argv = process.argv.slice(2);
const flag = (name: string): string | undefined => {
  const i = argv.indexOf(name);
  return i < 0 ? undefined : argv[i + 1];
};
const dir = flag("--pass");
const input = flag("--policy");
const out = flag("--out");
const scale = Number(flag("--scale") ?? 1);
const add = argv.includes("--add");
if (dir === undefined || input === undefined || out === undefined || !Number.isFinite(scale)) throw new Error("--pass DIR, --policy IN, --out OUT and a numeric --scale are needed");
const reports = readdirSync(dir)
  .filter((d) => /^seed-\d+$/.test(d) && existsSync(join(dir, d, "report.json")))
  .map((d) => JSON.parse(readFileSync(join(dir, d, "report.json"), "utf8")) as Report);
if (reports.length === 0) throw new Error(`${dir} holds no seed-N/report.json`);
const worths = cardWorths(reports).sort((a, b) => b.worth - a.worth);
for (const w of worths) console.log(`${w.card}\t${w.worth.toFixed(2)}\tshell ${w.shell.toFixed(2)}\tbest ${w.best === null ? "-" : w.best.toFixed(2)}`);
const policy = JSON.parse(readFileSync(input, "utf8")) as { readonly about: Record<string, unknown>; readonly weights: Record<string, number> };
const about = { ...policy.about, drafter: `each card's own weight ${add ? "has added" : "is"} ${scale} times its worth a copy in HP left, read by the lab at seeds ${reports.map((r) => r.seed).join(", ")} (act ${reports[0]!.act}, ${reports[0]!.difficulty}; packages/discover/bin/draft.ts)` };
writeFileSync(out, `${JSON.stringify({ ...policy, about, weights: draftWeights(policy.weights, worths, scale, add) }, null, 1)}\n`);
console.log(`wrote ${out}: ${worths.length} cards at scale ${scale}${add ? ", added" : ""}`);
