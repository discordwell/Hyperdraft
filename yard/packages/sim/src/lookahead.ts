// P4, the lookahead run policy (auto-balance rec 2: "per reward, lead or shop
// option, simulate the next few encounters with T2 on sampled seeds";
// gap-search-bot-cost rec 5). For a card reward, a relic choice, a board day
// and a Fence purchase, each option is taken on `samples` resampled futures
// and the run is played on with a cheap T2 for `horizon` days; then, with
// `boss`, the act's boss case is played from there as a probe of the deck.
// An option's value is the HP left, or `-death` for a death.
//
// Every option plays the same futures: sample k is the same state for each
// (common random numbers), so the comparison between options is paired. The
// samples come from the PublicModel, so the futures are drawn from public
// information only, as for every other bot. The cheap scorer (run-policy.ts)
// still makes the decisions inside a rollout, and picks which Fence removals
// are worth a rollout.

import type { Action, ActionKey, Game, GameState, Observation } from "@yard/core";
import { actionKey, bossCase, cloneState, createLog, observe, startEncounter, step } from "@yard/core";
import type { Bot, BotOptions, Decision } from "./bots.ts";
import { SearchBot } from "./bots.ts";
import type { PublicModel } from "./model.ts";
import { publicModel } from "./model.ts";
import type { Scored } from "./run-policy.ts";
import { runChoice } from "./run-policy.ts";
import type { T2Params } from "./turn-search.ts";

/** The run decisions P4 makes by lookahead. */
export type RunKind = "card" | "relic" | "board" | "fence";

export const RUN_KINDS: readonly RunKind[] = ["card", "relic", "board", "fence"];

export type LookaheadParams = {
  /** Resampled futures per option. */
  readonly samples: number;
  /** Days played after the option: each an encounter or an off-duty action. */
  readonly horizon: number;
  /** Then play the act's boss case from where the horizon stops. */
  readonly boss: boolean;
  /** A death's value, in HP. */
  readonly death: number;
  /** The rollouts' T2 search numbers (its weights are the bot's). */
  readonly rollout: Partial<Omit<T2Params, "weights">>;
  /** Fence removals that get a rollout: the cheap scorer's best this many. */
  readonly removals: number;
  /** Options that get a rollout: the cheap scorer's best this many (a card reward has 4). */
  readonly options: number;
  readonly kinds: readonly RunKind[];
};

/**
 * Sized for a run under 6 s on one thread: P4 cost 5.9 times T2 with every
 * option rolled out, and board days, with up to 8 options, cost the most; the
 * best 4 by the cheap scorer now get rollouts. (The run policy is no longer
 * fitted to these labels: `pnpm sim:fit` plays each option to the act's end.)
 */
export const LOOKAHEAD_DEFAULTS: LookaheadParams = {
  samples: 3,
  horizon: 1,
  boss: true,
  death: 100,
  rollout: { beam: 2, maxNodes: 6, chanceSamples: 0 },
  removals: 1,
  options: 4,
  kinds: RUN_KINDS,
};

/** Actions a rollout may take before it is cut off (a whole act is a few thousand). */
const ROLLOUT_CAP = 20_000;

export function runKind(obs: Observation): RunKind | null {
  const s = obs.screen;
  if (s.view === "reward") return s.choice.choice === "card" ? "card" : "relic";
  if (s.view === "board") return "board";
  if (s.view === "fence") return "fence";
  return null;
}

/** An option's value on each sample, and their mean. */
export type OptionValue = { readonly key: ActionKey; readonly action: Action; readonly values: readonly number[]; readonly mean: number };

const quiet = createLog(false);

/** Plays on with `bot` until `done` holds or the run is over; null when the cap is hit. */
function playOn(game: Game, start: GameState, bot: Bot, done: (s: GameState) => boolean): GameState | null {
  let s = start;
  for (let i = 0; i < ROLLOUT_CAP; i++) {
    if (s.screen.screen === "over" || done(s)) return s;
    const obs = observe(game, s);
    const d = bot.decide(obs, publicModel(game, s));
    const legal = obs.legal.find((l) => l.key === d.key);
    if (legal === undefined) throw new Error(`rollout chose ${d.key}, which is not legal`);
    const r = step(game, s, legal.action, { events: false });
    if (!r.ok) throw new Error(`rollout action ${d.key} was rejected`);
    s = r.state;
  }
  return null;
}

