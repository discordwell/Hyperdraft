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
import { leafValue, pendingChoice, resolvePending, takesOne } from "./turn-search.ts";

/** Steps a search may make for each node of `maxNodes`, where the decision sets no lower bound (T2Params.maxSteps). */
const STEPS_A_NODE = 400;
/** Nodes of a depth the first pass takes, and ways of each card. */
const FIRST_BEAM = 2;
const FIRST_WAYS = 2;
/** The share of the steps a turn's own search leaves to its draws, and of those, the share that finds the lines to weigh. */
const DRAWS_SHARE = 0.6;
const FINDING_SHARE = 0.4;
/** Lines that end in a draw it weighs, those found on samples first. */
const DRAW_LINES = 8;
/** The fewest steps worth giving the rest of a turn. */
const FEWEST_STEPS = 50;

type Node = {
  readonly state: GameState;
  readonly plays: readonly Action[];
  readonly leaf: Leaf;
  /** The foes' health and Block left standing. */
  readonly foes: number;
  /** Its moves, listed when it is first looked at, and how many of them have been made. */
  moves: readonly RankedMove[] | null;
  made: number;
  bestChild: Node | null;
  bestChildValue: number;
};

const foesLeft = (s: GameState): number => (s.screen.screen === "encounter" ? s.screen.enc.enemies.reduce((a, e) => a + e.hp + e.block, 0) : 0);

/** The first of the greatest by `score`, or undefined of none. */
const greatest = <T>(xs: readonly T[], score: (x: T) => number): T | undefined => xs.reduce<T | undefined>((a, x) => (a === undefined || score(x) > score(a) ? x : a), undefined);

