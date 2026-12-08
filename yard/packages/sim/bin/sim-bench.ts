// pnpm sim:bench: the STAND-IN bench (src/bench.ts; act1-rulings, "The build that leaves Act 1"). Until Acts 2 and 3
// exist, the build a player leaves Act 1 with is scored on ten harder fights made from Act 1's cases, each from full
// HP: does this build grow, or did it scrape by.
//
//   pnpm sim:bench --skill expert --runs 50 --seeds dev --workers 4      the builds the expert's runs leave with
//   pnpm sim:bench --starter --workers 4                                  the starter deck alone
//   pnpm sim:bench --skill expert --runs 50 --bare                        each build as it is and without its relics, paired
//   [--bench-skill expert] [--bench-samples 2] [--out PATH]
//
// --bench-skill names who plays the bench fights (default expert, T2); --bench-samples the shuffles each fight is
// played on (default 2). The sim:runs flags (--skill, --content, --hard, ...) set the player whose runs leave the
// builds. Prints each fight's HP lost (a death counting the 70 HP going in) and deaths, and the bench's value of a
// build (the mean over its fights of minus the HP lost, a death costing 100 more) with its 95% interval.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { BenchBuild, BenchJob, BenchRow } from "../src/index.ts";
import { BENCH, BENCH_DEATH, BENCH_HP, BENCH_SCALE, benchMean, chunk, describeSpec, loadGame, needBench, parseFlags, runJobs, seedsOf, splitFlags } from "../src/index.ts";

const STAND_IN = "STAND-IN BENCH (until Acts 2 and 3 exist)";
const argv = process.argv.slice(2);
let starter = false;
let bare = false;
let benchSkill = "expert";
let samples = 2;
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const f = argv[i]!;
  if (f === "--starter") starter = true;
  else if (f === "--bare") bare = true;
  else if (f === "--bench-skill") benchSkill = argv[++i] ?? "expert";
  else if (f === "--bench-samples") samples = Math.max(1, Number(argv[++i] ?? 2));
  else rest.push(f);
}
const flags = parseFlags(rest);
const bencher = parseFlags(splitFlags(`--skill ${benchSkill}`)).spec;
const game = await loadGame(flags.game);
needBench(game, flags.gameId, "pnpm sim:bench");
const starterBuild: BenchBuild = { deck: game.content.starterDeck.map((c) => [c, false] as const), relics: [] };
const seeds = starter ? [0] : seedsOf(flags.pool, flags.runs, flags.from);
const jobs: BenchJob[] = chunk(seeds, starter ? 1 : 2).map((s) => ({
  game: flags.game, overrides: flags.overrides, difficulty: flags.difficulty, runner: starter ? null : flags.spec, seeds: s,
  ...(starter ? { builds: [starterBuild] } : {}), bencher, samples, bare,
}));
const t0 = performance.now();
let done = 0;
const results = await runJobs("bench", jobs, Math.max(1, flags.workers), () => {
  done++;
  process.stderr.write(`\r${done}/${jobs.length} jobs`);
});
process.stderr.write("\n");
const rows: BenchRow[] = results.flatMap((r) => r ?? []);

const who = starter ? "the starter deck" : `${describeSpec(flags)} on ${flags.pool}[${flags.from}..${flags.from + flags.runs})`;
console.log(`${STAND_IN}: ${who}; bench played by ${benchSkill}, ${samples} sample(s) a fight, each from ${BENCH_HP} HP`);
console.log(`${STAND_IN}: enemies HP x${BENCH_SCALE.regular.hp} and hits x${BENCH_SCALE.regular.hits} (elites and the boss x${BENCH_SCALE.elite.hp}, x${BENCH_SCALE.elite.hits}), waves a turn earlier, most fights a symbol more a step`);
const left = rows.filter((r) => r.won);
console.log(`builds: ${left.length} of ${rows.length} runs left Act 1 alive`);
const meanCi = (xs: readonly number[]) => {
  const m = xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const sd = Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, xs.length - 1));
  return `${m.toFixed(1)} [${(m - (1.96 * sd) / Math.sqrt(Math.max(1, xs.length))).toFixed(1)}, ${(m + (1.96 * sd) / Math.sqrt(Math.max(1, xs.length))).toFixed(1)}]`;
};
const fightLine = (which: (r: BenchRow) => readonly { fight: string; hpLost: number; died: boolean; turns: number }[] | null) => {
  for (const f of BENCH) {
    const rs = left.flatMap((r) => (which(r) ?? []).filter((x) => x.fight === f.key));
    const hp = rs.map((x) => x.hpLost);
    console.log(`  ${f.key.padEnd(8)} ${f.case.padEnd(30)} HP lost ${meanCi(hp).padEnd(20)} deaths ${rs.filter((x) => x.died).length} of ${rs.length}, turns ${(rs.reduce((a, x) => a + x.turns, 0) / Math.max(1, rs.length)).toFixed(1)}   (${f.asks})`);
  }
};
console.log(`\n${STAND_IN}, by fight (HP lost a fight with its 95% interval over fights; a death counts ${BENCH_HP}):`);
fightLine((r) => r.results);
const values = left.map((r) => benchMean(r.results));
console.log(`\n${STAND_IN} value of a build (mean over its fights of minus the HP lost, a death ${BENCH_DEATH} more; higher is better): ${meanCi(values)} over ${left.length} builds`);
if (bare) {
  console.log(`\n${STAND_IN}, the same builds without their relics, by fight:`);
  fightLine((r) => r.bare);
  const diffs = left.map((r) => benchMean(r.results) - benchMean(r.bare));
  console.log(`${STAND_IN} value with relics less without, paired by build: ${meanCi(diffs)}`);
}
const relics = left.map((r) => r.build!.relics.length);
const deck = left.map((r) => r.build!.deck.length);
const ups = left.map((r) => r.build!.deck.filter(([, u]) => u).length);
console.log(`builds: deck ${meanCi(deck)} cards, ${meanCi(ups)} upgraded, ${meanCi(relics)} relics; ${((performance.now() - t0) / 1000).toFixed(0)} s`);
const out = flags.out !== null ? resolve(flags.out) : fileURLToPath(new URL(`../out/bench-${starter ? "starter" : `${flags.skill ?? flags.spec.bot}-${flags.pool}-${flags.from}-${flags.runs}`}.json`, import.meta.url));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ standIn: STAND_IN, who, bench: benchSkill, samples, rows }));
console.log(`JSON: ${out}`);
