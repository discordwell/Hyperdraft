// The run policy's refit (blind spot 4, 2026-12-03), in three parts that
// bin/fit.ts (`pnpm sim:fit`) runs on the worker pool and can run again after
// any change to cards, cases or the economy:
//
// 1. The census: whole runs played with events, read for how often each hook
//    fires an encounter, the mean of each count where a card is played, the
//    share of plays each condition holds for, and how far encounters go. These
//    are the table's play rates (policy.ts PlayRates).
// 2. Labels by lookahead: runs played by the policy; at each card reward,
//    board day and Fence screen, every option (the Fence's best few buys) is
//    taken on the same public samples (common random numbers) and the act is
//    played to its end by T2 with the policy; with a race (raceOptions) the
//    options plainly worse stop early and the close ones play on. An option's value on a sample is
//    minus the HP lost over the act's fights from the decision on (a death
//    counting the HP going in) minus `death` for a death: survival first, then
//    act damage. The build each sample's act leaves (cards, relics) is played
//    on the STAND-IN bench (bench.ts), and the fit adds `benchActs` acts of
//    bench fights at that build's bench value: a run whose last act is Act 1
//    values nothing it leaves, and a policy fitted to act damage alone skips
//    both elites (they cost HP and pay in relics). A run that died has no build:
//    every bench fight counts as lost.
// 3. The fit: ridge regression of each option's mean value less its
//    decision's mean on its features less the decision's mean, toward prior
//    weights, so a feature no label moves keeps its prior. Study's and the
//    Fence's features depend on the card weights, so it alternates.

import type { Action, ActionKey, CardSymbol, CardUid, Difficulty, EnemyUid, Game, GameEvent, GameState, Observation } from "@yard/core";
import { actionKey, caseDef, defOf, evalCount, faceOf, legalAction, newRun, observe, playedEffect, progressSteps, seed, step, SYMBOLS } from "@yard/core";
import type { Bot, BotOptions } from "./bots.ts";
import { SearchBot } from "./bots.ts";
import { flat } from "./bot.ts";
import { hpAfterFight } from "./harness.ts";
import { mix, publicModel, simIn, unit } from "./model.ts";
import type { Overrides } from "./overrides.ts";
import { NO_OVERRIDES, applyOverrides } from "./overrides.ts";
import type { Features, PlayRates, RunPolicy, RunWeights } from "./policy.ts";
import { CARD_FEATURES, SIGNS, cardFeatures, optionFeatures, printedShares, ratesIn } from "./policy.ts";
import type { BenchBuild } from "./bench.ts";
import { BENCH_ACT_FIGHTS, benchBuild, benchGame, benchMean } from "./bench.ts";
import type { BuildModel } from "./build-value.ts";
import { buildValue } from "./build-value.ts";
import { runChoice } from "./run-policy.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { botOptions, loadGame, makeBot } from "./task.ts";
import type { T2Params } from "./turn-search.ts";

export type LabelKind = "card" | "board" | "fence";

export type FitParams = {
  /** Public samples every option plays first (the samples a decision's options share). */
  readonly samples: number;
  /**
   * The race (raceOptions): the label is two halves on their own samples, each a race in which every option plays
   * `samples` and the leader's rivals stop once plainly worse, the rest playing on to `race.cap`. The halves are the
   * label's split-half: two labels at half the price that never saw each other's samples. Null plays every option on
   * `samples` alone, the split-half then the first and second half of them.
   */
  readonly race: Race | null;
  /** HP a death costs on top of the HP it ends. */
  readonly death: number;
  /**
   * The rollouts' T2 numbers (its weights are the spec's). One chance sample by default (tune-fit, 2026-12-05): a
   * rollout 2.6 to 3 times cheaper, its labels ranking options as the expert's T2 does (the two rollers' labels on the
   * same 184 decisions correlate as their own noise allows), and the expert playing with it inside the noise of the
   * expert (act damage -1.1 [-2.4, 0.3] HP; made to take every elite, survival -1.3 [-8.7, 6.1] points). Beam 5 with
   * 60 nodes as well made a weaker player where it counts (every elite: survival -8.7 [-16.1, -1.3] points).
   */
  readonly rollout: Partial<Omit<T2Params, "weights">>;
  /** The case tiers whose fights a rollout plays with the spec's own T2, not `rollout`'s numbers (labelRoller). */
  readonly fullTiers?: readonly string[];
  /** Fence purchases labeled on a Fence screen: the policy's best this many, besides leaving. */
  readonly fenceBuys: number;
  /**
   * Whether each sample's build is played on the STAND-IN bench (bench.ts) by G1 (the greedy bot), one shuffle a
   * fight keyed by the sample, the same for every option, so the labels see what a decision leaves for later acts.
   * Off by default (loops-game, 2026-12-05): the fit reads it only at `--bench-acts` above 0, whose default is 0, and
   * it was a fifth of a label's time; the shipped table was fitted with it off (tune-rules). An option's act values
   * are the same either way: the bench is played by its own bot on its own game after the act.
   */
  readonly bench: boolean;
  /**
   * The share of board days (keyed by seed and day) on which the labeled run
   * goes to the Fence whatever its policy says, when it can buy something, so
   * Fence screens get labels even while the policy never goes (a policy that
   * never visits would never learn what the Fence is worth). The run's own
   * choice is still labeled; only the states the labels come from change.
   */
  readonly explore: number;
};

/**
 * The label a refit makes by default (tune-fit, 2026-12-05): two races of 3 to 8 samples an option (rivals 1 paired SE
 * behind the leader, the SD floored at 12, stopped) with one chance sample a rollout (an elite's fight at the expert's
 * T2). Against the label before it (4 samples by the expert's T2), on the decisions that matter (a held-out 16 samples
 * of the expert's T2 as the judge) its two races agree 73% against 49%, at 0.83x of the compute.
 */
export const FIT_DEFAULTS: FitParams = { samples: 3, race: { cap: 8, z: 1, floor: 12 }, death: 100, rollout: { chanceSamples: 1 }, fullTiers: ["elite"], fenceBuys: 4, explore: 0.15, bench: false };

/** How a label races its options (raceOptions). */
export type Race = {
  /** The most samples an option plays in each half. */
  readonly cap: number;
  /** A rival is dropped when its mean trails the leader's, paired by sample, by more than this many standard errors. */
  readonly z: number;
  /** The least SD a paired difference is read at: two or three samples can agree by chance, and one act's HP lost varies by about 13. */
  readonly floor: number;
};

/** Each option's values, and the sample each was played on. */
export type Raced = { readonly values: number[][]; readonly at: number[][] };

/**
 * Races the options of one decision on shared samples (common random numbers). With no race every option plays samples
 * 0..first-1. With one, each half h plays samples h*cap.. on its own: every option plays `first` of them; then, while
 * two or more are in and they have played fewer than `race.cap`, each rival of the leader (the best mean so far) whose
 * deficit to it, paired by sample, is past `race.z` standard errors (its SD floored at `race.floor`) stops, and every
 * option still in plays the next sample. A half whose options are alike on every sample so far stops at once (a choice
 * with no consequence). `value(i, k)` plays option i on sample k.
 */
