// pnpm discover:pass DIR [--seeds 1,2]
//
// The pass from seeds run apart: reads DIR/seed-N/report.json for each seed (every seed folder in DIR by default) and
// writes DIR/pass.md and pass.json, as `pnpm discover` does after its last seed. A claim is a finding only when it
// holds at every seed; with one seed, every claim is one run, not a finding.

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ONE_RUN, passOf, renderPass } from "../src/index.ts";
import type { Report } from "../src/index.ts";

const argv = process.argv.slice(2);
const dir = argv.find((a) => !a.startsWith("--") && argv[argv.indexOf(a) - 1] !== "--seeds");
if (dir === undefined) throw new Error("pnpm discover:pass DIR [--seeds 1,2]");
const i = argv.indexOf("--seeds");
const seeds = i >= 0 ? (argv[i + 1] ?? "").split(",").map(Number) : readdirSync(dir).flatMap((f) => (/^seed-\d+$/.test(f) ? [Number(f.slice(5))] : [])).sort((a, b) => a - b);
const reports = seeds.map((s) => {
  const file = join(dir, `seed-${s}`, "report.json");
  if (!existsSync(file)) throw new Error(`no report at ${file}`);
  return JSON.parse(readFileSync(file, "utf8")) as Report;
});
const pass = passOf(reports);
writeFileSync(join(dir, "pass.json"), JSON.stringify(pass, null, 1));
writeFileSync(join(dir, "pass.md"), renderPass(pass));
console.log(`wrote ${join(dir, "pass.md")}`);
if (seeds.length === 1) console.log(`one seed: ${ONE_RUN}`);
console.log(`gauntlet the same at every seed: ${pass.gauntletSame ? "yes" : "no"}; top uses shared: ${pass.uses.shared.length} of ${pass.uses.bySeed[0]?.length ?? 0}; choice orders the same: ${pass.orders.map((o) => `${o.type} ${o.same ? "yes" : "no"}`).join(", ") || "none read"}`);
for (const c of pass.claims) console.log(`${c.status === "finding" ? "FINDING" : c.status}: ${c.kind} ${c.subject.join("+")}: ${c.claim} (${c.bySeed.join(", ")})`);
