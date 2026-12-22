// pnpm sim:cause --game <id> [sim:runs's flags: --bot, --skill, --hard, --runs N, --seeds dev|confirm, --from N, --workers N, ...]
//     [--width 5] [--margin 1] [--turn-share 0.02] [--headline runs|fights] [--every N] [--out FILE] [--summary FILE]
//     [--progress FILE] [--full] [--first N] [--per N] [--budget H] [--no-budget] [--cache DIR] [--no-cache] [--estimate]
//
// Whether a measure's player is the cause of what it read (ledger LN86, LN90; src/cause.ts): the arm played by its
// player, each turn it searched read again by a search several times as wide, the arm played again by that wider player,
// and, where the player wins few runs, by the same player taking the first card of every reward, paired by seed.
//
// Breadth first on a budget, as the census is (harness unit ID, item 3; src/breadth.ts): every arm gets `--first N` runs
// (LIMITS `measure.first-pass`), then the arms not settled are widened pass by pass up to the full sample (`--runs`)
// until the budget (`--budget H` thread-hours, LIMITS `measure.budget`'s third value; `--no-budget` lifts it) is spent.
// The reading is written whole after every pass and every two minutes inside one, each arm with the runs it rests on;
// chunks are kept in the cache folder (default beside FILE) under the code their runs load and the content, and what a
// start spent beside them (budget.json), so a stop and a new start spend one budget. A reading not settled on its runs
// is said (verdict "open") and faulted nowhere. `--estimate` prints, as one line of JSON, what a start would spend now.
//
// --every N reads one turn in N again. Every other flag is sim:runs's (sim src/cli.ts). Writes FILE (default
// <runs>/<game>/lab/player-cause.json) and prints the verdict; exits 0 whatever it is: a check reads the JSON. Where it
// is while it runs: FILE with .progress.json (or --progress); a chunk stuck far past its fellows ends it with exit 3.

import { mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentHash } from "@yard/core";
import type { PlayerCauseLimits, RunsHeadline } from "@yard/sim";
import { PLAYER_CAUSE_LIMITS, chunk, describeSpec, parseFlags, progressPath, seedsOf, widerSpec } from "@yard/sim";
import { DiskCache, MeasureBudget, Pool, budgetLine, causeWants, loadGame, measureCause, measureOn } from "../src/index.ts";
import type { CauseMeasured } from "../src/index.ts";
import { budgetKey, budgetSeconds, chunkSalt, estimate, firstRuns, writeWhole } from "./budgeted.ts";
import { wholeRuns } from "../../sim/bin/made-whole.ts";

