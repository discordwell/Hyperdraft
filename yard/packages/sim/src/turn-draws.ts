// The lines of a turn that end in a draw, for the search of a turn whose moves modules list (wide-search.ts). What a draw
// is worth is a mean: the line is made on a few orders of the deck, and the rest of the turn searched on each as if its
// draws were known. The rest of a turn is itself a wide search, and one given too few steps misses the kill the card made,
// so what counts is to weigh few lines and to give each enough.
//
// Where most cards draw there are a dozen lines to a first draw, and no steps for each. Then the whole turn is searched
// once on each order of the deck, all first draws in one search, and only the few that did best there are weighed.

import type { Action, EncSim, Game, GameState } from "@yard/core";
import { actionKey, cloneState, payloadsOf } from "@yard/core";
import type { LeafContext } from "./eval.ts";
import { evaluate } from "./eval.ts";
import { chanceMark, determinize, metChance, mix, outcomeKey, simIn } from "./model.ts";
import { canMake } from "./moves.ts";
import type { Plan, SearchCounter, T2Params } from "./turn-search.ts";
import { makeMove, searchWide } from "./wide-search.ts";

/** Steps the rest of a turn after a draw is given at the least: with fewer it misses kills of four moves (2026-12-22). */
const REST_STEPS = 150;
/** The same where a module grows the end of its turn, and one end costs tens of steps (wide-search.ts QUICK_BEAM). */
const GROWN_REST_STEPS = 400;
/** Lines that end in a draw taken from the turn's own search by their worth, beside the shortest to each draw. */
const DRAW_LINES = 12;
/** Lines found on one sample that are tried on the others. */
const HINTS = 4;
/**
 * First draws weighed after the whole turn was searched on each sample, and first draws taken from each such search. It is
 * done where there are more, and the steps are twice what weighing these takes: the searches have the other half or more.
 */
const FEW = 3;
const FROM_EACH = 6;

/** A line that ends in a draw: the outcome it comes to on the searched sample, and what the turn is worth ended before the draw. */
export type DrawLine = { readonly plays: readonly Action[]; readonly key: string; readonly at: number };

/**
 * A line, and where it ends in a draw what may come of it beyond its worth: its mean over the samples before the error is
 * taken off. A draw that saves the hero on one sample of three is worth no more than the sure loss beside it, and has more
 * hope. One that loses on every sample, with a search among them cut, has the most: there is nothing to keep.
 */
export type Weighed = Plan & { readonly hope?: number };

/** The rest of a turn as one sample had it. */
type Got = { readonly value: number; readonly kind: string; readonly cut: boolean };

/**
 * `draws` weighed on the turn's `root`, each at its mean over the samples less `chanceShrink` standard errors (T2Params)
 * and never under its worst sample, until the counter stands at `until`. `whole`: no line was left out and no search cut.
 */
