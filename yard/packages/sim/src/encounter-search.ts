// C3, the encounter-search bot for audits (auto-balance rec 2; gap-search-bot-
// cost rec 5). At each point where T2 would search, it takes T2's best plans
// that start differently and plays each forward across turns on re-drawn
// samples: the plan, then the rest of the encounter with a small T2 as the
// rollout policy, each turn drawing from the sample's own unseen order, until
// `horizon` turns after this one have ended. The candidate with the best mean
// final value is played, and followed like T2's plan. `rollouts` per
// candidate is the skill dial; it may be slow.

import type { Action, ActionKey, Game, Observation } from "@yard/core";
import { actionKey, endTurn, payloadsOf } from "@yard/core";
import type { Bot, BotOptions, Decision } from "./bots.ts";
import type { PlanStep } from "./bots.ts";
import { BOT_DEFAULTS, followPlan, legalFor, planActions, planRest, runDecision, searchInfo } from "./bots.ts";
import { evaluate } from "./eval.ts";
import type { PublicModel } from "./model.ts";
import { applyInPlace, simIn } from "./model.ts";
import type { Plan, SearchCounter, T2Params } from "./turn-search.ts";
import { pendingChoice, resolvePending, searchTurn, topPayloads } from "./turn-search.ts";
import type { EncSim, GameState } from "@yard/core";

export type C3Params = {
  /** Candidate plans per decision, each starting with a different action. */
  readonly width: number;
  /** Rollouts per candidate: the skill dial. */
  readonly rollouts: number;
  /** Turns after the decision's own that end before a rollout is valued, whether its candidate ends the turn or stops at a chance play. */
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

/**
 * Plays a whole turn's plan on a sample in place: its plays (choices by the T2 policies) and its end. A candidate is
 * found on one sample and played on others, where a card it drew or scried may not have come: the plan stops at the
 * first play whose card is not in hand or whose target is gone, or at an end of turn that spends such a card, and the
 * rollout finishes the turn. Before, the play was made anyway and the engine threw (whole runs of the reference, confirm
 * 2001088, Sluice Gate Nine: "card 28 is not in the hand").
 */
function playPlan(es: EncSim, plan: Plan, counter: SearchCounter): void {
  for (const play of plan.plays) {
    if (es.enc.outcome !== null || !holds(es, play)) return;
    applyInPlace(es, play);
    counter.steps++;
    resolvePending(es, counter);
  }
  if (es.enc.outcome !== null || plan.chance || plan.end === null) return;
  if (payloadsOf(es.game).problem(es, plan.end) !== null) return;
  endTurn(es, plan.end);
  counter.steps++;
}

/** Whether a play can be made on this sample as it was on the one it was found on: its card in hand, its target standing. */
function holds(es: EncSim, play: Action): boolean {
  if (play.t !== "play") return true;
  return es.enc.piles.hand.some((h) => h.uid === play.card) && (play.target === null || es.enc.enemies.some((e) => e.uid === play.target));
}

/**
 * Plays the encounter on from a player-phase sample with the rollout policy
 * until turn `until` starts or the encounter ends, and values it there. A
 * candidate cut at a chance play is still in its turn, so its first rollout
 * turn finishes that turn: every candidate is valued as the same turn starts.
 */
function rollout(game: Game, state: GameState, until: number, p: C3Params, counter: SearchCounter): number {
  const es = simIn(game, state);
  while (es.enc.outcome === null && es.enc.turn < until) {
    resolvePending(es, counter);
    if (es.enc.outcome !== null) break;
    // The rollout search has no chance nodes, so every plan ends the turn or the encounter.
    playPlan(es, searchTurn(game, state, p.rollout, counter).plans[0]!, counter);
  }
  return evaluate(es, p.rollout.weights);
}

export class EncounterSearchBot implements Bot {
  readonly name = "c3";
  private rest: PlanStep[] = [];
  private readonly game: Game;
  private readonly o: BotOptions;
  private readonly p: C3Params;
  constructor(game: Game, o: BotOptions = BOT_DEFAULTS, p: C3Params = C3_DEFAULTS(o.t2)) {
    this.game = game;
    this.o = o;
    this.p = p;
  }

  reset(): void {
    this.rest = [];
  }

  decide(obs: Observation, model: PublicModel): Decision {
    if (obs.screen.view !== "encounter") {
      this.rest = [];
      return runDecision(this.game, obs, this.o, model.key);
    }
    const legal = (a: Action): ActionKey => legalFor(obs, a).key;
    const sample = model.sample(0);
    const es = simIn(this.game, sample);
    if (es.enc.pending !== null) return { key: legal(pendingChoice(es)), steps: 0, search: null };
    const next = followPlan(this.rest, this.game, sample);
    if (next !== null) return { key: legal(next), steps: 0, search: null };
    const counter: SearchCounter = { steps: 0 };
    const result = searchTurn(this.game, sample, this.o.t2, counter);
    const candidates: Plan[] = [];
    const firsts = new Set<string>();
    const add = (plan: Plan): void => {
      const first = actionKey(planActions(plan)[0]!);
      if (firsts.has(first) || candidates.length >= this.p.width) return;
      firsts.add(first);
      candidates.push(plan);
    };
    for (const plan of result.plans) add(plan);
    // A turn that is one end and no play (a module that lays its cards as the turn ends: the second game's course) gives
    // one plan, so C3 had one candidate and played every turn as T2 (A5 r1, block world: its rollouts rung and the
    // reference played the same 300 Hard runs, every health curve alike). Its other best ends are the candidates.
    const lone = result.plans[0]!;
    if (candidates.length < this.p.width && lone.plays.length === 0 && !lone.chance && lone.end !== null) {
      for (const alt of topPayloads(this.game, sample, this.o.t2.weights, counter, this.p.width, this.o.t2.beam)) add({ plays: [], end: alt.payload, value: alt.value, chance: false, kind: "" });
    }
    const until = es.enc.turn + 1 + this.p.horizon;
    let best: { plan: Plan; value: number } | null = null;
    for (const plan of candidates) {
      let total = 0;
      for (let r = 1; r <= this.p.rollouts; r++) {
        const s = model.sample(r);
        const ses = simIn(this.game, s);
        playPlan(ses, plan, counter);
        total += rollout(this.game, s, until, this.p, counter);
      }
      const value = total / this.p.rollouts;
      if (best === null || value > best.value) best = { plan, value };
    }
    const chosen = best!.plan;
    const actions = planActions(chosen);
    this.rest = planRest(this.game, sample, actions, counter);
    return { key: legal(actions[0]!), steps: counter.steps, search: searchInfo(result, es.enc.turnState.played === 0) };
  }
}
