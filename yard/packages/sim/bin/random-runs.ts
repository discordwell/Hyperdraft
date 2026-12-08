// Random-policy volume runs: N full encounters over every case with random
// decks, relics and flags, and M full runs from newRun to the end. Prints the
// outcomes per case, the mechanic counters, and every crash or stuck state with
// the seed that reproduces it.
//
//   node packages/sim/bin/random-runs.ts [encounters=2000] [runs=200] [seed=1] [--game ID]

import type { CaseId } from "@yard/core";
import { gameArg, withoutGame } from "@yard/core";
import { InvariantError, addCounters, encounterState, gameRefOf, greedyPolicy, loadGame, manifestOf, newCounters, playEncounter, playRun, rand, randomEncounterSetup, randomPolicy } from "../src/index.ts";
import type { Counters, Policy } from "../src/index.ts";

const game = await loadGame(gameRefOf(manifestOf(gameArg(process.argv.slice(2)))));
const [encounters, runCount, base] = withoutGame(process.argv.slice(2));
const ENCOUNTERS = Number(encounters ?? 2000);
const RUNS = Number(runCount ?? 200);
const BASE = Number(base ?? 1);
const DEEP = process.env["YARD_DEEP"] !== "0";

type Problem = { readonly what: string; readonly seed: number; readonly message: string };
const problems: Problem[] = [];

const encTotals = newCounters();
const perCase = new Map<CaseId, { victory: number; loss: number; capped: number; turns: number }>();
for (let i = 0; i < ENCOUNTERS; i++) {
  const s = BASE * 1_000_003 + i;
  const r = rand(s);
  const setup = randomEncounterSetup(game, r);
  try {
    const start = encounterState(game, setup, s);
    const played = playEncounter(game, start, r, { cap: 3000, deep: DEEP });
    addCounters(encTotals, played.counters);
    const row = perCase.get(setup.caseId) ?? { victory: 0, loss: 0, capped: 0, turns: 0 };
    row[played.outcome]++;
    row.turns += played.counters.turns;
    perCase.set(setup.caseId, row);
    if (played.outcome === "capped") problems.push({ what: `encounter ${setup.caseId}`, seed: s, message: "no end after 3000 actions" });
  } catch (err) {
    problems.push({ what: `encounter ${setup.caseId}`, seed: s, message: err instanceof InvariantError ? `invariant: ${err.message}` : String((err as Error).stack ?? err) });
  }
}

const show = (label: string, c: Counters) => {
  console.log(`\n${label}`);
  for (const [k, v] of Object.entries(c)) console.log(`  ${k.padEnd(16)} ${v}`);
};

function runs(label: string, policy: Policy, base: number): void {
  const totals = newCounters();
  const results = { won: 0, lost: 0, capped: 0 };
  let encounters = 0;
  const ended = new Map<string, number>();
  for (let i = 0; i < RUNS; i++) {
    const s = base + i;
    const r = rand(s);
    const difficulty = i % 3 === 2 ? "hard" : "regular";
    try {
      const run = playRun(game, s, difficulty, r, { cap: 60_000, deep: DEEP, policy });
      addCounters(totals, run.counters);
      results[run.result]++;
      encounters += run.encounters;
      const where = `act ${run.act} day ${String(run.day).padStart(2)} ${run.result}`;
      ended.set(where, (ended.get(where) ?? 0) + 1);
      if (run.result === "capped") problems.push({ what: `${label} run ${difficulty}`, seed: s, message: "no end after 60000 actions" });
    } catch (err) {
      problems.push({ what: `${label} run ${difficulty}`, seed: s, message: err instanceof InvariantError ? `invariant: ${err.message}` : String((err as Error).stack ?? err) });
    }
  }
  console.log(`\n${label} runs: ${RUNS}: ${results.won} won, ${results.lost} lost, ${results.capped} capped; ${encounters} encounters in all`);
  for (const [where, n] of [...ended].sort()) console.log(`  ended at ${where}: ${n}`);
  show(`${label} run counters`, totals);
}

console.log(`encounters: ${ENCOUNTERS} (deep checks ${DEEP ? "on" : "off"})`);
for (const [id, row] of [...perCase].sort((a, b) => a[0].localeCompare(b[0]))) {
  const n = row.victory + row.loss + row.capped;
  console.log(`  ${id.padEnd(36)} ${String(n).padStart(4)} played  ${String(row.victory).padStart(4)} won  ${String(row.loss).padStart(4)} lost  ${row.capped} capped  ${(row.turns / n).toFixed(1)} turns`);
}
show("encounter counters", encTotals);
runs("random-policy", (r, legal) => randomPolicy(r, legal), BASE * 7_000_003);
runs("greedy-policy", greedyPolicy, BASE * 9_000_011);
console.log(`\nproblems: ${problems.length}`);
for (const p of problems.slice(0, 30)) console.log(`  ${p.what} seed ${p.seed}: ${p.message.split("\n").slice(0, 4).join(" | ")}`);
process.exitCode = problems.length === 0 ? 0 : 1;