/** The act's boss case played from a state between encounters; the HP left, or -death. */
function bossProbe(game: Game, from: GameState, bot: Bot, p: LookaheadParams): number {
  const state = cloneState(from);
  startEncounter({ game, state, log: quiet }, { caseId: bossCase(game, state.run), soured: false, street: null });
  const end = playOn(game, state, bot, (s) => s.screen.screen !== "encounter");
  if (end === null) return -p.death;
  return end.run.lastEncounter?.result === "victory" ? end.run.hp : -p.death;
}

/** One option on one sample: take it, play `horizon` days, then the boss probe. */
function rolloutValue(game: Game, sample: GameState, action: Action, bot: Bot, p: LookaheadParams): number {
  const r = step(game, sample, action, { events: false });
  if (!r.ok) throw new Error(`lookahead option ${action.t} was rejected`);
  const act = sample.run.act;
  // The option's own day ends first (a reward or the Fence closes it; a lead plays its case), then `horizon` more.
  const stopDay = sample.run.day + 1 + p.horizon;
  bot.reset();
  const end = playOn(game, r.state, bot, (s) => s.run.act !== act || (s.screen.screen === "board" && s.run.day >= stopDay));
  if (end === null) return -p.death;
  if (end.screen.screen === "over") return end.screen.result === "won" ? end.run.hp : -p.death;
  if (!p.boss || end.run.act !== act) return end.run.hp;
  return bossProbe(game, end, bot, p);
}

/** The options worth a rollout, best scored first: the cheap scorer's best `options`, with at most `removals` Fence removals among them. */
export function lookaheadOptions(ranked: readonly Scored[], p: LookaheadParams): Scored[] {
  let removals = 0;
  return ranked.filter((s) => s.legal.action.t !== "removeCard" || removals++ < p.removals).slice(0, p.options);
}

/** The bot rollouts are played with: the cheap T2, the bot's weights and variant, never fallible and with no run spread. */
export function rolloutBot(game: Game, o: BotOptions, p: LookaheadParams): Bot {
  return new SearchBot(game, { ...o, t2: { ...o.t2, ...p.rollout }, fallible: null, spread: null });
}

/** Each option's value on the same `p.samples` resampled futures. */
export function optionValues(game: Game, model: PublicModel, options: readonly Action[], bot: Bot, p: LookaheadParams): OptionValue[] {
  const samples = Array.from({ length: p.samples }, (_, k) => model.sample(1000 + k));
  return options.map((action) => {
    const values = samples.map((s) => rolloutValue(game, s, action, bot, p));
    return { key: actionKey(action), action, values, mean: values.reduce((a, b) => a + b, 0) / values.length };
  });
}

/**
 * P4: T2 in encounters (and the cheap scorer on the Study screen); lookahead
 * for the run decisions in `kinds`. The variant still binds: an omitted card
 * or relic is never an option, and a preferred one is taken when offered.
 */
export class LookaheadBot implements Bot {
  readonly name = "p4";
  private readonly inner: SearchBot;
  private readonly rollouts: Bot;
  private readonly game: Game;
  private readonly o: BotOptions;
  private readonly p: LookaheadParams;
  constructor(game: Game, o: BotOptions, p: LookaheadParams = LOOKAHEAD_DEFAULTS) {
    this.game = game;
    this.o = o;
    this.p = p;
    this.inner = new SearchBot(game, o);
    this.rollouts = rolloutBot(game, o, p);
  }

  reset(): void {
    this.inner.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const kind = runKind(obs);
    if (kind === null || !this.p.kinds.includes(kind)) return this.inner.decide(obs, model);
    const ranked = runChoice(this.game, obs, this.o.run, this.o.variant).filter((s) => s.score > -1000);
    const forced = ranked.find((s) => s.score >= 1000);
    if (forced !== undefined) return { key: forced.legal.key, steps: 0, search: null };
    const options = lookaheadOptions(ranked, this.p);
    if (options.length < 2) return { key: (options[0] ?? ranked[0])!.legal.key, steps: 0, search: null };
    const values = optionValues(this.game, model, options.map((s) => s.legal.action), this.rollouts, this.p);
    // Best mean first; equal means keep the cheap scorer's order.
    const order = values.map((v, i) => ({ v, i })).sort((a, b) => b.v.mean - a.v.mean || a.i - b.i);
    return { key: order[0]!.v.key, steps: 0, search: null };
  }
}
