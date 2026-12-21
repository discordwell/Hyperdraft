// The fire census: random and greedy encounters over every case with random
// decks and relics, random and greedy whole runs, and turn-search (T2) whole
// runs on the worker pool, every step under the Tier 0 checks. Prints every
// crash or stuck state with its seed, then everything the content holds that
// no run fired: cards never played, relics and Habits whose trigger never fired
// (static relics: never held), enemy and Scene actions never shown, leads never
// offered, cases never started, flags never set and mechanic counters at zero.
// Only whole runs count there: a sampled encounter starts any case with any
// relics and flags, boss relics included, so what it fires says nothing about
// what a run can reach. What the sampled encounters fire that no run did is
// listed after, apart (bible part 3 section 4 asks every relic to fire in a
// scripted fight). Exits 1 on any crash, broken invariant or run that never
// ends; lists random-deck encounters that never end (a deck that can neither
// close the case nor lose) apart.
//
//   node packages/sim/bin/coverage.ts [encounters=3000] [runs=300] [t2runs=500] [--workers N] [--out PATH] [--game ID] [--tuning NAME] [--policy PATH]
//
// --tuning (or YARD_TUNING) plays the game under a named tuning (BRIEF 5.11). --policy plays the T2 runs by a run policy
// table (a game's fitted drafter, games/<id>/players/run-policy.json) in place of the sim's default.
//
// `encounters` and `runs` are per policy (random, greedy); T2 runs are on the dev seeds, Regular.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_GAME, createLog, defaultTuning, gameArg, withNamedTuning, withoutGame } from "@yard/core";
import type { Broken, Counters, Coverage, Policy, Task } from "../src/index.ts";
import type { BotSpec } from "../src/task.ts";
import { censusT2 } from "../src/census-bot.ts";
import {
  InvariantError,
  addCounters,
  chunk,
  defaultWorkers,
  encounterState,
  gameRefOf,
  greedyPolicy,
  loadGame,
  manifestOf,
  mergeCoverage,
  mergeStats,
  neverFired,
  newCounters,
  newCoverage,
  newStats,
  playEncounter,
  playRun,
  rand,
  randomEncounterSetup,
  randomPolicy,
  recordStart,
  runPool,
  seedsOf,
  tuningFromEnv,
} from "../src/index.ts";

const manifest = manifestOf(gameArg(process.argv.slice(2)));
const ref = gameRefOf(manifest);
const asWritten = await loadGame(ref);
const args = withoutGame(process.argv.slice(2));
const flag = (name: string): string | undefined => {
  const i = args.indexOf(name);
  return i < 0 ? undefined : args.splice(i, 2)[1];
};
const workers = Number(flag("--workers") ?? defaultWorkers());
const outFlag = flag("--out");
const policyFlag = flag("--policy");
const tuningFlag = flag("--tuning") ?? tuningFromEnv(asWritten);
const named = tuningFlag === undefined || tuningFlag === defaultTuning(asWritten) ? undefined : tuningFlag;
const game = named === undefined ? asWritten : withNamedTuning(asWritten, named);
const GAME = named === undefined ? ref : { ...ref, tuning: named };
if (named !== undefined) console.log(`fire census under the ${named} tuning`);
const ENCOUNTERS = Number(args[0] ?? 3000);
const RUNS = Number(args[1] ?? 300);
const T2_RUNS = Number(args[2] ?? 500);

/**
 * `kind`: what a problem is, for the check that reads this file (harness/checks/content/fire-census.check.ts): a throw, a
 * refused action, a screen with no action, a run that went round outside a fight to the cap; `broken` for any other
 * invariant; `long` for a run cut inside a fight, which a weak player may have dawdled in.
 */
type Problem = { readonly what: string; readonly seed: number; readonly message: string; readonly kind: "crash" | Broken | "no-end" | "long" };
const problems: Problem[] = [];
/** Random-deck encounters that never end: the deck can neither close the case nor lose (no rule ends such a fight). */
const stalemates: Problem[] = [];
/** What whole runs fired, and what sampled encounters fired. */
const runCov: Coverage = newCoverage();
const sampledCov: Coverage = newCoverage();
const runCounters: Counters = newCounters();
const sampledCounters: Counters = newCounters();
const policies: readonly [string, Policy][] = [
  ["random", (r, legal) => randomPolicy(r, legal)],
  ["greedy", greedyPolicy],
];
const met = (err: unknown): Pick<Problem, "message" | "kind"> => (err instanceof InvariantError ? { message: `invariant: ${err.message}`, kind: err.kind } : { message: String((err as Error).stack ?? err), kind: "crash" });

