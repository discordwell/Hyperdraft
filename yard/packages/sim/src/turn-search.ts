// T2, the turn-search bot (auto-balance rec 2; gap-search-bot-cost recs 1-8).
//
// Within one turn it searches which cards to play, in what order and on which
// targets: breadth first by number of plays, a transposition table merging
// orders that reach the same state, and a beam keeping the best `beam` nodes
// of each depth by their leaf value. Every node is also a plan ("end the turn
// here"), valued by its leaf: the best spend of what is left in hand, then
// the end of the turn and the enemy turn run for real on the sample
// (core's endTurnThroughEnemyTurn), then `evaluate`. Spending never branches the
// tree: spend sets with the same symbols per card are one option, and only
// cards whose spending does more than place symbols are told apart.
//
// A play that meets hidden information (a draw or scry from the unseen pile,
// a shuffle, an arrival) is a chance node: its value is the mean over
// `chanceSamples` re-drawn samples of a small search from there, and the main
// tree does not expand it. T2 plays a plan until it reaches such a node or a
// play reveals something the plan did not expect (bots.ts), and then searches
// again.
//
// Scry placement is never in the tree: each revealed card goes where the
// window-value term (eval.ts windowValue) is highest, one card at a time.

import type { Action, CardUid, EncSim, Game, GameState } from "@yard/core";
import { activeTriggers, cloneState, defOf, effectiveSymbols, endTurnThroughEnemyTurn, faceOf, handChoiceOptions, openBeatIndex, openSteps, placeScried, playActionsOf, scryOptions, spendSets, startPlayerTurn, staticsOf } from "@yard/core";
import type { EvalWeights, LeafContext } from "./eval.ts";
import { EVAL_WEIGHTS, NO_CONTEXT, caseTurnsLeft, caseValue, evaluate, handCardValue, paceOf, windowValue } from "./eval.ts";
import { applyInPlace, chanceMark, determinize, metChance, mix, nodeKey, simIn, simOf, outcomeKey } from "./model.ts";

export type T2Params = {
  /** Nodes kept per depth. */
  readonly beam: number;
  /** Nodes expanded per search; the cap a search can hit. */
  readonly maxNodes: number;
  /** Re-drawn samples per chance node; 0 values it on the one sample, as a deterministic node. */
  readonly chanceSamples: number;
  readonly chanceBeam: number;
  readonly chanceNodes: number;
  readonly weights: EvalWeights;
  /** Score every legal spend at each leaf instead of one per signature (Fork 9's alternative). */
  readonly fullSpends?: boolean;
  /** Place a scry by expectimax at the bot's own decision (Fork 10's alternative); searches still place greedily. */
  readonly exactScry?: boolean;
  /**
   * Standard errors taken off a chance play's mean (chanceValue); 0 values it at the mean. 1 (bots-leaf, 2026-12-03):
   * sim:ab on T2 with Exposed at 0.5, act damage over dev[0..500) -0.35 [-1.08, +0.38] (2: -0.50 [-1.36, +0.36]),
   * confirm[0..400) -0.74 [-1.46, -0.02].
   */
  readonly chanceShrink: number;
  /** Re-drawn samples on which a Habit in hand is tried for a turn to value it in play (habitWorth); 0 gives a Habit in play no value. */
  readonly habitSamples: number;
};

export const T2_DEFAULTS: T2Params = { beam: 10, maxNodes: 120, chanceSamples: 3, chanceBeam: 3, chanceNodes: 12, weights: EVAL_WEIGHTS, chanceShrink: 1, habitSamples: 3 };

/** Engine calls a search made: plays and choices applied, and ends of turn run. */
export type SearchCounter = { steps: number };

// ---------------------------------------------------------------------------
// Choices outside the tree

/**
 * The unseen pile's average hand value, so a discarded scry card is compared
 * with what would be drawn in its place. The unseen multiset is public (the
 * deck minus every visible zone); only its order is hidden.
 */
