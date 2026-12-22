// The skill dial: T2 with the fallible variant (src/bots.ts) at several
// epsilons on the same seeds, so a later step can match a setting to measured
// model players. Per epsilon: Act 1 win rate, HP as the boss case starts, and
// deaths per case.
//
//   node packages/sim/bin/dial.ts --eps 0,1,3,8,20 [--runs 500] [--seeds dev] [--workers N] [--out PATH] [base flags of sim:runs]

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { chunk, describeSpec, mergeStats, newStats, parseFlags, runPool, seedsOf } from "../src/index.ts";
import type { Stats, Task } from "../src/index.ts";

const argv = process.argv.slice(2);
let eps: number[] = [0, 1, 3, 8, 20];
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--eps") eps = (argv[++i] ?? "").split(",").map(Number);
  else rest.push(argv[i]!);
}
const flags = parseFlags(rest);
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
const chunks = chunk(seeds, flags.taskSize);
const specOf = (e: number) => (e === 0 ? flags.spec : { ...flags.spec, fallible: { epsilon: e, salt: 17 } });
const tasks: Task[] = eps.flatMap((e) => chunks.map((s) => ({ game: flags.game, spec: specOf(e), seeds: s, difficulty: flags.difficulty, overrides: flags.overrides })));
const t0 = performance.now();
let done = 0;
const results = await runPool(tasks, flags.workers, () => {
  done++;
  process.stderr.write(`\r${done}/${tasks.length} tasks`);
});
process.stderr.write("\n");
const stats: Stats[] = eps.map((_, a) => {
  const s = newStats();
  for (const r of results.slice(a * chunks.length, (a + 1) * chunks.length)) if (r !== undefined) mergeStats(s, r.stats);
  return s;
});
const cases = [...new Set(stats.flatMap((s) => Object.keys(s.encounters)))].filter((c) => stats.some((s) => (s.encounters[c]?.deaths ?? 0) > 0)).sort();
const pc = (n: number, d: number) => (d === 0 ? "-" : `${((100 * n) / d).toFixed(1)}%`);
console.log(`base: ${describeSpec({ spec: flags.spec, overrides: flags.overrides, difficulty: flags.difficulty, gameId: flags.gameId })} on ${flags.pool}[${flags.from}..${flags.from + seeds.length})`);
console.log(`epsilon   won     boss reached  HP at boss   ${cases.map((c) => c.slice(0, 18).padEnd(19)).join("")}`);
eps.forEach((e, a) => {
  const s = stats[a]!;
  const deaths = cases.map((c) => {
    const x = s.encounters[c];
    return `${x?.deaths ?? 0}/${x?.played ?? 0}`.padEnd(19);
  });
  console.log(`${String(e).padEnd(8)}  ${pc(s.won, s.runs).padEnd(7)} ${pc(s.bossReached, s.runs).padEnd(12)}  ${(s.bossHpSum / Math.max(1, s.bossReached)).toFixed(1).padEnd(11)}  ${deaths.join("")}`);
});
console.log("(deaths per case: deaths/played)");
console.log(`wall ${((performance.now() - t0) / 1000).toFixed(0)} s`);
const file = resolve(flags.out ?? "packages/sim/out/dial.json");
mkdirSync(dirname(file), { recursive: true });
writeFileSync(
  file,
  JSON.stringify(
    eps.map((e, a) => {
      const s = stats[a]!;
      return { epsilon: e, runs: s.runs, won: s.won, bossReached: s.bossReached, bossHp: s.bossHpSum / Math.max(1, s.bossReached), deaths: Object.fromEntries(Object.entries(s.encounters).map(([c, x]) => [c, { deaths: x.deaths, played: x.played }])) };
    }),
    null,
    1,
  ),
);
console.log(`JSON: ${file}`);
