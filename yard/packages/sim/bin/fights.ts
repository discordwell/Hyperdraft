// Fight by fight: whole runs with the fight log (src/fight-log.ts) on every
// step, summed per case and per case kind (src/fight-table.ts). With --a and
// --b, two configurations on the same seeds, each fight paired by seed.
//
//   pnpm sim:fights --skill newcomer --runs 200 --seeds dev --workers 4
//   pnpm sim:fights --a "--skill expert" --b "--skill expert --content enemies.peacoat.hp=42" --runs 150 --workers 4
//   pnpm sim:fights ... --case big_sals_back_office,twelve_dollars_and_a_watch
//
// The flags are sim:runs's (src/cli.ts); outside --a and --b they apply to
// both arms. --case keeps the named cases in the tables (runs are played
// whole either way). Writes the rows and tables as JSON under out/.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chunk, describeSpec, fightLogRuns, fightTable, formatFightPairs, formatFightTable, loadGame, oneGame, pairFights, parseFlags, runJobs, seedsOf, splitFlags, applyOverrides } from "../src/index.ts";
import type { FightRunRow, RunFlags, Task } from "../src/index.ts";

const argv = process.argv.slice(2);
let aText: string | null = null;
let bText: string | null = null;
let only: Set<string> | null = null;
const shared: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--a") aText = argv[++i] ?? "";
  else if (argv[i] === "--b") bText = argv[++i] ?? "";
  else if (argv[i] === "--case") only = new Set((argv[++i] ?? "").split(",").filter((x) => x.length > 0));
  else shared.push(argv[i]!);
}
if ((aText === null) !== (bText === null)) throw new Error("give both --a and --b, or neither");
const base = parseFlags(shared);
const arms: RunFlags[] = aText === null ? [base] : [parseFlags([...shared, ...splitFlags(aText)]), parseFlags([...shared, ...splitFlags(bText!)])];
oneGame(arms);
const seeds = seedsOf(base.pool, base.runs, base.from);
const chunks = chunk(seeds, base.taskSize);
// Tasks interleave the arms per chunk, so both arms finish the same seeds together.
const tasks: Task[] = chunks.flatMap((s) => arms.map((f) => ({ game: f.game, spec: f.spec, seeds: s, difficulty: f.difficulty, overrides: f.overrides })));
const where = `${base.pool}[${base.from}..${base.from + base.runs})`;

const t0 = performance.now();
let done = 0;
const results =
  base.workers === 0
    ? await (async () => {
        const game = await loadGame(base.game);
        return tasks.map((t) => ({ rows: fightLogRuns(applyOverrides(game, t.overrides), t) }));
      })()
    : await runJobs("fightLog", tasks, base.workers, () => {
        done++;
        process.stderr.write(`\r${done}/${tasks.length} tasks`);
      });
process.stderr.write("\n");
const wall = (performance.now() - t0) / 1000;
const rowsOf = (arm: number): FightRunRow[] => chunks.flatMap((_, c) => results[c * arms.length + arm]?.rows ?? []);

const labels = arms.map((f) => describeSpec(f));
let json: unknown;
if (arms.length === 1) {
  const rows = rowsOf(0);
  const t = fightTable(rows, only);
  console.log(formatFightTable(t, `${labels[0]} on ${where}`));
  json = { label: labels[0], seeds: where, flags: base, table: t, rows };
} else {
  const ra = rowsOf(0);
  const rb = rowsOf(1);
  const p = pairFights(ra, rb, only);
  console.log(formatFightPairs(p, labels[0]!, labels[1]!));
  console.log(`seeds ${where}`);
  json = { a: labels[0], b: labels[1], seeds: where, pairs: p, rowsA: ra, rowsB: rb };
}
const threads = base.workers === 0 ? 1 : Math.min(base.workers, tasks.length);
console.log(`\nwall ${wall.toFixed(1)} s on ${threads} threads; ${((wall * threads) / Math.max(1, seeds.length * arms.length)).toFixed(2)} s per run per thread`);
const out = base.out !== null ? resolve(base.out) : fileURLToPath(new URL(`../out/fights-${base.pool}-${base.from}-${base.runs}${arms.length === 2 ? "-ab" : ""}.json`, import.meta.url));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(json));
console.log(`JSON: ${out}`);
