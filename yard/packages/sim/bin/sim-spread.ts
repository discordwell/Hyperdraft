// pnpm sim:spread: the draw's spread (act1-rulings: "for one deck in one case, the spread across shuffles is wide";
// src/fights.ts spreadRuns). Each ordinary case a preset's runs follow is played again from the board it was followed
// from, the same deck into the same case, on --samples other shuffles; prints how far the cost moves with the draw
// alone, beside how far it moves between fights.
//
//   pnpm sim:spread --skill expert --runs 60 --seeds dev --samples 8 --workers 4
//
// The flags are sim:runs's (src/cli.ts) plus --samples N (default 8).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { SpreadJob, SpreadRow } from "../src/index.ts";
import { chunk, describeSpec, parseFlags, runJobs, seedsOf } from "../src/index.ts";

const argv = process.argv.slice(2);
const at = argv.indexOf("--samples");
const samples = at >= 0 ? Math.max(2, Number(argv.splice(at, 2)[1])) : 8;
const flags = parseFlags(argv);
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
const jobs: SpreadJob[] = chunk(seeds, 2).map((s) => ({ game: flags.game, spec: flags.spec, seeds: s, difficulty: flags.difficulty, overrides: flags.overrides, samples }));
let done = 0;
const results = await runJobs("spread", jobs, Math.max(1, flags.workers), () => {
  done++;
  process.stderr.write(`\r${done}/${jobs.length} jobs`);
});
process.stderr.write("\n");
const rows: SpreadRow[] = results.flatMap((r) => r ?? []);

const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const sd = (xs: readonly number[]) => {
  const m = mean(xs);
  return Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, xs.length - 1));
};
const pc = (x: number) => `${(100 * x).toFixed(0)}%`;
const line = (name: string, rs: readonly SpreadRow[]) => {
  const within = mean(rs.map((r) => sd(r.hp)));
  const between = sd(rs.map((r) => mean(r.hp)));
  const range = mean(rs.map((r) => Math.max(...r.hp) - Math.min(...r.hp)));
  const wide = rs.filter((r) => Math.max(...r.hp) - Math.min(...r.hp) >= 5).length / Math.max(1, rs.length);
  const both = rs.filter((r) => r.hp.some((x) => x <= 1) && r.hp.some((x) => x >= 5)).length / Math.max(1, rs.length);
  return `  ${name.padEnd(32)} ${String(rs.length).padStart(4)} fights; HP lost a shuffle ${mean(rs.flatMap((r) => r.hp)).toFixed(1)}; spread within a fight (SD) ${within.toFixed(1)}, best to worst ${range.toFixed(1)}; between fights (SD of means) ${between.toFixed(1)}; best and worst 5+ apart ${pc(wide)}; a clean shuffle and a costly one (5+) ${pc(both)}`;
};
console.log(`The draw's spread: ${describeSpec(flags)} on ${flags.pool}[${flags.from}..${flags.from + flags.runs}), each followed ordinary case on ${samples} shuffles from the board it was followed from`);
console.log(line("all ordinary", rows));
const byCase = new Map<string, SpreadRow[]>();
for (const r of rows) byCase.set(r.caseId, [...(byCase.get(r.caseId) ?? []), r]);
for (const [k, rs] of [...byCase.entries()].sort((a, b) => b[1].length - a[1].length)) if (rs.length >= 5) console.log(line(k, rs));
const out = flags.out !== null ? resolve(flags.out) : fileURLToPath(new URL(`../out/spread-${flags.pool}-${flags.from}-${flags.runs}.json`, import.meta.url));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ flags: describeSpec(flags), samples, rows }));
console.log(`JSON: ${out}`);
