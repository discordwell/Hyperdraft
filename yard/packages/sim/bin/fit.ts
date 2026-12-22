// pnpm sim:fit: refits the run policy (src/fit.ts) and writes its table, so
// the bots' card picks, relic buys and off-duty days follow the game as it is
// now. Run it after any change to cards, relics, cases or the economy.
//
//   pnpm sim:fit [--runs 40,20] [--rounds N] [--samples 3] [--workers N] [--dir DIR] [--write PATH]
//                [--from 5000] [--seeds dev] [--census-runs 40] [--holdout 5] [--lambdas 3,10,30,100,300,1000] [--passes 2]
//                [--death 100] [--bench-acts 0] [--bench] [--race CAP,Z,FLOOR | off] [--la-beam N] [--la-nodes N] [--la-chance N] [--refit]
//                [--content path=value ...] [--tuning path=value ...] [--hard] [--policy START.json] [--skill/--bot ...] [--census-only]
//
// Stages, each saved under --dir and skipped when its file is there, so a
// stopped fit carries on where it stopped, a round from the labels it has (rerun the same command):
//   census/I.json              the play rates: --census-runs whole runs played with events (seeds from --from + 2000)
//   round-R/decisions/S.json   the decisions of round R's run on seed S that labels value (--runs gives each round's
//                              count, the last repeating; seeds follow on from --from): one play of the run
//   round-R/labels/S-I.json    the label of the run's I-th action (null for a choice with no consequence): two
//                              races on their own public samples, each option playing --samples and the close ones
//                              on to --race's cap, each played to the act's end (fit.ts raceOptions; --race off: every
//                              option on --samples, today's label before tune-fit). One job a decision, so
//                              the workers stay busy to the round's end and a stopped round loses only the labels
//                              in progress (loops-game, 2026-12-05; the jobs were two whole runs each)
//   round-R/table.json         the table fitted on every label of rounds 1..R; round R+1 plays by it
// --census-only stops after the census and writes its rates to <dir>/census-rates.json.
// The last round's table is written to --write: by default policy/run-policy.json, which the bots load,
// or, with any --content, --tuning or --hard, or another --game than the first, <dir>/table.json (load it with
// --policy). Another game's fit has a folder of its own (out/fit-<id>), so it never resumes the first game's labels.
//
// Held out: every --holdout-th seed's labels are left out of the fit that picks lambda, and the fit is
// read on them against the start table. --refit drops the fitted tables and fits again from the labels.
// --bench-acts (fit time, default 0): an option's value adds this many acts (8 fights each) of the STAND-IN
// bench's value of the build its act left (src/bench.ts, played by G1 on each sample at label time). Labels carry
// the bench with --bench, or any --bench-acts above 0 (a fifth of a label's time, so off by default since
// loops-game, 2026-12-05; a refit at another weight from labels made with it needs no new labels). The default is measured
// (game2-players, 2026-12-04): fitted on the same 745 decisions at 1, 0.25 and 0 and each table played by the T2
// expert on dev[0..200) and its leaving builds on the T2-played bench, 0 did best on the act and no worse on the
// bench (1: bench -3.6 [-6.7, -0.4] a fight; 0.25: act damage +5.1 [3.5, 6.8], bench -0.7 [-2.9, 1.5]): G1 is a
// noisy and biased judge of a build, so the bench judges the fitted table instead.
// --build-value PATH (fit time, tune-fights 2026-12-06): each option's bench read off the builds its rollouts left by the
// build model at PATH (src/build-value.ts, fitted by bin/build-value.ts to builds the expert's T2 played on the bench),
// in place of a bench played inside the label; weighed by --bench-acts as a played bench is. Labels made since
// tune-fights keep their rollouts' builds, so a refit at another weight or model needs no new labels.
// --hold (fit time, default rest,restLow): weights kept at their priors. T2's labels hold almost no hurt
// board day, so the terms that scale with missing HP cannot be read from them; label a weaker player
// (--bot greedy) to fit them.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { Agreement, BuildModel, CensusSums, FitDecisions, FitLabel, FitParams, FitResult, JobKind, PolicyTable, RunPolicy } from "../src/index.ts";
import { DEFAULT_GAME, contentHash } from "@yard/core";
import { FIT_DEFAULTS, MATTERS, PRIOR_RATES, PRIOR_WEIGHTS, agreement, applyOverrides, boardVerdicts, cardVerdicts, chunk, decisionsOf, describeSpec, fitWeights, loadGame, needBench, parseFlags, priorWeights, ratesOf, runJobs, seedsOf, tableOf, withBench, withBuildValue } from "../src/index.ts";

