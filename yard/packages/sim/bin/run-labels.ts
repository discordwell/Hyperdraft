// Lookahead labels for the run policy (src/labels.ts): how often the cheap
// scorer (RUN_WEIGHTS) takes what P4's lookahead would, and a RUN_WEIGHTS fit
// to the labels.
//
//   node packages/sim/bin/run-labels.ts label --runs 100 [--seeds dev] [--from K] [--workers 6] [--la-samples 16] [--la-horizon 1] [--la-boss 1] --file PATH
//   node packages/sim/bin/run-labels.ts agree --file PATH [--run name=N ...]
//   node packages/sim/bin/run-labels.ts fit --file PATH [--objective regret|strict] [--passes 3] [--only a,b] [--run name=N ...]
//
// label: T2 with the cheap scorer plays whole runs; at every decision P4
// makes by lookahead (a card reward, a relic choice, a board day, a Fence
// purchase) every option is valued on the same resampled futures.
// agree: per kind, how often the cheap scorer's pick is the lookahead's best
// ("strict"), or within two paired standard errors of it ("tied"); the
// lookahead's own split-half agreement (its first half of samples against its
// second), which bounds what any scorer can reach; and the value lost.
// fit: coordinate search on RUN_WEIGHTS, rescoring the saved observations (no
// play), for the least value lost against the lookahead's best (regret, the
// default: a pick the lookahead cannot tell from its best costs nothing) or
// for strict agreement.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { noir } from "@yard/content-noir";
import { NOIR, NO_VARIANT, RUN_WEIGHTS, chunk, isPoolName, parseFlags, parseNumber, runJobs, scoreRunActions, seedsOf, withNumbers } from "../src/index.ts";
import type { LabelRecord, PoolName, RunWeights } from "../src/index.ts";

const [mode, ...argv] = process.argv.slice(2);
const own: Record<string, string> = {};
const runW: Record<string, number> = {};
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const f = argv[i]!;
  if (["--file", "--passes", "--only", "--step", "--objective"].includes(f)) own[f.slice(2)] = argv[++i]!;
  else if (f === "--run") {
    const [k, v] = parseNumber(argv[++i]!);
    runW[k] = v;
  } else rest.push(f);
}
const file = own["file"] ?? "packages/sim/out/labels.json";

type Pick = { readonly strict: boolean; readonly tied: boolean; readonly lost: number; readonly half: boolean | null };

function mean(xs: readonly number[]): number {
  return xs.reduce((a, b) => a + b, 0) / xs.length;
}

/** The labeled option the cheap scorer takes under `w`: the best-scored among the options that have values. */
function cheapPick(r: LabelRecord, w: RunWeights): number {
  const scored = scoreRunActions(noir, r.obs, w, NO_VARIANT);
  let best = -1;
  let bestScore = -Infinity;
  r.options.forEach((o, i) => {
    const s = scored.find((x) => x.legal.key === o.key)?.score ?? -Infinity;
    if (s > bestScore + 1e-12) {
      bestScore = s;
      best = i;
    }
  });
  return best;
}

function argmax(xs: readonly number[]): number {
  let b = 0;
  for (let i = 1; i < xs.length; i++) if (xs[i]! > xs[b]! + 1e-12) b = i;
  return b;
}

/** How the cheap pick `c` compares with the lookahead on one record. */
function judge(r: LabelRecord, c: number): Pick {
  const means = r.options.map((o) => mean(o.values));
  const best = argmax(means);
  const d = r.options[best]!.values.map((v, k) => v - r.options[c]!.values[k]!);
  const md = mean(d);
  const sd = Math.sqrt(d.reduce((a, x) => a + (x - md) ** 2, 0) / Math.max(1, d.length - 1));
  const se = sd / Math.sqrt(d.length);
  const n = r.options[0]!.values.length;
  const h = Math.floor(n / 2);
  const half =
    h === 0
      ? null
      : argmax(r.options.map((o) => mean(o.values.slice(0, h)))) === argmax(r.options.map((o) => mean(o.values.slice(h))));
  return { strict: c === best, tied: c === best || md <= 2 * se, lost: md, half };
}

function agreement(records: readonly LabelRecord[], w: RunWeights): Map<string, Pick[]> {
  const by = new Map<string, Pick[]>();
  for (const r of records) {
    const list = by.get(r.kind) ?? [];
    list.push(judge(r, cheapPick(r, w)));
    by.set(r.kind, list);
  }
  return by;
}

/** The fit's objective, higher better: the share of strict agreement, or minus the mean value the cheap pick loses (regret). */
function fitScore(records: readonly LabelRecord[], w: RunWeights, objective: string): number {
  let total = 0;
  for (const r of records) {
    const means = r.options.map((o) => mean(o.values));
    const c = cheapPick(r, w);
    total += objective === "strict" ? (c === argmax(means) ? 1 : 0) : means[c]! - Math.max(...means);
  }
  return total / records.length;
}

