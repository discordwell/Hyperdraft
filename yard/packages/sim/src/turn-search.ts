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
// A scry's answer is never in the tree: the window is arranged where the
// window-value term (eval.ts windowValue) is highest (scryChoice).

import type { Action, CardUid, EncSim, EndTurnPayloads, Game, GameState } from "@yard/core";
import { cardOf, cloneState, defOf, endTurnThroughEnemyTurn, handChoiceOptions, leavesUnplayed, mechChoicePick, mechHabitWorth, mechListPick, mechStepPick, mechTurnsLeft, openBeatIndex, openSteps, payloadsOf, scryShown, startPlayerTurn, staysAtZero } from "@yard/core";
import { clocked } from "./clock.ts";
import type { EvalWeights, LeafContext } from "./eval.ts";
import { healthLeft } from "./health-left.ts";
import { EVAL_WEIGHTS, NO_CONTEXT, caseTurnsLeft, caseValue, evaluate, handCardValue, neededSymbols, paceOf, windowReader } from "./eval.ts";
import { applyInPlace, chanceMark, determinize, metChance, mix, nodeKey, simIn, simOf, outcomeKey } from "./model.ts";
import { canMake, listsMoves, sameMove, turnMoves } from "./moves.ts";
import type { Ahead } from "./next-turn.ts";
import { quickTake, searchWide } from "./wide-search.ts";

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
  /** Answer a scry by trying every answer at the bot's own decision (Fork 10's alternative, scryExact); searches still use scryChoice. */
  readonly exactScry?: boolean;
  /**
   * Where the defining module grows its rows: the kill probe (the rows grown again ranked by the foes' health left) and
   * the loss plateau's ranking (a losing row by how far it falls short), HT-a item 1; and in every game, a leaf that
   * loses valued by how far it falls short, so the turn's tree does not tie every losing line with ending the turn
   * (HX-b, ask beast T5-end-turn-full-hand). Off when absent, so a game's own players and its tests that plant an older
   * search play as they did; the harness's measuring rungs set it.
   */
  readonly probes?: boolean;
  /**
   * Standard errors taken off a chance play's mean (chanceValue); 0 values it at the mean. 1 (bots-leaf, 2026-12-03):
   * sim:ab on T2 with Exposed at 0.5, act damage over dev[0..500) -0.35 [-1.08, +0.38] (2: -0.50 [-1.36, +0.36]),
   * confirm[0..400) -0.74 [-1.46, -0.02].
   */
  readonly chanceShrink: number;
  /** Re-drawn samples on which a Habit in hand is tried for a turn to value it in play (habitWorth); 0 gives a Habit in play no value. */
  readonly habitSamples: number;
  /**
   * A depth's beam keeps one node of each outcome (outcomeKey: the same cards played in another order, or the other copy
   * of an equal card, is one outcome), so its width is spent on lines that differ (ask beast T5-search-order: on every
   * turn a search five times as wide beat the reference by more than 1 HP, the reference's beam at depth 2 held 10
   * nodes of 1 to 4 outcomes, and the wide line's first two plays ranked 11th to 38th). Off when absent, so a game's own
   * players and the first game's records play as they did; the harness's measuring rungs set it.
   */
  readonly distinct?: boolean;
  /**
   * Look once more for a turn that wins the fight (`winningTurn`) where the best line found leaves the foes this share of their health
   * or less. A strong player asks it first, and the beam missed such turns (Mothlight, act 2: 227 health between two foes, found by a
   * language model and by a beam of 200, not by one of 40; 2026-12-25). Seldom: with the decks the strongest test player had in acts 2 and 3
   * of Mothlight it changed 5 fights of 173 and no health on the mean (0.0 give or take 0.2). Absent: not asked.
   */
  readonly finish?: number;
  /**
   * Engine steps (`SearchCounter.steps`: plays, choices and ends of turn) one decision's search may make; past them it
   * expands no node and grows no payload and returns its best plan so far (harness unit ID, item 4; LIMITS
   * `search.decision-steps`). A bound in work, never in wall time, so a measure reads the same on any machine and under
   * any load. Absent: unbounded, so a game's own players and the first game's records play as they did; the harness's
   * measuring rungs set it. Last-train's measure stood at its gate (late note LN394) on 37 decisions of one chunk: the
   * worst took 624 s, every leaf growing its end-of-turn payloads round after round.
   */
  readonly maxSteps?: number;
  /**
   * The player's best few lines played one turn on before one is chosen (next-turn.ts). Read by the player at its own
   * decisions (bots.ts), never inside a search. Absent: the search's best line is played.
   */
  readonly ahead?: Ahead | undefined;
};

export const T2_DEFAULTS: T2Params = { beam: 10, maxNodes: 120, chanceSamples: 3, chanceBeam: 3, chanceNodes: 12, weights: EVAL_WEIGHTS, chanceShrink: 1, habitSamples: 3 };

/** Engine calls a search made: plays and choices applied, and ends of turn run; `cap`, the most one decision may make (T2Params.maxSteps). */
export type SearchCounter = { steps: number; readonly cap?: number };

/** A decision's counter, bounded by the search's `maxSteps` where it states one. */
export const decisionCounter = (p: Pick<T2Params, "maxSteps">): SearchCounter => (p.maxSteps === undefined ? { steps: 0 } : { steps: 0, cap: p.maxSteps });

/** Whether a decision's search has made the steps it may. */
export const spent = (c: SearchCounter): boolean => c.cap !== undefined && c.steps >= c.cap;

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
  // The steps' needs once for the pile, not once a card (Her Mark 5: 2% of the trace gate's slowest items).
  const need = neededSymbols(es);
  let v = 0;
  for (const uid of unseen) v += handCardValue(es, uid, need);
  return v / unseen.length;
}