export function raceOptions(n: number, first: number, race: Race | null, value: (i: number, k: number) => number): Raced {
  if (race === null) {
    const at = Array.from({ length: n }, () => Array.from({ length: first }, (_, k) => k));
    return { values: at.map((ks, i) => ks.map((k) => value(i, k))), at };
  }
  const values: number[][] = Array.from({ length: n }, () => []);
  const at: number[][] = Array.from({ length: n }, () => []);
  for (let h = 0; h < 2; h++) {
    const base = h * race.cap;
    const vals = Array.from({ length: n }, (_, i) => Array.from({ length: first }, (_, k) => value(i, base + k)));
    const alive = new Set(vals.map((_, i) => i));
    for (let k = first; n >= 2; k++) {
      const ids = [...alive];
      const lead = ids.reduce((b, i) => (avg(vals[i]!) > avg(vals[b]!) + 1e-9 ? i : b), ids[0]!);
      if (ids.every((i) => vals[i]!.every((x, j) => x === vals[lead]![j]))) break;
      for (const i of ids) {
        if (i === lead) continue;
        const d = vals[lead]!.map((x, j) => x - vals[i]![j]!);
        const m = avg(d);
        const sd = Math.sqrt(d.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, d.length - 1));
        if (m > (race.z * Math.max(sd, race.floor)) / Math.sqrt(d.length)) alive.delete(i);
      }
      if (alive.size < 2 || k >= race.cap) break;
      for (const i of alive) vals[i]!.push(value(i, base + k));
    }
    vals.forEach((v, i) => {
      values[i]!.push(...v);
      at[i]!.push(...v.map((_, k) => base + k));
    });
  }
  return { values, at };
}

/** The samples an option played: its `at`, or 0..n-1 for a label made before races. */
export function samplesOf(o: { readonly values: readonly number[]; readonly at?: readonly number[] }): readonly number[] {
  return o.at ?? o.values.map((_, k) => k);
}

/** Two options' values on the samples both played, in sample order: the pairs common random numbers make. */
export function paired(a: { readonly values: readonly number[]; readonly at?: readonly number[] }, b: { readonly values: readonly number[]; readonly at?: readonly number[] }): [number[], number[]] {
  const bAt = new Map(samplesOf(b).map((k, j) => [k, j]));
  const xs: number[] = [];
  const ys: number[] = [];
  samplesOf(a).forEach((k, i) => {
    const j = bAt.get(k);
    if (j === undefined) return;
    xs.push(a.values[i]!);
    ys.push(b.values[j]!);
  });
  return [xs, ys];
}

/** An option's values in the label's two halves: the two races, or for a label made before races its first and second half. */
export function halvesOf(o: { readonly values: readonly number[]; readonly at?: readonly number[] }, half: number | undefined): [number[], number[]] {
  if (half === undefined || o.at === undefined) {
    const h = Math.floor(o.values.length / 2);
    return [o.values.slice(0, h), o.values.slice(h)];
  }
  const at = o.at;
  return [o.values.filter((_, i) => at[i]! < half), o.values.filter((_, i) => at[i]! >= half)];
}

export type LabelOption = {
  readonly key: ActionKey;
  readonly values: readonly number[];
  /** The sample each value was played on (raceOptions); absent, 0..n-1. */
  readonly at?: readonly number[];
  readonly deaths: number;
  readonly bench?: readonly number[];
  /**
   * The build each rollout left Act 1 with, sample by sample, null where it died (tune-fights, 2026-12-06), so a build
   * model (build-value.ts) can value what the decision leaves for later acts at fit time (withBuildValue).
   */
  readonly ends?: readonly (BenchBuild | null)[];
};

export type FitLabel = {
  readonly seed: number;
  readonly act: number;
  readonly day: number;
  readonly kind: LabelKind;
  readonly obs: Observation;
  readonly options: readonly LabelOption[];
  /** A raced label's second half starts at this sample (raceOptions); absent, each option's values split in two. */
  readonly half?: number;
};

export type GameSetup = { readonly game: GameRef; readonly overrides?: Overrides; readonly difficulty: Difficulty };

export type FitRunJob = GameSetup & {
  /** The bot that plays the runs and the rollouts; its run policy is the one being labeled. */
  readonly spec: BotSpec;
  /** The policy the runs play by (rates included), in place of the spec's table. */
  readonly policy: RunPolicy;
  readonly params: FitParams;
};

/** The decisions of the run on each of `seeds` that labels value (labelDecisions). */
export type FitDecisionJob = FitRunJob & { readonly seeds: readonly number[] };

/** A run's decisions that labels value: the index of each action of the run taken on a card reward, board day or Fence screen with two options or more to value. */
export type FitDecisions = { readonly seed: number; readonly at: readonly number[] };

/** One decision of the run on `seed` (its index among the run's actions, FitDecisions.at) to label. */
export type FitLabelJob = FitRunJob & { readonly seed: number; readonly at: number };

const CAP = 20_000;

async function gameOf(s: GameSetup): Promise<Game> {
  return applyOverrides(await loadGame(s.game), s.overrides ?? NO_OVERRIDES);
}

function kindOf(obs: Observation): LabelKind | null {
  const s = obs.screen;
  if (s.view === "reward") return s.choice.choice === "card" ? "card" : null;
  if (s.view === "board") return "board";
  if (s.view === "fence") return "fence";
  return null;
}

/** The options a label values: all of a board day's or a card reward's; at the Fence, leaving and the policy's best buys. */
export function labelOptions(game: Game, obs: Observation, o: BotOptions, p: FitParams): Action[] {
  if (obs.screen.view !== "fence") return obs.legal.map((l) => l.action);
  const ranked = runChoice(game, obs, o.run, o.variant);
  const leave = ranked.filter((s) => s.legal.action.t === "leaveFence");
  const buys = ranked.filter((s) => s.legal.action.t !== "leaveFence" && s.score > -1000).slice(0, p.fenceBuys);
  return [...leave, ...buys].map((s) => s.legal.action);
}

/**
 * The bot a label's rollouts play by: T2 at the spec's numbers with `params.rollout` over them, never fallible; in the
 * fights of the tiers `params.fullTiers` names, the spec's own T2. One chance sample plays an elite a little worse than
 * the expert (tune-fit, 2026-12-05: on 83 decisions with an elite lead its labels priced the elite 3.1 [0.7, 5.4] HP
 * lower than the expert's T2 did), and an elite is the risk the labels must price right; it is a few turns of a rollout.
 */
export function labelRoller(game: Game, o: BotOptions, params: FitParams): Bot {
  const plain = { ...o, fallible: null, spread: null };
  const cheap = new SearchBot(game, { ...plain, t2: { ...o.t2, ...params.rollout } });
  const tiers = params.fullTiers ?? [];
  if (tiers.length === 0 || Object.keys(params.rollout).length === 0) return cheap;
  const full = new SearchBot(game, plain);
  return {
    name: "fit-rollout",
    reset: () => {
      cheap.reset();
      full.reset();
    },
    decide: (obs, model) => {
      const s = obs.screen;
      return (s.view === "encounter" && tiers.includes(caseDef(game.content, s.case.id).tier) ? full : cheap).decide(obs, model);
    },
  };
}

/**
 * Takes `first` on `start` and plays the act out with `bot`: the HP lost over
 * the act's fights from here (a death counting the HP going in), and whether
 * the run died. Steps run without events; the step that ends a fight is run
 * again with them for the HP before the case's heal.
 */
export function rollout(game: Game, start: GameState, first: Action, bot: Bot): { lost: number; died: boolean; end: BenchBuild | null } {
  const act = start.run.act;
  let s = start;
  let action: Action | null = first;
  let lost = 0;
  let hpStart: number | null = s.screen.screen === "encounter" ? s.run.hp : null;
  bot.reset();
  for (let i = 0; i < CAP; i++) {
    if (action === null) {
      const obs = observe(game, s);
      const key = bot.decide(obs, publicModel(game, s)).key;
      action = legalAction(game, s, key)?.action ?? null;
      if (action === null) throw new Error(`rollout chose ${key}, which is not legal`);
    }
    const r = step(game, s, action, { events: false });
    if (!r.ok) throw new Error(`rollout action ${action.t} was rejected`);
    const t = r.state;
    const lostRun = t.screen.screen === "over" && t.screen.result === "lost";
    if (hpStart !== null && (t.run.closed.length > s.run.closed.length || lostRun)) {
      const again = lostRun ? null : step(game, s, action, { events: true });
      const end = again === null || !again.ok ? 0 : hpAfterFight(flat(again.events), s.run.hp);
      lost += Math.max(0, hpStart - end);
      hpStart = null;
    }
    if (hpStart === null && t.screen.screen === "encounter") hpStart = t.run.hp;
    s = t;
    action = null;
    if (s.screen.screen === "over" || s.run.act !== act) break;
  }
  const died = s.screen.screen === "over" && s.screen.result === "lost";
  const deck = Object.values(s.run.deck).filter((c) => c.lifetime === "run").map((c) => [c.card, c.tier > 0] as const);
  return { lost, died, end: died ? null : { deck, relics: [...s.run.relics] } };
}