function unseenAverage(es: EncSim): number {
  const unseen = es.enc.piles.unseen;
  if (unseen.length === 0) return 0;
  let v = 0;
  for (const uid of unseen) v += handCardValue(es, uid);
  return v / unseen.length;
}

/**
 * The window value of putting the revealed card at `at` (or discarding it):
 * windowValue of the window it makes, with the gap up to a full hand valued
 * at the unseen pile's average card, as cards after the window are unseen.
 */
export function scryObjective(es: EncSim, at: number | "discard"): number {
  const pending = es.enc.pending;
  if (pending === null || pending.choice.choice !== "scryPlace") throw new Error("scryObjective: no scry pending");
  const card = pending.choice.card;
  const win = es.enc.piles.window;
  const w = at === "discard" ? win : [...win.slice(0, at), card, ...win.slice(at)];
  return windowValue(es, w) + Math.max(0, es.game.content.tuning.draw - w.length) * unseenAverage(es);
}

/** Rule 86, greedy insertion: the place for the revealed card that gives the best window. */
export function scryChoice(es: EncSim): Action {
  let best: { at: number | "discard"; v: number } | null = null;
  for (const at of scryOptions(es.enc)) {
    const v = scryObjective(es, at);
    if (best === null || v > best.v + 1e-9) best = { at, v };
  }
  if (best === null) throw new Error("scryChoice: no scry pending");
  return { t: "scryPlace", at: best.at };
}

/** Whether the pending scry's card is its last reveal (or no scry is pending). */
export function lastReveal(es: EncSim): boolean {
  const p = es.enc.pending;
  return p === null || p.choice.choice !== "scryPlace" || p.choice.remaining === 0 || es.enc.piles.unseen.length === 0;
}

class OverBudget extends Error {}

/**
 * The window objective at the last placement, expected over what the later
 * reveals can be (each uniform over the unseen pile; cards of one id and
 * upgrade grouped), placing by `policy`: greedy (scryChoice) or the best
 * expected placement (expectimax). Returns the value and the first placement.
 */
function expectedScry(es: EncSim, policy: "greedy" | "exact", budget: { n: number }): { v: number; at: number | "discard" } {
  const last = lastReveal(es);
  const choice = scryChoice(es);
  const options = policy === "greedy" && choice.t === "scryPlace" ? [choice.at] : scryOptions(es.enc);
  let best: { v: number; at: number | "discard" } | null = null;
  for (const at of options) {
    if (--budget.n < 0) throw new OverBudget();
    let v: number;
    if (last) v = scryObjective(es, at);
    else {
      const unseen = es.enc.piles.unseen;
      const groups = new Map<string, { uid: CardUid; count: number }>();
      for (const uid of unseen) {
        const c = es.run.deck[uid];
        const k = c === undefined ? String(uid) : `${c.card}${c.upgraded ? "+" : ""}`;
        const g = groups.get(k);
        if (g === undefined) groups.set(k, { uid, count: 1 });
        else g.count++;
      }
      v = 0;
      for (const { uid, count } of groups.values()) {
        const child = simOf(es.game, es.state);
        const u = child.enc.piles.unseen;
        u.splice(u.indexOf(uid), 1);
        u.unshift(uid);
        placeScried(child, at);
        v += (count / unseen.length) * expectedScry(child, policy, budget).v;
      }
    }
    if (best === null || v > best.v + 1e-9) best = { v, at };
  }
  return best!;
}

/** The expected window objective of a pending scry under `policy`, or null past `limit` objective evaluations. */
export function expectedScryObjective(es: EncSim, policy: "greedy" | "exact", limit: number): number | null {
  try {
    return expectedScry(es, policy, { n: limit }).v;
  } catch (e) {
    if (e instanceof OverBudget) return null;
    throw e;
  }
}

/** Objective evaluations an exact scry placement may spend before it falls back to greedy insertion. */
export const SCRY_EXACT_LIMIT = 10_000;

