// The turn's search in a game whose modules list moves of their own (moves.ts): a card played in several ways, and acts.
// Such a turn has five times the moves of a plain one, and turn-search.ts's one pass spends a decision's steps on the
// first moves of its first depths. So the turn is looked at in passes, each going on from what the last one saw. A pass
// takes the best lines of each depth (two of them at first, twice as many each time) and their next moves (each card's
// likeliest ways at first, then all). Two things get steps of their own: all along a kill is looked for by itself, with no
// end of the turn paid for, and after each pass its best line is made better from within. The search stops when the whole turn is
// seen or the steps are spent: a small turn is searched whole, and a large one is cut at what its module lists last.
//
// Two lines that come to one outcome (model.ts outcomeKey: the same cards played in another order, or the other copy of a
// card) are one node, found before the end of the turn is paid for.
//
// A move that meets hidden information (a draw) ends its line, as in turn-search.ts. Those lines get the rest of the steps
// (turn-draws.ts).

import type { Action, EncSim, Game, GameState } from "@yard/core";
import { actionKey, cloneState, payloadsOf, scryShown } from "@yard/core";
import type { LeafContext } from "./eval.ts";
import { EVAL_WEIGHTS, NO_CONTEXT, evaluate } from "./eval.ts";
import { applyInPlace, chanceMark, metChance, outcomeKey, simIn } from "./model.ts";
import type { RankedMove } from "./moves.ts";
import { canMake, rankedMoves, sameMove, turnMoves } from "./moves.ts";
import type { DrawLine, Weighed } from "./turn-draws.ts";
import { weighDraws } from "./turn-draws.ts";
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
/** The share of the steps a turn's own search leaves to the lines that end in a draw (turn-draws.ts). */
const DRAWS_SHARE = 0.6;

/**
 * Where a module grows the end of its turn (core EndTurnPayloads `grow`: an order for each follower), one end costs
 * hundreds of steps at the full beam and some twenty at this one, which finds the same end two times in three. So such a
 * turn is searched at this beam, and its best lines are looked at again at the full one with the last of its steps.
 */
const QUICK_BEAM = 2;
const FULL_LINES = 10;
const FULL_SHARE = 0.4;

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

/** `move` made, and what it asks answered. */
export function makeMove(es: EncSim, move: Action, counter: SearchCounter): void {
  applyInPlace(es, move);
  counter.steps++;
  resolvePending(es, counter);
}

/** `hints`: lines found on another sample of the same turn, tried here first as far as each can be made. */
export function searchWide(game: Game, root: GameState, params: T2Params, counter: SearchCounter, ctx: LeafContext, hints: readonly (readonly Action[])[] = []): SearchResult {
  const w = params.weights;
  const grows = payloadsOf(game).search.grow !== undefined && params.beam > QUICK_BEAM;
  const leafOf = (s: GameState, beam = grows ? QUICK_BEAM : params.beam): Leaf => leafValue(game, s, w, counter, params.fullSpends === true, ctx, beam, params.probes === true);
  const start = counter.steps;
  // One card at a time (G1) looks at the root's moves, all of them and no further.
  const oneMove = params.maxNodes === 1;
  const all = Math.min((counter.cap ?? Infinity) - start, oneMove ? Infinity : params.maxNodes * STEPS_A_NODE);
  const make = (es: EncSim, move: Action): void => makeMove(es, move, counter);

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
  /** The steps the turn's own search may make: the lines that end in a draw have the others. */
  const own = (): number => (draws.length > 0 ? all * (1 - DRAWS_SHARE) : all);
  const over = (): boolean => counter.steps - start >= own() * (grows ? 1 - FULL_SHARE : 1);

  const ended = (es: EncSim, plays: readonly Action[]): Plan => {
    won ||= es.enc.outcome === "victory";
    return { plays, end: null, value: evaluate(es, w), chance: false, kind: outcomeKey(es) };
  };

  for (const hint of hints) {
    const es = simIn(game, cloneState(root, game));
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
      const state = cloneState(n.state, game);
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
      seekKill();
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
      const es = simIn(game, cloneState(state, game));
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
      const es = simIn(game, cloneState(root, game));
      for (let i = 0; ; i++) {
        const before = line.slice(0, i);
        const rest = line.slice(i);
        const here = rankedMoves(es);
        const known = new Set(here.map((m) => actionKey(m.move)));
        for (const { move } of here) {
          if (stop()) return false;
          if (rest[0] !== undefined && sameMove(move, rest[0])) continue;
          if (better(es.state, before, [move, ...rest])) return true;
          const after = simIn(game, cloneState(es.state, game));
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
      const es = simIn(game, cloneState(state, game));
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
  /** Goes on looking for a kill until as many steps have gone to it as to the passes (KILLS_SHARE). */
  const seekKill = (): void => {
    const from = counter.steps;
    const until = from + (from - start - onKills - onClimbs) * KILLS_SHARE - onKills;
    while (kills !== null && !won && !over() && counter.steps < until) {
      const found = kills.next();
      if (found.done === true) break;
      if (found.value !== null) lines.push(found.value);
    }
    onKills += counter.steps - from;
  };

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
    const top = greatest(levels.flat().filter((n) => !climbed.has(n)), (n) => n.leaf.value);
    if (top !== undefined) {
      const from = counter.steps;
      climbed.add(top);
      climb(top, passes * CLIMBS_SHARE - onClimbs);
      onClimbs += counter.steps - from;
    }
  }

  const plans: Weighed[] = [...levels.flat().map((n) => endPlan(n.plays, n.leaf)), ...lines];
  if (grows) {
    const looked = new Set<string>();
    for (const p of plans.toSorted((a, b) => b.value - a.value)) {
      if (looked.size === FULL_LINES) break;
      if (p.end === null || looked.has(p.kind)) continue;
      if (looked.size > 0 && counter.steps - start >= own()) {
        done = false;
        break;
      }
      looked.add(p.kind);
      const es = simIn(game, cloneState(root, game));
      for (const m of p.plays) make(es, m);
      const full = leafOf(es.state, params.beam);
      if (full.value > p.value) plans.push(endPlan(p.plays, full));
    }
  }
  if (draws.length > 0) {
    const weighed = weighDraws(game, root, params, counter, ctx, draws, start + all);
    plans.push(...weighed.plans);
    done &&= weighed.whole;
  }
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
}

/**
 * A look that takes one card into the hand (core Choice `take`), answered inside a search: the card whose best play, or
 * the turn ended with it in hand, is worth most. The hand's other moves are the same whichever card is taken, so only the
 * card's own are tried. A choice that such a play opens takes the first card shown.
 *
 * It is read whole however few steps are left: a line made again must be given the same card, or its next play is of a
 * card it does not have.
 */
export function quickTake(es: EncSim, spent: SearchCounter): Action {
  const { game } = es;
  const counter: SearchCounter = { steps: 0 };
  const worth = (x: EncSim): number => (x.enc.outcome !== null || x.enc.pending !== null ? evaluate(x) : leafValue(game, x.state, EVAL_WEIGHTS, counter, false, NO_CONTEXT, QUICK_BEAM).value);
  const after = (from: EncSim, a: Action): EncSim => {
    const to = simIn(game, cloneState(from.state, game));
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
  spent.steps += counter.steps;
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
