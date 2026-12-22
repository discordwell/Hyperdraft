// The turn's search in a game whose modules list moves of their own (moves.ts): a card played in several ways, and acts.
// Such a turn has five times the moves of a plain one, and turn-search.ts's one pass spends a decision's steps on the
// first moves of its first depths. So the turn is looked at in passes, each going on from what the last one saw. A pass
// takes the best lines of each depth (two of them at first, twice as many each time) and their next moves (each card's
// likeliest ways at first, then all), and then makes its best line better from within. It stops when the whole turn is
// seen or the steps are spent: a small turn is searched whole, and a large one is cut at what its module lists last.
//
// Two lines that come to one outcome (model.ts outcomeKey: the same cards played in another order, or the other copy of a
// card) are one node, found before the end of the turn is paid for.
//
// A move that meets hidden information (a draw) ends its line, as in turn-search.ts. Which draws to weigh, and what to do
// before them, is read off whole turns: the turn is searched on a few samples as if their draws were known, and each
// sample's best line up to its first draw is weighed by searching the rest of the turn on others.

import type { Action, EncSim, Game, GameState } from "@yard/core";
import { actionKey, cloneState, scryShown } from "@yard/core";
import type { LeafContext } from "./eval.ts";
import { EVAL_WEIGHTS, evaluate } from "./eval.ts";
import { applyInPlace, chanceMark, determinize, metChance, mix, outcomeKey, simIn } from "./model.ts";
import type { RankedMove } from "./moves.ts";
import { canMake, rankedMoves, sameMove, turnMoves } from "./moves.ts";
import type { Leaf, Plan, SearchCounter, SearchResult, T2Params } from "./turn-search.ts";
import { leafValue, leftToKill, pendingChoice, resolvePending, takesOne } from "./turn-search.ts";

/** Steps a search may make for each node of `maxNodes`, where the decision sets no lower bound (T2Params.maxSteps). */
const STEPS_A_NODE = 400;
/** Nodes of a depth the first pass takes, and ways of each card. */
const FIRST_BEAM = 2;
const FIRST_WAYS = 2;
/** For each step of the passes, the steps that may go to a kill looked for by itself, and to making the best lines better. */
const KILLS_SHARE = 1;
const CLIMBS_SHARE = 0.5;
/** The share of the steps a turn's own search leaves to its draws; of those, the share that finds lines to weigh; and of the rest, the share of the first weighing. */
const DRAWS_SHARE = 0.6;
const FINDING_SHARE = 0.4;
const FIRST_SHARE = 0.5;
/** Steps the rest of a turn after a draw is given at the least: with fewer it misses kills of four moves (2026-12-22). */
const REST_STEPS = 150;
/** Lines that end in a draw taken from the turn's own search by their worth, beside the shortest to each draw and those found on samples. */
const DRAW_LINES = 12;
/** Lines found on one sample that are tried on the others. */
const HINTS = 4;
/** A line still open is weighed on this many times `chanceSamples` samples at the most. */
const MOST_SAMPLES = 4;

type Node = {
  readonly state: GameState;
  readonly plays: readonly Action[];
  readonly leaf: Leaf;
  /** What is left to get through before a kill wins (turn-search.ts leftToKill). */
  readonly toKill: number;
  /** Its moves, listed when it is first looked at, and how many of them have been made. */
  moves: readonly RankedMove[] | null;
  made: number;
  bestChild: Node | null;
  bestChildValue: number;
};

/** A line that ends in a draw: the outcome it comes to on the searched sample, and what the turn is worth ended before the draw. */
type DrawLine = { readonly plays: readonly Action[]; readonly key: string; readonly at: number };

/**
 * A line, and where it ends in a draw what may come of it beyond its worth: its mean over the samples before the error is
 * taken off. A draw that saves the hero on one sample of three is worth no more than the sure loss beside it, and has more
 * hope. One that loses on every sample, with a search among them cut, has the most: there is nothing to keep.
 */
type Weighed = Plan & { readonly hope?: number };