/** Rule 86 by expectimax over the unseen pile (Fork 10's alternative), or greedy insertion when that is too big to search. */
export function scryExact(es: EncSim): Action {
  try {
    return { t: "scryPlace", at: expectedScry(es, "exact", { n: SCRY_EXACT_LIMIT }).at };
  } catch (e) {
    if (e instanceof OverBudget) return scryChoice(es);
    throw e;
  }
}

/** V12 and V13, one card at a time: put the best card on top; Exhaust Junk, then cards worth less than nothing. */
export function handChoice(es: EncSim): Action {
  const pending = es.enc.pending;
  if (pending === null || pending.choice.choice === "scryPlace") throw new Error("handChoice: no hand choice pending");
  const options = handChoiceOptions(es.enc);
  const scored = options
    .filter((a): a is Extract<Action, { t: "chooseCard" }> => a.t === "chooseCard")
    .map((a) => ({ a, v: handCardValue(es, a.card) }));
  if (pending.choice.choice === "topdeck") {
    scored.sort((x, y) => y.v - x.v || x.a.card - y.a.card);
    return scored[0]!.a;
  }
  scored.sort((x, y) => x.v - y.v || x.a.card - y.a.card);
  const worst = scored[0];
  if (worst !== undefined && worst.v < 0) return worst.a;
  return { t: "doneChoosing" };
}

/** The answer to a pending choice; `exactScry` places a scry by expectimax (scryExact) instead of greedy insertion. */
export function pendingChoice(es: EncSim, exactScry = false): Action {
  if (es.enc.pending?.choice.choice === "scryPlace") return exactScry ? scryExact(es) : scryChoice(es);
  return handChoice(es);
}

/** Answers every pending choice with the policies above. */
export function resolvePending(es: EncSim, counter: SearchCounter): void {
  for (let guard = 0; es.enc.pending !== null && es.enc.outcome === null && guard < 64; guard++) {
    applyInPlace(es, pendingChoice(es));
    counter.steps++;
  }
}

// ---------------------------------------------------------------------------
// Spending at the leaf

export type SpendChoice = { readonly spend: readonly CardUid[]; readonly optionalFirst: boolean };

/**
 * The spend options worth scoring. With `all`, every legal (spend, optional
 * first) pair, as `legalActions` lists them. Otherwise one per signature: a
 * plain card is its symbols; a card whose spending does more than place them
 * (a Spent: text, Pocket, the window's front card under V34a) is itself; and
 * any cardSpent trigger or endOfTurnKeep static in force makes every card
 * itself.
 */
export function spendOptions(es: EncSim, all = false): SpendChoice[] {
  const sets = spendSets(es);
  const optional = es.game.rules.caseTrack.hasOpenOptional(es);
  const out: SpendChoice[] = [];
  const push = (spend: readonly CardUid[]) => {
    out.push({ spend, optionalFirst: false });
    if (optional) out.push({ spend, optionalFirst: true });
  };
  if (all) {
    for (const s of sets) push(s);
    return out;
  }
  const everyCard = activeTriggers(es).some((t) => t.trigger.on === "cardSpent") || staticsOf(es, "endOfTurnKeep").length > 0;
  const inHand = new Set(es.enc.piles.hand.map((h) => h.uid));
  const sig = new Map<CardUid, string>();
  const signatureOf = (uid: CardUid): string => {
    const known = sig.get(uid);
    if (known !== undefined) return known;
    const face = faceOf(es.game, es.run, uid);
    const tagged = everyCard || !inHand.has(uid) || face === null || face.spent !== undefined || face.keywords.includes("pocket");
    // A card with no symbols still counts as a spent card (the Floor, rule 29), so it never shares the empty spend's signature.
    const s = tagged ? `#${uid}` : `(${effectiveSymbols(es, uid).join("+")})`;
    sig.set(uid, s);
    return s;
  };
  const seen = new Set<string>();
  for (const s of sets) {
    const key = s.map(signatureOf).sort().join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    push(s);
  }
  return out;
}

