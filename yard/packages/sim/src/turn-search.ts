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
// tree does not expand it. T2 plays a plan until it reaches such a node or
// the real state stops matching, and then searches again.
//
// Scry placement is never in the tree: each revealed card goes where the
// window-value term (eval.ts windowValue) is highest, one card at a time.

import type { Action, CardUid, EncSim, Game, GameState } from "@yard/core";
import { activeTriggers, cloneState, effectiveSymbols, endTurnThroughEnemyTurn, faceOf, handChoiceOptions, playActionsOf, scryOptions, spendSets, staticsOf } from "@yard/core";
import type { EvalWeights } from "./eval.ts";
import { EVAL_WEIGHTS, evaluate, handCardValue, windowValue } from "./eval.ts";
import { applyInPlace, chanceMark, determinize, metChance, mix, nodeKey, simIn, simOf } from "./model.ts";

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
};

export const T2_DEFAULTS: T2Params = { beam: 10, maxNodes: 120, chanceSamples: 3, chanceBeam: 3, chanceNodes: 12, weights: EVAL_WEIGHTS };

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

/** Rule 86, greedy insertion: the place for the revealed card that gives the best window. */
export function scryChoice(es: EncSim): Action {
  const pending = es.enc.pending;
  if (pending === null || pending.choice.choice !== "scryPlace") throw new Error("scryChoice: no scry pending");
  const card = pending.choice.card;
  const win = es.enc.piles.window;
  const avg = unseenAverage(es);
  const draw = es.game.content.tuning.draw;
  // Cards after the window are unseen; value the gap up to a hand with the average card.
  const pad = (n: number) => Math.max(0, draw - n) * avg;
  let best: { at: number | "discard"; v: number } | null = null;
  for (const at of scryOptions(es.enc)) {
    const w = at === "discard" ? win : [...win.slice(0, at), card, ...win.slice(at)];
    const v = windowValue(es, w) + pad(w.length);
    if (best === null || v > best.v + 1e-9) best = { at, v };
  }
  return { t: "scryPlace", at: best!.at };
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

export function pendingChoice(es: EncSim): Action {
  return es.enc.pending?.choice.choice === "scryPlace" ? scryChoice(es) : handChoice(es);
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

export type Leaf = { readonly value: number; readonly spend: SpendChoice };

/** The best end of the turn from a player-phase sample: each spend option, then rule 21 and the enemy turn, valued. */
export function leafValue(game: Game, state: GameState, w: EvalWeights, counter: SearchCounter, all = false): Leaf {
  const es = simIn(game, state);
  let best: Leaf | null = null;
  for (const option of spendOptions(es, all)) {
    const leaf = simOf(game, state);
    endTurnThroughEnemyTurn(leaf, option.spend, option.optionalFirst);
    counter.steps++;
    const v = evaluate(leaf, w);
    if (best === null || v > best.value + 1e-9) best = { value: v, spend: option };
  }
  return best!;
}

// ---------------------------------------------------------------------------
// The search

/** A plan: plays in order, then the spend that ends the turn. `chance` marks a plan cut at a chance node (its last play). */
export type Plan = {
  readonly plays: readonly Action[];
  readonly end: SpendChoice | null;
  readonly value: number;
  readonly chance: boolean;
  /** nodeKey of the sample after each play, so a caller can tell when reality stops matching. */
  readonly keys: readonly string[];
};

export type SearchResult = {
  /** Every plan found, best first. */
  readonly plans: readonly Plan[];
  /** The value one-card-at-a-time greedy play reaches in the same tree (G1), for the trap class. */
  readonly greedy: number;
  /** Whether the node cap stopped the search before the beam ran out. */
  readonly capHit: boolean;
};

type Node = {
  readonly state: GameState;
  readonly plays: readonly Action[];
  readonly keys: readonly string[];
  readonly leaf: Leaf;
  bestChild: Node | null;
  bestChildValue: number;
};

function endPlan(node: Node): Plan {
  return { plays: node.plays, end: node.leaf.spend, value: node.leaf.value, chance: false, keys: node.keys };
}

/** The value of a chance play: the mean over re-drawn samples of a small search from the state it leads to. */
function chanceValue(game: Game, parent: GameState, play: Action, params: T2Params, counter: SearchCounter, salt: number): number {
  const n = Math.max(1, params.chanceSamples);
  let total = 0;
  for (let k = 0; k < n; k++) {
    const sample = determinize(game, parent, mix(salt, k + 1));
    const es = simIn(game, sample);
    applyInPlace(es, play);
    counter.steps++;
    resolvePending(es, counter);
    if (es.enc.outcome !== null) {
      total += evaluate(es, params.weights);
      continue;
    }
    const sub = searchTurn(game, sample, { ...params, beam: params.chanceBeam, maxNodes: params.chanceNodes, chanceSamples: 0 }, counter);
    total += sub.plans[0]!.value;
  }
  return total / n;
}

/**
 * Searches the turn from a player-phase sample with no choice pending.
 * `chanceSamples: 0` treats chance plays like any other (the continuation
 * searches use it, so they never recurse).
 */
export function searchTurn(game: Game, root: GameState, params: T2Params, counter: SearchCounter): SearchResult {
  const w = params.weights;
  const seen = new Set<string>();
  const rootEs = simIn(game, root);
  seen.add(nodeKey(rootEs));
  const rootNode: Node = { state: root, plays: [], keys: [], leaf: leafValue(game, root, w, counter), bestChild: null, bestChildValue: -Infinity };
  const plans: Plan[] = [endPlan(rootNode)];
  let level: Node[] = [rootNode];
  let expanded = 0;
  let capHit = false;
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
          value = evaluate(ces, w);
          plans.push({ plays, end: null, value, chance: false, keys: [...node.keys, nodeKey(ces)] });
        } else if (params.chanceSamples > 0 && metChance(mark, ces)) {
          value = chanceValue(game, node.state, play, params, counter, mix(salt, plays.length, plans.length));
          plans.push({ plays, end: null, value, chance: true, keys: [...node.keys, nodeKey(ces)] });
        } else {
          const key = nodeKey(ces);
          if (seen.has(key)) continue;
          seen.add(key);
          const leaf = leafValue(game, child, w, counter);
          const childNode: Node = { state: child, plays, keys: [...node.keys, key], leaf, bestChild: null, bestChildValue: -Infinity };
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
  plans.sort((a, b) => b.value - a.value);
  return { plans, greedy, capHit };
}