/**
 * Plays the labeled run on `sd` by `player` (the Fence taken on explored board days), calling `at` before each of
 * its actions on a card reward, board day or Fence screen with two options or more to value; `at` returns true to
 * stop the run there.
 */
function walkRun(game: Game, job: FitRunJob, player: Bot, o: BotOptions, sd: number, at: (i: number, state: GameState, obs: Observation, options: readonly Action[]) => boolean): void {
  let state: GameState = newRun(game, { seed: seed(sd), difficulty: job.difficulty });
  player.reset();
  for (let i = 0; i < CAP && state.screen.screen !== "over"; i++) {
    const obs = observe(game, state);
    const model = publicModel(game, state);
    if (kindOf(obs) !== null) {
      const options = labelOptions(game, obs, o, job.params);
      if (options.length >= 2 && at(i, state, obs, options)) return;
    }
    const fence = obs.legal.find((l) => l.action.t === "offDuty" && l.action.what === "fence");
    const explore = fence !== undefined && obs.run.gold >= Math.min(...Object.values(game.content.economy.cardPrice)) && unit(mix(sd, state.run.day, 7)) < (job.params.explore ?? FIT_DEFAULTS.explore);
    const d = explore ? { key: fence!.key } : player.decide(obs, model);
    const legal = legalAction(game, state, d.key);
    if (legal === null) throw new Error(`labels: ${d.key} is not legal`);
    const r = step(game, state, legal.action, { events: false });
    if (!r.ok) throw new Error("labels: a legal action was rejected");
    state = r.state;
  }
}

const playerOptions = (job: FitRunJob): BotOptions => ({ ...botOptions(job.spec), run: job.policy });

/** The decisions of each run on `job.seeds` that labels value: one play of each run, no rollouts. */
export function labelDecisions(game: Game, job: FitDecisionJob): FitDecisions[] {
  const o = playerOptions(job);
  const player = new SearchBot(game, o);
  return job.seeds.map((sd) => {
    const at: number[] = [];
    walkRun(game, job, player, o, sd, (i) => {
      at.push(i);
      return false;
    });
    return { seed: sd, at };
  });
}

/**
 * The label of the decision `job.at` of the run on `job.seed`: the run played again to it, then every option taken on
 * the same `samples` public samples and the act played to its end by T2 with the policy. Null for a choice with no
 * consequence (every option alike on every sample) or an index that is no labeled decision.
 */
export function labelAt(game: Game, job: FitLabelJob): FitLabel | null {
  const o = playerOptions(job);
  const player = new SearchBot(game, o);
  const roller = labelRoller(game, o, job.params);
  const bench = job.params.bench ? benchGame(game) : null;
  const bencher = bench === null ? null : new SearchBot(bench, { ...o, fallible: null, spread: null }, true);
  const benched = (end: BenchBuild | null, k: number): number => benchMean(end === null ? null : benchBuild(bench!, end, bencher!, k));
  let label: FitLabel | null = null;
  walkRun(game, job, player, o, job.seed, (i, state, obs, options) => {
    if (i < job.at) return false;
    if (i > job.at) return true;
    const model = publicModel(game, state);
    const samples: GameState[] = [];
    const sample = (k: number) => (samples[k] ??= model.sample(1000 + k));
    const runs: ReturnType<typeof rollout>[][] = options.map(() => []);
    const valueOf = (r: ReturnType<typeof rollout>) => -r.lost - (r.died ? job.params.death : 0);
    const race = job.params.race ?? null;
    const raced = raceOptions(options.length, job.params.samples, race, (i, k) => {
      const r = rollout(game, sample(k), options[i]!, roller);
      runs[i]!.push(r);
      return valueOf(r);
    });
    const rows = options.map((action, i) => ({
      key: actionKey(action),
      values: raced.values[i]!,
      ...(race === null ? {} : { at: raced.at[i]! }),
      deaths: runs[i]!.filter((r) => r.died).length,
      ends: runs[i]!.map((r) => r.end),
      ...(bench === null ? {} : { bench: runs[i]!.map((r, k) => benched(r.end, raced.at[i]![k]!)) }),
    }));
    // A choice with no consequence (every option alike on every sample) is no label.
    if (!rows.every((r) => r.values.length === rows[0]!.values.length && r.values.every((v, k) => v === rows[0]!.values[k]))) label = { seed: job.seed, act: state.run.act, day: state.run.day, kind: kindOf(obs)!, obs, options: rows, ...(race === null ? {} : { half: race.cap }) };
    return true;
  });
  return label;
}

export async function fitDecisionJob(job: FitDecisionJob): Promise<FitDecisions[]> {
  return labelDecisions(await gameOf(job), job);
}

export async function fitLabelJob(job: FitLabelJob): Promise<FitLabel | null> {
  return labelAt(await gameOf(job), job);
}

// ---------------------------------------------------------------------------
// The census

export type CensusJob = GameSetup & { readonly spec: BotSpec; readonly seeds: readonly number[] };

/** Sums the census adds up across jobs; ratesOf turns them into PlayRates. */
export type CensusSums = {
  encounters: number;
  turns: number;
  plays: number;
  hooks: Record<string, number>;
  /** Per count: [sum, n]. */
  counts: Record<string, [number, number]>;
  cond: Record<string, [number, number]>;
  /** reach[n]: encounters whose last turn was n or later. */
  reach: number[];
  /** HP each fight cost, by its case's tier (a death counting the HP going in, the heal after it not counted). */
  loss: Record<string, number[]>;
};

export function newSums(): CensusSums {
  return { encounters: 0, turns: 0, plays: 0, hooks: {}, counts: {}, cond: {}, reach: [], loss: {} };
}

const bump = (r: Record<string, number>, k: string, v = 1) => void (r[k] = (r[k] ?? 0) + v);
const mean = (r: Record<string, [number, number]>, k: string, v: number) => {
  const c = (r[k] ??= [0, 0]);
  c[0] += v;
  c[1]++;
};

function hasOp(effect: readonly { op: string; then?: unknown; else?: unknown; effect?: unknown }[], op: string): boolean {
  return effect.some((o) => o.op === op || (Array.isArray(o.then) && hasOp(o.then, op)) || (Array.isArray(o.else) && hasOp(o.else, op)) || (Array.isArray(o.effect) && hasOp(o.effect, op)));
}