export function weighDraws(game: Game, root: GameState, params: T2Params, counter: SearchCounter, ctx: LeafContext, draws: readonly DrawLine[], until: number): { readonly plans: readonly Weighed[]; readonly whole: boolean } {
  const { turn, piles } = simIn(game, root).enc;
  const salt = mix(root.run.seed, turn, piles.hand.length);
  const samples = params.chanceSamples;
  const least = payloadsOf(game).search.grow === undefined ? REST_STEPS : GROWN_REST_STEPS;
  const left = (): number => Math.max(0, until - counter.steps);
  /** The best lines found so far, best first, for the samples after them. */
  let hints: readonly Plan[] = [];
  const hint = (plan: Plan): void => {
    const key = plan.plays.map(actionKey).join();
    if (hints.every((h) => h.plays.map(actionKey).join() !== key)) hints = [...hints, plan].sort((a, b) => b.value - a.value).slice(0, HINTS);
  };
  /** The rest of a turn whose draws are known. */
  const rest = (state: GameState, steps: number): Plan & { readonly cut: boolean } => {
    const c: SearchCounter = { steps: 0, cap: Math.min(left(), Math.max(least, Math.floor(steps))) };
    const r = searchWide(game, state, { ...params, chanceSamples: 0 }, c, ctx, hints.map((h) => h.plays));
    counter.steps += c.steps;
    return { ...r.plans[0]!, cut: r.capHit };
  };

  const found = new Map<string, { readonly plays: readonly Action[]; readonly state: GameState }>();
  /**
   * Takes a line that ends in a draw, each move before the draw left out that comes to the same made after it: made
   * then, it is made knowing more, and the many lines that differ only there are one. Returns the outcome it goes by.
   */
  const take = (plays: readonly Action[]): string => {
    const replay = (moves: readonly Action[]): EncSim | null => {
      const es = simIn(game, cloneState(root, game));
      for (const m of moves) {
        if (!canMake(es, m)) return null;
        makeMove(es, m, counter);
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
    const es = simIn(game, cloneState(state, game));
    makeMove(es, draw, counter);
    const key = outcomeKey(es);
    if (!found.has(key)) found.set(key, { plays: [...before, draw], state });
    return key;
  };
  // The shortest line to each draw is always weighed, then the best others.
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
  const others = new Map(draws.filter((d) => !taken.has(d)).map((d) => [d.key, d]));
  for (const d of [...others.values()].sort((a, b) => b.at - a.at).slice(0, DRAW_LINES)) take(d.plays);

  /** The best plan of the whole turn found on each sample, for each first draw. */
  const came = new Map<string, Map<number, Plan>>();
  /** The first draws, the best first, by the whole turn searched on each sample. */
  const bySamples = (): string[] => {
    const steps = Math.floor((left() - FEW * samples * least) / samples);
    for (let k = 0; k < samples; k++) {
      const sample = determinize(game, root, mix(salt, k + 1));
      const c: SearchCounter = { steps: 0, cap: steps };
      const { plans } = searchWide(game, cloneState(sample, game), { ...params, chanceSamples: 0 }, c, ctx, hints.map((h) => h.plays));
      counter.steps += c.steps;
      const drawn = new Set<string>();
      for (const plan of plans) {
        if (drawn.size === FROM_EACH) break;
        const at = firstDraw(simIn(game, cloneState(sample, game)), plan.plays, counter);
        const line = plan.plays.slice(0, at + 1);
        const word = line.map(actionKey).join();
        if (at < 0 || drawn.has(word)) continue;
        if (drawn.size === 0) hint(plan);
        drawn.add(word);
        const key = take(line);
        const plansOf = came.get(key) ?? came.set(key, new Map<number, Plan>()).get(key)!;
        if (plan.value > (plansOf.get(k)?.value ?? -Infinity)) plansOf.set(k, plan);
      }
    }
    // A first draw that was not among a sample's best is worth the least there.
    const low = Math.min(...draws.map((d) => d.at));
    const sum = (key: string): number => (came.has(key) ? Array.from({ length: samples }, (_, k) => came.get(key)!.get(k)?.value ?? low).reduce((a, v) => a + v, 0) : -Infinity);
    return [...found.keys()].sort((a, b) => sum(b) - sum(a));
  };
  const few = found.size > FEW && left() >= 2 * FEW * samples * least;
  const chosen = few ? bySamples().slice(0, FEW) : [...found.keys()].slice(0, Math.max(always, Math.floor(left() / (samples * least))));
  const lines = chosen.map((key) => ({ ...found.get(key)!, came: came.get(key), got: [] as Got[] }));
  let searches = lines.length * samples;
  // The same samples for every line, one after another, so that where the steps run out no line has had luck of its own.
  for (let k = 0; k < samples; k++)
    for (const { plays, state, came, got } of lines) {
      if (left() === 0) break;
      const es = simIn(game, determinize(game, state, mix(salt, k + 1)));
      makeMove(es, plays.at(-1)!, counter);
      const rested = es.enc.outcome !== null ? null : rest(es.state, left() / searches);
      searches--;
      if (rested !== null) hint(rested);
      // The whole turn's search may have seen more of this draw on this sample than the rest of the turn did after it.
      const whole = came?.get(k);
      const plan = rested !== null && whole !== undefined && whole.value > rested.value ? { ...whole, cut: true } : rested;
      got.push(plan ?? { value: evaluate(es, params.weights), kind: outcomeKey(es), cut: false });
    }
  const plans = lines.filter((x) => x.got.length > 0).map(({ plays, got }): Weighed => {
    const values = got.map((g) => g.value);
    const mean = values.reduce((a, v) => a + v, 0) / values.length;
    const error = values.length < 2 ? 0 : Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / (values.length - 1) / values.length);
    const value = Math.max(Math.min(...values), mean - params.chanceShrink * error);
    const hope = value < params.weights.loss / 2 && got.some((g) => g.cut) ? Infinity : mean;
    return { plays, end: null, value, hope, chance: true, kind: `chance|${got.map((g) => g.kind).join("~")}` };
  });
  const whole = others.size <= DRAW_LINES && lines.length === found.size && lines.every((x) => x.got.length === samples && x.got.every((g) => !g.cut));
  return { plans, whole };
}

/** The place of the first of `plays` that meets hidden information, made in place on `es`; -1 where none does. */
function firstDraw(es: EncSim, plays: readonly Action[], counter: SearchCounter): number {
  for (const [i, move] of plays.entries()) {
    const mark = chanceMark(es);
    makeMove(es, move, counter);
    if (metChance(mark, es)) return i;
    if (es.enc.outcome !== null) return -1;
  }
  return -1;
}