const t0 = performance.now();
for (const [name, policy] of policies) {
  for (let i = 0; i < ENCOUNTERS; i++) {
    const s = 7_000_003 + i;
    const r = rand(s);
    const setup = randomEncounterSetup(game, r);
    try {
      const log = createLog(true);
      const start = encounterState(game, setup, s, log);
      recordStart(sampledCov, start, log.take());
      const played = playEncounter(game, start, r, { cap: 3000, deep: true, policy, cov: sampledCov });
      addCounters(sampledCounters, played.counters);
      if (played.outcome === "capped") stalemates.push({ what: `${name} encounter ${setup.caseId}`, seed: s, message: "no end after 3000 actions", kind: "long" });
    } catch (err) {
      problems.push({ what: `${name} encounter ${setup.caseId}`, seed: s, ...met(err) });
    }
  }
  for (let i = 0; i < RUNS; i++) {
    const s = 8_000_003 + i;
    try {
      const run = playRun(game, s, i % 3 === 2 ? "hard" : "regular", rand(s), { cap: 60_000, deep: true, policy, cov: runCov });
      addCounters(runCounters, run.counters);
      if (run.result === "capped") problems.push({ what: `${name} run`, seed: s, message: `no end after 60000 actions (act ${run.act} day ${run.day}${run.inFight ? ", inside a fight" : ""})`, kind: run.inFight ? "long" : "no-end" });
    } catch (err) {
      problems.push({ what: `${name} run`, seed: s, ...met(err) });
    }
  }
  process.stderr.write(`${name}: ${ENCOUNTERS} encounters and ${RUNS} runs done\n`);
}

// T2 on the worker pool, Tier 0 deep on every step. It drafts by the run policy the pilot stage fitted for the game
// (`players/run-policy.json`, as the harness's jobs read it: harness/jobs/common.ts fittedPolicy), where one exists: by
// the first game's table, which weighs none of a later game's cards, it skipped every reward, and the second game's
// census laid no reward card in 800 whole runs (2026-12-12, the A3 r1 fixer). --policy names another table in its place.
const t2Spec: BotSpec = policyFlag === undefined ? censusT2(manifest) : { bot: "t2", policy: resolve(policyFlag) };
if (t2Spec.policy !== undefined) console.log(`T2 drafts by ${relative(manifest.root, t2Spec.policy)}`);
const tasks: Task[] = chunk(seedsOf("dev", T2_RUNS, 0), 25).map((seeds) => ({ game: GAME, spec: t2Spec, seeds, difficulty: "regular", overrides: { tuning: [], content: [] }, tier0: "deep" }));
const t2 = newStats();
try {
  const results = await runPool(tasks, workers);
  for (const r of results) if (r !== undefined) mergeStats(t2, r.stats);
} catch (err) {
  problems.push({ what: "t2 run", seed: -1, ...met(err) });
}
if (t2.capped > 0) problems.push({ what: "t2 runs", seed: -1, message: `${t2.capped} runs never ended`, kind: "long" });
mergeCoverage(runCov, t2.coverage);
addCounters(runCounters, t2.counters);
const wall = (performance.now() - t0) / 1000;

const report = neverFired(game, runCov);
// Sampled encounters on top of the runs: what still never fired, and so what only a sampled encounter fired.
const allCov = newCoverage();
mergeCoverage(allCov, runCov);
mergeCoverage(allCov, sampledCov);
const withSampled = neverFired(game, allCov);
const sampledOnly = Object.fromEntries(Object.entries(report).map(([k, v]) => [k, v.filter((id) => !(withSampled[k as keyof typeof withSampled] as string[]).includes(id))]));
console.log(`fire census${manifest.id === DEFAULT_GAME ? "" : ` of ${manifest.id}`}${policyFlag === undefined ? "" : ` (T2 runs by the run policy ${policyFlag})`}: ${ENCOUNTERS} encounters and ${RUNS} runs for each of random and greedy, ${t2.runs} T2 runs (${t2.won} won, ${t2.capped} capped); Tier 0 deep on every step; ${wall.toFixed(0)} s`);
console.log("\nIn whole runs (random, greedy and T2):");
for (const [k, v] of Object.entries(report)) console.log(`\n${k} (${v.length}):${v.length === 0 ? " none" : `\n  ${v.join("\n  ")}`}`);
const zero = Object.entries(runCounters).filter(([, v]) => v === 0).map(([k]) => k);
console.log(`\ncountersAtZero (${zero.length}): ${zero.length === 0 ? "none" : zero.join(", ")}`);
console.log("\ncounters in whole runs:");
for (const [k, v] of Object.entries(runCounters)) console.log(`  ${k.padEnd(16)} ${v}`);
console.log("\nOf those never fired in a run, fired in a sampled encounter (any case, any relics and flags; not reachability):");
for (const [k, v] of Object.entries(sampledOnly)) if (v.length > 0) console.log(`  ${k} (${v.length}): ${v.join(", ")}`);
const sampledZero = zero.filter((k) => sampledCounters[k as keyof Counters] > 0);
console.log(`  countersAtZero (${sampledZero.length}): ${sampledZero.length === 0 ? "none" : sampledZero.join(", ")}`);
console.log(`\nstalemates (random decks that can neither close the case nor lose): ${stalemates.length}`);
for (const p of stalemates) console.log(`  ${p.what} (seed ${p.seed})`);
console.log(`\nproblems: ${problems.length}`);
for (const p of problems.slice(0, 40)) console.log(`  ${p.what} (seed ${p.seed}): ${p.message.split("\n").slice(0, 6).join("\n    ")}`);

const out = outFlag !== undefined ? resolve(outFlag) : fileURLToPath(new URL("../out/coverage.json", import.meta.url));
mkdirSync(dirname(out), { recursive: true });
writeFileSync(
  out,
  JSON.stringify({ encounters: ENCOUNTERS, runs: RUNS, t2Runs: t2.runs, coverage: runCov, counters: runCounters, report, sampled: { coverage: sampledCov, counters: sampledCounters, firedOnlyHere: sampledOnly }, stalemates, problems }, null, 1),
);
console.log(`JSON: ${out}`);
process.exit(problems.length === 0 ? 0 : 1);
