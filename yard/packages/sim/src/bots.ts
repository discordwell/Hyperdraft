// The bot ladder (auto-balance rec 2): R0 random, G1 greedy, T2 turn search,
// and C3 encounter search (c3.ts), with the variants of rec 2. A bot gets the
// Observation and a PublicModel (model.ts) and nothing else, so it cannot read
// the seed or any hidden state.

import type { Action, ActionKey, Game, LegalAction, Observation } from "@yard/core";
import { actionKey } from "@yard/core";
import type { PublicModel } from "./model.ts";
import { mix, nodeKey, simIn, unit } from "./model.ts";
import type { RunVariant, RunWeights, Scored } from "./run-policy.ts";
import { NO_VARIANT, RUN_WEIGHTS, runChoice } from "./run-policy.ts";
import type { Plan, SearchCounter, SearchResult, T2Params } from "./turn-search.ts";
import { T2_DEFAULTS, pendingChoice, searchTurn } from "./turn-search.ts";

/** What a search decision reports for the per-turn metrics (auto-balance rec 8). */
export type SearchInfo = {
  /** Distinct plans valued (end states after the transposition table). */
  readonly plans: number;
  readonly best: number;
  /** The best plan whose first action differs from the best plan's, or null when every plan starts the same way. */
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

/** The fallible variant: picks among choices within `epsilon` of the best, uniformly, with a roll keyed by the public state. */
export type Fallible = { readonly epsilon: number; readonly salt: number };

export type BotOptions = {
  readonly t2: T2Params;
  readonly run: RunWeights;
  readonly variant: RunVariant;
  readonly fallible: Fallible | null;
};

export const BOT_DEFAULTS: BotOptions = { t2: T2_DEFAULTS, run: RUN_WEIGHTS, variant: NO_VARIANT, fallible: null };

function legalFor(obs: Observation, action: Action): LegalAction {
  const key = actionKey(action);
  const found = obs.legal.find((l) => l.key === key);
  if (found === undefined) throw new Error(`bot chose ${key}, which is not legal`);
  return found;
}

function pickNear<T>(items: readonly T[], value: (t: T) => number, f: Fallible | null, key: number): T {
  const best = items[0]!;
  if (f === null || items.length < 2) return best;
  const top = value(best);
  const near = items.filter((t) => value(t) >= top - f.epsilon);
  return near[Math.floor(unit(mix(key, f.salt)) * near.length)]!;
}

/** The run policy's decision, honouring the fallible variant. */
export function runDecision(game: Game, obs: Observation, model: PublicModel, o: BotOptions): Decision {
  const ranked: Scored[] = runChoice(game, obs, o.run, o.variant);
  const chosen = pickNear(ranked, (s) => s.score, o.fallible, model.key);
  return { key: chosen.legal.key, steps: 0, search: null };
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

type CachedPlan = { readonly actions: readonly Action[]; readonly keys: readonly string[]; next: number };

/**
 * T2: searches the turn, then plays the plan while the real state matches
 * what the search expected, and searches again after a chance play. With
 * `greedy`, it is G1: one play at a time, each the best next state by the
 * same leaf value (a search that expands only the root).
 */
export class SearchBot implements Bot {
  readonly name: string;
  private plan: CachedPlan | null = null;
  private readonly params: T2Params;
  private readonly game: Game;
  private readonly o: BotOptions;
  private readonly greedy: boolean;
  constructor(game: Game, o: BotOptions = BOT_DEFAULTS, greedy = false) {
    this.game = game;
    this.o = o;
    this.greedy = greedy;
    this.name = greedy ? "greedy" : "t2";
    this.params = greedy ? { ...o.t2, maxNodes: 1, chanceSamples: 0 } : o.t2;
  }

  reset(): void {
    this.plan = null;
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view !== "encounter") {
      this.plan = null;
      return runDecision(this.game, obs, model, this.o);
    }
    const sample = model.sample(0);
    const es = simIn(this.game, sample);
    if (es.enc.pending !== null) return { key: legalFor(obs, pendingChoice(es)).key, steps: 0, search: null };
    const plan = this.plan;
    if (plan !== null && plan.next < plan.actions.length && plan.keys[plan.next] === nodeKey(es)) {
      const action = plan.actions[plan.next]!;
      plan.next++;
      return { key: legalFor(obs, action).key, steps: 0, search: null };
    }
    const counter: SearchCounter = { steps: 0 };
    const result = searchTurn(this.game, sample, this.params, counter);
    const chosen = pickNear(result.plans, (p) => p.value, this.o.fallible, model.key);
    const actions = planActions(chosen);
    // G1 looks again after every play; T2 keeps its plan.
    this.plan = this.greedy ? null : { actions, keys: [nodeKey(es), ...chosen.keys], next: 1 };
    return { key: legalFor(obs, actions[0]!).key, steps: counter.steps, search: searchInfo(result, es.enc.turnState.played === 0) };
  }
}

/** A plan as actions: its plays, then the end of the turn unless it stops at a chance play or the encounter ends. */
export function planActions(p: Plan): Action[] {
  const out: Action[] = [...p.plays];
  if (!p.chance && p.end !== null) out.push({ t: "endTurn", spend: [...p.end.spend].sort((a, b) => a - b), optionalFirst: p.end.optionalFirst });
  return out;
}

function firstKey(p: Plan): string {
  return actionKey(planActions(p)[0]!);
}

export function searchInfo(r: SearchResult, turnStart: boolean): SearchInfo {
  const best = r.plans[0]!;
  const lead = firstKey(best);
  const other = r.plans.find((p) => firstKey(p) !== lead);
  return { plans: r.plans.length, best: best.value, second: other === undefined ? null : other.value, greedy: r.greedy, capHit: r.capHit, turnStart };
}
