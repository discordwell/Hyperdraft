// The bot ladder (auto-balance rec 2): R0 random, G1 greedy, T2 turn search,
// and C3 encounter search (c3.ts), with the variants of rec 2. A bot gets the
// Observation and a PublicModel (model.ts) and nothing else, so it cannot read
// the seed or any hidden state.

import type { Action, ActionKey, Game, GameState, LegalAction, Observation } from "@yard/core";
import { actionKey, caseDef } from "@yard/core";
import type { PublicModel } from "./model.ts";
import { applyInPlace, mix, planKey, simIn, simOf, unit } from "./model.ts";
import { isMove, nothingDone } from "./moves.ts";
import type { Drafter } from "./drafter.ts";
import { draftKey } from "./drafter.ts";
import type { RunPolicy } from "./policy.ts";
import type { RunVariant, Scored } from "./run-policy.ts";
import { NO_VARIANT, RUN_POLICY, runChoice } from "./run-policy.ts";
import type { Plan, SearchCounter, SearchResult, T2Params } from "./turn-search.ts";
import { T2_DEFAULTS, decisionCounter, pendingChoice, resolvePending, searchTurn, takeChoice, takesOne } from "./turn-search.ts";

/** What a search decision reports for the per-turn metrics (auto-balance rec 8). */
export type SearchInfo = {
  /** Distinct plans valued (end states after the transposition table). */
  readonly plans: number;
  readonly best: number;
  /** The best plan distinct from the best one up to symmetry (SearchResult.second), or null when there is none. */
  readonly second: number | null;
  /** G1's value in the same tree. */
  readonly greedy: number;
  readonly capHit: boolean;
  /** The first search of a player turn (no card played yet). */
  readonly turnStart: boolean;
};

export type Decision = {
  readonly key: ActionKey;
  /** Engine calls the decision made (plays, choices and ends of turn applied on samples). */
  readonly steps: number;
  readonly search: SearchInfo | null;
};

export interface Bot {
  readonly name: string;
  /** Called before each run, so a bot can drop what it remembered. */
  reset(): void;
  decide(obs: Observation, model: PublicModel): Decision;
}

/**
 * The fallible variant, a skill dial for fights: picks among turn plans within
 * `epsilon` (HP-equivalents, eval.ts) of the best, uniformly, with a roll
 * keyed by the public state. Run decisions stay the policy's best.
 */
export type Fallible = { readonly epsilon: number; readonly salt: number };

/**
 * The run's spread, a skill dial for the choices the model players' record
 * fits (players.ts fitPicks): on a card reward (the skip among its options)
 * and on a board day, each option is taken with probability proportional to
 * exp(score / temp), temp in the run policy's units (HP-equivalents), by a
 * roll keyed by the public state. The Fence, Study and relic screens stay the
 * policy's best.
 */
export type RunSpread = { readonly temp: number; readonly salt: number };

export type BotOptions = {
  readonly t2: T2Params;
  /** The run policy: its weights and play rates (run-policy.ts). */
  readonly run: RunPolicy;
  readonly variant: RunVariant;
  readonly fallible: Fallible | null;
  readonly spread: RunSpread | null;
  /** Who takes a card at a reward in the run policy's place (drafter.ts), or null for the run policy's own pick. */
  readonly draft: Drafter | null;
};

export const BOT_DEFAULTS: BotOptions = { t2: T2_DEFAULTS, run: RUN_POLICY, variant: NO_VARIANT, fallible: null, spread: null, draft: null };

/** The legal action a bot's choice is, or a throw: one the observation lists, or one `step` checks that it need not list. */
export function legalFor(obs: Observation, action: Action): LegalAction {
  const key = actionKey(action);
  const found = obs.legal.find((l) => l.key === key);
  if (found !== undefined) return found;
  // Any answer to a scry is legal, though the observation lists only a few (core scryMenu); `step` checks it.
  if (action.t === "scryPlace" && obs.screen.view === "encounter" && obs.screen.pending?.choice === "scryPlace") return { key, action };
  // So is an end-turn payload the defining module's search built (core mechanic.ts `search.grow`) that its menu leaves out.
  if (action.t === "endTurn" && obs.screen.view === "encounter" && obs.screen.pending === null) return { key, action };
  // So is a way of playing a card, or an act, that its module takes and does not list (core mechanic.ts Plays, Acts).
  if (isMove(action) && obs.screen.view === "encounter" && obs.screen.pending === null) return { key, action };
  throw new Error(`bot chose ${key}, which is not legal`);
}