/** `move` with the card it plays, or another copy of it where the hand has that one and not this. */
function held(es: EncSim, move: Action): Action {
  const { hand } = es.enc.piles;
  if (move.t !== "play" || hand.some((h) => h.uid === move.card)) return move;
  const is = es.run.deck[move.card];
  const copy = hand.find((h) => es.run.deck[h.uid]?.card === is?.card && es.run.deck[h.uid]?.tier === is?.tier);
  return copy === undefined ? move : { ...move, card: copy.uid };
}

/** The first of the greatest by `score`, or undefined of none. */
const greatest = <T>(xs: readonly T[], score: (x: T) => number): T | undefined => xs.reduce<T | undefined>((a, x) => (a === undefined || score(x) > score(a) ? x : a), undefined);

/** `hints`: lines found on another sample of the same turn, tried here first as far as each can be made. */
export function searchWide(game: Game, root: GameState, params: T2Params, counter: SearchCounter, ctx: LeafContext, hints: readonly (readonly Action[])[] = []): SearchResult {
  const w = params.weights;
  const leafOf = (s: GameState): Leaf => leafValue(game, s, w, counter, params.fullSpends === true, ctx, params.beam, params.probes === true);
  const start = counter.steps;
  // One card at a time (G1) looks at the root's moves, all of them and no further.
  const oneMove = params.maxNodes === 1;
  const all = Math.min((counter.cap ?? Infinity) - start, oneMove ? Infinity : params.maxNodes * STEPS_A_NODE);
  const make = (es: EncSim, move: Action): void => {
    applyInPlace(es, move);
    counter.steps++;
    resolvePending(es, counter);
  };

  const node = (state: GameState, plays: readonly Action[]): Node => ({ state, plays, leaf: leafOf(state), toKill: leftToKill(simIn(game, state)), moves: null, made: 0, bestChild: null, bestChildValue: -Infinity });
  const endPlan = (plays: readonly Action[], leaf: Leaf): Plan => ({ plays, end: leaf.payload, value: leaf.value, chance: false, kind: leaf.kind });
  const levels: Node[][] = [[node(root, [])]];
  const seen = new Set([outcomeKey(simIn(game, root))]);
  /** Lines with no node: those that end the fight, and those `climb` tried. */
  const lines: Plan[] = [];
  /** Lines that end in a draw. */
  const draws: DrawLine[] = [];
  let won = false;
  /** The steps made so far looking for a kill by itself, and making lines better from within. */
  let onKills = 0;
  let onClimbs = 0;
  const over = (): boolean => counter.steps - start >= (draws.length > 0 ? all * (1 - DRAWS_SHARE) : all);

  const ended = (es: EncSim, plays: readonly Action[]): Plan => {
    won ||= es.enc.outcome === "victory";
    return { plays, end: null, value: evaluate(es, w), chance: false, kind: outcomeKey(es) };
  };

  for (const hint of hints) {
    const es = simIn(game, cloneState(root));
    const made: Action[] = [];
    for (const m of hint) {
      if (es.enc.outcome !== null || over()) break;
      const move = held(es, m);
      if (!canMake(es, move)) continue;
      make(es, move);
      made.push(move);
    }
    lines.push(es.enc.outcome !== null ? ended(es, made) : endPlan(made, leafOf(es.state)));
  }

  /** Makes the moves of `n` not made yet whose place on their menu is under `ways`. */
  const expand = (n: Node, depth: number, ways: number): void => {
    n.moves ??= rankedMoves(simIn(game, n.state));
    for (; n.made < n.moves.length && n.moves[n.made]!.rank < ways && !over(); n.made++) {
      const { move } = n.moves[n.made]!;
      const state = cloneState(n.state);
      const es = simIn(game, state);
      const mark = chanceMark(es);
      make(es, move);
      const plays = [...n.plays, move];
      let child: Node | null = null;
      if (es.enc.outcome !== null) lines.push(ended(es, plays));
      else if (params.chanceSamples > 0 && metChance(mark, es)) {
        draws.push({ plays, key: outcomeKey(es), at: n.leaf.value });
        continue;
      } else {
        const key = outcomeKey(es);
        if (seen.has(key)) continue;
        seen.add(key);
        child = node(state, plays);
        (levels[depth + 1] ??= []).push(child);
      }
      const value = child === null ? lines.at(-1)!.value : child.leaf.value;
      if (value > n.bestChildValue) {
        n.bestChildValue = value;
        n.bestChild = child;
      }
    }
  };

  // A line made better from within. At each place in it, each move that could be made there is put in, alone and with each
  // move it opens (a helper called, a card drawn), and the rest of the line follows as far as it can; and the move that
  // stands there is made later, or not at all. So a set-up that looks poor to end the turn on is judged by the whole turn
  // it makes, which no beam can do. Of two that come to the same, the shorter stands.
  const tried = new Map<string, number>();
  const climb = (from: Node, steps: number): void => {
    const until = counter.steps + steps;
    const stop = (): boolean => over() || counter.steps >= until;
    let line = from.plays;
    let best = from.leaf.value;
    /** `moves` made on a copy of `state`, each that can be; the line is kept where it scores higher. */
    const better = (state: GameState, before: readonly Action[], moves: readonly Action[]): boolean => {
      const es = simIn(game, cloneState(state));
      const made = [...before];
      for (const m of moves) {
        if (es.enc.outcome !== null) break;
        if (stop()) return false;
        if (!canMake(es, m)) continue;
        const mark = chanceMark(es);
        make(es, m);
        if (params.chanceSamples > 0 && metChance(mark, es)) return false;
        made.push(m);
      }
      const key = outcomeKey(es);
      if ((tried.get(key) ?? Infinity) <= made.length) return false;
      tried.set(key, made.length);
      const plan = es.enc.outcome !== null ? ended(es, made) : endPlan(made, leafOf(es.state));
      lines.push(plan);
      if (plan.value < best - 1e-9 || (plan.value <= best + 1e-9 && made.length >= line.length)) return false;
      line = made;
      best = plan.value;
      return true;
    };
    const round = (): boolean => {
      const es = simIn(game, cloneState(root));
      for (let i = 0; ; i++) {
        const before = line.slice(0, i);
        const rest = line.slice(i);
        const here = rankedMoves(es);
        const known = new Set(here.map((m) => actionKey(m.move)));
        for (const { move } of here) {
          if (stop()) return false;
          if (rest[0] !== undefined && sameMove(move, rest[0])) continue;
          if (better(es.state, before, [move, ...rest])) return true;
          const after = simIn(game, cloneState(es.state));
          make(after, move);
          if (after.enc.outcome !== null) continue;
          for (const o of rankedMoves(after)) if (!known.has(actionKey(o.move)) && better(es.state, before, [move, o.move, ...rest])) return true;
        }
        const [m, ...later] = rest;
        if (m === undefined) return false;
        for (let j = 1; j <= later.length; j++) if (better(es.state, before, [...later.slice(0, j), m, ...later.slice(j)])) return true;
        if (better(es.state, before, later)) return true;
        make(es, m);
        if (es.enc.outcome !== null) return false;
      }
    };
    while (!stop() && round());
  };

  const whole = (n: Node): boolean => n.moves !== null && n.made === n.moves.length;
  const climbed = new Set<Node>();
  // A kill is also looked for by itself: every order of the moves, deepest first, at each place the move that leaves least
  // to kill before the others, and no end of the turn paid for.
  const felled = new Set<string>();
  const fell = function* (state: GameState, plays: readonly Action[]): Generator<Plan | null> {
    const next: { readonly state: GameState; readonly plays: readonly Action[]; readonly toKill: number }[] = [];
    for (const move of turnMoves(simIn(game, state))) {
      yield null;
      const es = simIn(game, cloneState(state));
      const mark = chanceMark(es);
      make(es, move);
      if (params.chanceSamples > 0 && metChance(mark, es)) continue;
      const made = [...plays, move];
      if (es.enc.outcome === "victory") yield ended(es, made);
      const key = outcomeKey(es);
      if (es.enc.outcome !== null || felled.has(key)) continue;
      felled.add(key);
      next.push({ state: es.state, plays: made, toKill: leftToKill(es) });
    }
    next.sort((a, b) => a.toKill - b.toKill);
    for (const n of next) yield* fell(n.state, n.plays);
  };
  const kills = !oneMove && levels[0]![0]!.toKill < Infinity ? fell(root, []) : null;

  let done = false;
  for (let pass = 0; !done && !over(); pass++) {
    const beam = FIRST_BEAM * 2 ** pass;
    const ways = pass === 0 && !oneMove ? FIRST_WAYS : Infinity;
    for (let depth = 0; depth < levels.length; depth++) {
      // Sorting keeps the first found of equals first. Half as many again are the nodes nearest to a kill that wins.
      const nodes = [...levels[depth]!].sort((a, b) => b.leaf.value - a.leaf.value);
      for (const n of new Set([...nodes.slice(0, beam), ...(kills === null ? [] : nodes.sort((a, b) => a.toKill - b.toKill).slice(0, beam / 2))])) expand(n, depth, ways);
      if (oneMove) break;
    }
    done = oneMove || levels.every((l) => l.every(whole));
    if (done) break;
    const passes = counter.steps - start - onKills - onClimbs;
    if (kills !== null && !won) {
      const from = counter.steps;
      for (let plan: Plan | null = null; plan === null && !over() && onKills + counter.steps - from < passes * KILLS_SHARE; ) {
        const found = kills.next();
        if (found.done === true) break;
        plan = found.value;
        if (plan !== null) lines.push(plan);
      }
      onKills += counter.steps - from;
    }
    const top = greatest(levels.flat().filter((n) => !climbed.has(n)), (n) => n.leaf.value);
    if (top !== undefined) {
      const from = counter.steps;
      climbed.add(top);
      climb(top, passes * CLIMBS_SHARE - onClimbs);
      onClimbs += counter.steps - from;
    }
  }

  const plans: Weighed[] = [...levels.flat().map((n) => endPlan(n.plays, n.leaf)), ...lines];
  if (draws.length > 0) plans.push(...weighDraws(Math.max(...plans.map((p) => p.value))));
  // Of equals the one with more hope, then the one that draws nothing, then the shorter.
  plans.sort((a, b) => b.value - a.value || (b.hope ?? b.value) - (a.hope ?? a.value) || Number(a.chance) - Number(b.chance) || a.plays.length - b.plays.length);
  let at = levels[0]![0]!;
  let greedy = at.leaf.value;
  while (at.bestChildValue > greedy) {
    greedy = at.bestChildValue;
    if (at.bestChild === null) break;
    at = at.bestChild;
  }
  return { plans, second: plans.find((p) => p.kind !== plans[0]!.kind)?.value ?? null, greedy, capHit: !done };

  /**
   * The lines that end in a draw, each at its mean over the samples less `chanceShrink` standard errors (T2Params) and
   * never under its worst sample. `sure` is the best line that draws nothing. The lines are few, and each is given steps
   * enough to find what the turn can still do; those that can yet win are weighed again, on more samples with more steps.
   */
  function weighDraws(sure: number): Weighed[] {
    const { turn, piles } = simIn(game, root).enc;
    const salt = mix(root.run.seed, turn, piles.hand.length);
    const samples = params.chanceSamples;
    const left = (): number => Math.max(0, start + all - counter.steps);
    /** The best lines found so far, best first, for the samples after them. */
    let hints: readonly Plan[] = [];
    const hint = (plan: Plan): void => {
      const key = plan.plays.map(actionKey).join();
      if (hints.every((h) => h.plays.map(actionKey).join() !== key)) hints = [...hints, plan].sort((a, b) => b.value - a.value).slice(0, HINTS);
    };
    /** The rest of a turn whose draws are known. */
    const rest = (state: GameState, steps: number): Plan & { readonly cut: boolean } => {
      const c: SearchCounter = { steps: 0, cap: Math.min(left(), Math.max(REST_STEPS, Math.floor(steps))) };
      const r = searchWide(game, state, { ...params, chanceSamples: 0 }, c, ctx, hints.map((h) => h.plays));
      counter.steps += c.steps;
      return { ...r.plans[0]!, cut: r.capHit };
    };

    const found = new Map<string, { readonly plays: readonly Action[]; readonly state: GameState }>();
    /**
     * Takes a line that ends in a draw, each move before the draw left out that comes to the same made after it: made
     * then, it is made knowing more, and the many lines that differ only there are one.
     */
    const take = (plays: readonly Action[]): void => {
      const replay = (moves: readonly Action[]): EncSim | null => {
        const es = simIn(game, cloneState(root));
        for (const m of moves) {
          if (!canMake(es, m)) return null;
          make(es, m);
        }
        return es;
      };
      const draw = plays.at(-1)!;
      const goal = outcomeKey(replay(plays)!);
      let before = plays.slice(0, -1);
      let after: readonly Action[] = [];
      for (let i = before.length - 1; i >= 0; i--) {
        const sooner = before.toSpliced(i, 1);
        const later = [before[i]!, ...after];
        const es = replay([...sooner, draw, ...later]);
        if (es === null || outcomeKey(es) !== goal) continue;
        before = sooner;
        after = later;
      }
      const { state } = replay(before)!;
      const es = simIn(game, cloneState(state));
      make(es, draw);
      const key = outcomeKey(es);
      if (!found.has(key)) found.set(key, { plays: [...before, draw], state });
    };
    // The shortest line to each draw is always weighed, then those the samples' best turns begin with, then the best others.
    const taken = new Set<DrawLine>();
    const drawn = new Set<string>();
    for (const d of draws.toSorted((a, b) => a.plays.length - b.plays.length)) {
      const draw = actionKey(d.plays.at(-1)!);
      if (drawn.has(draw)) continue;
      drawn.add(draw);
      taken.add(d);
      take(d.plays);
    }
    const always = found.size;
    const onSamples = left() * FINDING_SHARE;
    const turns = Math.min(samples, Math.floor(onSamples / REST_STEPS));
    for (let k = 0; k < turns; k++) {
      const sample = determinize(game, root, mix(salt, k + 1));
      const plan = rest(cloneState(sample), onSamples / turns);
      hint(plan);
      const at = firstDraw(sample, plan.plays);
      if (at !== null) take(plan.plays.slice(0, at + 1));
    }
    const others = new Map(draws.filter((d) => !taken.has(d)).map((d) => [d.key, d]));
    for (const d of [...others.values()].sort((a, b) => b.at - a.at).slice(0, DRAW_LINES)) take(d.plays);

    const weighed = [...found.values()]
      .slice(0, Math.max(always, Math.floor((left() * FIRST_SHARE) / (samples * REST_STEPS))))
      .map((line) => ({ ...line, got: [] as { readonly value: number; readonly kind: string; readonly cut: boolean }[], value: -Infinity, high: Infinity, hope: -Infinity }));
    /** Weighs `lines` on samples 1 to `n`, the same for every line; one whose search was cut is searched again with `steps`. */
    const weigh = (lines: readonly (typeof weighed)[number][], n: number, steps: number): void => {
      for (let k = 0; k < n; k++)
        for (const x of lines) {
          const had = x.got[k];
          if (had?.cut === false || left() === 0) continue;
          const es = simIn(game, determinize(game, x.state, mix(salt, k + 1)));
          make(es, x.plays.at(-1)!);
          const plan = es.enc.outcome !== null ? null : rest(es.state, steps);
          if (plan !== null) hint(plan);
          const now = plan ?? { value: evaluate(es, w), kind: outcomeKey(es), cut: false };
          x.got[k] = had === undefined || now.value > had.value ? now : { ...had, cut: now.cut };
        }
      for (const x of lines) {
        const values = x.got.map((g) => g.value);
        if (values.length === 0) continue;
        const mean = values.reduce((a, v) => a + v, 0) / values.length;
        const error = values.length < 2 ? 0 : Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / (values.length - 1) / values.length);
        const cut = x.got.some((g) => g.cut);
        x.value = Math.max(Math.min(...values), mean - params.chanceShrink * error);
        const lost = x.value < w.loss / 2;
        x.high = cut || lost ? Infinity : mean + error;
        x.hope = cut && lost ? Infinity : mean;
      }
    };
    let field = weighed;
    let steps = (left() * FIRST_SHARE) / (field.length * samples);
    for (let n = samples; ; n *= 2) {
      weigh(field, n, steps);
      weighed.sort((a, b) => b.value - a.value);
      const best = weighed[0]!;
      const open = weighed.filter((x) => x.high > Math.max(sure, best.value));
      // Nothing else can win: the best line goes on whatever more it is worth.
      if (open.every((x) => x === best && x.value >= sure) || n >= samples * MOST_SAMPLES || left() < REST_STEPS) break;
      field = open.slice(0, Math.max(1, Math.ceil(field.length / 2)));
      steps = (left() * FIRST_SHARE) / (field.length * n * 2);
    }
    done &&= others.size <= DRAW_LINES && weighed.length === found.size && weighed.every((x) => x.got.length > 0 && x.got.every((g) => !g.cut));
    return weighed.filter((x) => x.got.length > 0).map((x) => ({ plays: x.plays, end: null, value: x.value, hope: x.hope, chance: true, kind: `chance|${x.got.map((g) => g.kind).join("~")}` }));
  }

  /** The place of the first of `plays` that meets hidden information on `sample`, or null. */
  function firstDraw(sample: GameState, plays: readonly Action[]): number | null {
    const es = simIn(game, sample);
    for (const [i, m] of plays.entries()) {
      const mark = chanceMark(es);
      make(es, m);
      if (metChance(mark, es)) return i;
      if (es.enc.outcome !== null) return null;
    }
    return null;
  }
}