/** Every count a card can read, on the state a play is made from (the played card out of the hand, its energy paid). */
export function playCounts(game: Game, state: GameState, card: CardUid, target: EnemyUid | null, sums: CensusSums): void {
  const es = simIn(game, state);
  const enc = es.enc;
  const face = faceOf(game, state.run, card);
  const ctx = { source: { src: "card" as const, card, attack: false }, target, subject: null, paired: enc.piles.hand.find((h) => h.uid === card)?.paired ?? false };
  const tgt = target === null ? ({ sel: "player" } as const) : ({ sel: "chosen" } as const);
  mean(sums.counts, "windowSize", enc.piles.window.length);
  mean(sums.counts, "drunk", enc.player.drunk);
  mean(sums.counts, "turn", enc.turn);
  mean(sums.counts, "enemies", enc.enemies.length);
  mean(sums.counts, "enemiesNamed", 1);
  mean(sums.counts, "energy", Math.max(0, enc.player.energy - (face?.cost ?? 0)));
  mean(sums.counts, "block", enc.player.block);
  mean(sums.counts, "playedThisTurn", enc.turnState.played);
  mean(sums.counts, "playedThisTurn.drink", enc.turnState.drinksPlayed);
  mean(sums.counts, "pairedInHand", enc.piles.hand.filter((h) => h.paired && h.uid !== card).length);
  mean(sums.counts, "exhausted", enc.piles.exhausted.length);
  // tune-cards (2026-12-06): Paper Trail's count. Read at every play, as the others are, so a card no census has seen
  // played is priced by what the count is, not by the default 1 (it read 1 for every scry deck before).
  mean(sums.counts, "scriedThisEncounter", enc.scried);
  mean(sums.counts, "filledSteps", progressSteps(enc.progress).filter((s) => s.filled).length);
  const others = enc.piles.hand.filter((h) => h.uid !== card).map((h) => h.uid);
  const kinds = (uids: readonly CardUid[]) => {
    const seen = new Set<string>();
    for (const u of uids) {
      const d = defOf(game, state.run, u);
      if (d.type !== "junk") for (const s of d.symbols) if (s !== "wild") seen.add(s);
    }
    return SYMBOLS.filter((s) => seen.has(s)).length;
  };
  mean(sums.counts, "differentSymbols.otherCards", kinds(others));
  mean(sums.counts, "differentSymbols.hand", kinds(enc.piles.hand.map((h) => h.uid)));
  mean(sums.counts, "differentSymbols.window", kinds(enc.piles.window));
  if (target !== null) {
    mean(sums.counts, "differentStatusesOn", evalCount(es, { count: "differentStatusesOn", target: tgt }, ctx));
    let stacks = 0;
    for (const status of ["grit", "exposed", "shaken", "bleeding"] as const) stacks += evalCount(es, { count: "statusStacks", status, target: tgt }, ctx);
    mean(sums.counts, "statusStacks", stacks / 4);
  }
  mean(sums.cond, "paired", ctx.paired ? 1 : 0);
}

/**
 * F2's shares of spent cards (policy.ts condShare, `subjectHas`): for each symbol, the spent cards that show it or a wild
 * as printed (rule 2), and the spent cards with a Drink operation.
 */
function spentShares(game: Game, state: GameState, cards: readonly CardUid[], sums: CensusSums): void {
  for (const uid of cards) {
    const def = defOf(game, state.run, uid);
    if (def.type === "junk") continue;
    const shows: readonly CardSymbol[] = def.symbols;
    for (const s of SYMBOLS) mean(sums.cond, `spent.${s}`, shows.includes(s) || shows.includes("wild") ? 1 : 0);
    const face = faceOf(game, state.run, uid);
    mean(sums.cond, "spent.drink", face !== null && hasOp(face.effect, "drink") ? 1 : 0);
  }
}

/**
 * The cards left in hand as a turn ends, and the Paired ones among them: the hand less the cards spent (the endTurn
 * payload's uids, "4,9" or "4,9:opt"). What a static that keeps cards at the turn's end keeps (policy.ts endOfTurnKeep).
 */
export function heldAtEnd(game: Game, state: GameState, payload: string, sums: CensusSums): void {
  const spent = new Set(payload.split(":")[0]!.split(",").filter((u) => u.length > 0).map(Number));
  const held = simIn(game, state).enc.piles.hand.filter((h) => !spent.has(h.uid as number));
  mean(sums.counts, "heldAtTurnEnd", held.length);
  mean(sums.counts, "pairedHeldAtTurnEnd", held.filter((h) => h.paired).length);
}

/** Plays whole runs with events and adds up what the census reads. */
export function censusRuns(game: Game, job: CensusJob): CensusSums {
  const sums = newSums();
  const bot = makeBot(game, job.spec);
  for (const sd of job.seeds) {
    let state: GameState = newRun(game, { seed: seed(sd), difficulty: job.difficulty });
    bot.reset();
    let inEnc = state.screen.screen === "encounter";
    // The fight being played: its tier, the HP it started at, and the HP now.
    let fight: { tier: string; start: number; hp: number } | null = state.screen.screen === "encounter" ? { tier: caseDef(game.content, state.screen.enc.caseId).tier, start: state.run.hp, hp: state.run.hp } : null;
    if (inEnc) {
      // The cold open starts inside newRun, whose events (its first turn's start) no step returns.
      sums.encounters++;
      sums.turns++;
      bump(sums.hooks, "turnStart");
      bump(sums.hooks, "turnEnd");
      mean(sums.cond, "meter", state.screen.screen === "encounter" && state.screen.enc.progress.meter !== null ? 1 : 0);
    }
    for (let i = 0; i < CAP && state.screen.screen !== "over"; i++) {
      const obs = observe(game, state);
      const d = bot.decide(obs, publicModel(game, state));
      const action = legalAction(game, state, d.key)!.action;
      if (action.t === "play" && state.screen.screen === "encounter") {
        sums.plays++;
        playCounts(game, state, action.card, action.target, sums);
        const def = defOf(game, state.run, action.card);
        if (def.type !== "junk") {
          const face = faceOf(game, state.run, action.card);
          if (face !== null && hasOp(face.effect, "drink")) bump(sums.hooks, "drinkPlayed");
          // F6: the effect the play runs, so a relic's scry after a Drink card counts as one.
          if (face !== null && hasOp(playedEffect(simIn(game, state), face), "scry")) bump(sums.hooks, "scried");
        }
      }
      if (action.t === "endTurn" && state.screen.screen === "encounter") heldAtEnd(game, state, action.payload, sums);
      const r = step(game, state, action, { events: true });
      if (!r.ok) throw new Error("census: a legal action was rejected");
      const events: GameEvent[] = flat(r.events);
      if (action.t === "play" && action.target !== null) mean(sums.cond, "targetDefeated", events.some((e) => e.e === "defeated" && e.enemy === action.target) ? 1 : 0);
      for (const e of events) {
        switch (e.e) {
          case "encounterStarted":
            inEnc = true;
            sums.encounters++;
            mean(sums.cond, "meter", e.meter !== null ? 1 : 0);
            fight = { tier: caseDef(game.content, e.case).tier, start: state.run.hp, hp: state.run.hp };
            break;
          case "hp":
            if (fight !== null && e.unit.unit === "player") fight.hp = e.after;
            break;
          case "turnStarted":
            sums.turns++;
            bump(sums.hooks, "turnStart");
            bump(sums.hooks, "turnEnd");
            break;
          case "encounterEnded":
            inEnc = false;
            for (let n = 1; n <= e.turn; n++) sums.reach[n] = (sums.reach[n] ?? 0) + 1;
            if (e.result === "victory") bump(sums.hooks, "caseClosed");
            if (fight !== null) (sums.loss[fight.tier] ??= []).push(e.result === "victory" ? Math.max(0, fight.start - fight.hp) : fight.start);
            fight = null;
            break;
          case "cardMoved":
            if (inEnc && e.to === "hand" && (e.from === "window" || e.from === "unseen")) bump(sums.hooks, "cardDrawn");
            break;
          case "paired":
            if (inEnc) bump(sums.hooks, "cardDrawnPaired");
            break;
          case "spent":
            bump(sums.hooks, "cardSpent", e.cards.length);
            spentShares(game, state, e.cards, sums);
            break;
          case "status":
            if (e.delta > 0) {
              // By unit, and by unit and status (policy.ts hookKey: a trigger that names its status, form F4's "Whenever you gain Grit").
              // The event names no source. The player's own cards put only Grit on the player and never Grit on an
              // enemy, and an enemy's own statuses are Grit: so a player's trigger on an enemy's statuses ("whenever you
              // apply a status to an enemy", core triggers.ts matches) reads every status but Grit, one on the player's
              // statuses reads every status (rule 156), and one that names an enemy (`by: "enemy"`) every status but Grit.
              const enemy = e.unit.unit === "enemy";
              const unit = enemy ? "statusApplied.enemy" : "statusApplied.player";
              if (!enemy || e.status !== "grit") bump(sums.hooks, unit);
              bump(sums.hooks, `${unit}.${e.status}`);
              if (!enemy && e.status !== "grit") bump(sums.hooks, "statusApplied.player.byEnemy");
            }
            break;
          case "hunch":
            bump(sums.hooks, "hunch");
            break;
          case "floor":
            bump(sums.hooks, "floor");
            break;
          case "defeated":
            bump(sums.hooks, "enemyDefeated");
            break;
          case "stepFilled":
            bump(sums.hooks, e.optional ? "playerStepFilled.optional" : "playerStepFilled");
            break;
          case "meterFull":
            bump(sums.hooks, "meterFull");
            break;
          default:
        }
      }
      state = r.state;
    }
  }
  return sums;
}