const argv = process.argv.slice(2);
const own: Record<string, string> = {};
const OWN = ["--dir", "--write", "--rounds", "--census-runs", "--holdout", "--lambdas", "--passes", "--death", "--bench-acts", "--hold", "--race", "--build-value"];
const rest: string[] = [];
let refit = false;
let benchFlag = false;
let censusOnly = false;
for (let i = 0; i < argv.length; i++) {
  const f = argv[i]!;
  if (OWN.includes(f)) own[f.slice(2)] = argv[++i] ?? "";
  else if (f === "--refit") refit = true;
  else if (f === "--bench") benchFlag = true;
  else if (f === "--census-only") censusOnly = true;
  else rest.push(f);
}
// sim:runs's flags, with --runs and --samples read as the fit's (--samples is T2's own flag there).
const samplesAt = rest.indexOf("--samples");
const samples = samplesAt >= 0 ? Number(rest.splice(samplesAt, 2)[1]) : FIT_DEFAULTS.samples;
const runsAt = rest.indexOf("--runs");
const runsText = runsAt >= 0 ? rest.splice(runsAt, 2)[1]! : "40,20";
const sizes = runsText.split(",").map(Number);
if (sizes.some((n) => !Number.isInteger(n) || n < 1)) throw new Error("--runs needs whole numbers, one a round (40,20)");
const flags = parseFlags(rest);
const from = rest.includes("--from") ? flags.from : 5000;
const rounds = Number(own["rounds"] ?? sizes.length);
const roundRuns = (r: number) => sizes[Math.min(r, sizes.length) - 1]!;
const roundFrom = (r: number) => from + Array.from({ length: r - 1 }, (_, q) => roundRuns(q + 1)).reduce((a, b) => a + b, 0);
const censusRuns = Number(own["census-runs"] ?? 40);
const holdout = Number(own["holdout"] ?? 5);
const lambdas = (own["lambdas"] ?? "3,10,30,100,300,1000").split(",").map(Number);
const passes = Number(own["passes"] ?? 2);
const benchActs = Number(own["bench-acts"] ?? 0);
const buildModel = own["build-value"] === undefined ? null : (JSON.parse(readFileSync(resolve(own["build-value"]), "utf8")) as BuildModel);
// A build model values the rollouts' builds at fit time, so the labels play no bench.
const bench = benchFlag || (benchActs > 0 && buildModel === null);
const hold = (own["hold"] ?? "rest,restLow").split(",").filter((k) => k.length > 0);
const overridden = flags.overrides.tuning.length + flags.overrides.content.length > 0 || flags.difficulty === "hard";
// policy/run-policy.json is the table the first game's bots load: only that game's plain fit writes it.
const other = flags.gameId !== DEFAULT_GAME;
const dir = resolve(own["dir"] ?? fileURLToPath(new URL(`../out/fit${other ? `-${flags.gameId}` : ""}${overridden ? "-overridden" : ""}`, import.meta.url)));
const write = resolve(own["write"] ?? (overridden || other ? join(dir, "table.json") : fileURLToPath(new URL("../policy/run-policy.json", import.meta.url))));
const la = flags.spec.lookahead?.rollout ?? {};
// --race CAP,Z,FLOOR (or off): each label races its options from --samples to CAP shuffles (fit.ts raceOptions).
const raceText = own["race"];
const race = raceText === undefined ? FIT_DEFAULTS.race : raceText === "off" ? null : (([cap, z, floor]) => ({ cap: cap!, z: z!, floor: floor! }))(raceText.split(",").map(Number));
if (race !== null && (![race.cap, race.z, race.floor].every(Number.isFinite) || race.cap < samples || samples < 2)) throw new Error("--race needs CAP,Z,FLOOR with CAP at least --samples, and --samples at least 2");
const params: FitParams = { ...FIT_DEFAULTS, samples, race, bench, death: Number(own["death"] ?? FIT_DEFAULTS.death), rollout: { ...FIT_DEFAULTS.rollout, ...(la.beam === undefined ? {} : { beam: la.beam }), ...(la.maxNodes === undefined ? {} : { maxNodes: la.maxNodes }), ...(la.chanceSamples === undefined ? {} : { chanceSamples: la.chanceSamples }) } };
const workers = Math.max(1, flags.workers);
const { lookahead: _la, ...spec } = flags.spec;