/** The best end of the turn: its value, its spend, and the outcomeKey of where it leaves the encounter. */
export type Leaf = { readonly value: number; readonly spend: SpendChoice; readonly kind: string };

/** The best end of the turn from a player-phase sample: each spend option, then rule 21 and the enemy turn, valued. */
export function leafValue(game: Game, state: GameState, w: EvalWeights, counter: SearchCounter, all = false, ctx: LeafContext = NO_CONTEXT): Leaf {
  const es = simIn(game, state);
  let best: { value: number; spend: SpendChoice; sim: EncSim } | null = null;
  for (const option of spendOptions(es, all)) {
    const leaf = simOf(game, state);
    endTurnThroughEnemyTurn(leaf, option.spend, option.optionalFirst);
    counter.steps++;
    const v = evaluate(leaf, w, ctx);
    if (best === null || v > best.value + 1e-9) best = { value: v, spend: option, sim: leaf };
  }
  return { value: best!.value, spend: best!.spend, kind: outcomeKey(best!.sim) };
}

// ---------------------------------------------------------------------------
// The search

/** A plan: plays in order, then the spend that ends the turn. `chance` marks a plan cut at a chance node (its last play). */
export type Plan = {
  readonly plays: readonly Action[];
  readonly end: SpendChoice | null;
  readonly value: number;
  readonly chance: boolean;
  /** outcomeKey of where the plan leaves the encounter (after the enemy turn, or where a play ended it): plans with one key are one plan. */
  readonly kind: string;
};

export type SearchResult = {
  /** Every plan found, best first. */
  readonly plans: readonly Plan[];
  /** The best value of a plan distinct from the best one (another outcomeKey), or null when there is none. */
  readonly second: number | null;
  /** The value one-card-at-a-time greedy play reaches in the same tree (G1), for the trap class. */
  readonly greedy: number;
  /** Whether the node cap stopped the search before the beam ran out. */
  readonly capHit: boolean;
};

type Node = {
  readonly state: GameState;
  readonly plays: readonly Action[];
  readonly leaf: Leaf;
  bestChild: Node | null;
  bestChildValue: number;
};

function endPlan(node: Node): Plan {
  return { plays: node.plays, end: node.leaf.spend, value: node.leaf.value, chance: false, kind: node.leaf.kind };
}

/**
 * The value of a chance play: the mean over re-drawn samples of a small search
 * from the state it leads to, less `chanceShrink` standard errors of that mean.
 * A plan that draws is valued on a few samples and wins against plans valued
 * exactly whenever its samples come up lucky, so the search took draws for
 * more than they delivered (bots-leaf, 2026-12-03: 7.9 HP-equivalents a turn
 * at 3 samples, 3.7 at 8). Its kind is where it ends on every sample: one
 * outcomeKey if every sample ends the same way, else each sample's in turn, so
 * two chance plays that end the same way on every sample are one plan.
 */
function chanceValue(game: Game, parent: GameState, play: Action, params: T2Params, counter: SearchCounter, salt: number, ctx: LeafContext): { value: number; kind: string } {
  const n = Math.max(1, params.chanceSamples);
  const values: number[] = [];
  const kinds: string[] = [];
  for (let k = 0; k < n; k++) {
    const sample = determinize(game, parent, mix(salt, k + 1));
    const es = simIn(game, sample);
    applyInPlace(es, play);
    counter.steps++;
    resolvePending(es, counter);
    if (es.enc.outcome !== null) {
      values.push(evaluate(es, params.weights));
      kinds.push(outcomeKey(es));
      continue;
    }
    const sub = searchTurn(game, sample, { ...params, beam: params.chanceBeam, maxNodes: params.chanceNodes, chanceSamples: 0 }, counter, ctx);
    values.push(sub.plans[0]!.value);
    kinds.push(sub.plans[0]!.kind);
  }
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const spread = n < 2 ? 0 : Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1) / n);
  return { value: mean - params.chanceShrink * spread, kind: kinds.every((k) => k === kinds[0]) ? kinds[0]! : `chance|${kinds.join("~")}` };
}

