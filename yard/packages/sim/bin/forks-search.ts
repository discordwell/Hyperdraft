// Forks 9 and 10 (bible part 1 section 9) on T2's own turns (src/forks.ts). Forks 1 to 8 are bin/forks.ts.
//
//   node packages/sim/bin/forks-search.ts [--runs 100] [--seeds dev] [--workers 6] [--spend-every 3] [--out PATH]
//
// Fork 9 passes at a 100% match of best values between scoring one spend per
// signature and scoring every spend. Fork 10 passes when greedy scry insertion
// loses under 2% of the value an exact search over placements finds.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { NOIR, chunk, parseFlags, runJobs, seedsOf } from "../src/index.ts";
import type { ScryCase, SpendCase } from "../src/index.ts";

const argv = process.argv.slice(2);
let spendEvery = 3;
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--spend-every") spendEvery = Math.max(1, Number(argv[++i]));
  else rest.push(argv[i]!);
}
const flags = parseFlags(rest);
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
const jobs = chunk(seeds, 5).map((s) => ({ game: NOIR, spec: { ...flags.spec, bot: "t2" as const }, seeds: s, difficulty: flags.difficulty, spendEvery }));
const t0 = performance.now();
const results = (await runJobs("forks", jobs, Math.min(6, flags.workers))).filter((r) => r !== undefined);
const spends: SpendCase[] = results.flatMap((r) => r.spends);
const scries: ScryCase[] = results.flatMap((r) => r.scries);
const pc = (n: number, d: number) => (d === 0 ? "-" : `${((100 * n) / d).toFixed(1)}%`);

console.log(`Fork 9, spending at the leaf: ${spends.length} turn starts from ${seeds.length} runs`);
const tags = ["all", "grease palm", "both", "pocket", "optional", "spent text"];
for (const tag of tags) {
  const of = tag === "all" ? spends : spends.filter((s) => s.tags.includes(tag));
  const value = of.filter((s) => Math.abs(s.grouped - s.full) < 1e-9).length;
  const plan = of.filter((s) => s.samePlan).length;
  const steps = of.reduce((a, s) => a + s.stepsGrouped, 0);
  const stepsFull = of.reduce((a, s) => a + s.stepsFull, 0);
  console.log(`  ${tag.padEnd(12)} ${String(of.length).padStart(5)} turns: best value matches ${pc(value, of.length)}, same plan ${pc(plan, of.length)}; step calls grouped ${(steps / Math.max(1, of.length)).toFixed(0)} vs full ${(stepsFull / Math.max(1, of.length)).toFixed(0)}`);
}
const worse = spends.filter((s) => s.grouped < s.full - 1e-9);
if (worse.length > 0) console.log(`  grouped below full on ${worse.length} turns, worst by ${Math.max(...worse.map((s) => s.full - s.grouped)).toFixed(3)}`);

console.log(`Fork 10, scry placement: ${scries.length} scries`);
const ev = scries.filter((s) => s.greedyExpected !== null && s.exactExpected !== null);
const lossE = ev.map((s) => (s.exactExpected! - s.greedyExpected!) / Math.max(1e-9, Math.abs(s.exactExpected!)));
console.log(
  `  expected window objective, expectimax over the unseen pile (${ev.length} of ${scries.length} scries within the search limit): greedy loses ${(100 * lossE.reduce((a, b) => a + b, 0) / Math.max(1, lossE.length)).toFixed(2)}% on average; ` +
    `any loss on ${pc(lossE.filter((x) => x > 1e-9).length, lossE.length)}; worst ${(100 * Math.max(0, ...lossE)).toFixed(1)}%  [threshold: under 2%]`,
);
console.log("  hindsight bounds (the exact search knows the sample's whole reveal order):");
const lossW = scries.map((s) => (s.exactWindow - s.greedyWindow) / Math.max(1e-9, Math.abs(s.exactWindow)));
const meanW = lossW.reduce((a, b) => a + b, 0) / Math.max(1, lossW.length);
console.log(`  window objective: greedy loses ${(100 * meanW).toFixed(2)}% on average; any loss on ${pc(lossW.filter((x) => x > 1e-9).length, lossW.length)}; worst ${(100 * Math.max(0, ...lossW)).toFixed(1)}%`);
const turns = scries.filter((s) => s.greedyTurn !== null && s.exactTurn !== null);
const lossT = turns.map((s) => s.exactTurn! - s.greedyTurn!);
const meanT = lossT.reduce((a, b) => a + b, 0) / Math.max(1, lossT.length);
const scale = turns.map((s) => Math.abs(s.exactTurn!)).reduce((a, b) => a + b, 0) / Math.max(1, turns.length);
console.log(
  `  turn value (${turns.length} scries searched): greedy loses ${meanT.toFixed(3)} HP-equivalents on average (${(100 * meanT / Math.max(1e-9, scale)).toFixed(2)}% of the mean |value| ${scale.toFixed(1)}); any loss on ${pc(lossT.filter((x) => x > 1e-9).length, lossT.length)}; worst ${Math.max(0, ...lossT).toFixed(2)}`,
);
const byN = new Map<number, number[]>();
scries.forEach((s, i) => byN.set(s.n, [...(byN.get(s.n) ?? []), lossW[i]!]));
for (const [n, xs] of [...byN.entries()].sort((a, b) => a[0] - b[0])) console.log(`    scry ${n}: ${xs.length} scries, window objective lost ${(100 * xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(2)}%`);
console.log(`wall ${((performance.now() - t0) / 1000).toFixed(0)} s`);
const out = resolve(flags.out ?? "packages/sim/out/forks.json");
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify({ spends, scries }));
