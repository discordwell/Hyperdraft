// C3, the encounter-search bot for audits (auto-balance rec 2; gap-search-bot-
// cost rec 5). At each point where T2 would search, it takes T2's best plans
// that start differently and plays each forward across turns on re-drawn
// samples: the plan, then the rest of the encounter with a small T2 as the
// rollout policy, each turn drawing from the sample's own unseen order, until
// `horizon` turns after this one have ended. The candidate with the best mean
// final value is played, and followed like T2's plan. `rollouts` per
// candidate is the skill dial; `maxSteps` bounds a decision's work, and the
// rollout policy's own `maxSteps` each of its turns.

import type { Action, ActionKey, Game, Observation } from "@yard/core";
import { actionKey, endTurn, favorOf, payloadsOf, uncompared } from "@yard/core";
import type { Bot, BotOptions, Decision } from "./bots.ts";
import type { PlanStep } from "./bots.ts";
import { defaultsFor, followPlan, legalFor, planActions, planRest, runDecision, searchInfo } from "./bots.ts";
import { evaluate } from "./eval.ts";
import type { PublicModel } from "./model.ts";
import { applyInPlace, simIn } from "./model.ts";
import { canMake, listsMoves, nothingDone } from "./moves.ts";
import type { Plan, SearchCounter, T2Params } from "./turn-search.ts";
import { decisionCounter, pendingChoice, resolvePending, searchTurn, topPayloads } from "./turn-search.ts";
import type { EncSim, GameState } from "@yard/core";

export type C3Params = {
  /** Candidate plans per decision, each starting with a different action. */
  readonly width: number;
  /** Rollouts per candidate: the skill dial. */
  readonly rollouts: number;
  /** Turns after the decision's own that end before a rollout is valued, whether its candidate ends the turn or stops at a chance play. */
  readonly horizon: number;
  /** The rollout policy's search. Its `maxSteps` bounds each rollout turn's search, on a counter of its own. */
  readonly rollout: T2Params;
  /**
   * Engine steps (SearchCounter.steps) one decision may make before it starts another round of rollouts (one rollout of
   * every candidate, on the same sample). The first round is always played, and a round once started is played whole,
   * so every candidate is valued on as many samples as every other. Below it C3 plays as it did with no bound.
   */
  readonly maxSteps: number;
};

/**
 * The rollout policy's bound on one turn's search, and a decision's (A5 r2, block world; late note LN748). Its rollouts
 * rung stood past 15 minutes a run on four Hard confirm seeds where the rest took 9 to 509 seconds: C3's work was
 * unbounded. Each rollout turn ran the course's whole payload growth, which walks the orders of a row until it has
 * scored 200,000 payloads (turn-search.ts GROW_MOST) on a fight won in every order (confirm 2000759: one turn of 200,000
 * steps, 13 s), and a decision runs up to width x rollouts x horizon of them (3,367,742 steps in one decision there; a
 * 768-health boss fight on confirm 2000745 made 516,858 to 876,184 steps a decision for nine turns). A rollout turn at
 * 10,000 grows a full row at eight blocks and thirteen cards (about 5,000 steps at beam 4); a decision at 200,000 holds
 * every decision of five ordinary confirm runs (392 decisions, the largest 44,600).
 */
export const C3_DEFAULTS = (t2: T2Params): C3Params => ({
  width: 4,
  rollouts: 8,
  horizon: 12,
  rollout: { ...t2, beam: 4, maxNodes: 24, chanceSamples: 0, maxSteps: 10_000 },
  maxSteps: 200_000,
});

/**
 * Plays a whole turn's plan on a sample in place: its plays (choices by the T2 policies) and its end. A candidate is
 * found on one sample and played on others, where a card it drew or scried may not have come: the plan stops at the
 * first play whose card is not in hand or whose target is gone, or at an end of turn that spends such a card, and the
 * rollout finishes the turn. Before, the play was made anyway and the engine threw (whole runs of the reference, confirm
 * 2001088, Sluice Gate Nine: "card 28 is not in the hand"). Returns the steps it made.
 */