// ---------------------------------------------------------------------------
// A Habit in play (bots-leaf, 2026-12-03). A one-turn leaf sees what a Habit
// does in the turn it is played and nothing after, so T2 never played most
// Habits. Its worth in play is what it does in a turn, tried by playing one,
// times the turns the case has left after this one (eval.ts caseTurnsLeft).

/** Plays the rest of the turn on `state` in place one play at a time (G1, the leaf as policy), then ends it through the enemy turn. */
function greedyTurn(game: Game, state: GameState, params: T2Params, counter: SearchCounter): void {
  const p: T2Params = { ...params, maxNodes: 1, chanceSamples: 0, habitSamples: 0 };
  const es = simIn(game, state);
  for (let guard = 0; guard < 24; guard++) {
    resolvePending(es, counter);
    if (es.enc.outcome !== null) return;
    const best = searchTurn(game, state, p, counter).plans[0]!;
    const first = best.plays[0];
    if (first === undefined) break;
    applyInPlace(es, first);
    counter.steps++;
  }
  if (es.enc.outcome !== null) return;
  const end = leafValue(game, state, params.weights, counter).spend;
  endTurnThroughEnemyTurn(es, end.spend, end.optionalFirst);
  counter.steps++;
}

/** The turns after this one a Habit works in: all of them, and the ones where symbols still count (a Defeat step is not one). */
export type HabitTurns = { readonly all: number; readonly symbols: number };

/**
 * What the Habit `uid` in hand is worth in play over `turns`: on
 * `habitSamples` re-drawn samples of the root, the turn ends here with
 * nothing played or spent and the Habit out of the deck; the next turn is
 * played by G1 from one draw twice, with the Habit in play and without it,
 * and the two leaves are compared. Their difference on the case's progress
 * (caseValue) counts over the turns symbols count for, and the rest over every
 * turn, except that a loss elsewhere that buys case progress (holding an
 * energy for Old Partner's Fill) is paid only on those turns too: on the
 * others a player does not pay it. A sample where either turn ends the fight
 * counts as nothing: a Habit has no turns left to work in.
 */
export function habitWorth(game: Game, root: GameState, uid: CardUid, turns: HabitTurns, params: T2Params, counter: SearchCounter): number {
  let total = 0;
  for (let k = 1; k <= params.habitSamples; k++) {
    const without = determinize(game, root, mix(root.run.seed, uid, k));
    const es = simIn(game, without);
    es.enc.piles.hand = es.enc.piles.hand.filter((h) => h.uid !== uid);
    es.enc.piles.exhausted.push(uid);
    endTurnThroughEnemyTurn(es, [], false);
    counter.steps++;
    if (es.enc.outcome !== null) continue;
    const withIt = cloneState(without);
    const wes = simIn(game, withIt);
    wes.enc.piles.exhausted = wes.enc.piles.exhausted.filter((u) => u !== uid);
    wes.enc.piles.habits.push(uid);
    const turn = (state: GameState, s: EncSim): void => {
      startPlayerTurn(s);
      counter.steps++;
      if (s.enc.outcome === null) greedyTurn(game, state, params, counter);
    };
    turn(withIt, wes);
    turn(without, es);
    if (wes.enc.outcome !== null || es.enc.outcome !== null) continue;
    const onCase = caseValue(wes, params.weights) - caseValue(es, params.weights);
    const rest = evaluate(wes, params.weights) - evaluate(es, params.weights) - onCase;
    const bought = onCase > 0 && rest < 0;
    total += (bought ? onCase + rest : onCase) * turns.symbols + (bought ? 0 : rest) * turns.all;
  }
  return params.habitSamples <= 0 ? 0 : total / params.habitSamples;
}

