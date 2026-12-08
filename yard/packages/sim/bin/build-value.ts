// The build model (src/build-value.ts, tune-fights 2026-12-06): fitted to builds the expert's T2 played on the
// STAND-IN bench, so a refit's labels can value what a decision leaves for later acts (sim:fit --build-value).
//
//   node packages/sim/bin/build-value.ts --relics RELICS.json [--runs 60] [--from 400] [--skills expert,mid,...] \
//        [--bench-samples 2] [--lambdas 1,3,10,30,100] [--out policy/build-value.json] [--rows ROWS.json] [--workers N]
//        [--game ID]
//
// RELICS.json holds each relic's measured gain a bench fight ({ table: [{ relic, gain }] }, the paired bench gain of
// adding it to the expert's leaving builds). The builds are the ones each named skill (or skill with flags, as
// "expert --run elite=1000") leaves Act 1 with on dev[from..from+runs); each is played on the bench by the expert,
// its value the bench's (benchMean). The ridge weight is chosen by five-fold cross-validation; the report gives each
// weight's held-out r2 and the kept model's largest weights. policy/build-value.json is the first game's model: for
// another --game the default --out is out/build-value-<id>.json.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_GAME, gameArg } from "@yard/core";
import type { BenchJob, BenchRow, BuildRow } from "../src/index.ts";
import { RUN_POLICY, benchMean, buildValue, chunk, fitBuildModel, gameRefOf, loadGame, manifestOf, needBench, parseFlags, runJobs, seedsOf, splitFlags } from "../src/index.ts";

const argv = process.argv.slice(2);
const opt = (name: string, d: string) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 ? argv[i + 1]! : d;
};
const relicsFile = opt("relics", "");
if (relicsFile === "") throw new Error("--relics RELICS.json is required");
const runs = Number(opt("runs", "60"));
const from = Number(opt("from", "400"));
const skills = opt("skills", "expert;expert --run elite=1000;mid;newcomer;careless;greedy").split(";");
const samples = Number(opt("bench-samples", "2"));
const lambdas = opt("lambdas", "1,3,10,30,100,300").split(",").map(Number);
const manifest = manifestOf(gameArg(argv));
const gameId = manifest.id;
const ref = gameRefOf(manifest);
const out = resolve(opt("out", fileURLToPath(new URL(gameId === DEFAULT_GAME ? "../policy/build-value.json" : `../out/build-value-${gameId}.json`, import.meta.url))));
const workers = Number(opt("workers", "8"));

const relicTable = JSON.parse(readFileSync(resolve(relicsFile), "utf8")) as { table: { relic: string; gain: number }[] };
const relics = Object.fromEntries(relicTable.table.map((r) => [r.relic, r.gain]));
const game = await loadGame(ref);
needBench(game, gameId, "build-value.ts");
const bencher = parseFlags(splitFlags("--skill expert")).spec;
const seeds = seedsOf("dev", runs, from);
const jobs: BenchJob[] = skills.flatMap((sk) => {
  const f = parseFlags(splitFlags(`--skill ${sk}`));
  return chunk(seeds, 3).map((s) => ({ game: ref, overrides: f.overrides, difficulty: "regular" as const, runner: f.spec, seeds: s, bencher, samples, bare: false }));
});
const t0 = performance.now();
let done = 0;
const res = await runJobs("bench", jobs, workers, () => {
  done++;
  process.stderr.write(`\r${done}/${jobs.length} jobs`);
});
process.stderr.write("\n");
const benched: BenchRow[] = res.flatMap((r) => r ?? []);
const rows: BuildRow[] = benched.filter((r) => r.won && r.build !== null).map((r) => ({ build: r.build!, value: benchMean(r.results) }));
console.log(`${rows.length} builds left Act 1 alive of ${benched.length} runs (${skills.join(" | ")}, dev[${from}..${from + runs})), each on the bench ${samples} time(s); ${((performance.now() - t0) / 1000).toFixed(0)} s`);

// Five-fold cross-validation of the ridge weight, folds by build.
const rates = RUN_POLICY.rates;
const folds = 5;
const r2Of = (lambda: number) => {
  let sse = 0;
  let sst = 0;
  const mean = rows.reduce((a, r) => a + r.value, 0) / rows.length;
  for (let f = 0; f < folds; f++) {
    const train = rows.filter((_, i) => i % folds !== f);
    const test = rows.filter((_, i) => i % folds === f);
    const m = fitBuildModel(game, train, rates, relics, lambda, "");
    for (const r of test) {
      sse += (r.value - buildValue(game, m, r.build)) ** 2;
      sst += (r.value - mean) ** 2;
    }
  }
  return 1 - sse / sst;
};
const scored = lambdas.map((l) => ({ lambda: l, r2: r2Of(l) }));
for (const s of scored) console.log(`lambda ${s.lambda}: held-out r2 ${s.r2.toFixed(3)}`);
const best = scored.reduce((a, b) => (b.r2 > a.r2 ? b : a));
const about = `build-value.ts model: ${rows.length} builds of ${skills.join(" | ")} on dev[${from}..${from + runs}), benched by the expert on ${samples} sample(s); ridge ${best.lambda} (five-fold held-out r2 ${best.r2.toFixed(3)}); relic gains from ${relicsFile.split("/").pop()}`;
const model = fitBuildModel(game, rows, rates, relics, best.lambda, about);
const top = Object.entries(model.weights).sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])).slice(0, 12);
console.log(`kept lambda ${best.lambda}; intercept ${model.intercept.toFixed(2)}; largest weights: ${top.map(([k, v]) => `${k} ${v.toFixed(3)}`).join(", ")}`);
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, JSON.stringify(model, null, 1));
const rowsOut = opt("rows", "");
if (rowsOut !== "") writeFileSync(resolve(rowsOut), JSON.stringify(rows));
console.log(`JSON: ${out}`);