export async function censusJob(job: CensusJob): Promise<CensusSums> {
  return censusRuns(await gameOf(job), job);
}

/** The play rates the census sums give, falling back to `prior` for anything it never saw. */
export function ratesOf(parts: readonly CensusSums[], prior: PlayRates): PlayRates {
  const s = newSums();
  for (const p of parts) {
    s.encounters += p.encounters;
    s.turns += p.turns;
    s.plays += p.plays;
    for (const [k, v] of Object.entries(p.hooks)) bump(s.hooks, k, v);
    for (const [k, [a, n]] of Object.entries(p.counts)) {
      const c = (s.counts[k] ??= [0, 0]);
      c[0] += a;
      c[1] += n;
    }
    for (const [k, [a, n]] of Object.entries(p.cond)) {
      const c = (s.cond[k] ??= [0, 0]);
      c[0] += a;
      c[1] += n;
    }
    p.reach.forEach((v, n) => void (s.reach[n] = (s.reach[n] ?? 0) + (v ?? 0)));
    for (const [k, xs] of Object.entries(p.loss ?? {})) (s.loss[k] ??= []).push(...xs);
  }
  const enc = Math.max(1, s.encounters);
  const r3 = (x: number) => Math.round(x * 1000) / 1000;
  // A plain-object record: the table is JSON.
  const hooks: Record<string, number> = { ...prior.hooks, encounterStart: 1 };
  // The last step's fill closes the case and is not a playerStepFilled (V26), so each won encounter takes one off.
  for (const [k, v] of Object.entries(s.hooks)) hooks[k] = r3(k === "playerStepFilled" ? Math.max(0, v - (s.hooks["caseClosed"] ?? 0)) / enc : v / enc);
  const counts: Record<string, number> = { ...prior.counts };
  for (const [k, [a, n]] of Object.entries(s.counts)) if (n > 0) counts[k] = r3(a / n);
  const cond: Record<string, number> = { ...prior.cond };
  for (const [k, [a, n]] of Object.entries(s.cond)) if (n > 0) cond[k] = r3(a / n);
  const reach = [1];
  for (let n = 1; n < Math.max(prior.reach.length, s.reach.length); n++) reach.push(r3((s.reach[n] ?? 0) / enc));
  const loss: Record<string, readonly number[]> = { ...prior.loss };
  for (const [k, xs] of Object.entries(s.loss)) if (xs.length > 0) loss[k] = quantiles(xs, LOSS_QUANTILES);
  return { turns: r3(s.turns / enc), plays: r3(s.plays / enc), hooks, counts, cond, reach, loss };
}

/** How many quantiles of each tier's fight cost the table keeps (PlayRates.loss). */
export const LOSS_QUANTILES = 20;

/** The midpoints of `k` equal shares of `xs` sorted: k values that stand for the distribution, each a 1/k chance. */
export function quantiles(xs: readonly number[], k: number): number[] {
  const sorted = [...xs].sort((a, b) => a - b);
  return Array.from({ length: k }, (_, i) => sorted[Math.min(sorted.length - 1, Math.floor(((i + 0.5) / k) * sorted.length))]!);
}

// ---------------------------------------------------------------------------
// The fit

/** Weights the fit leaves at their table value: the archetype preferences and the guards. */
export const UNFITTED = new Set(["home", "off", "neutral", "even", "unknown", "studyNone", "junk", "gold"]);

/** An option: its features, its value on each sample (the act's result plus the bench's), and their mean. */
type Row = { readonly key: ActionKey; readonly x: Features; readonly vals: readonly number[]; readonly at?: readonly number[]; readonly y: number };
type Decision = { readonly label: FitLabel; readonly rows: readonly Row[] };

const avg = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

/**
 * An option's value on each sample: the act's result plus `benchActs` acts of later fights (BENCH_ACT_FIGHTS each) at
 * the bench's value of the build the act left. How the two are weighed (game2-players, 2026-12-04): a build that
 * leaves Act 1 meets Acts 2 and 3, sixteen fights harder than Act 1's, and the bench's fights stand for them one for
 * one, so one act (benchActs 1) is what the stand-in means. Measured, the labels' bench (G1 on one shuffle a sample)
 * is too noisy and too biased (G1 uses no draw or energy) to fit on: tables fitted at 1, 0.25 and 0 and played by the
 * T2 expert did best on the act and no worse on the T2-played bench at 0, which bin/fit.ts makes the default; the
 * bench then judges the fitted table. A death costs the act's label 100 and the HP going in, and the bench every fight.
 */
export function labelValues(o: LabelOption, benchActs: number): number[] {
  return o.values.map((v, k) => (benchActs === 0 || o.bench === undefined ? v : v + benchActs * BENCH_ACT_FIGHTS * o.bench[k]!));
}

/** Each label's options with their features under `p` (Study's and the Fence's read p's weights) and their values with `benchActs` acts of bench fights. */
export function decisionsOf(game: Game, labels: readonly FitLabel[], p: RunPolicy, benchActs = 0): Decision[] {
  const out: Decision[] = [];
  for (const label of labels) {
    const feats = new Map(optionFeatures(game, label.obs, p).map(({ legal, x }) => [legal.key, x]));
    const rows = label.options.flatMap((o) => {
      const x = feats.get(o.key);
      if (x === undefined) return [];
      const vals = labelValues(o, benchActs);
      return [{ key: o.key, x, vals, ...(o.at === undefined ? {} : { at: o.at }), y: avg(vals) }];
    });
    if (rows.length >= 2) out.push({ label, rows });
  }
  return out;
}

/** Solves A w = b (A symmetric positive definite) by Gaussian elimination with partial pivoting. */
function solve(A: number[][], b: number[]): number[] {
  const n = b.length;
  const M = A.map((row, i) => [...row, b[i]!]);
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r]![c]!) > Math.abs(M[piv]![c]!)) piv = r;
    [M[c], M[piv]] = [M[piv]!, M[c]!];
    const d = M[c]![c]!;
    if (Math.abs(d) < 1e-12) continue;
    for (let r = 0; r < n; r++) {
      if (r === c) continue;
      const f = M[r]![c]! / d;
      if (f === 0) continue;
      for (let k = c; k <= n; k++) M[r]![k]! -= f * M[c]![k]!;
    }
  }
  return M.map((row, i) => (Math.abs(row[i]!) < 1e-12 ? 0 : row[n]! / row[i]!));
}

/**
 * Ridge regression of centered values on centered features: minimises the
 * squared error of each option's value less its decision's mean, plus, for
 * each feature, `lambda` times its mean square where it is present times the
 * squared distance from the prior. So `lambda` reads as that many
 * pseudo-options at the prior for each feature: a feature the labels show
 * thousands of times follows them, one they show a dozen times stays near
 * its prior. A feature carried by fewer than `minPresent` options keeps its
 * prior exactly: a handful of labels (a hurt board day, of which T2 gives
 * few) is no evidence, and one death in one sample would set it. Options
 * are counted by their share of the feature's weight, (sum |v|)^2 / sum v^2,
 * so a feature that is a sliver on many options and large on two (HP healed
 * by Rest, a T2 board day being at 67 of 70 HP) counts as about two.
 */