// What the saved stages were made with: a resumed fit must match it, or its labels describe another game. The first
// game goes unnamed, so a fit begun before --game existed still resumes.
const config = { ...(other ? { game: flags.gameId } : {}), spec, overrides: flags.overrides, difficulty: flags.difficulty, pool: flags.pool, from, runs: runsText, censusRuns, params };
mkdirSync(dir, { recursive: true });
const configPath = join(dir, "config.json");
if (existsSync(configPath)) {
  const saved = readFileSync(configPath, "utf8");
  if (saved !== JSON.stringify(config)) throw new Error(`${dir} holds a fit made with other flags (${configPath}); give another --dir or remove it`);
} else writeFileSync(configPath, JSON.stringify(config));
if (refit) for (let r = 1; r <= rounds; r++) rmSync(join(dir, `round-${r}`, "table.json"), { force: true });

const t0 = performance.now();
const secs = () => ((performance.now() - t0) / 1000).toFixed(0);
const log = (s: string) => console.log(`[${secs()} s] ${s}`);
const setup = { game: flags.game, overrides: flags.overrides, difficulty: flags.difficulty };
const game = applyOverrides(await loadGame(flags.game), flags.overrides);
if (bench) needBench(game, flags.gameId, "sim:fit with the bench");
const start = tableOf(spec, game);
log(`run policy refit: ${describeSpec({ spec, overrides: flags.overrides, difficulty: flags.difficulty, gameId: flags.gameId })}; ${rounds} round(s) of ${Array.from({ length: rounds }, (_, r) => roundRuns(r + 1)).join(", ")} runs, ${samples} samples a decision, ${workers} workers; dir ${dir}`);

/** Runs jobs of one kind, each result saved to its file; a file already there is read back instead. */
async function staged(kind: JobKind, inputs: readonly unknown[], file: (i: number) => string): Promise<unknown[]> {
  const todo = inputs.map((input, i) => ({ input, i })).filter(({ i }) => !existsSync(file(i)));
  const done0 = inputs.length - todo.length;
  if (done0 > 0) log(`${kind}: ${done0} of ${inputs.length} jobs already saved`);
  const tk = performance.now();
  let done = 0;
  await runJobs(kind, todo.map((t) => t.input) as never, workers, (j, r) => {
    const t = todo[j]!;
    mkdirSync(dirname(file(t.i)), { recursive: true });
    writeFileSync(file(t.i), JSON.stringify(r));
    done++;
    const per = (performance.now() - tk) / 1000 / done;
    process.stderr.write(`\r${kind}: ${done0 + done}/${inputs.length} jobs; about ${((todo.length - done) * per).toFixed(0)} s left   `);
  });
  if (todo.length > 0) process.stderr.write("\n");
  return inputs.map((_, i) => JSON.parse(readFileSync(file(i), "utf8")) as unknown);
}

// 1. The census. Every other job follows each elite lead it is offered (the run variant elite=1000), so a player whose
// table skips elites still measures what an elite fight costs it (PlayRates.loss, read by the board's elite risk);
// the refit of 2026-12-05 met no elite in 40 census runs and lost its elite risk (tune-rules notes).
const censusSeeds = seedsOf(flags.pool, censusRuns, from + 2000);
const censusSpec = (i: number) => (i % 2 === 0 ? spec : { ...spec, run: { ...(spec.run ?? {}), elite: 1000 } });
const sums = (await staged("census", chunk(censusSeeds, 2).map((seeds, i) => ({ ...setup, spec: censusSpec(i), seeds })), (i) => join(dir, "census", `${i}.json`))) as CensusSums[];
const rates = ratesOf(sums, PRIOR_RATES);
log(`census: ${censusRuns} runs; ${rates.turns} turns and ${rates.plays} plays an encounter; ${Object.keys(rates.hooks).length} hooks, ${Object.keys(rates.counts).length} counts`);
if (censusOnly) {
  // The play rates alone (the doubled pool's U4 took the rates its new forms read from a census, beside the table's).
  const out = join(dir, "census-rates.json");
  writeFileSync(out, JSON.stringify(rates, null, 1) + "\n");
  log(`wrote ${out}`);
  process.exit(0);
}