export function searchWide(game: Game, root: GameState, params: T2Params, counter: SearchCounter, ctx: LeafContext, canWin: (es: EncSim) => boolean): SearchResult {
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

  const node = (state: GameState, plays: readonly Action[]): Node => ({ state, plays, leaf: leafOf(state), foes: foesLeft(state), moves: null, made: 0, bestChild: null, bestChildValue: -Infinity });
  const endPlan = (plays: readonly Action[], leaf: Leaf): Plan => ({ plays, end: leaf.payload, value: leaf.value, chance: false, kind: leaf.kind });
  const levels: Node[][] = [[node(root, [])]];
  const seen = new Set([outcomeKey(simIn(game, root))]);
  /** Lines with no node: those that end the fight, and those `climb` tried. */
  const lines: Plan[] = [];
  /** Lines that end in a draw, from the node each is made on. */
  const draws: { readonly at: number; readonly plays: readonly Action[]; readonly state: GameState }[] = [];
  let won = false;
  const over = (): boolean => counter.steps - start >= (draws.length > 0 ? all * (1 - DRAWS_SHARE) : all);

  const ended = (es: EncSim, plays: readonly Action[]): Plan => {
    won ||= es.enc.outcome === "victory";
    return { plays, end: null, value: evaluate(es, w), chance: false, kind: outcomeKey(es) };
  };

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
        draws.push({ at: n.leaf.value, plays, state: n.state });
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
  // it makes, which no beam can do. `score` rates where a line comes to; of two that come to the same, the shorter stands.
  const tried = new Map<string, number>();
  const climb = (from: Node, score: (es: EncSim, line: Plan) => number): void => {
    let line = from.plays;
    let best = score(simIn(game, from.state), endPlan(from.plays, from.leaf));
    /** `moves` made on a copy of `state`, each that can be; the line is kept where it scores higher. */
    const better = (state: GameState, before: readonly Action[], moves: readonly Action[]): boolean => {
      const es = simIn(game, cloneState(state));
      const made = [...before];
      for (const m of moves) {
        if (es.enc.outcome !== null) break;
        if (over()) return false;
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
      const got = score(es, plan);
      if (got < best - 1e-9 || (got <= best + 1e-9 && made.length >= line.length)) return false;
      line = made;
      best = got;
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
          if (over()) return false;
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
    while (!over() && round());
  };

  const whole = (n: Node): boolean => n.moves !== null && n.made === n.moves.length;
  const forKill = !oneMove && canWin(simIn(game, root));
  const climbed = new Set<Node>();
  const climbedToKill = new Set<Node>();
  let done = false;
  for (let pass = 0; !done && !over(); pass++) {
    const beam = FIRST_BEAM * 2 ** pass;
    const ways = pass === 0 && !oneMove ? FIRST_WAYS : Infinity;
    for (let depth = 0; depth < levels.length; depth++) {
      // Sorting keeps the first found of equals first. Half as many again are the nodes that leave the foes least.
      const nodes = [...levels[depth]!].sort((a, b) => b.leaf.value - a.leaf.value);
      for (const n of new Set([...nodes.slice(0, beam), ...(forKill ? nodes.sort((a, b) => a.foes - b.foes).slice(0, beam / 2) : [])])) expand(n, depth, ways);
      if (oneMove) break;
    }
    done = oneMove || levels.every((l) => l.every(whole));
    if (done) break;
    const top = greatest(levels.flat().filter((n) => !climbed.has(n)), (n) => n.leaf.value);
    if (top !== undefined) {
      climbed.add(top);
      climb(top, (_es, line) => line.value);
    }
    const low = forKill && !won ? greatest(levels.flat().filter((n) => !climbedToKill.has(n)), (n) => -n.foes) : undefined;
    if (low !== undefined) {
      climbedToKill.add(low);
      climb(low, (es) => (es.enc.outcome === "victory" ? Infinity : es.enc.outcome === null ? -foesLeft(es.state) : -Infinity));
    }
  }

  const plans: Plan[] = [...levels.flat().map((n) => endPlan(n.plays, n.leaf)), ...lines];
  if (draws.length > 0) plans.push(...weighDraws());
  plans.sort((a, b) => b.value - a.value || a.plays.length - b.plays.length);
  let at = levels[0]![0]!;
  let greedy = at.leaf.value;
  while (at.bestChildValue > greedy) {
    greedy = at.bestChildValue;
    if (at.bestChild === null) break;
    at = at.bestChild;
  }
  return { plans, second: plans.find((p) => p.kind !== plans[0]!.kind)?.value ?? null, greedy, capHit: !done };

  /** The lines that end in a draw, each at its mean over the samples less `chanceShrink` standard errors (T2Params). */
  function weighDraws(): Plan[] {
    const salt = mix(root.run.seed, simIn(game, root).enc.turn, simIn(game, root).enc.piles.hand.length);
    const left = Math.max(0, start + all - counter.steps);
    const known = (state: GameState, steps: number): Plan => {
      const c: SearchCounter = { steps: 0, cap: Math.max(FEWEST_STEPS, Math.floor(steps)) };
      const best = searchWide(game, state, { ...params, chanceSamples: 0 }, c, ctx, canWin).plans[0]!;
      counter.steps += c.steps;
      return best;
    };
    const found = new Map<string, { readonly plays: readonly Action[]; readonly state: GameState }>();
    const add = (plays: readonly Action[], state: GameState): void => {
      const key = `${outcomeKey(simIn(game, state))}|${actionKey(plays.at(-1)!)}`;
      if (!found.has(key)) found.set(key, { plays, state });
    };
    const samples = params.chanceSamples;
    // Few steps left: fewer samples and lines, each still with enough to say something.
    const fits = (steps: number, wanted: number): number => Math.max(1, Math.min(wanted, Math.floor(steps / FEWEST_STEPS)));
    const finding = fits(left * FINDING_SHARE, 2 * samples);
    for (let k = 0; k < finding; k++) {
      const sample = determinize(game, root, mix(salt, k + 1));
      const { plays } = known(cloneState(sample), (left * FINDING_SHARE) / finding);
      const at = firstDraw(sample, plays);
      if (at === null) continue;
      // The moves before the draw meet nothing hidden, so they come to the same on the searched state.
      const es = simIn(game, cloneState(root));
      for (const m of plays.slice(0, at)) make(es, m);
      add(plays.slice(0, at + 1), es.state);
    }
    const most = fits((left * (1 - FINDING_SHARE)) / samples, DRAW_LINES);
    for (const d of [...draws].sort((a, b) => b.at - a.at)) if (found.size < most) add(d.plays, d.state);
    const each = (left * (1 - FINDING_SHARE)) / (found.size * samples);
    return [...found.values()].map(({ plays, state }) => {
      const got = Array.from({ length: samples }, (_, k) => {
        const es = simIn(game, determinize(game, state, mix(salt, plays.length, k + 1)));
        make(es, plays.at(-1)!);
        return es.enc.outcome !== null ? { value: evaluate(es, w), kind: outcomeKey(es) } : known(es.state, each);
      });
      const mean = got.reduce((a, g) => a + g.value, 0) / samples;
      const error = samples < 2 ? 0 : Math.sqrt(got.reduce((a, g) => a + (g.value - mean) ** 2, 0) / (samples - 1) / samples);
      return { plays, end: null, value: mean - params.chanceShrink * error, chance: true, kind: `chance|${got.map((g) => g.kind).join("~")}` };
    });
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