export const MIN_PRESENT = 25;

export function ridge(decisions: readonly Decision[], names: readonly string[], prior: RunWeights, lambda: number, minPresent = MIN_PRESENT): RunWeights {
  const n = names.length;
  const index = new Map(names.map((k, i) => [k, i]));
  const G = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  const b = new Array<number>(n).fill(0);
  const spread = new Array<number>(n).fill(0);
  const present = new Array<number>(n).fill(0);
  const sumAbs = new Array<number>(n).fill(0);
  for (const d of decisions) {
    const my = avg(d.rows.map((r) => r.y));
    const mx = new Array<number>(n).fill(0);
    for (const r of d.rows) for (const k in r.x) {
      const i = index.get(k);
      if (i !== undefined) mx[i]! += r.x[k]! / d.rows.length;
    }
    for (const r of d.rows) {
      const v = mx.map((m) => -m);
      for (const k in r.x) {
        const i = index.get(k);
        if (i !== undefined) v[i]! += r.x[k]!;
      }
      // The prior's prediction is taken off the target, so the fit solves for the change from the prior.
      let y = r.y - my;
      for (let i = 0; i < n; i++) y -= v[i]! * (prior[names[i]!] ?? 0);
      const nz: number[] = [];
      for (let i = 0; i < n; i++) if (v[i] !== 0) nz.push(i);
      for (const i of nz) {
        b[i]! += v[i]! * y;
        spread[i]! += v[i]! * v[i]!;
        sumAbs[i]! += Math.abs(v[i]!);
        present[i]!++;
        for (const j of nz) G[i]![j]! += v[i]! * v[j]!;
      }
    }
  }
  // A feature seen too seldom is held at its prior (its change fixed at 0); a signed one the fit pushes past zero is held at zero.
  const fixed = new Map<number, number>();
  for (let i = 0; i < n; i++) if (spread[i]! === 0 || (sumAbs[i]! * sumAbs[i]!) / spread[i]! < minPresent) fixed.set(i, 0);
  let delta = new Array<number>(n).fill(0);
  for (let round = 0; round <= n; round++) {
    const A = G.map((row, i) => row.map((x, j) => (fixed.has(i) || fixed.has(j) ? (i === j ? 1 : 0) : x + (i === j ? lambda * (spread[i]! / present[i]!) : 0))));
    const rhs = b.map((x, i) => {
      const f = fixed.get(i);
      if (f !== undefined) return f;
      let r = x;
      for (const [j, dj] of fixed) r -= G[i]![j]! * dj;
      return r;
    });
    delta = solve(A, rhs);
    let moved = false;
    names.forEach((k, i) => {
      const sign = SIGNS[k];
      if (sign === undefined || fixed.has(i) || sign * ((prior[k] ?? 0) + delta[i]!) >= 0) return;
      fixed.set(i, -(prior[k] ?? 0));
      moved = true;
    });
    if (!moved) break;
  }
  const out: Record<string, number> = { ...prior };
  names.forEach((k, i) => (out[k] = Math.round(((prior[k] ?? 0) + delta[i]!) * 10000) / 10000));
  return out;
}

/** How a policy's picks fare against the labels. */
export type Agreement = {
  readonly n: number;
  /** Mean value the pick loses against the label's best option, and its standard error over decisions. */
  readonly lost: number;
  readonly lostSe: number;
  /** The same for a pick at random among the options. */
  readonly lostRandom: number;
  /** The pick is the label's best. */
  readonly strict: number;
  /** The pick is within two paired standard errors of the label's best. */
  readonly tied: number;
  /** The label's own repeatability: its first half of samples picks the same best as its second (a raced label: its two races). */
  readonly splitHalf: number;
  /**
   * The split-half on the decisions that matter: those whose best option (all samples) beats its second by more than
   * MATTERS paired standard errors. Read on the label's own samples, so it leans toward agreement; tune-fit's clean
   * reading holds a separate set of samples out as the judge.
   */
  readonly splitHalfMatters: number;
  /** How many decisions matter, as splitHalfMatters reads them. */
  readonly matters: number;
  /** Share of the centered values' variance the scores' centered values explain (labels are noisy, so this is low). */
  readonly r2: number;
};

function argmax(xs: readonly number[]): number {
  let b = 0;
  for (let i = 1; i < xs.length; i++) if (xs[i]! > xs[b]! + 1e-9) b = i;
  return b;
}

const rowSamples = (r: Row) => ({ values: r.vals, ...(r.at === undefined ? {} : { at: r.at }) });

/** Paired standard errors a decision's best option must beat its second by for the decision to matter (Agreement.splitHalfMatters). */
export const MATTERS = 1.5;

/** How far the best row leads the next best, in paired standard errors over the samples both played. */
function separation(rows: readonly Row[], best: number): number {
  let second = -1;
  rows.forEach((r, i) => {
    if (i !== best && (second < 0 || r.y > rows[second]!.y)) second = i;
  });
  if (second < 0) return 0;
  const [a, b] = paired(rowSamples(rows[best]!), rowSamples(rows[second]!));
  const d = a.map((x, k) => x - b[k]!);
  if (d.length < 2) return 0;
  const m = avg(d);
  const sd = Math.sqrt(d.reduce((p, x) => p + (x - m) ** 2, 0) / (d.length - 1));
  return sd === 0 ? (m > 0 ? Infinity : 0) : m / (sd / Math.sqrt(d.length));
}

/**
 * The one-standard-error rule: the largest lambda whose held-out loss is within one standard error of the least's.
 * Held-out decisions rarely show a rare state (a hurt board day), so the least loss alone would let a handful of labels
 * set that state's weights. The error is the paired one (tune-fit, 2026-12-05): every lambda is read on the same
 * held-out decisions (`losses`, one a decision, in the same order), so what varies between two is their difference
 * decision by decision; the spread of one lambda's losses over decisions (how much each decision can lose at all) kept
 * every lambda within one SE and the largest won every refit before.
 */
export function chooseLambda(tried: readonly { readonly lambda: number; readonly losses: readonly number[] }[]): number {
  const mean = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
  const least = tried.reduce((a, b) => (mean(b.losses) < mean(a.losses) - 1e-9 ? b : a));
  const within = tried.filter((t) => {
    const d = t.losses.map((x, i) => x - least.losses[i]!);
    const m = mean(d);
    const sd = Math.sqrt(d.reduce((q, x) => q + (x - m) ** 2, 0) / Math.max(1, d.length - 1));
    return m <= sd / Math.sqrt(Math.max(1, d.length)) + 1e-9;
  });
  return within.reduce((a, b) => (b.lambda > a.lambda ? b : a)).lambda;
}

/** The value each decision's pick by weights `w` loses against the label's best option. */
function pickLosses(decisions: readonly Decision[], w: RunWeights): number[] {
  return decisions.map((d) => {
    const scores = d.rows.map((r) => {
      let s = 0;
      for (const k in r.x) s += (w[k] ?? 0) * r.x[k]!;
      return s;
    });
    const ys = d.rows.map((r) => r.y);
    return ys[argmax(ys)]! - ys[argmax(scores)]!;
  });
}

