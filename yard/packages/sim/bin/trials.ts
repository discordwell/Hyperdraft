// What trials cost and what they read (src/trials.ts; player-agent paper unit U2). Whole runs walked by a player; at
// `--rewards` of each run's card rewards (one in `--every`, from the first), every option on offer plays the trial set
// on `--k` samples, each fight timed. With `--dead`, the deck as it stands and the deck with `--copies` dead cards (the
// content's Junk by default) play the reward's plain and hard trials on the same samples: what a dead card costs in HP
// a fight. `--options 0` plays only that reading.
//
//   node packages/sim/bin/trials.ts --game beast --hard --runs 2 [--rewards 3] [--every 1] [--k 4] [--options 0|1] [--dead [ID]] [--copies 3] [--out PATH] <player flags>
//
// The player's flags are the sim's (src/cli.ts); the trials' pilot is the cheap T2 with the player's own numbers. One
// JSON line a reward goes to --out.

import { appendFileSync } from "node:fs";
import type { Action, CardId, GameState } from "@yard/core";
import { cloneState, createCard, gainPlace, legalAction, newRun, observe, seed, step } from "@yard/core";
import { applyOverrides, botOptions, describeSpec, loadGame, makeBot, parseFlags, publicModel, seedsOf } from "../src/index.ts";
import type { Trial, TrialResult, Trials } from "../src/trials.ts";
import { TrialCache, runTrials, t2Pilot, trialSet, trialsOf } from "../src/trials.ts";

const argv = process.argv.slice(2);
let rewards = 3;
let every = 1;
let K = 4;
let dead: string | null = null;
let copies = 3;
let options = true;
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]!;
  if (a === "--rewards") rewards = Number(argv[++i]);
  else if (a === "--every") every = Number(argv[++i]);
  else if (a === "--k") K = Number(argv[++i]);
  else if (a === "--copies") copies = Number(argv[++i]);
  else if (a === "--options") options = argv[++i] !== "0";
  else if (a === "--dead") dead = argv[i + 1] !== undefined && !argv[i + 1]!.startsWith("--") ? argv[++i]! : "";
  else rest.push(a);
}
const flags = parseFlags(rest);
const game = applyOverrides(await loadGame(flags.game), flags.overrides);
const player = makeBot(game, flags.spec);
const pilot = t2Pilot(game, botOptions(flags.spec, game));
const deadCard = (dead === "" ? game.content.hardJunk : dead) as CardId | null;

/** Seconds of each fight played (cache misses), by role. */
const seconds: Record<string, number[]> = {};
const deadGaps: { readonly seed: number; readonly act: number; readonly perCopy: number }[] = [];
let decisions = 0;
let decisionSeconds = 0;

const one = (t: Trials, trial: Trial): Trials => ({ ...t, set: { ...t.set, trials: [trial] } });

/** One trial on one sample, timed when it was played and not read from the cache. */
function timed(t: Trials, trial: Trial, state: GameState, option: Action | null, k: number): TrialResult {
  const before = t.cache!.misses;
  const t0 = performance.now();
  const [r] = runTrials(one(t, trial), state, option, k);
  if (t.cache!.misses > before) (seconds[trial.role] ??= []).push((performance.now() - t0) / 1000);
  return r!;
}

/** The deck with `copies` more of the dead card, gained here. */
function withDead(state: GameState, card: CardId): GameState {
  const s = cloneState(state);
  const at = gainPlace(s);
  for (let i = 0; i < copies; i++) createCard(s.run, card, 0, "run", at);
  return s;
}