function playPlan(es: EncSim, plan: Plan, counter: SearchCounter): number {
  const from = counter.steps;
  for (const play of plan.plays) {
    if (es.enc.outcome !== null || !holds(es, play)) return counter.steps - from;
    applyInPlace(es, play);
    counter.steps++;
    resolvePending(es, counter);
  }
  if (es.enc.outcome !== null || plan.chance || plan.end === null || payloadsOf(es.game).problem(es, plan.end) !== null) return counter.steps - from;
  endTurn(es, plan.end);
  return ++counter.steps - from;
}

/**
 * Whether a move can be made on this sample as it was on the one it was found on: its card in hand or on the rack, its
 * target standing, and in a game whose modules list moves of their own, their word on it.
 */
function holds(es: EncSim, play: Action): boolean {
  if (listsMoves(es.game) || play.t === "mech") return canMake(es, play);
  if (play.t !== "play") return true;
  return (es.enc.piles.hand.some((h) => h.uid === play.card) || favorOf(es, play.card) !== null) && (play.target === null || es.enc.enemies.some((e) => e.uid === play.target));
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
    // Each turn's search is bounded on its own counter (the rollout policy's maxSteps), so a turn past it plays its best
    // plan so far and the next turn searches whole.
    const turn = decisionCounter(p.rollout);
    // The rollout search has no chance nodes, so every plan ends the turn or the encounter.
    const plan = searchTurn(game, state, p.rollout, turn).plans[0]!;
    counter.steps += turn.steps;
    // The plan was found on this very state: one that cannot be started would be found again for ever.
    if (playPlan(es, plan, counter) === 0) throw new Error(`a rollout cannot play its own plan: ${planActions(plan).map(actionKey).join(", ")}`);
  }
  return evaluate(es, p.rollout.weights);
}

export class EncounterSearchBot implements Bot {
  readonly name = "c3";
  private rest: PlanStep[] = [];
  private readonly game: Game;
  private readonly o: BotOptions;
  private readonly p: C3Params;
  constructor(game: Game, o: BotOptions = defaultsFor(game), p: C3Params = C3_DEFAULTS(o.t2)) {
    this.game = game;
    this.o = o;
    this.p = p;
  }

  reset(): void {
    this.rest = [];
  }

  /** All it tries it tries on copies, so the comparison of L62 is left to the fight itself (bots.ts SearchBot). */
  decide(obs: Observation, model: PublicModel): Decision {
    return uncompared(() => this.decided(obs, model));
  }

  private decided(obs: Observation, model: PublicModel): Decision {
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
    // Round by round: round r plays every candidate on sample r, and no round starts once the decision has made its
    // steps (C3Params.maxSteps). A candidate whose plan leaves sample r as another's left it is valued as that one was:
    // a rollout is a function of the state it starts from, so this changes no value (on block world the four best ends
    // were often one row in other orders, each rolled out alike).
    const totals = candidates.map(() => 0);
    let rounds = 0;
    for (let r = 1; r <= this.p.rollouts && (r === 1 || counter.steps < this.p.maxSteps); r++) {
      const rolled = new Map<string, number>();
      for (const [i, plan] of candidates.entries()) {
        const s = model.sample(r);
        playPlan(simIn(this.game, s), plan, counter);
        const start = JSON.stringify(s);
        const value = rolled.get(start) ?? rollout(this.game, s, until, this.p, counter);
        rolled.set(start, value);
        totals[i]! += value;
      }
      rounds = r;
    }
    let best: { plan: Plan; value: number } | null = null;
    for (const [i, plan] of candidates.entries()) {
      const value = totals[i]! / rounds;
      if (best === null || value > best.value) best = { plan, value };
    }
    const chosen = best!.plan;
    const actions = planActions(chosen);
    this.rest = planRest(this.game, sample, actions, counter);
    return { key: legal(actions[0]!), steps: counter.steps, search: searchInfo(result, nothingDone(es.enc)) };
  }
}