/**
 * The root's LeafContext: each Habit in hand at its worth in play over the
 * turns the case has left after this one (eval.ts caseTurnsLeft), with this
 * turn's symbol work taken off the turns symbols count for.
 */
export function rootContext(game: Game, root: GameState, params: T2Params, counter: SearchCounter): LeafContext {
  const es = simIn(game, root);
  // Each wave's turn as the root shows it (rule 178): a coin the leaves' enemy turns toss is read at even odds.
  const dues = es.enc.waves.map((w) => w.due);
  if (params.habitSamples <= 0) return { ...NO_CONTEXT, dues };
  const habits = es.enc.piles.hand.filter((h) => defOf(game, es.run, h.uid).type === "habit");
  if (habits.length === 0) return { ...NO_CONTEXT, dues };
  const left = caseTurnsLeft(es, paceOf(es, params.weights));
  const all = Math.max(0, left.turns - 1);
  const symbolsNow = openSteps(es.enc.progress).some((s) => s.def.goals.some((g) => g.goal === "symbols"));
  const turns: HabitTurns = { all, symbols: Math.min(all, Math.max(0, left.symbolTurns - (symbolsNow ? 1 : 0))) };
  const values = new Map<CardUid, number>();
  for (const h of habits) values.set(h.uid, all <= 0 ? 0 : habitWorth(game, root, h.uid, turns, params, counter));
  return { habits: values, dues };
}

/**
 * Whether a kill this turn can end the encounter: every step still unfilled is in the open beat and has a Defeat way
 * (rule 35), or an ordinary case has no wave left to come, so clearing the room passes it (rule 181).
 */
function killCanWin(es: EncSim): boolean {
  const enc = es.enc;
  if (enc.enemies.length === 0) return false;
  const open = openBeatIndex(enc.progress.beats);
  const left = enc.progress.beats.flatMap((b, i) => b.steps.filter((s) => !s.filled).map((s) => ({ s, i })));
  if (left.length > 0 && left.every(({ s, i }) => i === open && s.def.goals.some((g) => g.goal === "defeat"))) return true;
  return enc.tier === "normal" && enc.waves.every((w) => w.came > 0);
}

/**
 * A line of plays that wins the encounter this turn, found depth first over the plays that meet no hidden information,
 * or null. The beam keeps a depth's best leaves, so a winning line that needs a set-up play whose own leaf looks poor
 * (an energy card before the blow, an Exposed before the second hit) can fall out of it; no competent player misses a
 * kill that closes the case (tune-midcheck, 2026-12-06: Big Sal at 18 HP, Rough Up, Shot of Rye and Jab in hand, T2 at
 * beam 10 put the Rough Up on a Goon and died four turns later). Bounded by `cap` expansions.
 */
function closingLine(game: Game, root: GameState, cap: number, counter: SearchCounter): { plays: Action[]; state: GameState } | null {
  if (!killCanWin(simIn(game, root))) return null;
  const seen = new Set<string>();
  let expanded = 0;
  const dfs = (state: GameState, plays: Action[]): { plays: Action[]; state: GameState } | null => {
    if (expanded >= cap) return null;
    expanded++;
    const es = simIn(game, state);
    for (const play of playActionsOf(es)) {
      const child = cloneState(state);
      const ces = simIn(game, child);
      const mark = chanceMark(ces);
      applyInPlace(ces, play);
      counter.steps++;
      if (metChance(mark, ces)) continue;
      resolvePending(ces, counter);
      if (ces.enc.outcome === "victory") return { plays: [...plays, play], state: child };
      if (ces.enc.outcome !== null) continue;
      const key = nodeKey(ces);
      if (seen.has(key)) continue;
      seen.add(key);
      const found = dfs(child, [...plays, play]);
      if (found !== null) return found;
    }
    return null;
  };
  return dfs(root, []);
}