export function pickNear<T>(items: readonly T[], value: (t: T) => number, f: Fallible | null, key: number): T {
  const best = items[0]!;
  if (f === null || items.length < 2) return best;
  const top = value(best);
  const near = items.filter((t) => value(t) >= top - f.epsilon);
  return near[Math.floor(unit(mix(key, f.salt)) * near.length)]!;
}

/** The run policy's decision: the best-scored action, or with a spread a card reward's or board day's option drawn by its score; `key` is the public state's (model.ts). */
export function runDecision(game: Game, obs: Observation, o: BotOptions, key: number): Decision {
  const ranked: Scored[] = runChoice(game, obs, o.run, o.variant);
  const drafted = o.draft === null ? null : draftKey(o.draft, obs, ranked[0]!.legal.key, key, o.run.weights);
  if (drafted !== null) return { key: drafted, steps: 0, search: null };
  const d = o.spread;
  const spread = obs.screen.view === "board" || (obs.screen.view === "reward" && obs.screen.choice.choice === "card");
  if (d === null || d.temp <= 0 || !spread) return { key: ranked[0]!.legal.key, steps: 0, search: null };
  const top = ranked[0]!.score;
  const weights = ranked.map((s) => Math.exp((s.score - top) / d.temp));
  let r = unit(mix(key, d.salt)) * weights.reduce((a, b) => a + b, 0);
  const i = weights.findIndex((w) => (r -= w) < 0);
  return { key: ranked[i < 0 ? 0 : i]!.legal.key, steps: 0, search: null };
}

// ---------------------------------------------------------------------------
// R0

/** Uniform over the kinds of action, then over the actions of that kind (bot.ts randomPolicy), keyed by the public state. */
export class RandomBot implements Bot {
  readonly name = "random";
  private n = 0;
  private readonly salt: number;
  constructor(salt = 1) {
    this.salt = salt;
  }
  reset(): void {
    this.n = 0;
  }
  decide(obs: Observation, model: PublicModel): Decision {
    this.n++;
    const kinds = [...new Set(obs.legal.map((l) => l.action.t))];
    const r1 = unit(mix(model.key, this.salt, this.n));
    const kind = kinds[Math.floor(r1 * kinds.length)]!;
    const of = obs.legal.filter((l) => l.action.t === kind);
    const r2 = unit(mix(model.key, this.salt, this.n, 7));
    return { key: of[Math.floor(r2 * of.length)]!.key, steps: 0, search: null };
  }
}

// ---------------------------------------------------------------------------
// T2 and G1

/** An action of a plan still to play, with planKey of the state the plan expects it to be played on. */
export type PlanStep = { readonly key: string; readonly action: Action };

/**
 * The rest of a plan chosen on `sample`, whose first action is being played:
 * the plan is played on a copy of the sample (choices by the search's
 * policies, as the search played it) and each later action keyed by the
 * state it is to be played on.
 */
export function planRest(game: Game, sample: GameState, actions: readonly Action[], counter: SearchCounter): PlanStep[] {
  const es = simOf(game, sample);
  const rest: PlanStep[] = [];
  for (let i = 1; i < actions.length; i++) {
    applyInPlace(es, actions[i - 1]!);
    counter.steps++;
    resolvePending(es, counter);
    rest.push({ key: planKey(game, es.state), action: actions[i]! });
  }
  return rest;
}

/** Takes the plan's next action when `sample`, a sample of the real state, shows what the plan expected; null (and the plan dropped) otherwise. */
export function followPlan(rest: PlanStep[], game: Game, sample: GameState): Action | null {
  const step = rest.shift();
  if (step === undefined) return null;
  if (step.key === planKey(game, sample)) return step.action;
  rest.length = 0;
  return null;
}

/**
 * T2: searches the turn, then plays the plan while the real state shows what
 * the search expected, and searches again once a play reveals something else
 * (planKey) or the plan reaches its chance play. With `greedy`, it is G1:
 * one play at a time, each the best next state by the same leaf value (a
 * search that expands only the root).
 */
export class SearchBot implements Bot {
  readonly name: string;
  /** The plan its last search chose and the sample it searched (player-cause.ts names it beside a wider search's). */
  last: { readonly plan: Plan; readonly sample: GameState } | null = null;
  private rest: PlanStep[] = [];
  private readonly params: T2Params;
  private readonly game: Game;
  private readonly o: BotOptions;
  private readonly greedy: boolean;
  constructor(game: Game, o: BotOptions = BOT_DEFAULTS, greedy = false) {
    this.game = game;
    this.o = o;
    this.greedy = greedy;
    this.name = greedy ? "greedy" : "t2";
    // G1 grows the turn's end one card at a time too (a beam of 1): on a game whose whole turn is the end-turn payload
    // (delve's row) it played the searching player's rows exactly (ask T3-greedy-turn).
    this.params = greedy ? { ...o.t2, maxNodes: 1, chanceSamples: 0, beam: 1 } : o.t2;
  }