/** Agreement of the policy with weights `w` on these decisions. */
export function agreement(decisions: readonly Decision[], w: RunWeights): Agreement {
  const losses: number[] = [];
  let lost = 0;
  let lostRandom = 0;
  let strict = 0;
  let tied = 0;
  let half = 0;
  let halves = 0;
  let halfM = 0;
  let halvesM = 0;
  let sse = 0;
  let sst = 0;
  for (const d of decisions) {
    const scores = d.rows.map((r) => {
      let s = 0;
      for (const k in r.x) s += (w[k] ?? 0) * r.x[k]!;
      return s;
    });
    const ys = d.rows.map((r) => r.y);
    const pick = argmax(scores);
    const best = argmax(ys);
    lost += ys[best]! - ys[pick]!;
    losses.push(ys[best]! - ys[pick]!);
    lostRandom += ys[best]! - avg(ys);
    if (pick === best) strict++;
    // Paired by sample over the samples both played (a raced label's dropped option played fewer).
    const [vb, vp] = paired(rowSamples(d.rows[best]!), rowSamples(d.rows[pick]!));
    const diff = vb.map((v, k) => v - vp[k]!);
    const md = avg(diff);
    const sd = Math.sqrt(diff.reduce((a, x) => a + (x - md) ** 2, 0) / Math.max(1, diff.length - 1));
    if (pick === best || md <= (2 * sd) / Math.sqrt(diff.length)) tied++;
    // The label's two halves: a raced label's two races, or each option's first and second half of its samples.
    const hs = d.rows.map((r) => halvesOf(rowSamples(r), d.label.half));
    if (hs.every(([a, b]) => a.length > 0 && b.length > 0)) {
      const first = hs.map(([a]) => avg(a));
      const second = hs.map(([, b]) => avg(b));
      halves++;
      if (argmax(first) === argmax(second)) half++;
      if (separation(d.rows, best) > MATTERS) {
        halvesM++;
        if (argmax(first) === argmax(second)) halfM++;
      }
    }
    const my = avg(ys);
    const ms = avg(scores);
    for (let i = 0; i < ys.length; i++) {
      sse += (ys[i]! - my - (scores[i]! - ms)) ** 2;
      sst += (ys[i]! - my) ** 2;
    }
  }
  const n = Math.max(1, decisions.length);
  const ml = lost / n;
  const lostSe = Math.sqrt(losses.reduce((a, x) => a + (x - ml) ** 2, 0) / Math.max(1, n - 1) / n);
  return { n: decisions.length, lost: ml, lostSe, lostRandom: lostRandom / n, strict: strict / n, tied: tied / n, splitHalf: half / Math.max(1, halves), splitHalfMatters: halfM / Math.max(1, halvesM), matters: halvesM, r2: sst === 0 ? 0 : 1 - sse / sst };
}

export type FitResult = {
  readonly weights: RunWeights;
  readonly lambda: number;
  /** Held-out agreement of the start weights and of the fitted weights (fitted on the rest), overall and by kind. */
  readonly heldOut: Readonly<Record<string, { readonly start: Agreement; readonly fitted: Agreement }>>;
  /** Lambdas tried, with the held-out value lost each gave (and its standard error). */
  readonly tried: readonly { readonly lambda: number; readonly lost: number; readonly lostSe: number; readonly r2: number }[];
};

/**
 * Fits the policy's weights to labels: on the training labels for each
 * lambda, read on the held-out ones, then on every label with the lambda
 * that lost the least held-out value. Study's and the Fence's features are
 * recomputed from the weights between `passes`.
 */
export function fitWeights(
  game: Game,
  labels: readonly FitLabel[],
  start: RunPolicy,
  prior: RunWeights,
  heldOut: (seed: number) => boolean,
  opts: { lambdas: readonly number[]; passes: number; benchActs?: number; hold?: readonly string[]; minPresent?: number },
): FitResult {
  const benchActs = opts.benchActs ?? 0;
  const names = Object.keys(prior).filter((k) => !UNFITTED.has(k) && !(opts.hold ?? []).includes(k));
  const train = labels.filter((l) => !heldOut(l.seed));
  const test = labels.filter((l) => heldOut(l.seed));
  const fitOn = (ls: readonly FitLabel[], lambda: number): RunWeights => {
    let w = start.weights;
    for (let pass = 0; pass < opts.passes; pass++) {
      const p = { ...start, weights: w };
      w = ridge(decisionsOf(game, ls, p, benchActs), names, prior, lambda, opts.minPresent);
    }
    return w;
  };
  const tried = opts.lambdas.map((lambda) => {
    const w = fitOn(train, lambda);
    const p = { ...start, weights: w };
    const ds = decisionsOf(game, test, p, benchActs);
    const a = agreement(ds, w);
    return { lambda, lost: a.lost, lostSe: a.lostSe, r2: a.r2, w, losses: pickLosses(ds, w) };
  });
  const bestTry = tried.find((t) => t.lambda === chooseLambda(tried))!;
  const heldOutReport: Record<string, { start: Agreement; fitted: Agreement }> = {};
  for (const kind of ["all", "card", "board", "fence"] as const) {
    const ls = test.filter((l) => kind === "all" || l.kind === kind);
    if (ls.length === 0) continue;
    const fitted = { ...start, weights: bestTry.w };
    heldOutReport[kind] = {
      start: agreement(decisionsOf(game, ls, start, benchActs), start.weights),
      fitted: agreement(decisionsOf(game, ls, fitted, benchActs), bestTry.w),
    };
  }
  return {
    weights: fitOn(labels, bestTry.lambda),
    lambda: bestTry.lambda,
    heldOut: heldOutReport,
    tried: tried.map(({ lambda, lost, lostSe, r2 }) => ({ lambda, lost, lostSe, r2 })),
  };
}

/** What the labels say of one reward card, and how often a policy takes it where it was offered. */
export type CardVerdict = {
  readonly card: string;
  /** Card reward labels that offered it. */
  readonly offers: number;
  /** Lookahead: taking it less skipping, over every sample of those offers (paired by sample), with its standard error. */
  readonly takeLessSkip: number;
  readonly se: number;
  /** Lookahead: the share of those offers where taking it was the best option. */
  readonly lookaheadBest: number;
  /** The share of those offers each policy takes it. */
  readonly picked: Readonly<Record<string, number>>;
};

/** Per reward card, the lookahead's verdict on taking it and how often each named policy takes it on the same offers. */
export function cardVerdicts(game: Game, labels: readonly FitLabel[], policies: Readonly<Record<string, RunPolicy>>): CardVerdict[] {
  const by = new Map<string, { diffs: number[]; best: number; offers: number; picked: Record<string, number> }>();
  for (const l of labels) {
    if (l.kind !== "card") continue;
    const skip = l.options.find((o) => o.key === "skipCard");
    const means = l.options.map((o) => avg(o.values));
    const best = l.options[argmax(means)]!.key;
    const picks = Object.fromEntries(Object.entries(policies).map(([name, p]) => [name, runChoice(game, l.obs, p)[0]!.legal.key]));
    for (const o of l.options) {
      const legal = l.obs.legal.find((x) => x.key === o.key);
      if (legal?.action.t !== "takeCard") continue;
      const e = by.get(legal.action.card) ?? { diffs: [], best: 0, offers: 0, picked: {} };
      e.offers++;
      if (skip !== undefined) {
        const [xs, ys] = paired(o, skip);
        xs.forEach((v, k) => e.diffs.push(v - ys[k]!));
      }
      if (best === o.key) e.best++;
      for (const [name, key] of Object.entries(picks)) if (key === o.key) e.picked[name] = (e.picked[name] ?? 0) + 1;
      by.set(legal.action.card, e);
    }
  }
  return [...by.entries()].map(([card, e]) => {
    const m = avg(e.diffs);
    const sd = Math.sqrt(e.diffs.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, e.diffs.length - 1));
    return {
      card,
      offers: e.offers,
      takeLessSkip: m,
      se: sd / Math.sqrt(Math.max(1, e.diffs.length)),
      lookaheadBest: e.best / e.offers,
      picked: Object.fromEntries(Object.keys(policies).map((name) => [name, (e.picked[name] ?? 0) / e.offers])),
    };
  });
}

