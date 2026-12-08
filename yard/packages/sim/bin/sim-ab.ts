// Two configurations on the same paired seeds (src/ab.ts). Seeds go out in
// tasks; after every complete prefix of task pairs the summary is updated, and
// the run stops early once the SPRT decides.
//
//   pnpm sim:ab --a "--bot t2" --b "--bot t2 --tuning draw=6" [--runs N] [--seeds dev] [--workers W] [--task-size N] [--out PATH]
//
// --a and --b take the flags of sim:runs (src/cli.ts) for what differs; the
// seed flags given outside them apply to both.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chunk, describeSpec, formatAb, oneGame, parseFlags, runPool, seedsOf, splitFlags, summarise } from "../src/index.ts";
import type { AbSummary, RunRow, Task, TaskResult } from "../src/index.ts";

const argv = process.argv.slice(2);
let aText = "--bot t2";
let bText = "--bot t2";
const shared: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--a") aText = argv[++i] ?? aText;
  else if (argv[i] === "--b") bText = argv[++i] ?? bText;
  else shared.push(argv[i]!);
}
const base = parseFlags(shared);
const a = parseFlags([...shared, ...splitFlags(aText)]);
const b = parseFlags([...shared, ...splitFlags(bText)]);
oneGame([a, b]);
const seeds = seedsOf(base.pool, base.runs, base.from);
const chunks = chunk(seeds, base.taskSize);
// Tasks interleave A and B per chunk, so a prefix of the queue is a prefix of pairs.
const tasks: Task[] = chunks.flatMap((s) => [
  { game: a.game, spec: a.spec, seeds: s, difficulty: a.difficulty, overrides: a.overrides },
  { game: b.game, spec: b.spec, seeds: s, difficulty: b.difficulty, overrides: b.overrides },
]);

const results: (TaskResult | undefined)[] = new Array(tasks.length);
let summary: AbSummary | null = null;
let pairsDone = 0;
const t0 = performance.now();

function prefixRows(): { ra: RunRow[]; rb: RunRow[] } {
  const ra: RunRow[] = [];
  const rb: RunRow[] = [];
  for (let c = 0; c < chunks.length; c++) {
    const x = results[2 * c];
    const y = results[2 * c + 1];
    if (x === undefined || y === undefined) break;
    ra.push(...x.rows);
    rb.push(...y.rows);
  }
  return { ra, rb };
}

await runPool(tasks, base.workers === 0 ? 1 : base.workers, (index, r) => {
  results[index] = r;
  const { ra, rb } = prefixRows();
  if (ra.length === pairsDone) return false;
  pairsDone = ra.length;
  summary = summarise(ra, rb);
  process.stderr.write(`\r${pairsDone} pairs: ${summary.decision}   `);
  return summary.decision !== "continue";
});
process.stderr.write("\n");
const wall = (performance.now() - t0) / 1000;
const { ra, rb } = prefixRows();
const final = summarise(ra, rb);
const labelA = describeSpec(a);
const labelB = describeSpec(b);
console.log(formatAb(final, labelA, labelB));
console.log(`seeds ${base.pool}[${base.from}..${base.from + ra.length}); wall ${wall.toFixed(1)} s${final.decision === "continue" ? "; no decision within --runs" : ""}`);

const out = base.out !== null ? resolve(base.out) : fileURLToPath(new URL(`../out/ab-${base.pool}-${base.runs}.json`, import.meta.url));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ a: labelA, b: labelB, summary: final, rowsA: ra, rowsB: rb }, null, 1));
console.log(`JSON: ${out}`);
