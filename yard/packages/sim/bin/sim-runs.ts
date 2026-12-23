// Whole runs with a bot over a seed pool, on a worker pool. Prints the readable
// tables (metrics.ts formatStats) and writes the stats and one row per run as
// JSON.
//
//   pnpm sim:runs --bot t2 --runs N --seeds dev [--tuning k=v] [--archetype X] [--omit id] [--prefer id]
//
// Every flag is listed in src/cli.ts.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chunk, describeSpec, formatStats, gitCommit, mergeStats, newStats, parseFlags, runPool, runTask, seedsOf } from "../src/index.ts";
import type { RunRow, Task, TaskResult } from "../src/index.ts";

const flags = parseFlags(process.argv.slice(2));
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
// --runlog: each run's log in the run log format (BRIEF 5.13), played by the named skill or the bot, and its habits.
const runlog = flags.runlog === null ? undefined : { dir: resolve(flags.runlog), who: [flags.skill ?? flags.spec.bot, flags.spec.habits].filter((x) => x !== undefined).join("-"), commit: gitCommit() };
const tasks: Task[] = chunk(seeds, flags.taskSize).map((s) => ({ game: flags.game, spec: flags.spec, seeds: s, difficulty: flags.difficulty, overrides: flags.overrides, tier0: flags.tier0, ...(runlog === undefined ? {} : { runlog }) }));
const label = `${describeSpec(flags)} on ${flags.pool}[${flags.from}..${flags.from + flags.runs})`;

const t0 = performance.now();
let done = 0;
const results: (TaskResult | undefined)[] =
  flags.workers === 0
    ? await (async () => {
        const out: TaskResult[] = [];
        for (const t of tasks) out.push(await runTask(t));
        return out;
      })()
    : await runPool(tasks, flags.workers, () => {
        done++;
        process.stderr.write(`\r${done}/${tasks.length} tasks`);
      });
process.stderr.write("\n");
const wall = (performance.now() - t0) / 1000;

const stats = newStats();
const rows: RunRow[] = [];
for (const r of results) {
  if (r === undefined) continue;
  mergeStats(stats, r.stats);
  rows.push(...r.rows);
}
console.log(formatStats(stats, label));
console.log(`\nwall ${wall.toFixed(1)} s on ${flags.workers === 0 ? 1 : Math.min(flags.workers, tasks.length)} threads; ${(stats.seconds / Math.max(1, stats.runs)).toFixed(3)} s per run per thread`);

const out = flags.out !== null ? resolve(flags.out) : fileURLToPath(new URL(`../out/runs-${flags.spec.bot}-${flags.pool}-${flags.runs}.json`, import.meta.url));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ label, flags, wallSeconds: wall, stats, rows }, null, 1));
console.log(`JSON: ${out}`);
