// Tunes EVAL_WEIGHTS by self-play on fights (src/fights.ts), coordinate search.
//
//   node packages/sim/bin/tune-eval.ts harvest --runs 300 [--seeds dev] [--workers N] --file PATH
//   node packages/sim/bin/tune-eval.ts tune --file PATH [--workers N] [--passes 2] [--step 0.5] [--z 2] [--death 100] [--eval k=v ...] [--log PATH]
//   node packages/sim/bin/tune-eval.ts score --file PATH [--workers N] [--eval k=v ...] [--death 100]
//
// harvest: T2 plays whole runs on the seed pool and the state at the start of
// every encounter is saved. tune: each weight in turn is multiplied by 1 +
// step and by 1 - step; a change is kept when the paired mean fight score
// (HP when the fight ends, -death for a loss) rises by more than z standard
// errors; the step halves each pass. Every candidate is logged as a JSON line.
// A weight found here is kept only if it also holds on whole runs of the
// confirm pool (pnpm sim:ab --seeds confirm --b "--eval k=v ...").
//
// --game ID plays another game (default four-dollars); its harvest file defaults to out/fights-<id>.json.

import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DEFAULT_GAME, gameArg } from "@yard/core";
import { EVAL_WEIGHTS, NO_OVERRIDES, chunk, defaultWorkers, fightScore, gameRefOf, isPoolName, manifestOf, parseNumber, runJobs, seedsOf } from "../src/index.ts";
import type { FightResult, FightStart, PoolName } from "../src/index.ts";

const [mode, ...argv] = process.argv.slice(2);
const flags: Record<string, string> = {};
const evalW: Record<string, number> = {};
for (let i = 0; i < argv.length; i++) {
  const f = argv[i]!;
  const v = argv[++i];
  if (v === undefined) throw new Error(`${f} needs a value`);
  if (f === "--eval") {
    const [k, n] = parseNumber(v);
    evalW[k] = n;
  } else flags[f.replace(/^--/, "")] = v;
}
const workers = flags["workers"] === undefined ? defaultWorkers() : Number(flags["workers"]);
const manifest = manifestOf(gameArg(argv));
const game = gameRefOf(manifest);
const file = resolve(flags["file"] ?? (manifest.id === DEFAULT_GAME ? "packages/sim/out/fights.json" : `packages/sim/out/fights-${manifest.id}.json`));

/** Every tunable weight as a dotted path. */
function paths(): string[] {
  const out: string[] = [];
  for (const [k, v] of Object.entries(EVAL_WEIGHTS)) {
    if (typeof v === "number") out.push(k);
    else for (const s of Object.keys(v)) out.push(`${k}.${s}`);
  }
  return out;
}

function valueAt(w: Readonly<Record<string, number>>, path: string): number {
  if (path in w) return w[path]!;
  const [a, b] = path.split(".");
  const top = (EVAL_WEIGHTS as unknown as Record<string, number | Record<string, number>>)[a!]!;
  return typeof top === "number" ? top : top[b!]!;
}

async function fights(w: Readonly<Record<string, number>>, n: number): Promise<FightResult[]> {
  const ranges = chunk(Array.from({ length: n }, (_, i) => i), Math.max(20, Math.ceil(n / (workers * 6))));
  const jobs = ranges.map((r) => ({ game, spec: { bot: "t2" as const, eval: w }, overrides: NO_OVERRIDES, file, from: r[0]!, to: r[r.length - 1]! + 1 }));
  const results = await runJobs("fights", jobs, workers);
  return results.flatMap((r) => r ?? []);
}

function summary(rs: readonly FightResult[], death: number): { mean: number; deaths: number; hpLost: number } {
  const mean = rs.reduce((a, r) => a + fightScore(r, death), 0) / rs.length;
  return { mean, deaths: rs.filter((r) => !r.won).length, hpLost: rs.reduce((a, r) => a + (r.won ? r.hpStart - r.hpEnd : r.hpStart), 0) / rs.length };
}

function paired(a: readonly FightResult[], b: readonly FightResult[], death: number): { diff: number; se: number } {
  const d = a.map((r, i) => fightScore(b[i]!, death) - fightScore(r, death));
  const mean = d.reduce((x, y) => x + y, 0) / d.length;
  const variance = d.reduce((x, y) => x + (y - mean) ** 2, 0) / Math.max(1, d.length - 1);
  return { diff: mean, se: Math.sqrt(variance / d.length) };
}

if (mode === "harvest") {
  const pool = (flags["seeds"] ?? "dev") as PoolName;
  if (!isPoolName(pool)) throw new Error("--seeds must be dev, confirm or frozen");
  const seeds = seedsOf(pool, Number(flags["runs"] ?? 300), Number(flags["from"] ?? 0));
  const jobs = chunk(seeds, 10).map((s) => ({ game, spec: { bot: "t2" as const }, seeds: s, difficulty: "regular" as const, overrides: NO_OVERRIDES }));
  const t0 = performance.now();
  const starts: FightStart[] = (await runJobs("harvest", jobs, workers)).flatMap((r) => r ?? []);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, JSON.stringify(starts));
  const tiers: Record<string, number> = {};
  for (const s of starts) tiers[s.tier] = (tiers[s.tier] ?? 0) + 1;
  console.log(`${starts.length} fights from ${seeds.length} runs (${JSON.stringify(tiers)}) in ${((performance.now() - t0) / 1000).toFixed(0)} s -> ${file}`);
} else if (mode === "score" || mode === "tune") {
  const { readFileSync } = await import("node:fs");
  const n = (JSON.parse(readFileSync(file, "utf8")) as unknown[]).length;
  const death = Number(flags["death"] ?? 100);
  const log = flags["log"] === undefined ? null : resolve(flags["log"]);
  const note = (o: unknown) => {
    const line = JSON.stringify(o);
    console.log(line);
    if (log !== null) appendFileSync(log, line + "\n");
  };
  let current: Record<string, number> = { ...evalW };
  let t0 = performance.now();
  let base = await fights(current, n);
  note({ what: "base", weights: current, ...summary(base, death), n, seconds: Math.round((performance.now() - t0) / 1000) });
  if (mode === "tune") {
    let stepSize = Number(flags["step"] ?? 0.5);
    const z = Number(flags["z"] ?? 2);
    const only = flags["only"] === undefined ? paths() : flags["only"].split(",");
    for (let pass = 0; pass < Number(flags["passes"] ?? 2); pass++, stepSize /= 2) {
      for (const path of only) {
        const was = valueAt(current, path);
        for (const factor of [1 + stepSize, 1 - stepSize]) {
          const cand = { ...current, [path]: Number((was * factor).toFixed(4)) };
          t0 = performance.now();
          const rs = await fights(cand, n);
          const p = paired(base, rs, death);
          const keep = p.diff > z * p.se && p.diff > 0;
          note({ what: "try", pass, path, from: was, to: cand[path], ...p, ...summary(rs, death), keep, seconds: Math.round((performance.now() - t0) / 1000) });
          if (keep) {
            current = cand;
            base = rs;
            break;
          }
        }
      }
      note({ what: "pass", pass, weights: current, ...summary(base, death) });
    }
    note({ what: "final", weights: current, ...summary(base, death) });
  }
} else {
  throw new Error("mode must be harvest, tune or score");
}