/**
 * The window value of answering the pending scry with `window`: windowValue
 * of it, with the gap up to a full hand valued at the unseen pile's average
 * card, as cards after the window are unseen.
 */
export function scryObjective(es: EncSim, window: readonly CardUid[], unseen = unseenAverage(es), read = windowReader(es)): number {
  return read(window) + Math.max(0, es.game.content.tuning.draw - window.length) * unseen;
}

/** `card` at its best place in `window` (the earliest wins a tie), or left out (discarded) when leaving it out is better than every place. */
function bestPlace(es: EncSim, window: readonly CardUid[], card: CardUid, unseen: number, read: ReturnType<typeof windowReader>): CardUid[] {
  let best: { w: CardUid[]; v: number } | null = null;
  for (let i = 0; i <= window.length; i++) {
    const w = [...window.slice(0, i), card, ...window.slice(i)];
    const v = scryObjective(es, w, unseen, read);
    if (best === null || v > best.v + 1e-9) best = { w, v };
  }
  return best !== null && best.v + 1e-9 >= scryObjective(es, window, unseen, read) ? best.w : [...window];
}

/**
 * Rules 86-87, the bot's answer to a scry, which shows every card at once: the
 * window kept as it is with each revealed card put at its best place or left
 * out in the order revealed (what placing one card at a time chose), then
 * improved while moving any one shown card (to another place, out, or back
 * in) raises the window objective. So it never answers worse, by that
 * objective, than placing one at a time, and it discards a card of the old
 * window when a new one is better.
 */
export function scryChoice(es: EncSim): Action {
  const shown = scryShown(es.enc);
  if (shown.length === 0) throw new Error("scryChoice: no scry pending");
  let w = [...es.enc.piles.window];
  // The unseen pile does not change while the window is chosen: its average is read once.
  const unseen = unseenAverage(es);
  const read = windowReader(es);
  for (const card of shown.slice(w.length)) w = bestPlace(es, w, card, unseen, read);
  let v = scryObjective(es, w, unseen, read);
  for (let pass = 0; pass < 2 * shown.length; pass++) {
    let moved = false;
    for (const card of shown) {
      const next = bestPlace(es, w.filter((u) => u !== card), card, unseen, read);
      const nv = scryObjective(es, next, unseen, read);
      if (nv > v + 1e-9) {
        w = next;
        v = nv;
        moved = true;
      }
    }
    if (!moved) break;
  }
  return { t: "scryPlace", window: w };
}

/** Answers past which scryExact falls back to scryChoice: every order of every subset of 7 cards is 13,700. */
export const SCRY_EXACT_LIMIT = 7;

/** Every answer to the pending scry (each order of each subset of the cards it shows), or null past SCRY_EXACT_LIMIT cards. */
export function scryAnswers(es: EncSim): CardUid[][] | null {
  const shown = scryShown(es.enc);
  if (shown.length === 0 || shown.length > SCRY_EXACT_LIMIT) return null;
  const out: CardUid[][] = [];
  const grow = (w: CardUid[], left: CardUid[]): void => {
    out.push(w);
    left.forEach((c, i) => grow([...w, c], [...left.slice(0, i), ...left.slice(i + 1)]));
  };
  grow([], shown);
  return out;
}

/** Rules 86-87 by trying every answer (Fork 10's alternative), or scryChoice when the scry shows more than SCRY_EXACT_LIMIT cards. */
export function scryExact(es: EncSim): Action {
  const all = scryAnswers(es);
  if (all === null) return scryChoice(es);
  let best: { w: CardUid[]; v: number } | null = null;
  const unseen = unseenAverage(es);
  const read = windowReader(es);
  for (const w of all) {
    const v = scryObjective(es, w, unseen, read);
    if (best === null || v > best.v + 1e-9) best = { w, v };
  }
  return { t: "scryPlace", window: best!.w };
}