/**
 * A look that takes one card into the hand (core Choice `take`), answered inside a search: the card whose best play, or
 * the turn ended with it in hand, is worth most. The hand's other moves are the same whichever card is taken, so only the
 * card's own are tried. A choice that such a play opens takes the first card shown.
 */
export function quickTake(es: EncSim, counter: SearchCounter): Action {
  const { game } = es;
  const worth = (x: EncSim): number => (x.enc.outcome !== null || x.enc.pending !== null ? evaluate(x) : leafValue(game, x.state, EVAL_WEIGHTS, counter).value);
  const after = (from: EncSim, a: Action): EncSim => {
    const to = simIn(game, cloneState(from.state));
    applyInPlace(to, a);
    counter.steps++;
    return to;
  };
  const [best] = scryShown(es.enc)
    .map((card) => {
      const action: Action = { t: "scryPlace", window: [card] };
      const taken = after(es, action);
      if (taken.enc.outcome !== null || taken.enc.pending !== null) return { action, value: evaluate(taken) };
      const own = turnMoves(taken).filter((m) => m.t === "play" && m.card === card);
      return { action, value: Math.max(worth(taken), ...own.map((m) => worth(answerSimply(after(taken, m), counter)))) };
    })
    .sort((a, b) => b.value - a.value);
  if (best === undefined) throw new Error("quickTake: no card is shown");
  return best.action;
}

/** Every pending choice answered: a look that takes one card takes the first shown. */
function answerSimply(es: EncSim, counter: SearchCounter): EncSim {
  while (es.enc.pending !== null && es.enc.outcome === null) {
    const first = scryShown(es.enc)[0];
    applyInPlace(es, takesOne(es) && first !== undefined ? { t: "scryPlace", window: [first] } : pendingChoice(es));
    counter.steps++;
  }
  return es;
}