// 2 and 3. Rounds of labels and fits.
// A table that prices in the deck (PolicyTable.readsDeck) is fitted and written so.
const reads = start.readsDeck === true ? ({ readsDeck: true } as const) : {};
let policy: RunPolicy = { weights: start.weights, rates, ...reads };
const labels: FitLabel[] = [];
let result: FitResult | null = null;
for (let r = 1; r <= rounds; r++) {
  const rdir = join(dir, `round-${r}`);
  const seeds = seedsOf(flags.pool, roundRuns(r), roundFrom(r));
  const tl = performance.now();
  const job = { ...setup, spec, policy, params };
  const decisions = ((await staged("fitDecisions", seeds.map((s) => ({ ...job, seeds: [s] })), (i) => join(rdir, "decisions", `${seeds[i]}.json`))) as FitDecisions[][]).flat();
  // The labels in the fit's order (seed, then decision); played earliest decision first, whose rollouts play the
  // most of the act, so the round does not end waiting on a few long labels.
  const todo = decisions.flatMap((d) => d.at.map((at) => ({ seed: d.seed, at })));
  const played = todo.map((t, i) => ({ t, i })).sort((a, b) => a.t.at - b.t.at || a.i - b.i);
  const labeled = (await staged("fitLabel", played.map(({ t }) => ({ ...job, ...t })), (j) => join(rdir, "labels", `${played[j]!.t.seed}-${played[j]!.t.at}.json`))) as (FitLabel | null)[];
  const parts: (FitLabel | null)[] = [];
  played.forEach(({ i }, j) => (parts[i] = labeled[j]!));
  const got = parts.filter((l): l is FitLabel => l !== null);
  labels.push(...(buildModel === null ? got : withBuildValue(game, got, buildModel)));
  log(`round ${r}: ${got.length} labeled decisions from ${seeds.length} runs (${((performance.now() - tl) / 1000).toFixed(0)} s this session)`);
  const tablePath = join(rdir, "table.json");
  if (existsSync(tablePath)) {
    const saved = JSON.parse(readFileSync(tablePath, "utf8")) as PolicyTable & { fit: FitResult };
    policy = { weights: saved.weights, rates, ...reads };
    result = saved.fit;
    log(`round ${r}: fitted table already saved`);
    continue;
  }
  const holdSet = new Set([...new Set(labels.map((l) => l.seed))].sort((a, b) => a - b).filter((_, i) => i % holdout === 0));
  // A card its module fires is fitted by a weight of its own (policy.ts priorWeights; A2, 2026-12-12, LN164).
  result = fitWeights(game, labels, { weights: start.weights, rates, ...reads }, priorWeights(game, PRIOR_WEIGHTS), (s) => holdSet.has(s), { lambdas, passes, benchActs, hold });
  policy = { weights: result.weights, rates, ...reads };
  writeFileSync(tablePath, JSON.stringify({ version: 1, about: {}, weights: result.weights, rates, fit: result }));
  log(`round ${r}: fitted (lambda ${result.lambda})`);
}

// The report.
const pc = (x: number) => `${(100 * x).toFixed(1)}%`;
const line = (name: string, a: Agreement) =>
  `  ${name.padEnd(8)} n ${String(a.n).padStart(5)}  value lost ${a.lost.toFixed(2)} HP (random pick ${a.lostRandom.toFixed(2)})  strict ${pc(a.strict)}  within 2 SE ${pc(a.tied)}  r2 ${a.r2.toFixed(3)}  labels' split-half ${pc(a.splitHalf)}`;