/** What the labels say of a board day's options against following the best lead, by when and how hurt. */
export type BoardVerdict = { readonly option: string; readonly when: string; readonly n: number; readonly lessBestLead: number; readonly se: number; readonly best: number };

/**
 * For each off-duty option and for elite leads, its value less the best other
 * lead's on the same samples, over board labels grouped by day (2-4, 5-8,
 * 9-12) and HP (90% or more, 60-89%, under 60%).
 */
export function boardVerdicts(labels: readonly FitLabel[]): BoardVerdict[] {
  const groups = new Map<string, { d: number[]; n: number; best: number }>();
  for (const l of labels) {
    if (l.kind !== "board" || l.obs.screen.view !== "board") continue;
    const screen = l.obs.screen;
    const isLead = (key: string) => key.startsWith("follow:");
    const red = (key: string) => screen.leads.some((x) => x.redPencil && key.startsWith(`follow:${x.lead}`));
    const leads = l.options.filter((o) => isLead(o.key) && !red(o.key));
    if (leads.length === 0) continue;
    const bestLead = leads.reduce((a, b) => (avg(b.values) > avg(a.values) ? b : a));
    const bestAll = l.options.reduce((a, b) => (avg(b.values) > avg(a.values) ? b : a)).key;
    const hp = l.obs.run.hp / Math.max(1, l.obs.run.maxHp);
    const when = `day ${l.day <= 4 ? "2-4" : l.day <= 8 ? "5-8" : "9-12"}, HP ${hp >= 0.9 ? "90%+" : hp >= 0.6 ? "60-89%" : "<60%"}`;
    for (const o of l.options) {
      const name = o.key.startsWith("offDuty:") ? o.key.slice(8) : red(o.key) ? "elite lead" : null;
      if (name === null) continue;
      const g = groups.get(`${name}|${when}`) ?? { d: [], n: 0, best: 0 };
      g.n++;
      const [xs, ys] = paired(o, bestLead);
      xs.forEach((v, k) => g.d.push(v - ys[k]!));
      if (bestAll === o.key) g.best++;
      groups.set(`${name}|${when}`, g);
    }
  }
  return [...groups.entries()]
    .map(([k, g]) => {
      const [option, when] = k.split("|") as [string, string];
      const m = avg(g.d);
      const sd = Math.sqrt(g.d.reduce((a, x) => a + (x - m) ** 2, 0) / Math.max(1, g.d.length - 1));
      return { option, when, n: g.n, lessBestLead: m, se: sd / Math.sqrt(Math.max(1, g.d.length)), best: g.best / g.n };
    })
    .sort((a, b) => a.option.localeCompare(b.option) || a.when.localeCompare(b.when));
}

/**
 * The labels with each option's bench read off the builds its rollouts left (a build model, build-value.ts) in place of
 * a bench played inside the label: a label made before rollouts kept their builds has none to read, and is an error.
 */
export function withBuildValue(game: Game, labels: readonly FitLabel[], model: BuildModel): FitLabel[] {
  return labels.map((l) => ({
    ...l,
    options: l.options.map((o) => {
      if (o.ends === undefined) throw new Error(`label ${l.seed}/${l.day}: no rollout builds to value (made before tune-fights)`);
      return { ...o, bench: o.ends.map((b) => buildValue(game, model, b)) };
    }),
  }));
}

/** The labels with each option's values replaced by the act's result plus `benchActs` acts of bench fights (labelValues). */
export function withBench(labels: readonly FitLabel[], benchActs: number): FitLabel[] {
  return labels.map((l) => ({ ...l, options: l.options.map((o) => ({ ...o, values: labelValues(o, benchActs) })) }));
}

// ---------------------------------------------------------------------------
// The worth fit: weights read from each card's measured worth in the starter's slot

/** A card's measured worth (discover:strength's starter arm): the health a fight one more copy leaves, and its standard error. */
export type CardWorth = { readonly card: string; readonly worth: number; readonly se: number };

export type WorthFit = {
  /** Each fitted feature's weight in the table's units, a weight past its sign (SIGNS) held at 0. */
  readonly weights: Readonly<Record<string, number>>;
  /** The same before the signs. */
  readonly raw: Readonly<Record<string, number>>;
  /** 90% intervals of `raw`, by resampling the cards. */
  readonly intervals: Readonly<Record<string, readonly [number, number]>>;
  /** Health a fight per unit of the table's score: the scale the coefficients are read against. */
  readonly scale: number;
  readonly n: number;
};

/** Solves the weighted least squares y = X b, rows weighted by `wt`. */
function wls(X: readonly (readonly number[])[], y: readonly number[], wt: readonly number[]): number[] {
  const k = X[0]?.length ?? 0;
  const A = Array.from({ length: k }, () => new Array<number>(k).fill(0));
  const b = new Array<number>(k).fill(0);
  X.forEach((row, r) => {
    for (let i = 0; i < k; i++) {
      b[i]! += wt[r]! * row[i]! * y[r]!;
      for (let j = 0; j < k; j++) A[i]![j]! += wt[r]! * row[i]! * row[j]!;
    }
  });
  return solve(A, b);
}

/**
 * The weights of `names` read from the cards' measured worth in the starter's slot (the doubled pool's U4: the drafter's
 * scry and drink had been held at 0 by the label fit of 2026-12-07). Each card is priced under `p` in the deck of
 * `deck` and itself (its face's features less its take); its worth is regressed, each card weighted by one over its
 * squared standard error, on its score without `names`, each feature of `names`, and a constant. A feature's weight is
 * its coefficient over the score's, so it is in the table's own units; one past its sign is held at 0. The cards are
 * resampled `boots` times for intervals (a fixed stream, so a reading repeats).
 */
export function worthFit(game: Game, rows: readonly CardWorth[], deck: readonly { readonly card: string; readonly upgraded: boolean }[], p: RunPolicy, names: readonly string[], boots = 400): WorthFit {
  const shares = printedShares(game, deck.map((c) => [c.card, c.upgraded] as const));
  const keep = new Set(CARD_FEATURES as readonly string[]);
  const data = rows.map((r) => {
    const x = cardFeatures(game, r.card, false, ratesIn(game, p, [...deck, { card: r.card, upgraded: false }], []), shares);
    let score = 0;
    for (const k in x) if (keep.has(k) && !names.includes(k)) score += (p.weights[k] ?? 0) * x[k]!;
    return { row: [score, ...names.map((k) => x[k] ?? 0), 1], y: r.worth, wt: 1 / Math.max(0.25, r.se) ** 2 };
  });
  const fit = (ds: typeof data): number[] => {
    const b = wls(ds.map((d) => d.row), ds.map((d) => d.y), ds.map((d) => d.wt));
    return names.map((_, i) => b[i + 1]! / b[0]!);
  };
  const point = fit(data);
  let state = 0x2545f491;
  const next = () => (state = (Math.imul(state, 1103515245) + 12345) >>> 0) / 2 ** 32;
  const draws = Array.from({ length: boots }, () => fit(data.map(() => data[Math.floor(next() * data.length)]!)));
  const q = (xs: number[], at: number) => [...xs].filter(Number.isFinite).sort((a, b) => a - b)[Math.floor(at * (xs.filter(Number.isFinite).length - 1))] ?? Number.NaN;
  const scale = wls(data.map((d) => d.row), data.map((d) => d.y), data.map((d) => d.wt))[0]!;
  const raw = Object.fromEntries(names.map((k, i) => [k, point[i]!]));
  return {
    raw,
    weights: Object.fromEntries(names.map((k, i) => [k, (SIGNS[k] ?? 1) * point[i]! < 0 ? 0 : point[i]!])),
    intervals: Object.fromEntries(names.map((k, i) => [k, [q(draws.map((d) => d[i]!), 0.05), q(draws.map((d) => d[i]!), 0.95)] as const])),
    scale,
    n: data.length,
  };
}