const argv = process.argv.slice(2);
const OWN_VALUES = ["--width", "--margin", "--turn-share", "--headline", "--every", "--summary", "--progress", "--first", "--per", "--budget", "--cache"];
const OWN_FLAGS = ["--full", "--no-budget", "--no-cache", "--estimate"];
const own = new Map<string, string>();
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const f = argv[i]!;
  if (OWN_VALUES.includes(f)) {
    const v = argv[++i];
    if (v === undefined) throw new Error(`${f} needs a value`);
    own.set(f, v);
  } else if (OWN_FLAGS.includes(f)) own.set(f, "1");
  else rest.push(f);
}
const flags = parseFlags(rest);
const num = (f: string, d: number): number => {
  const v = own.get(f);
  if (v === undefined) return d;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${f} needs a number of 0 or more`);
  return n;
};
const limits: PlayerCauseLimits = { width: num("--width", PLAYER_CAUSE_LIMITS.width), margin: num("--margin", PLAYER_CAUSE_LIMITS.margin), turnShare: num("--turn-share", PLAYER_CAUSE_LIMITS.turnShare), every: Math.max(1, num("--every", 1)) };
const h = own.get("--headline") ?? "runs";
if (h !== "runs" && h !== "fights") throw new Error("--headline takes runs or fights");
const headline: RunsHeadline = h === "runs" ? "runs won" : "fights won";
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
const arm = `${describeSpec(flags)}, ${flags.difficulty}, ${flags.pool} seeds ${flags.from} to ${flags.from + flags.runs - 1}`;
const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const out = resolve(flags.out ?? join(YARD, "runs", flags.gameId, "lab", "player-cause.json"));
const cacheDir = own.get("--cache") ?? join(dirname(out), "player-cause-cache");
const estimating = own.has("--estimate");
const per = Math.max(1, Math.floor(num("--per", 5)));
const first = firstRuns(argv);

const game = await loadGame(flags.game);
const hash = contentHash(game.content);
// A chunk rests on the code its runs load, read as a run reads it, and on the content it plays (as the census's, IB).
const salt = chunkSalt("cause", YARD, flags.game, null, [flags.spec, widerSpec(flags.spec, limits.width)], game);
const pool = new Pool(estimating ? 0 : flags.workers, own.has("--no-cache") ? null : new DiskCache(cacheDir), salt, estimating ? null : { file: progressPath(own.get("--progress"), out), tool: "sim:cause", game: flags.gameId });
pool.jobContent = (kind) => (kind === "cause" ? hash : "");
const asked = { difficulty: flags.difficulty, spec: flags.spec, overrides: flags.overrides, seeds: { pool: flags.pool, from: flags.from, runs: flags.runs }, per, first, limits, headline };
const budgetFile = join(cacheDir, "budget.json");
const key = budgetKey({ tool: "sim:cause", salt, contentHash: hash, asked });
const limit = budgetSeconds(argv, "cause");
const x = { pool, game: flags.game, gameId: flags.gameId, spec: flags.spec, difficulty: flags.difficulty, overrides: flags.overrides, seeds, arm, limits, headline, first, per };

// The job's estimate (harness unit IB, item 4): what a start would spend now, one line of JSON, and nothing played.
if (estimating) {
  const jobs = causeWants(x, new Map()).flatMap((w) => chunk(seeds, per).map((s) => ({ game: flags.game, spec: w.bot, seeds: s, difficulty: flags.difficulty, overrides: flags.overrides })));
  console.log(JSON.stringify({ tool: "sim:cause", ...estimate({ budget: limit, file: budgetFile, key, cacheDir, pool, jobs, kind: "cause" }) }));
  process.exit(0);
}

const t0 = performance.now();
console.log(`player-cause on ${flags.gameId}: ${arm}; ${first} runs an arm first, up to ${flags.runs}; ${flags.workers} workers; budget ${limit === null ? "none" : `${(limit / 3600).toFixed(2)} thread-hours (${(MeasureBudget.spentOf(budgetFile, key) / 3600).toFixed(2)} spent by earlier starts)`}`);
const summary = own.get("--summary");
const write = (m: CauseMeasured): void => {
  mkdirSync(dirname(out), { recursive: true });
  // The content it was read on, so a check sets aside a reading of a game that has changed since (lab-result.ts).
  writeWhole(out, `${JSON.stringify({ ...m, contentHash: hash, making: wholeRuns("sim:cause", own.has("--full")) }, null, 1)}\n`);
  // A job chunk's summary (harness/jobs/T5.job.ts causeChunk): the verdict and its two numbers.
  if (summary !== undefined) writeWhole(summary, `${JSON.stringify({ tool: "sim:cause", file: out, verdict: m.verdict, turnsBeaten: m.turns.share, headline: { name: m.headline.name, diff: m.headline.diff, lo: m.headline.lo, hi: m.headline.hi }, sample: m.sample, budget: m.budget })}\n`);
};
const budget = limit === null ? null : new MeasureBudget(own.has("--no-cache") ? null : budgetFile, key, limit);
pool.onPlayed = (_kind, ms) => budget?.charge(ms);
const reading = await measureOn(pool, measureCause({ ...x, budget, onPass: write, log: (l) => console.log(l) }));
write(reading);
const hd = reading.headline;
const said = (s: CauseMeasured["sample"]["base"]): string => `${s.runs} of ${s.of} runs${s.full ? "" : `, ${s.settled === "open" ? "not settled" : `settled ${s.settled}`}`}`;
console.log(`  turns: ${reading.turns.beaten} of ${reading.turns.read} beaten by more than ${limits.margin} HP (${(100 * reading.turns.share).toFixed(1)}%; line ${(100 * limits.turnShare).toFixed(1)}%), mean gain ${reading.turns.meanGain} HP; ${reading.turns.chance} not judged (the wider best stops at a draw); ${said(reading.sample.base)}`);
console.log(`  ${hd.name}: ${hd.base.toFixed(3)} -> ${hd.wider.toFixed(3)} wider (x${limits.width}), ${hd.diff >= 0 ? "+" : ""}${hd.diff.toFixed(3)} [${hd.lo.toFixed(3)}, ${hd.hi.toFixed(3)}], ${hd.gained} gained, ${hd.lost} lost${hd.stalled === undefined ? "" : `; stalled ${hd.stalled.base} and ${hd.stalled.wider}`}; ${said(reading.sample.wider)}`);
if (reading.drafts !== undefined) {
  const d = reading.drafts;
  console.log(`  the run policy: taking the first card of every reward, runs won ${d.headline.base.toFixed(3)} -> ${d.headline.wider.toFixed(3)}, ${d.headline.diff >= 0 ? "+" : ""}${d.headline.diff.toFixed(3)} [${d.headline.lo.toFixed(3)}, ${d.headline.hi.toFixed(3)}]; the player took ${d.took.player.taken} of ${d.took.player.offered} cards offered${reading.sample.drafts === undefined ? "" : `; ${said(reading.sample.drafts)}`}`);
}
for (const g of reading.turns.worst.slice(0, 5)) console.log(`    seed ${g.seed} fight ${g.fight} turn ${g.turn}: +${g.gain} HP. Played: ${g.made}. Wider: ${g.wider}`);
console.log(`  verdict: ${reading.verdict}${reading.reasons.map((r) => `\n    ${r}`).join("")}`);
console.log(`  ${budgetLine(reading.budget)}`);
console.log(`  wall ${((performance.now() - t0) / 1000).toFixed(0)} s`);
console.log(`JSON: ${out}`);
await pool.close();
process.exit(0);
