// The lines of a turn that end in a draw, for the search of a turn whose moves modules list (wide-search.ts). What a draw
// is worth is a mean: the line is made on a few orders of the deck, and the rest of the turn searched on each as if its
// draws were known. The rest of a turn is itself a wide search, and one given too few steps misses the kill the card made,
// so what counts is to weigh few lines and to give each enough.

import type { Action, EncSim, Game, GameState } from "@yard/core";
import { actionKey, cloneState, payloadsOf } from "@yard/core";
import type { LeafContext } from "./eval.ts";
import { evaluate } from "./eval.ts";
import { chanceMark, determinize, metChance, mix, outcomeKey, simIn } from "./model.ts";
import { canMake } from "./moves.ts";
import type { Plan, SearchCounter, T2Params } from "./turn-search.ts";
import { makeMove, searchWide } from "./wide-search.ts";

/** The share of the draws' steps that finds lines to weigh; the others weigh them. */
const FINDING_SHARE = 0.4;
/** Steps the rest of a turn after a draw is given at the least: with fewer it misses kills of four moves (2026-12-22). */
const REST_STEPS = 150;
/** The same where a module grows the end of its turn, and one end costs tens of steps (wide-search.ts QUICK_BEAM). */
const GROWN_REST_STEPS = 400;
/** Lines that end in a draw taken from the turn's own search by their worth, beside the shortest to each draw and those found on samples. */
const DRAW_LINES = 12;
/** Lines found on one sample that are tried on the others. */
const HINTS = 4;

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
   * then, it is made knowing more, and the many lines that differ only there are one.
   */
  const take = (plays: readonly Action[]): void => {
    const replay = (moves: readonly Action[]): EncSim | null => {
      const es = simIn(game, cloneState(root));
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
    const es = simIn(game, cloneState(state));
    makeMove(es, draw, counter);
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
  const turns = Math.min(samples, Math.floor(onSamples / least));
  for (let k = 0; k < turns; k++) {
    const sample = determinize(game, root, mix(salt, k + 1));
    const plan = rest(cloneState(sample), onSamples / turns);
    hint(plan);
    const at = firstDraw(game, sample, plan.plays, counter);
    if (at !== null) take(plan.plays.slice(0, at + 1));
  }
  const others = new Map(draws.filter((d) => !taken.has(d)).map((d) => [d.key, d]));
  for (const d of [...others.values()].sort((a, b) => b.at - a.at).slice(0, DRAW_LINES)) take(d.plays);

  const lines = [...found.values()].slice(0, Math.max(always, Math.floor(left() / (samples * least)))).map((line) => ({ ...line, got: [] as Got[] }));
  let searches = lines.length * samples;
  // The same samples for every line, one after another, so that where the steps run out no line has had luck of its own.
  for (let k = 0; k < samples; k++)
    for (const { plays, state, got } of lines) {
      if (left() === 0) break;
      const es = simIn(game, determinize(game, state, mix(salt, k + 1)));
      makeMove(es, plays.at(-1)!, counter);
      const plan = es.enc.outcome !== null ? null : rest(es.state, left() / searches);
      searches--;
      if (plan !== null) hint(plan);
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

/** The place of the first of `plays` that meets hidden information on `sample`, or null. */
function firstDraw(game: Game, sample: GameState, plays: readonly Action[], counter: SearchCounter): number | null {
  const es = simIn(game, sample);
  for (const [i, m] of plays.entries()) {
    const mark = chanceMark(es);
    makeMove(es, m, counter);
    if (metChance(mark, es)) return i;
    if (es.enc.outcome !== null) return null;
  }
  return null;
}
