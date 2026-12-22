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

/** The share of the draws' steps that finds lines to weigh, and of what is left each time, the share the next weighing may spend. */
const FINDING_SHARE = 0.4;
const WEIGHING_SHARE = 0.5;
/** Steps the rest of a turn after a draw is given at the least: with fewer it misses kills of four moves (2026-12-22). */
const REST_STEPS = 150;
/** The same where a module grows the end of its turn, and one end costs tens of steps (wide-search.ts QUICK_BEAM). */
const GROWN_REST_STEPS = 400;
/** Lines that end in a draw taken from the turn's own search by their worth, beside the shortest to each draw and those found on samples. */
const DRAW_LINES = 12;
/** Lines found on one sample that are tried on the others. */
const HINTS = 4;
/** A line still open is weighed on this many times `chanceSamples` samples at the most. */
const MOST_SAMPLES = 4;

/** A line that ends in a draw: the outcome it comes to on the searched sample, and what the turn is worth ended before the draw. */
export type DrawLine = { readonly plays: readonly Action[]; readonly key: string; readonly at: number };

/**
 * A line, and where it ends in a draw what may come of it beyond its worth: its mean over the samples before the error is
 * taken off. A draw that saves the hero on one sample of three is worth no more than the sure loss beside it, and has more
 * hope. One that loses on every sample, with a search among them cut, has the most: there is nothing to keep.
 */
export type Weighed = Plan & { readonly hope?: number };

/**
 * `draws` weighed on the turn's `root`, each at its mean over the samples less `chanceShrink` standard errors (T2Params)
 * and never under its worst sample. `sure` is the worth of the best line that draws nothing, and `until` the count of
 * steps to stop at. Those that can yet win are weighed again, on more samples with more steps. `whole`: no line was left
 * out and no search cut.
 */
export function weighDraws(game: Game, root: GameState, params: T2Params, counter: SearchCounter, ctx: LeafContext, draws: readonly DrawLine[], sure: number, until: number): { readonly plans: readonly Weighed[]; readonly whole: boolean } {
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

  const weighed = [...found.values()]
    .slice(0, Math.max(always, Math.floor((left() * WEIGHING_SHARE) / (samples * least))))
    .map((line) => ({ ...line, got: [] as { readonly value: number; readonly kind: string; readonly cut: boolean }[], value: -Infinity, high: Infinity, hope: -Infinity }));
  /** Weighs `lines` on samples 1 to `n`, the same for every line; one whose search was cut is searched again with `steps`. */
  const weigh = (lines: readonly (typeof weighed)[number][], n: number, steps: number): void => {
    for (let k = 0; k < n; k++)
      for (const x of lines) {
        const had = x.got[k];
        if (had?.cut === false || left() === 0) continue;
        const es = simIn(game, determinize(game, x.state, mix(salt, k + 1)));
        makeMove(es, x.plays.at(-1)!, counter);
        const plan = es.enc.outcome !== null ? null : rest(es.state, steps);
        if (plan !== null) hint(plan);
        const now = plan ?? { value: evaluate(es, params.weights), kind: outcomeKey(es), cut: false };
        x.got[k] = had === undefined || now.value > had.value ? now : { ...had, cut: now.cut };
      }
    for (const x of lines) {
      const values = x.got.map((g) => g.value);
      if (values.length === 0) continue;
      const mean = values.reduce((a, v) => a + v, 0) / values.length;
      const error = values.length < 2 ? 0 : Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / (values.length - 1) / values.length);
      const cut = x.got.some((g) => g.cut);
      x.value = Math.max(Math.min(...values), mean - params.chanceShrink * error);
      const lost = x.value < params.weights.loss / 2;
      x.high = cut || lost ? Infinity : mean + error;
      x.hope = cut && lost ? Infinity : mean;
    }
  };
  let field = weighed;
  let steps = (left() * WEIGHING_SHARE) / (field.length * samples);
  for (let n = samples; ; n *= 2) {
    weigh(field, n, steps);
    weighed.sort((a, b) => b.value - a.value);
    const best = weighed[0]!;
    const open = weighed.filter((x) => x.high > Math.max(sure, best.value));
    // Nothing else can win: the best line goes on whatever more it is worth.
    if (open.every((x) => x === best && x.value >= sure) || n >= samples * MOST_SAMPLES || left() < least) break;
    field = open.slice(0, Math.max(1, Math.ceil(field.length / 2)));
    steps = (left() * WEIGHING_SHARE) / (field.length * n * 2);
  }
  const whole = others.size <= DRAW_LINES && weighed.length === found.size && weighed.every((x) => x.got.length > 0 && x.got.every((g) => !g.cut));
  const plans = weighed.filter((x) => x.got.length > 0).map((x): Weighed => ({ plays: x.plays, end: null, value: x.value, hope: x.hope, chance: true, kind: `chance|${x.got.map((g) => g.kind).join("~")}` }));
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
