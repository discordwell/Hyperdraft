// Walks a game to its end by its rules alone (walk-run.ts): does a new run start, does every run end, and does nothing on
// the way throw, refuse an action it offers or leave a screen with none? The first part of `pnpm yard playable`.
//
//   pnpm sim:walk --game last-train [--out FILE]              every run of the plan
//   pnpm sim:walk --game last-train --run held:greedy:hard:1004      one run again, as a finding names it
//
// The runs play on a worker thread and this one watches it: a call into the rules that has not come back after HANG_CPU_S
// seconds of processor time is a finding too, for a page would stand still on it. Processor time, so a loaded machine
// makes no finding. Writes and prints how each run went; exits 1 on a finding.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import { gameArg } from "@yard/core";
import { gameRefOf, loadGame, manifestOf } from "../src/index.ts";
import type { WalkFinding, WalkRun, Walked } from "./walk-run.ts";
import { hangWatch, parseWalk, walkName, walkPlan, walkRun, walkSaid } from "./walk-run.ts";

const HANG_CPU_S = 60;
/** The held arm stops past this much processor time, once it has HELD_LEAST runs. */
const HELD_CPU_S = 60;
const HELD_LEAST = 4;

type Told = { readonly at: WalkRun } | { readonly walked: Walked } | { readonly done: true };
type Given = { readonly walk: true; readonly game: string; readonly only: WalkRun | null; readonly ticks: SharedArrayBuffer };

if (!isMainThread && (workerData as Given | null)?.walk === true) {
  const given = workerData as Given;
  const ticks = new Int32Array(given.ticks);
  const hooks = { tick: () => void Atomics.add(ticks, 0, 1), judging: (on: boolean) => void Atomics.store(ticks, 1, on ? 1 : 0) };
  const say = (t: Told): void => parentPort!.postMessage(t);
  const base = await loadGame(gameRefOf(manifestOf(given.game)));
  const walk = (run: WalkRun): void => {
    say({ at: run });
    say({ walked: walkRun(base, run, hooks) });
  };
  if (given.only !== null) walk(given.only);
  else {
    const plan = walkPlan(base);
    plan.real.forEach(walk);
    const began = process.threadCpuUsage();
    let n = 0;
    for (const run of plan.held) {
      const spent = process.threadCpuUsage(began);
      if (n >= HELD_LEAST && (spent.user + spent.system) / 1e6 > HELD_CPU_S) break;
      walk(run);
      n++;
    }
  }
  say({ done: true });
} else process.exitCode = await main(process.argv.slice(2));

async function main(argv: readonly string[]): Promise<number> {
  const flag = (name: string): string | undefined => {
    const i = argv.indexOf(name);
    return i < 0 ? undefined : argv[i + 1];
  };
  const game = gameArg(argv);
  const named = flag("--run");
  const only = named === undefined ? null : parseWalk(named);
  if (named !== undefined && only === null) {
    console.error(`sim:walk: '${named}' is not a run (<real|held>:<greedy|random|first>:<regular|hard>:<seed>[:<variant>])`);
    return 2;
  }
  const runs: Walked[] = [];
  const shared = new SharedArrayBuffer(8);
  const ticks = new Int32Array(shared);
  const t0 = performance.now();
  let at: WalkRun | null = null;
  const stopped = await new Promise<WalkFinding | null>((done) => {
    const w = new Worker(new URL(import.meta.url), { workerData: { walk: true, game, only, ticks: shared } satisfies Given });
    const hung = hangWatch(ticks, HANG_CPU_S);
    const stop = (kind: WalkFinding["kind"], what: string): void => {
      clearInterval(watch);
      done(at === null ? { kind: "no-start", run: { arm: "real", player: "random", difficulty: "regular", seed: 0, variant: null }, where: "the game's own module", what } : { kind, run: at, where: "the rules", what });
      void w.terminate();
    };
    const watch = setInterval(() => {
      if (hung() && at !== null) stop("stuck", `a call into the rules did not come back after ${HANG_CPU_S} s of work, ${Atomics.load(ticks, 0)} calls into the walk`);
    }, 500);
    w.on("message", (m: Told) => {
      if ("at" in m) at = m.at;
      else if ("walked" in m) runs.push(m.walked);
      else {
        clearInterval(watch);
        done(null);
      }
    });
    w.on("error", (e) => stop("crash", `threw outside a run's own calls: ${e instanceof Error ? e.message.split("\n")[0] : String(e)}`));
  });
  const findings = [...runs.flatMap((r) => (r.finding === null ? [] : [r.finding])), ...(stopped === null ? [] : [stopped])];
  const said = walkSaid(runs);
  const out = flag("--out");
  if (out !== undefined) {
    mkdirSync(dirname(resolve(out)), { recursive: true });
    writeFileSync(resolve(out), `${JSON.stringify({ game, said, runs, findings: findings.map((f) => ({ ...f, again: `pnpm sim:walk --game ${game} --run ${walkName(f.run)}` })) }, null, 1)}\n`);
  }
  console.log(`sim:walk ${game}: ${said} (${((performance.now() - t0) / 1000).toFixed(1)} s)`);
  const cuts = new Map<string, number>();
  for (const r of runs) if (r.cut !== null) cuts.set(`${r.run.arm}: ${r.cut}`, (cuts.get(`${r.run.arm}: ${r.cut}`) ?? 0) + 1);
  for (const [why, n] of cuts) console.log(`  cut ${n}: ${why}`);
  for (const f of findings) console.log(`  ${f.kind}: ${f.where}: ${f.what} (${walkName(f.run)})`);
  return findings.length === 0 ? 0 : 1;
}