function measure(state: GameState, sd: number): void {
  const obs = observe(game, state);
  const offered = options ? obs.legal.map((l) => l.action) : [];
  const cache = new TrialCache();
  const t = trialsOf(game, trialSet(game, state), pilot, { cache });
  const t0 = performance.now();
  for (const option of offered) for (let k = 0; k < K; k++) for (const trial of t.set.trials) timed(t, trial, state, option, k);
  const spent = (performance.now() - t0) / 1000;
  decisions++;
  decisionSeconds += spent;
  const row: Record<string, unknown> = { seed: sd, act: state.run.act, day: state.run.day, deck: Object.keys(state.run.deck).length, options: offered.length, trials: t.set.trials, fights: cache.misses, hits: cache.hits, seconds: spent };
  if (deadCard !== null) {
    const fought = t.set.trials.filter((x) => x.role === "plain" || x.role === "hard");
    const plus = withDead(state, deadCard);
    const gaps = fought.flatMap((trial) => Array.from({ length: K }, (_, k) => (timed(t, trial, plus, null, k).hpLost - timed(t, trial, state, null, k).hpLost) / copies));
    const mean = gaps.reduce((a, b) => a + b, 0) / Math.max(1, gaps.length);
    deadGaps.push({ seed: sd, act: state.run.act, perCopy: mean });
    row["deadPerCopy"] = mean;
  }
  if (flags.out !== null) appendFileSync(flags.out, `${JSON.stringify(row)}\n`);
  process.stderr.write(`${sd} act ${state.run.act} day ${state.run.day}: ${offered.length} options x ${t.set.trials.length} trials x ${K}, ${cache.misses} fights, ${spent.toFixed(1)} s${row["deadPerCopy"] === undefined ? "" : `, dead ${(row["deadPerCopy"] as number).toFixed(2)} HP a fight a copy`}\n`);
}

const wall = performance.now();
for (const sd of seedsOf(flags.pool, flags.runs, flags.from)) {
  let state = newRun(game, { seed: seed(sd), difficulty: flags.difficulty });
  player.reset();
  let met = 0;
  let seen = 0;
  for (let i = 0; i < 40_000 && state.screen.screen !== "over" && met < rewards; i++) {
    const obs = observe(game, state);
    if (obs.screen.view === "reward" && obs.screen.choice.choice === "card" && seen++ % every === 0) {
      measure(state, sd);
      met++;
    }
    const legal = legalAction(game, state, player.decide(obs, publicModel(game, state)).key);
    if (legal === null) throw new Error("the player chose an action that is not legal");
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) throw new Error("a legal action was rejected");
    state = r.state;
  }
}

const quantile = (xs: readonly number[], q: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? NaN : s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
};
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
const all = Object.values(seconds).flat();
console.log(`${flags.gameId}${flags.difficulty === "hard" ? " hard" : ""}, player ${describeSpec(flags)}, ${flags.pool}[${flags.from}..${flags.from + flags.runs}), K ${K}`);
console.log(`fights ${all.length}: ${mean(all).toFixed(3)} s a fight on the mean, median ${quantile(all, 0.5).toFixed(3)}, 90th percentile ${quantile(all, 0.9).toFixed(3)}`);
for (const [role, xs] of Object.entries(seconds)) console.log(`  ${role}: ${xs.length} fights, ${mean(xs).toFixed(3)} s on the mean, 90th percentile ${quantile(xs, 0.9).toFixed(3)}`);
console.log(`decisions ${decisions}: ${(decisionSeconds / Math.max(1, decisions)).toFixed(1)} s each with every option on ${K} samples; wall ${((performance.now() - wall) / 1000).toFixed(1)} s`);
/** A mean with its 95% normal interval. */
const interval = (xs: readonly number[], of: string): string => {
  const m = mean(xs);
  const se = Math.sqrt(xs.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, xs.length - 1) / Math.max(1, xs.length));
  return `${m.toFixed(2)} [${(m - 1.96 * se).toFixed(2)}, ${(m + 1.96 * se).toFixed(2)}] over ${xs.length} ${of}; costs at ${xs.filter((x) => x > 0).length}, saves at ${xs.filter((x) => x < 0).length}`;
};
if (deadGaps.length > 0) {
  console.log(`dead card ${deadCard}, HP a fight a copy: ${interval(deadGaps.map((g) => g.perCopy), "rewards")}`);
  // A run's rewards share its deck, so the interval over runs is the honest one.
  const runs = [...new Set(deadGaps.map((g) => g.seed))].map((sd) => mean(deadGaps.filter((g) => g.seed === sd).map((g) => g.perCopy)));
  console.log(`  by run: ${interval(runs, "runs")}`);
  for (const act of [...new Set(deadGaps.map((g) => g.act))].sort()) console.log(`  act ${act}: ${interval(deadGaps.filter((g) => g.act === act).map((g) => g.perCopy), "rewards")}`);
}