/**
 * Searches the turn from a player-phase sample with no choice pending.
 * `chanceSamples: 0` treats chance plays like any other (the continuation
 * searches use it, so they never recurse). `ctx` is the root's LeafContext,
 * which a continuation search inherits; a root search builds its own.
 */
export function searchTurn(game: Game, root: GameState, params: T2Params, counter: SearchCounter, ctx?: LeafContext): SearchResult {
  const w = params.weights;
  const leafCtx = ctx ?? rootContext(game, root, params, counter);
  const seen = new Set<string>();
  const rootEs = simIn(game, root);
  seen.add(nodeKey(rootEs));
  const rootNode: Node = { state: root, plays: [], leaf: leafValue(game, root, w, counter, params.fullSpends === true, leafCtx), bestChild: null, bestChildValue: -Infinity };
  const plans: Plan[] = [endPlan(rootNode)];
  let level: Node[] = [rootNode];
  let expanded = 0;
  let capHit = false;
  let won = false;
  const salt = mix(root.run.seed, rootEs.enc.turn, rootEs.enc.piles.hand.length);
  while (level.length > 0) {
    const next: Node[] = [];
    for (const node of level) {
      if (expanded >= params.maxNodes) {
        capHit = true;
        break;
      }
      expanded++;
      const es = simIn(game, node.state);
      for (const play of playActionsOf(es)) {
        const child = cloneState(node.state);
        const ces = simIn(game, child);
        const mark = chanceMark(ces);
        applyInPlace(ces, play);
        counter.steps++;
        resolvePending(ces, counter);
        const plays = [...node.plays, play];
        let value: number;
        if (ces.enc.outcome !== null) {
          if (ces.enc.outcome === "victory") won = true;
          value = evaluate(ces, w);
          plans.push({ plays, end: null, value, chance: false, kind: outcomeKey(ces) });
        } else if (params.chanceSamples > 0 && metChance(mark, ces)) {
          const c = chanceValue(game, node.state, play, params, counter, mix(salt, plays.length, plans.length), leafCtx);
          value = c.value;
          plans.push({ plays, end: null, value, chance: true, kind: c.kind });
        } else {
          const key = nodeKey(ces);
          if (seen.has(key)) continue;
          seen.add(key);
          const leaf = leafValue(game, child, w, counter, params.fullSpends === true, leafCtx);
          const childNode: Node = { state: child, plays, leaf, bestChild: null, bestChildValue: -Infinity };
          plans.push(endPlan(childNode));
          next.push(childNode);
          value = leaf.value;
          if (value > node.bestChildValue) {
            node.bestChildValue = value;
            node.bestChild = childNode;
          }
          continue;
        }
        if (value > node.bestChildValue) {
          node.bestChildValue = value;
          node.bestChild = null;
        }
      }
      if (capHit) break;
    }
    next.sort((a, b) => b.leaf.value - a.leaf.value);
    level = next.slice(0, params.beam);
  }
  // G1 in this tree: take the best next play while it beats stopping here.
  let g: Node = rootNode;
  let greedy = rootNode.leaf.value;
  for (;;) {
    if (g.bestChildValue <= greedy) break;
    greedy = g.bestChildValue;
    if (g.bestChild === null) break;
    g = g.bestChild;
  }
  // G1 (maxNodes 1) stays one play at a time.
  if (!won && params.maxNodes > 1) {
    const line = closingLine(game, root, params.maxNodes * 4, counter);
    if (line !== null) plans.push({ plays: line.plays, end: null, value: evaluate(simIn(game, line.state), w), chance: false, kind: outcomeKey(simIn(game, line.state)) });
  }
  plans.sort((a, b) => b.value - a.value);
  const best = plans[0]!.kind;
  const other = plans.find((p) => p.kind !== best);
  return { plans, second: other === undefined ? null : other.value, greedy, capHit };
}