  reset(): void {
    this.rest = [];
    this.last = null;
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view !== "encounter") {
      this.rest = [];
      return runDecision(this.game, obs, this.o, model.key);
    }
    const sample = model.sample(0);
    const es = simIn(this.game, sample);
    if (es.enc.pending !== null && takesOne(es)) return this.take(obs, model, es);
    if (es.enc.pending !== null) return { key: legalFor(obs, pendingChoice(es, this.params.exactScry === true)).key, steps: 0, search: null };
    const next = followPlan(this.rest, this.game, sample);
    if (next !== null) return { key: legalFor(obs, next).key, steps: 0, search: null };
    const counter: SearchCounter = decisionCounter(this.params);
    const result = searchTurn(this.game, sample, this.params, counter);
    const chosen = pickNear(result.plans, (p) => p.value, this.o.fallible, model.key);
    this.last = { plan: chosen, sample };
    const actions = planActions(chosen);
    // G1 looks again after every play; T2 keeps its plan.
    if (!this.greedy) this.rest = planRest(this.game, sample, actions, counter);
    return { key: legalFor(obs, actions[0]!).key, steps: counter.steps, search: searchInfo(result, nothingDone(es.enc)) };
  }

  /** A scry that takes one card (core Choice `take`): the card whose turn searches best, and that turn's plan kept to play. */
  private take(obs: Observation, model: PublicModel, es: ReturnType<typeof simIn>): Decision {
    const counter: SearchCounter = decisionCounter(this.params);
    const t = takeChoice(es, this.params, counter);
    this.rest = [];
    if (t.result !== null && !this.greedy) {
      const chosen = pickNear(t.result.plans, (p) => p.value, this.o.fallible, model.key);
      const actions = planActions(chosen);
      this.rest = [{ key: planKey(this.game, t.state), action: actions[0]! }, ...planRest(this.game, t.state, actions, counter)];
    }
    // The pick's search, read as a decision's (not a turn start's): the best card, the next best, and the top card (a
    // blind draw's) as the greedy line, so a measure reads what the choice was worth.
    const sorted = [...t.values].sort((a, b) => b - a);
    const search: SearchInfo = { plans: t.values.length, best: sorted[0]!, second: sorted[1] ?? null, greedy: t.values[0]!, capHit: false, turnStart: false };
    return { key: legalFor(obs, t.action).key, steps: counter.steps, search };
  }
}

/** A plan as actions: its plays, then the end of the turn unless it stops at a chance play or the encounter ends. */
export function planActions(p: Plan): Action[] {
  const out: Action[] = [...p.plays];
  if (!p.chance && p.end !== null) out.push({ t: "endTurn", payload: p.end });
  return out;
}

export function searchInfo(r: SearchResult, turnStart: boolean): SearchInfo {
  return { plans: r.plans.length, best: r.plans[0]!.value, second: r.second, greedy: r.greedy, capHit: r.capHit, turnStart };
}

/**
 * The reference at a boss (the check, 2026-12-12): every fight but a boss's played by T2, a boss's by C3, the turn
 * search's best plans each played on over the next turns. A one-turn leaf sees one enemy turn, and a boss's threat comes
 * later: at Sluice Gate Nine the expert spent its answer to Mayor Hale's turn 2 on turn 1 and took 39 there, where the
 * rollout player held it and lost nothing. The rollouts are kept few, so a boss's fight costs a few times T2's, not the
 * audit player's hundred.
 */
export class BossSearchBot implements Bot {
  readonly name = "t2";
  private readonly game: Game;
  private readonly t2: Bot;
  private readonly c3: Bot;
  constructor(game: Game, t2: Bot, c3: Bot) {
    this.game = game;
    this.t2 = t2;
    this.c3 = c3;
  }

  reset(): void {
    this.t2.reset();
    this.c3.reset();
  }

  decide(obs: Observation, model: PublicModel): Decision {
    const boss = obs.screen.view === "encounter" && caseDef(this.game.content, obs.screen.case.id).tier === "boss";
    return (boss ? this.c3 : this.t2).decide(obs, model);
  }
}