/** V12 and V13, one card at a time: put the best card on top; Exhaust Junk, then cards worth less than nothing. A module's choice is answered as the module says. */
export function handChoice(es: EncSim): Action {
  const pending = es.enc.pending;
  if (pending === null || pending.choice.choice === "scryPlace") throw new Error("handChoice: no hand choice pending");
  if (pending.choice.choice === "fromList") {
    const card = mechListPick(es, pending.choice);
    if (card === null && leavesUnplayed(es.enc)) throw new Error(`${pending.choice.by.id} opens a list for ${pending.choice.by.ev} and picks nothing of it: its card should not be playable`);
    return card === null ? { t: "doneChoosing" } : { t: "chooseCard", card };
  }
  if (pending.choice.choice === "exhaustFromHand" && pending.choice.by !== undefined) {
    if (pending.choice.steps !== undefined) {
      const step = mechStepPick(es, pending.choice.by);
      return step === null ? { t: "doneChoosing" } : { t: "chooseStep", step };
    }
    const { marked, remaining } = pending.choice, card = (marked?.length ?? 0) >= remaining ? null : mechChoicePick(es, pending.choice.by);
    return card === null ? { t: "doneChoosing" } : { t: "chooseCard", card };
  }
  const options = handChoiceOptions(es);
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

/** The answer to a pending choice; `exactScry` answers a scry by trying every answer (scryExact) instead of scryChoice. */
export function pendingChoice(es: EncSim, exactScry = false, counter: SearchCounter = { steps: 0 }): Action {
  if (takesOne(es)) return listsMoves(es.game) ? quickTake(es, counter) : takeChoice(es, TAKE_QUICK, { steps: 0 }).action;
  if (es.enc.pending?.choice.choice === "scryPlace") return exactScry ? scryExact(es) : scryChoice(es);
  return handChoice(es);
}

/** Whether the pending scry takes one card into the hand (core Choice `take`; Pelagic's draw `pick`, 2026-12-21). */
export const takesOne = (es: EncSim): boolean => es.enc.pending?.choice.choice === "scryPlace" && es.enc.pending.choice.take === 1;

/** The search a take-one answer is read with where no searching bot answers it itself (inside a search, a rollout, C3): G1's. */
const TAKE_QUICK: T2Params = { ...T2_DEFAULTS, maxNodes: 1, beam: 1, chanceSamples: 0, chanceBeam: 1, chanceNodes: 1 };

/**
 * A scry that takes one card into the hand (core Choice `take`): each card shown is taken in a copy and the turn after
 * it searched with `params`; the card whose best plan is worth most is taken, the first shown of equals. The window
 * objective of the other scries prices a card by its face, which says nothing of a game whose faces are its module's
 * (Pelagic's are one operation each), so a card is priced by the turn it makes. Returns the answer, and the copy and
 * the search of the card taken, so a bot can play the plan it found, and each card's value in the order shown.
 */
export function takeChoice(es: EncSim, params: T2Params, counter: SearchCounter): { readonly action: Action; readonly state: GameState; readonly result: SearchResult | null; readonly values: readonly number[] } {
  let best: { readonly action: Action; readonly state: GameState; readonly result: SearchResult | null; readonly value: number } | null = null;
  const values: number[] = [];
  const shown = scryShown(es.enc);
  // A search over a module's own moves spends all it may (wide-search.ts), so each card has an equal share of the steps.
  const share = listsMoves(es.game) && counter.cap !== undefined ? Math.max(1, Math.floor((counter.cap - counter.steps) / shown.length)) : null;
  for (const card of shown) {
    const action: Action = { t: "scryPlace", window: [card] };
    const child = simOf(es.game, es.state);
    applyInPlace(child, action);
    counter.steps++;
    resolvePending(child, counter);
    const own: SearchCounter = share === null ? counter : { steps: 0, cap: share };
    const result = child.enc.outcome === null && child.enc.pending === null ? searchTurn(es.game, child.state, params, own) : null;
    if (own !== counter) counter.steps += own.steps;
    const value = result === null ? evaluate(child, params.weights, NO_CONTEXT) : result.plans[0]!.value;
    values.push(value);
    if (best === null || value > best.value + 1e-9) best = { action, state: child.state, result, value };
  }
  if (best === null) throw new Error("takeChoice: no scry is pending");
  return { ...best, values };
}

/** Answers every pending choice with the policies above. */
export function resolvePending(es: EncSim, counter: SearchCounter): void {
  for (let guard = 0; es.enc.pending !== null && es.enc.outcome === null && guard < 64; guard++) {
    applyInPlace(es, pendingChoice(es, false, counter));
    counter.steps++;
  }
}

// ---------------------------------------------------------------------------
// The end of the turn at the leaf

/** The best end of the turn: its value, its payload (core mechanic.ts), and the outcomeKey of where it leaves the encounter. */
export type Leaf = { readonly value: number; readonly payload: string; readonly kind: string; /** What it leaves of the foes, as `LeafRead`; 0 where it wins. */ readonly foes: number };

/**
 * The best end of the turn from a player-phase sample (ask T3-contract 2): each payload the defining module offers
 * (its `search.seeds`; the first game's are its spend options, one per signature, or every legal spend with `all`),
 * then the turn's end and the enemy turn, valued. A module with `search.grow` has its payloads built up under the beam:
 * the best `beam` of each round are grown, until none grows; the best of all wins, the first of equals.
 */
export function leafValue(game: Game, state: GameState, w: EvalWeights, counter: SearchCounter, all = false, ctx: LeafContext = NO_CONTEXT, beam = T2_DEFAULTS.beam, probes = false): Leaf {
  const es = simIn(game, state);
  // What the search reads of each payload's leaf, kept in place of the leaf: the fight state after the enemy turn, kept
  // for every payload scored, filled the heap where a course had grown wide and a hand large (2026-12-12, the A3 r1
  // fixer: the second game's turn search held about 27,000 leaves at fifteen blocks and fifteen cards, and its worker
  // ran out of memory on Regular dev seed 1002159). The best payload's leaf is played again for its outcome's key.
  const scored = new Map<string, LeafRead>();
  const value = new Map<string, number>();
  // The leaf of the best row so far by rank, kept for its outcome's key (the first of equals, as growUnderBeam keeps).
  let lastSim: EncSim | null = null;
  let top: { readonly rank: number; readonly payload: string; readonly sim: EncSim | null } | null = null;
  const leafOf = (payload: string): LeafRead => {
    let leaf = scored.get(payload);
    lastSim = null;
    if (leaf === undefined) {
      const sim = simOf(game, state);
      endTurnThroughEnemyTurn(sim, payload);
      counter.steps++;
      leaf = { outcome: sim.enc.outcome, hp: sim.run.hp, foes: sim.enc.enemies.reduce((a, e) => a + w.enemyHp * (healthLeft(sim.enc.progress, e) + 0.5 * e.block) + w.enemyAlive, 0) };
      scored.set(payload, leaf);
      value.set(payload, evaluate(sim, w, ctx));
      lastSim = sim;
    }
    return leaf;
  };
  const search = payloadsOf(game).search;
  // The loss plateau (HT-a item 1): a row is grown a card at a time, and where every short row loses (health clamped at
  // 0) every one of them ties with laying nothing, so the beam kept the first ties and never reached the row that lives
  // (on the second game the five worst turns a search five times as wide beat at a beam of 60: "Work, laying no card"
  // against a row that lives, 1,241 to 1,292 HP). Where the module grows its rows, a losing row ranks by how far it
  // falls short: the same end of the turn with the health it would have needed, read off the leaf, a deeper loss lower.
  const short = (payload: string): number => {
    const deep = cloneState(state, game);
    deep.run.hp += SHORT_BUFFER;
    deep.run.maxHp += SHORT_BUFFER;
    const leaf = simOf(game, deep);
    endTurnThroughEnemyTurn(leaf, payload);
    counter.steps++;
    return Math.max(0, SHORT_BUFFER - leaf.run.hp);
  };
  const rank = (payload: string): number => {
    const leaf = leafOf(payload);
    const sim = lastSim;
    const v = value.get(payload)!;
    const r = probes && search.grow !== undefined && leaf.outcome !== "victory" && (leaf.outcome === "loss" || leaf.hp <= 0) ? v - short(payload) : v;
    if (top === null || r > top.rank + 1e-9) top = { rank: r, payload, sim };
    return r;
  };
  /** The leaf of `payload`: the one kept for the best by rank, else played again (the kill probe's pick, now and then). */
  const leafSim = (payload: string): EncSim => {
    const kept: { readonly payload: string; readonly sim: EncSim | null } | null = top;
    if (kept !== null && kept.payload === payload && kept.sim !== null) return kept.sim;
    const sim = simOf(game, state);
    endTurnThroughEnemyTurn(sim, payload);
    return sim;
  };
  const stop = (): boolean => spent(counter);
  const ranked = growUnderBeam(es, search, all, beam, rank, undefined, stop);
  // A turn that cannot end yet (Pelagic's stones wait for their colours): worth less than anything that goes on.
  if (ranked === null) return { value: 10 * w.loss, payload: payloadsOf(game).none(es), kind: "unended", foes: Infinity };
  let best: ScoredPayload = { value: value.get(ranked.payload)!, payload: ranked.payload };
  // The kill probe (HT-a item 1): a row that ends the fight pays only once it is whole, and its first cards rank below a
  // guard's on the leaf, so the beam dropped it (on the second game, the largest turns a search five times as wide found
  // were such rows: 9.2% of turns beaten at a beam of 10, 5.6% with the probe). The same growth again at the same beam,
  // ranked by what the row leaves of the foes, a felled room first; its rows are judged by the leaf as every row is.
  if (probes && search.grow !== undefined) {
    growUnderBeam(es, search, all, beam, (payload) => {
      const leaf = leafOf(payload);
      const v = value.get(payload)!;
      if (v > best.value + 1e-9) best = { value: v, payload };
      if (leaf.outcome === "victory") return Number.MAX_VALUE;
      // A row that loses is ranked by the foes as any other: the first cards of a row that fells the foe before its blow
      // lose like every short row (the cheaper census player's worst turns, +1,237 to +1,293 HP, were such rows).
      return -leaf.foes;
    }, undefined, stop);
  }
  // The loss plateau in the turn's tree (harness unit HX-b; ask beast T5-end-turn-full-hand): every leaf that loses
  // valued the same (health clamped at 0), so a turn whose every line short of the whole one loses tied each of them
  // with ending the turn, the beam kept the first ties, and the plan that won the tie was the first found, ending the
  // turn: on the third game a full hand was left unplayed where four cards lived. With the probes a losing leaf is
  // valued by the health it would have needed, so a line nearer living ranks above one further, and every line that
  // lives above both.
  const leafLoses = (leaf: LeafRead): boolean => leaf.outcome !== "victory" && (leaf.outcome === "loss" || leaf.hp <= 0);
  const shortBy = probes && leafLoses(scored.get(best.payload)!) ? short(best.payload) : 0;
  const at = scored.get(best.payload)!;
  return { value: best.value - shortBy, payload: best.payload, kind: outcomeKey(leafSim(best.payload)), foes: at.outcome === "victory" ? 0 : at.foes };
}

/**
 * The `k` best ends of the turn from a player-phase sample, best first: the payload search the leaf runs (at `beam`),
 * each payload valued at the leaf one enemy turn on. C3 takes them as its candidates where a turn is one end and no play
 * (encounter-search.ts): there the turn search returns one plan, so C3 had one candidate and played as T2. `size`: how
 * often the end was grown to reach it, 0 for one the module offers as it is.
 */
export function topPayloads(game: Game, state: GameState, w: EvalWeights, counter: SearchCounter, k: number, beam = T2_DEFAULTS.beam): (ScoredPayload & { readonly size: number })[] {
  const es = simIn(game, state);
  const scored = new Map<string, ScoredPayload & { readonly size: number }>();
  const { search } = payloadsOf(game);
  let size = 0;
  const { grow } = search;
  const sized = grow === undefined ? search : { ...search, grow: (at: EncSim, payload: string) => { size = (scored.get(payload)?.size ?? 0) + 1; return grow(at, payload); } };
  growUnderBeam(es, sized, false, beam, (payload) => {
    const known = scored.get(payload);
    if (known !== undefined) return known.value;
    const sim = simOf(game, state);
    endTurnThroughEnemyTurn(sim, payload);
    counter.steps++;
    const v = evaluate(sim, w, NO_CONTEXT);
    scored.set(payload, { payload, value: v, size });
    return v;
  }, undefined, () => spent(counter));
  return [...scored.values()].sort((a, b) => b.value - a.value).slice(0, k);
}

/** What the payload search reads of a payload's leaf (`leafValue`): its outcome, Wren's health, and the foes as the kill probe ranks them. */
type LeafRead = { readonly outcome: EncSim["enc"]["outcome"]; readonly hp: number; readonly foes: number };

/** Health a losing row is played again with, to read how far it falls short (leafValue's loss plateau). */
const SHORT_BUFFER = 100_000;

/** A payload and its value at the leaf. */
export type ScoredPayload = { readonly value: number; readonly payload: string };

/**
 * The most payloads one growth scores before it stops with the best found (2026-12-12, the A3 r1 fixer). A module that
 * grows by swapping two cards as well as by adding one (the second game's course) grows rows of one length again and
 * again, so at fifteen cards on fifteen blocks the growth walked their orders until its set of payloads seen passed the
 * engine's largest set (Regular dev seed 1002159). At ten blocks one growth scores about 40,000.
 */
export const GROW_MOST = 200_000;

/**
 * The payload search the leaf runs (ask T3-contract 2), with the leaf given as `score`: every seed is scored; with
 * `grow`, the best `beam` of each round are grown and the new payloads scored, until none grows. The best of all, the
 * first of equals, or null when the module offered none. `found` stops the search at the first payload it accepts.
 * The growth contract's check (grow-order.ts) runs this same search on a planted leaf.
 */
export function growUnderBeam(es: EncSim, search: EndTurnPayloads["search"], all: boolean, beam: number, score: (payload: string) => number, found?: (s: ScoredPayload) => boolean, stop?: () => boolean): ScoredPayload | null {
  let best: ScoredPayload | null = null;
  let done = false;
  let scored = 0;
  const scoreOne = (payload: string): ScoredPayload => {
    const r: ScoredPayload = { value: score(payload), payload };
    if (best === null || r.value > best.value + 1e-9) best = r;
    if (found?.(r) === true || ++scored >= GROW_MOST) done = true;
    return r;
  };
  let round: ScoredPayload[] = [];
  for (const p of search.seeds(es, all)) {
    round.push(scoreOne(p));
    if (done) return best;
  }
  const grow = search.grow;
  if (grow !== undefined) {
    const seen = new Set(round.map((r) => r.payload));
    while (round.length > 0) {
      const kept = [...round].sort((a, b) => b.value - a.value).slice(0, beam);
      const next: ScoredPayload[] = [];
      for (const r of kept) {
        // A decision past its steps grows no further: the best payload scored so far stands (T2Params.maxSteps).
        if (stop?.() === true) return best;
        for (const p of grow(es, r.payload)) {
          if (seen.has(p)) continue;
          seen.add(p);
          next.push(scoreOne(p));
          if (done) return best;
        }
      }
      round = next;
    }
  }
  return best;
}

// ---------------------------------------------------------------------------
// The search

/** A plan: plays in order, then the payload that ends the turn. `chance` marks a plan cut at a chance node (its last play). */
export type Plan = {
  readonly plays: readonly Action[];
  readonly end: string | null;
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
  return { plays: node.plays, end: node.leaf.payload, value: node.leaf.value, chance: false, kind: node.leaf.kind };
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
  endTurnThroughEnemyTurn(es, leafValue(game, state, params.weights, counter, false, NO_CONTEXT, params.beam, params.probes === true).payload);
  counter.steps++;
}

/** The turns after this one a Habit works in: all of them, and the ones where symbols still count (a Defeat step is not one). */
export type HabitTurns = { readonly all: number; readonly symbols: number };

/**
 * The most turns past the next that a Habit with a gate at the turn's start is tried in before it is worth nothing. A
 * Bruiser deck gains Grit every turn, so from none to Hard-Boiled's 5 takes about two.
 */
const GATE_TURNS = 2;

/**
 * Whether the Habit `uid` acts as a turn starts only behind a gate (Hard-Boiled: "if you have 5 or more Grit"). That
 * gate reads what earlier turns built, and a sample's next turn starts from the root with nothing played, so a gate shut
 * there may open a turn or two later.
 */
function gatedAtTurnStart(game: Game, state: GameState, uid: CardUid): boolean {
  const def = defOf(game, state.run, uid);
  if (def.type !== "habit") return false;
  const face = cardOf(state.run, uid).tier > 0 ? def.upgraded : def.base;
  return face.passives.triggers.some((t) => t.on === "turnStart" && t.when !== null);
}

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
 *
 * A Habit gated as the turn starts (gatedAtTurnStart) that changes nothing in
 * the next turn is tried in the turn after that, up to GATE_TURNS more, and
 * counts over the turns left from the first one it works in. Read on the next
 * turn alone, Hard-Boiled below 5 Grit was worth nothing even beside Bad
 * Temper in play, and was spent for its wild in every fight. Tried later,
 * beside Bad Temper in play it is played in 7 of 12 Act 1 elite cases (1
 * before); an ordinary case closes before its Fill pays, and there it is
 * still spent (2026-12-20).
 */
export function habitWorth(game: Game, root: GameState, uid: CardUid, turns: HabitTurns, params: T2Params, counter: SearchCounter): number {
  const later = gatedAtTurnStart(game, root, uid) ? GATE_TURNS : 0;
  let total = 0;
  for (let k = 1; k <= params.habitSamples; k++) {
    const without = determinize(game, root, mix(root.run.seed, uid, k));
    const es = simIn(game, without);
    es.enc.piles.hand = es.enc.piles.hand.filter((h) => h.uid !== uid);
    es.enc.piles.exhausted.push(uid);
    endTurnThroughEnemyTurn(es, payloadsOf(game).none(es));
    counter.steps++;
    if (es.enc.outcome !== null) continue;
    const withIt = cloneState(without, game);
    const wes = simIn(game, withIt);
    wes.enc.piles.exhausted = wes.enc.piles.exhausted.filter((u) => u !== uid);
    wes.enc.piles.habits.push(uid);
    const turn = (state: GameState, s: EncSim): void => {
      startPlayerTurn(s);
      counter.steps++;
      if (s.enc.outcome === null) greedyTurn(game, state, params, counter);
    };
    let onset = 0;
    let onCase = 0;
    let rest = 0;
    let ended = false;
    for (;;) {
      turn(withIt, wes);
      turn(without, es);
      if (wes.enc.outcome !== null || es.enc.outcome !== null) {
        ended = true;
        break;
      }
      onCase = caseValue(wes, params.weights) - caseValue(es, params.weights);
      rest = evaluate(wes, params.weights) - evaluate(es, params.weights) - onCase;
      if (onCase !== 0 || rest !== 0 || onset >= later || onset + 1 >= turns.all) break;
      onset++;
    }
    if (ended) continue;
    const bought = onCase > 0 && rest < 0;
    total += (bought ? onCase + rest : onCase) * Math.max(0, turns.symbols - onset) + (bought ? 0 : rest) * Math.max(0, turns.all - onset);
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
  const all = Math.max(0, Math.max(left.turns, mechTurnsLeft(es)) - 1);
  const symbolsNow = openSteps(es.enc.progress).some((s) => s.def.goals.some((g) => g.goal === "symbols"));
  const turns: HabitTurns = { all, symbols: Math.min(all, Math.max(0, left.symbolTurns - (symbolsNow ? 1 : 0))) };
  const values = new Map<CardUid, number>();
  for (const h of habits) {
    const tried = all <= 0 ? 0 : habitWorth(game, root, h.uid, turns, params, counter);
    const own = mechHabitWorth(es, h.uid);
    values.set(h.uid, own > 0 ? Math.max(tried, own) : tried);
  }
  return { habits: values, dues };
}

/**
 * Whether a kill this turn can end the encounter: every step still unfilled is in the open beat and has a Defeat way
 * (rule 35), or an ordinary case has no wave left to come, so clearing the room passes it (rule 181).
 */
function killCanWin(es: EncSim): boolean {
  const enc = es.enc;
  // A game that keeps a foe at 0 (core atZero) removes it by its module, never by a blow.
  if (enc.enemies.length === 0 || staysAtZero(es.game)) return false;
  const open = openBeatIndex(enc.progress.beats);
  const left = enc.progress.beats.flatMap((b, i) => b.steps.filter((s) => !s.filled).map((s) => ({ s, i })));
  if (left.length > 0 && left.every(({ s, i }) => i === open && s.def.goals.some((g) => g.goal !== "symbols"))) return true;
  // Of steps any one of which is enough, one blow may do it.
  if (open === enc.progress.beats.length - 1 && enc.progress.beats[open]?.any === true && enc.progress.beats[open].steps.some((s) => s.def.goals.some((g) => g.goal !== "symbols"))) return true;
  return enc.tier === "normal" && es.game.content.cases[enc.caseId]?.shut !== true && enc.waves.every((w) => w.came > 0);
}

/**
 * The health and Block to get through before a kill ends the encounter (killCanWin): for each step left, the weakest foe
 * whose defeat fills it, or the whole room where clearing it passes the case, whichever is less. Infinity where no kill can.
 */
export function leftToKill(es: EncSim): number {
  if (!killCanWin(es)) return Infinity;
  const { enemies, progress, tier } = es.enc;
  const stands = (e: (typeof enemies)[number]): number => healthLeft(progress, e) + e.block;
  const steps = progress.beats.flatMap((b) => b.steps.filter((s) => !s.filled));
  const named = steps.length === 0 ? Infinity : steps.reduce((sum, s) => sum + Math.min(...s.def.goals.flatMap((g) => (g.goal === "defeat" ? enemies.filter((e) => (typeof g.enemy === "object" ? e.cast === g.enemy.cast : e.enemy === g.enemy)).map(stands) : []))), 0);
  const room = tier === "normal" ? enemies.reduce((sum, e) => sum + stands(e), 0) : Infinity;
  return Math.min(named, room);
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
    for (const play of turnMoves(es)) {
      const child = cloneState(state, game);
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
 * The turn's tree once more, each depth's beam kept by what a line leaves of the foes once the turn has ended, for a fight that this turn
 * can end (T2Params.finish); the best of the turns that win, or null. The first beam goes by a line's worth, so the plays that set such a
 * turn up fall out of it, and `closingLine` sees no win that comes as the turn ends. `known`: the leaves already reckoned.
 */
function winningTurn(game: Game, root: Node, params: T2Params, counter: SearchCounter, ctx: LeafContext, known: ReadonlyMap<string, Leaf>): Plan | null {
  const seen = new Set<string>();
  let level: Node[] = [root], best: Plan | null = null;
  for (let expanded = 0; level.length > 0 && best === null; ) {
    const next: Node[] = [];
    for (const node of level) {
      if (expanded++ >= params.maxNodes || spent(counter)) return best;
      for (const play of turnMoves(simIn(game, node.state))) {
        const state = cloneState(node.state, game), es = simIn(game, state), mark = chanceMark(es);
        applyInPlace(es, play);
        counter.steps++;
        if (metChance(mark, es)) continue;
        resolvePending(es, counter);
        const plays = [...node.plays, play];
        if (es.enc.outcome !== null) {
          const plan: Plan = { plays, end: null, value: evaluate(es, params.weights), chance: false, kind: outcomeKey(es) };
          if (es.enc.outcome === "victory" && (best === null || plan.value > best.value)) best = plan;
          continue;
        }
        const key = nodeKey(es);
        if (seen.has(key)) continue;
        seen.add(key);
        const child: Node = { state, plays, leaf: known.get(key) ?? leafValue(game, state, params.weights, counter, params.fullSpends === true, ctx, params.beam, params.probes === true), bestChild: null, bestChildValue: -Infinity };
        if (child.leaf.foes === 0 && (best === null || child.leaf.value > best.value)) best = endPlan(child);
        next.push(child);
      }
    }
    level = next.sort((a, b) => a.leaf.foes - b.leaf.foes).slice(0, params.beam);
  }
  return best;
}

/** The best `beam` nodes of a depth, sorted best first, one of each outcome (T2Params.distinct): the first of equals stays. */
function oneOfEach(game: Game, sorted: readonly Node[], beam: number): Node[] {
  const kept: Node[] = [];
  const seen = new Set<string>();
  for (const n of sorted) {
    if (kept.length >= beam) break;
    const k = outcomeKey(simIn(game, n.state));
    if (seen.has(k)) continue;
    seen.add(k);
    kept.push(n);
  }
  return kept;
}

/**
 * Searches the turn from a player-phase sample with no choice pending.
 * `chanceSamples: 0` treats chance plays like any other (the continuation
 * searches use it, so they never recurse). `ctx` is the root's LeafContext,
 * which a continuation search inherits; a root search builds its own, with the fight's clock (clock.ts).
 */
export function searchTurn(game: Game, root: GameState, params: T2Params, counter: SearchCounter, ctx?: LeafContext): SearchResult {
  const w = params.weights;
  const leafCtx = ctx ?? clocked(rootContext(game, root, params, counter), simIn(game, root));
  if (listsMoves(game)) return searchWide(game, root, params, counter, leafCtx);
  const seen = new Set<string>();
  const rootEs = simIn(game, root);
  seen.add(nodeKey(rootEs));
  const rootNode: Node = { state: root, plays: [], leaf: leafValue(game, root, w, counter, params.fullSpends === true, leafCtx, params.beam, params.probes === true), bestChild: null, bestChildValue: -Infinity };
  const plans: Plan[] = [endPlan(rootNode)], known = new Map<string, Leaf>();
  let nearest = rootNode.leaf.foes;
  let level: Node[] = [rootNode];
  let expanded = 0;
  let capHit = false;
  let won = false;
  const salt = mix(root.run.seed, rootEs.enc.turn, rootEs.enc.piles.hand.length);
  while (level.length > 0) {
    const next: Node[] = [];
    for (const node of level) {
      if (expanded >= params.maxNodes || spent(counter)) {
        capHit = true;
        break;
      }
      expanded++;
      const es = simIn(game, node.state);
      for (const play of turnMoves(es)) {
        if (spent(counter)) {
          capHit = true;
          break;
        }
        const child = cloneState(node.state, game);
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
          const leaf = leafValue(game, child, w, counter, params.fullSpends === true, leafCtx, params.beam, params.probes === true);
          const childNode: Node = { state: child, plays, leaf, bestChild: null, bestChildValue: -Infinity };
          if (params.finish !== undefined) known.set(key, leaf);
          nearest = Math.min(nearest, leaf.foes);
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
    level = params.distinct === true ? oneOfEach(game, next, params.beam) : next.slice(0, params.beam);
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
  if (params.finish !== undefined && !won && nearest > 0 && params.maxNodes > 1 && nearest <= params.finish * rootEs.enc.enemies.reduce((n, e) => n + w.enemyHp * healthLeft(rootEs.enc.progress, e), 0)) {
    const plan = winningTurn(game, rootNode, params, counter, leafCtx, known);
    if (plan !== null) plans.push(plan);
  }
  plans.sort((a, b) => b.value - a.value);
  // A module whose plays' order matters past the beam (core `search.reorder`): the best line played again in other
  // orders, in the turn's own search and in a chance node's small one (the rest of the turn after a draw), never in G1's.
  if (payloadsOf(game).search.reorder === true && params.maxNodes > 1 && !spent(counter)) {
    const better = polish(game, root, plans[0]!, params, counter, leafCtx);
    if (better !== null) plans.unshift(better);
  }
  const best = plans[0]!.kind;
  const other = plans.find((p) => p.kind !== best);
  return { plans, second: other === undefined ? null : other.value, greedy, capHit };
}

/** Rounds of `polish`: each keeps the best neighbour that rates higher, and stops when none does. */
const POLISH_ROUNDS = 4;

/**
 * The best line made better by its neighbours (core `search.reorder`; A2 r1, beast): the line played again on the
 * search's sample with one play moved to another place, two plays swapped, one play left out, or an aimed play at
 * another thing, each ended by the leaf as the search ends a line. The beam ranks a depth's lines by ending the turn
 * there, so a card worth more after the others (Duck's calm after the noise that panics the cage) is played first in
 * every line it keeps.
 *
 * A line that stops at a chance play (a draw) is weighed against the same line with its draw played first, and against
 * the whole turn it starts on this sample polished (its plays, the rest of the turn as a search that knows the sample's
 * draw plays it, then the same neighbours) up to its first chance play: each on the chance node's samples, each sample's
 * rest of the turn played by a search of the turn's own size that knows that sample's draw. The chance nodes' small
 * searches play the rest of a turn with a few nodes, so a line that draws first and leaves more to them ranked below
 * one that drew last (A2 r1: Party Popper's draw on Jump Scare played after Last One In ran the rats in, so its noise
 * panicked them and the door was held for 2 more). The best of them is kept where it beats the line, ranked above the
 * line by what it gained.
 *
 * Null when no neighbour rates higher than the line.
 */
function polish(game: Game, root: GameState, best: Plan, params: T2Params, counter: SearchCounter, ctx: LeafContext): Plan | null {
  if (best.plays.length === 0 || (best.end === null && !best.chance)) return null;
  if (!best.chance) return polishLine(game, root, best, params, counter, ctx, false);
  const deterministic: T2Params = { ...params, chanceSamples: 0 };
  // The rest of the turn after `prefix` on a sample, played by a search that knows its draws: the value it reaches.
  const restOn = (sample: GameState, prefix: readonly Action[]): { value: number; plays: Action[]; end: string | null } | null => {
    const es = simOf(game, sample);
    for (const play of prefix) {
      if (!canMake(es, play)) return null;
      applyInPlace(es, play);
      counter.steps++;
      resolvePending(es, counter);
      if (es.enc.outcome !== null) return { value: evaluate(es, params.weights), plays: [], end: null };
    }
    const rest = searchTurn(game, es.state, deterministic, counter, ctx).plans[0]!;
    return { value: rest.value, plays: [...rest.plays], end: rest.end };
  };
  const draw = best.plays[best.plays.length - 1]!;
  // The draw played first, the rest left to the search after it.
  const tries: (readonly Action[])[] = [[draw]];
  // The whole turn on this sample, polished, up to its first chance play.
  const here = restOn(root, best.plays);
  if (here !== null) {
    const whole: Plan = { plays: [...best.plays, ...here.plays], end: here.end, value: here.value, chance: false, kind: "" };
    const better = polishLine(game, root, whole, params, counter, ctx, true);
    if (better !== null) {
      const at = firstChance(game, root, better.plays);
      if (at !== null) tries.push(better.plays.slice(0, at + 1));
    }
  }
  const samples = Math.max(1, params.chanceSamples);
  const salt = mix(root.run.seed, simIn(game, root).enc.turn, 0x9011);
  const worth = (prefix: readonly Action[]): number | null => {
    let sum = 0;
    for (let k = 0; k < samples; k++) {
      const got = restOn(determinize(game, root, mix(salt, k + 1)), prefix);
      if (got === null) return null;
      sum += got.value;
    }
    return sum / samples;
  };
  const kept = tries.filter((t) => t.length > 0 && !sameLine(t, best.plays));
  if (kept.length === 0) return null;
  const base = worth(best.plays);
  if (base === null) return null;
  let chosen: { plays: readonly Action[]; gain: number } | null = null;
  for (const t of kept) {
    const v = worth(t);
    if (v !== null && v > base + 1e-9 && (chosen === null || v - base > chosen.gain)) chosen = { plays: t, gain: v - base };
  }
  if (chosen === null) return null;
  return { plays: chosen.plays, end: null, value: best.value + chosen.gain, chance: true, kind: `${best.kind}|polished` };
}

/** Whether two lines are the same plays in the same order. */
function sameLine(a: readonly Action[], b: readonly Action[]): boolean {
  return a.length === b.length && a.every((x, i) => sameMove(x, b[i]!));
}

/** The place of the first play of `plays` that meets hidden information on `root`, or null when none does. */
function firstChance(game: Game, root: GameState, plays: readonly Action[]): number | null {
  const es = simOf(game, root);
  for (let i = 0; i < plays.length; i++) {
    const mark = chanceMark(es);
    applyInPlace(es, plays[i]!);
    if (metChance(mark, es)) return i;
    resolvePending(es, { steps: 0 });
    if (es.enc.outcome !== null) return null;
  }
  return null;
}

/** `polish`'s hill climb on one line on `root`; with `draws`, a play that meets hidden information is played as the sample has it. */
function polishLine(game: Game, root: GameState, best: Plan, params: T2Params, counter: SearchCounter, ctx: LeafContext, draws: boolean): Plan | null {
  const replay = (plays: readonly Action[]): Plan | null => {
    const state = cloneState(root, game);
    const es = simIn(game, state);
    const done: Action[] = [];
    for (const play of plays) {
      if (spent(counter)) return null;
      if (!canMake(es, play)) return null;
      const mark = chanceMark(es);
      applyInPlace(es, play);
      counter.steps++;
      if (!draws && metChance(mark, es)) return null;
      resolvePending(es, counter);
      done.push(play);
      if (es.enc.outcome !== null) return { plays: done, end: null, value: evaluate(es, params.weights), chance: false, kind: outcomeKey(es) };
    }
    const leaf = leafValue(game, state, params.weights, counter, params.fullSpends === true, ctx, params.beam, params.probes === true);
    return { plays: done, end: leaf.payload, value: leaf.value, chance: false, kind: leaf.kind };
  };
  const targets = simIn(game, root).enc.enemies.map((e) => e.uid);
  let line: Plan = best;
  let improved = false;
  for (let round = 0; round < POLISH_ROUNDS; round++) {
    const plays = line.plays;
    const tries: Action[][] = [];
    for (let i = 0; i < plays.length; i++) {
      for (let j = 0; j < plays.length; j++) {
        if (j === i) continue;
        const moved = [...plays];
        const [p] = moved.splice(i, 1);
        moved.splice(j, 0, p!);
        tries.push(moved);
        if (j > i + 1) {
          const swapped = [...plays];
          [swapped[i], swapped[j]] = [plays[j]!, plays[i]!];
          tries.push(swapped);
        }
      }
      tries.push(plays.filter((_, x) => x !== i));
      const p = plays[i]!;
      if (p.t === "play" && p.target !== null) for (const t of targets) if (t !== p.target) tries.push(plays.map((q, x) => (x === i ? { ...p, target: t } : q)));
    }
    let next: Plan | null = null;
    for (const t of tries) {
      const got = replay(t);
      if (got !== null && got.value > (next ?? line).value + 1e-9) next = got;
    }
    if (next === null) break;
    line = next;
    improved = true;
  }
  return improved ? line : null;
}
