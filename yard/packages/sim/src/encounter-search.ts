// C3, the encounter-search bot for audits (auto-balance rec 2; gap-search-bot-
// cost rec 5). At each point where T2 would search, it takes T2's best plans
// that start differently and plays each forward across turns on re-drawn
// samples: the plan, then the rest of the encounter (up to `horizon` turns)
// with a small T2 as the rollout policy, each turn drawing from the sample's
// own unseen order. The candidate with the best mean final value is played.
// `rollouts` per candidate is the skill dial; it may be slow.

import type { Action, ActionKey, Game, Observation } from "@yard/core";
import { actionKey, endTurn } from "@yard/core";
import type { Bot, BotOptions, Decision } from "./bots.ts";
import { BOT_DEFAULTS, planActions, runDecision, searchInfo } from "./bots.ts";
import { evaluate } from "./eval.ts";
import type { PublicModel } from "./model.ts";
import { applyInPlace, nodeKey, simIn } from "./model.ts";
import type { Plan, SearchCounter, T2Params } from "./turn-search.ts";
import { pendingChoice, resolvePending, searchTurn } from "./turn-search.ts";
import type { EncSim, GameState } from "@yard/core";

export type C3Params = {
  /** Candidate plans per decision, each starting with a different action. */
  readonly width: number;
  /** Rollouts per candidate: the skill dial. */
  readonly rollouts: number;
  /** Turns a rollout plays past the candidate before it is valued. */
  readonly horizon: number;
  /** The rollout policy's search. */
  readonly rollout: T2Params;
};

export const C3_DEFAULTS = (t2: T2Params): C3Params => ({
  width: 4,
  rollouts: 8,
  horizon: 12,
  rollout: { ...t2, beam: 4, maxNodes: 24, chanceSamples: 0 },
});

/** Plays a whole turn's plan on a sample in place: its plays (choices by the T2 policies) and its end. */
function playPlan(es: EncSim, plan: Plan, counter: SearchCounter): void {
  for (const play of plan.plays) {
    if (es.enc.outcome !== null) return;
    applyInPlace(es, play);
    counter.steps++;
    resolvePending(es, counter);
  }
  if (es.enc.outcome !== null || plan.chance || plan.end === null) return;
  endTurn(es, plan.end.spend, plan.end.optionalFirst);
  counter.steps++;
}

/** Plays the encounter on from a player-phase sample with the rollout policy for up to `turns` ends of turn. */
function rollout(game: Game, state: GameState, p: C3Params, counter: SearchCounter): number {
  const es = simIn(game, state);
  for (let t = 0; t < p.horizon && es.enc.outcome === null; t++) {
    resolvePending(es, counter);
    if (es.enc.outcome !== null) break;
    // The rollout search has no chance nodes, so every plan ends the turn or the encounter.
    playPlan(es, searchTurn(game, state, p.rollout, counter).plans[0]!, counter);
  }
  return evaluate(es, p.rollout.weights);
}

export class EncounterSearchBot implements Bot {
  readonly name = "c3";
  private plan: { readonly actions: readonly Action[]; readonly keys: readonly string[]; next: number } | null = null;
  private readonly game: Game;
  private readonly o: BotOptions;
  private readonly p: C3Params;
  constructor(game: Game, o: BotOptions = BOT_DEFAULTS, p: C3Params = C3_DEFAULTS(o.t2)) {
    this.game = game;
    this.o = o;
    this.p = p;
  }

  reset(): void {
    this.plan = null;
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view !== "encounter") {
      this.plan = null;
      return runDecision(this.game, obs, model, this.o);
    }
    const legal = (a: Action): ActionKey => {
      const key = actionKey(a);
      if (!obs.legal.some((l) => l.key === key)) throw new Error(`c3 chose ${key}, which is not legal`);
      return key;
    };
    const sample = model.sample(0);
    const es = simIn(this.game, sample);
    if (es.enc.pending !== null) return { key: legal(pendingChoice(es)), steps: 0, search: null };
    const cached = this.plan;
    if (cached !== null && cached.next < cached.actions.length && cached.keys[cached.next] === nodeKey(es)) {
      return { key: legal(cached.actions[cached.next++]!), steps: 0, search: null };
    }
    const counter: SearchCounter = { steps: 0 };
    const result = searchTurn(this.game, sample, this.o.t2, counter);
    const candidates: Plan[] = [];
    const firsts = new Set<string>();
    for (const plan of result.plans) {
      const first = actionKey(planActions(plan)[0]!);
      if (firsts.has(first)) continue;
      firsts.add(first);
      candidates.push(plan);
      if (candidates.length >= this.p.width) break;
    }
    let best: { plan: Plan; value: number } | null = null;
    for (const plan of candidates) {
      let total = 0;
      for (let r = 1; r <= this.p.rollouts; r++) {
        const s = model.sample(r);
        const ses = simIn(this.game, s);
        playPlan(ses, plan, counter);
        total += ses.enc.outcome !== null ? evaluate(ses, this.p.rollout.weights) : rollout(this.game, s, this.p, counter);
      }
      const value = total / this.p.rollouts;
      if (best === null || value > best.value) best = { plan, value };
    }
    const chosen = best!.plan;
    const actions = planActions(chosen);
    this.plan = { actions, keys: [nodeKey(es), ...chosen.keys], next: 1 };
    return { key: legal(actions[0]!), steps: counter.steps, search: searchInfo(result, es.enc.turnState.played === 0) };
  }
}