if (result !== null) {
  console.log(`\nHeld-out decisions (every ${holdout}th seed), the start table against the fit on the rest:`);
  for (const [kind, h] of Object.entries(result.heldOut)) {
    console.log(line(`${kind} start`, h.start));
    console.log(line(`${kind} fit`, h.fitted));
  }
  // The labels' own repeatability over every label, not only the held-out fifth.
  const whole = agreement(decisionsOf(game, labels, { weights: result.weights, rates, ...reads }, benchActs), result.weights);
  const byKind = (["card", "board", "fence"] as const).map((k) => {
    const a = agreement(decisionsOf(game, labels.filter((l) => l.kind === k), { weights: result!.weights, rates, ...reads }, benchActs), result!.weights);
    return `${k} ${pc(a.splitHalf)} (where it matters ${pc(a.splitHalfMatters)} of ${a.matters})`;
  });
  console.log(`every label's split-half: ${pc(whole.splitHalf)} of ${whole.n}; where the decision matters (its best ${MATTERS} paired SEs past its second) ${pc(whole.splitHalfMatters)} of ${whole.matters}; ${byKind.join(", ")}`);
  console.log(`lambdas tried (held-out value lost +- SE, r2; the largest within one paired SE of the least is kept): ${result.tried.map((t) => `${t.lambda}: ${t.lost.toFixed(2)} +- ${t.lostSe.toFixed(2)}, ${t.r2.toFixed(3)}`).join("; ")}`);
  const moved = Object.keys(result.weights)
    .map((k) => ({ k, from: start.weights[k] ?? 0, to: result!.weights[k] ?? 0 }))
    .filter((m) => Math.abs(m.to - m.from) > 1e-9)
    .sort((a, b) => Math.abs(b.to - b.from) - Math.abs(a.to - a.from));
  console.log(`weights moved from the start table: ${moved.map((m) => `${m.k} ${m.from} -> ${m.to}`).join(", ")}`);
  const about = {
    made: new Date().toISOString().slice(0, 10),
    by: "pnpm sim:fit",
    flags: describeSpec({ spec, overrides: flags.overrides, difficulty: flags.difficulty, gameId: flags.gameId }),
    labels: `${labels.length} decisions from ${roundFrom(rounds + 1) - from} runs of ${flags.pool}[${from}..${roundFrom(rounds + 1)}) in ${rounds} round(s), ${race === null ? `${samples} samples each` : `two races of ${samples} to ${race.cap} samples an option (rivals ${race.z} paired SE behind stopped, SD floor ${race.floor})`}, rollouts ${JSON.stringify(params.rollout)} with ${(params.fullTiers ?? []).join(", ") || "no"} fights at the spec's own T2`,
    census: `${censusRuns} runs of ${flags.pool}[${from + 2000}..${from + 2000 + censusRuns})`,
    lambda: result.lambda,
    benchActs,
    held: hold,
    heldOut: Object.fromEntries(Object.entries(result.heldOut).map(([k, h]) => [k, { n: h.fitted.n, lostStart: +h.start.lost.toFixed(3), lostFit: +h.fitted.lost.toFixed(3), lostRandom: +h.fitted.lostRandom.toFixed(3), strictFit: +h.fitted.strict.toFixed(3), splitHalf: +h.fitted.splitHalf.toFixed(3) }])),
  };
  // What the labels say of each reward card and of each board option, beside what each table does on the same decisions.
  const fitted: RunPolicy = { weights: result.weights, rates, ...reads };
  // The labels as the fit read them: the act's result plus the bench's.
  const objective = withBench(labels, benchActs);
  const raw = new Map(cardVerdicts(game, labels, {}).map((c) => [c.card, c]));
  const cards = cardVerdicts(game, objective, { start: { weights: start.weights, rates, ...reads }, fit: fitted }).sort((a, b) => a.takeLessSkip - b.takeLessSkip);
  const tsv = [
    "card\toffers\ttake-skip\tse\ttake-skip, act damage only\tse\tlookahead best\tstart picks\tfit picks",
    ...cards.map((c) => `${c.card}\t${c.offers}\t${c.takeLessSkip.toFixed(2)}\t${c.se.toFixed(2)}\t${raw.get(c.card)?.takeLessSkip.toFixed(2)}\t${raw.get(c.card)?.se.toFixed(2)}\t${pc(c.lookaheadBest)}\t${pc(c.picked["start"] ?? 0)}\t${pc(c.picked["fit"] ?? 0)}`),
  ];
  writeFileSync(join(dir, "cards.tsv"), tsv.join("\n") + "\n");
  const boardRows = boardVerdicts(objective);
  writeFileSync(join(dir, "board.tsv"), ["option\twhen\tn\tless best lead\tse\tbest", ...boardRows.map((b) => `${b.option}\t${b.when}\t${b.n}\t${b.lessBestLead.toFixed(2)}\t${b.se.toFixed(2)}\t${pc(b.best)}`)].join("\n") + "\n");
  console.log(`\nBoard days: each off-duty option and elite lead less the best other lead (HP of act damage plus ${benchActs} act(s) of the STAND-IN bench, + is better), by day and HP:`);
  for (const b of boardRows) console.log(`  ${b.option.padEnd(10)} ${b.when.padEnd(22)} n ${String(b.n).padStart(4)}  ${b.lessBestLead >= 0 ? "+" : ""}${b.lessBestLead.toFixed(2)} +- ${(1.96 * b.se).toFixed(2)}  best ${pc(b.best)}`);
  console.log(`Per-card lookahead verdicts and picks: ${join(dir, "cards.tsv")}`);
  const table: PolicyTable = { version: 1, fitted: { game: flags.gameId, name: game.content.name, content: contentHash(game.content) }, about, weights: result.weights, rates, ...reads };
  mkdirSync(dirname(write), { recursive: true });
  writeFileSync(write, JSON.stringify(table, null, 1) + "\n");
  log(`wrote ${write}`);
}