function report(records: readonly LabelRecord[], w: RunWeights): void {
  const by = agreement(records, w);
  const all: Pick[] = [];
  const pc = (x: number) => `${(100 * x).toFixed(1)}%`;
  for (const [kind, picks] of [...by.entries()].sort()) {
    all.push(...picks);
    const halves = picks.filter((p) => p.half !== null);
    console.log(
      `${kind.padEnd(6)} n ${String(picks.length).padStart(5)}  strict ${pc(mean(picks.map((p) => (p.strict ? 1 : 0))))}  tied ${pc(mean(picks.map((p) => (p.tied ? 1 : 0))))}  ` +
        `lookahead split-half ${halves.length === 0 ? "-" : pc(mean(halves.map((p) => (p.half ? 1 : 0))))}  value lost ${mean(picks.map((p) => p.lost)).toFixed(2)} HP`,
    );
  }
  const halves = all.filter((p) => p.half !== null);
  console.log(
    `all    n ${String(all.length).padStart(5)}  strict ${pc(mean(all.map((p) => (p.strict ? 1 : 0))))}  tied ${pc(mean(all.map((p) => (p.tied ? 1 : 0))))}  ` +
      `lookahead split-half ${halves.length === 0 ? "-" : pc(mean(halves.map((p) => (p.half ? 1 : 0))))}  value lost ${mean(all.map((p) => p.lost)).toFixed(2)} HP`,
  );
}

/** Which actions the lookahead takes that the cheap scorer does not, and the reverse, by action type and card. */
function disagreements(records: readonly LabelRecord[], w: RunWeights): void {
  const tally = new Map<string, number>();
  const name = (key: string) => key.replace(/^(takeCard|buyCard|buyRelic|takeRelic):/, "$1 ").replace(/^follow:.*/, "follow").replace(/^removeCard:.*/, "removeCard");
  for (const r of records) {
    const c = cheapPick(r, w);
    const b = argmax(r.options.map((o) => mean(o.values)));
    if (c === b) continue;
    const k = `${r.kind}: lookahead ${name(r.options[b]!.key)} / cheap ${name(r.options[c]!.key)}`;
    tally.set(k, (tally.get(k) ?? 0) + 1);
  }
  for (const [k, n] of [...tally.entries()].sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log(`${String(n).padStart(4)}  ${k}`);
}

if (mode === "label") {
  const flags = parseFlags(rest);
  const pool: PoolName = flags.pool;
  if (!isPoolName(pool)) throw new Error("bad pool");
  const seeds = seedsOf(pool, flags.runs, flags.from);
  const { lookahead, ...played } = flags.spec;
  const la = lookahead ?? {};
  // The playing bot takes the --run overrides too, so a fit's own states can be labeled.
  const spec = { ...played, bot: "t2" as const, ...(Object.keys(runW).length === 0 ? {} : { run: runW }) };
  const jobs = chunk(seeds, 2).map((s) => ({ game: NOIR, spec, lookahead: la, seeds: s, difficulty: flags.difficulty, overrides: flags.overrides }));
  const t0 = performance.now();
  let done = 0;
  const results = await runJobs("labels", jobs, Math.min(6, flags.workers), () => {
    done++;
    process.stderr.write(`\r${done}/${jobs.length}`);
  });
  process.stderr.write("\n");
  const records = results.flatMap((r) => r ?? []);
  mkdirSync(dirname(resolve(file)), { recursive: true });
  writeFileSync(resolve(file), JSON.stringify({ lookahead: la, seeds: [pool, flags.from, flags.runs], records }));
  console.log(`${records.length} labeled decisions from ${seeds.length} runs in ${((performance.now() - t0) / 1000).toFixed(0)} s -> ${resolve(file)}`);
  report(records, withNumbers(RUN_WEIGHTS, runW));
} else if (mode === "agree" || mode === "fit") {
  // Several files may be given, comma-separated; choices with no consequence (every option equal on every sample) are dropped.
  const records = file
    .split(",")
    .flatMap((f) => (JSON.parse(readFileSync(resolve(f), "utf8")) as { records: LabelRecord[] }).records)
    .filter((r) => !r.options.every((o) => o.values.every((x, k) => x === r.options[0]!.values[k])));
  let w: Record<string, number> = { ...runW };
  console.log(`== agreement with RUN_WEIGHTS ${JSON.stringify(w)}`);
  report(records, withNumbers(RUN_WEIGHTS, w));
  disagreements(records, withNumbers(RUN_WEIGHTS, w));
  if (mode === "fit") {
    const names = own["only"]?.split(",") ?? Object.keys(RUN_WEIGHTS);
    let step = Number(own["step"] ?? 0.5);
    const objective = own["objective"] ?? "regret";
    let base = fitScore(records, withNumbers(RUN_WEIGHTS, w), objective);
    for (let pass = 0; pass < Number(own["passes"] ?? 3); pass++, step /= 2) {
      for (const k of names) {
        const was = w[k] ?? (RUN_WEIGHTS as unknown as Record<string, number>)[k]!;
        const tries = was === 0 ? [step, -step] : [was * (1 + step), was * (1 - step), -was * step];
        for (const to of tries) {
          const cand = { ...w, [k]: Number(to.toFixed(4)) };
          const share = fitScore(records, withNumbers(RUN_WEIGHTS, cand), objective);
          if (share > base + 1e-9) {
            console.log(`pass ${pass} ${k} ${was} -> ${cand[k]}: ${objective} ${base.toFixed(4)} -> ${share.toFixed(4)}`);
            w = cand;
            base = share;
            break;
          }
        }
      }
    }
    console.log(`== fitted ${JSON.stringify(w)}`);
    report(records, withNumbers(RUN_WEIGHTS, w));
    disagreements(records, withNumbers(RUN_WEIGHTS, w));
  }
} else {
  throw new Error("mode must be label, agree or fit");
}
