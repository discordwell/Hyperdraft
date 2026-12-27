// One turn on (T2Params.ahead). The turn's search values a line where the foes' next turn ends, so what pays a turn later
// (a power laid down, a foe left weak, a card kept) counts only as far as the leaf prices it. Here the search's best few
// lines are each played on: the foes' turn, the next hand, and a small search of that turn, on the same samples of what may
// be drawn for every line. The line whose next turn ends best is played.
//
// The few are lines that leave different things standing: the foes, what the game's modules keep, the cards in play. The
// search's best plans are mostly one position reached with a point of health more or less, and playing those on says nothing.

import type { Action, EncSim, Game, GameState } from "@yard/core";
import { cloneState, endTurn, endTurnThroughEnemyTurn, payloadsOf } from "@yard/core";
import { evaluate } from "./eval.ts";
import type { PublicModel } from "./model.ts";
import { applyInPlace, outcomeKey, simIn, statusKey } from "./model.ts";
import { canMake } from "./moves.ts";
import { restKey } from "./rest-key.ts";
import type { Plan, ScoredPayload, SearchCounter, SearchResult, T2Params } from "./turn-search.ts";
import { resolvePending, searchTurn, topPayloads } from "./turn-search.ts";

/**
 * 4 lines, 4 samples and 600 steps were measured to win more runs (players/strongest.json). On ordinary fights 12 lines, or
 * 2,400 steps, showed no gain over that, and 200 steps showed none over no look at all. In a deck built on one card whose
 * worth the leaf does not see, 12 lines ended fights sooner and 2,400 steps did not.
 */
export type Ahead = {
  /** Lines of this turn that are played on. */
  readonly lines: number;
  /** Samples of what is hidden, the same ones for every line. */
  readonly samples: number;
  /** Engine steps each search of a turn played on may make. */
  readonly steps: number;
  /**
   * Turns each line is played on: its worth is read where the last of them ends, or where the fight does. One where not
   * given. Eight reach the end of nearly every fight, and the lines are told apart by the health it ends with, which the
   * leaf hardly tells (Pelagic: a point of leaf between a turn's best lines was 0.2 of health). Whole runs on Hard from
   * the same starts (2026-12-25): the Beast won 26 of 40 with `4,4,300,8` for 12 without a look, and 23 in about the
   * same time where the turn's own search was cut to 5,000 steps; one turn on (`4,4,600`) gave him nothing. Pelagic won 9 of
   * 20 with `4,4,600,8` for 3, in seven times the time, and 10 one turn on, in three times: look to the end only where
   * it was measured to win more than one turn on.
   */
  readonly turns?: number;
};

/** Plans of the search looked through for lines that differ, for each line wanted. */
const LOOKED = 8;
/** Standard errors taken off a line's gain over the search's own best, as off a draw's worth (T2Params.chanceShrink). On 80 made-up fights 0, a half and 1 played alike. */
const SURE = 1;
/** Times a turn may go on after it is ended (core mechanic.ts `goesOn`) before a sample is valued as it stands. */
const GOES_ON = 8;

/** Who the foes are and what lies on them; `whole`, with their health. */
const foesOf = ({ enc, game }: EncSim, whole: boolean): string => enc.enemies.map((e) => `${e.enemy}:${whole ? e.hp : ""}:${statusKey(game, e.statuses)}`).sort().join();

/**
 * What a line leaves standing, whatever health, Block and hand it leaves the player: who the foes are and what lies on them,
 * what lies on the player, the cards in play and what the game's modules keep; `whole`, with the foes' health.
 */
function standing(es: EncSim, whole: boolean): string {
  const { enc, run, game } = es;
  if (enc.outcome !== null) return enc.outcome;
  const inPlay = enc.piles.habits.map((uid) => run.deck[uid]?.card).sort().join();
  return `${foesOf(es, whole)}|${statusKey(game, enc.player.statuses)}|${inPlay}|${restKey(es, true)}`;
}

/** Plays a plan's moves on a sample as far as they can be made there, then its end. Returns whether the turn was ended. */
function play(es: EncSim, plan: Plan, counter: SearchCounter): boolean {
  for (const move of plan.plays) {
    if (es.enc.outcome !== null || !canMake(es, move)) return false;
    applyInPlace(es, move);
    counter.steps++;
    resolvePending(es, counter);
  }
  if (es.enc.outcome !== null || plan.chance || plan.end === null || payloadsOf(es.game).problem(es, plan.end) !== null) return false;
  endTurn(es, plan.end);
  counter.steps++;
  resolvePending(es, counter);
  return true;
}

/** Makes a line's moves in place on the sample it was found on, and answers what they ask. */
function make(es: EncSim, moves: readonly Action[], counter: SearchCounter): void {
  for (const move of moves) {
    applyInPlace(es, move);
    counter.steps++;
    resolvePending(es, counter);
  }
}

/**
 * The other ends of the best line, for a game whose turn is decided as it ends: a row of cards laid, an order for each
 * helper. The search keeps the best end of each line alone, so where a turn is one end and no play it finds one line.
 * `sizes`: the best end of each size, best first. The leaf ranks a full row above a short one nearly always, so among the
 * best `most` alone no turn that keeps its cards for the next one was ever played on (2026-12-23, Delve!: at a door of The
 * Keystone the full row lost 32 health of 70 and an empty one none).
 */
function otherEnds(game: Game, sample: GameState, best: Plan, params: T2Params, most: number, counter: SearchCounter): { sizes: Plan[]; top: Plan[] } {
  if (best.chance || best.end === null || payloadsOf(game).search.grow === undefined) return { sizes: [], top: [] };
  const es = simIn(game, cloneState(sample, game));
  make(es, best.plays, counter);
  const ends = topPayloads(game, es.state, params.weights, counter, Number.POSITIVE_INFINITY, params.beam);
  const seen = new Set<number>();
  const line = ({ payload, value }: ScoredPayload): Plan => ({ plays: best.plays, end: payload, value, chance: false, kind: "" });
  return { sizes: ends.filter(({ size }) => !seen.has(size) && seen.add(size)).map(line), top: ends.slice(0, most).map(line) };
}

/**
 * The search's best lines that leave different things standing, at most `most`: the best line of each thing left standing,
 * foes' health aside, by their worth, since that is what the leaf prices least; then, where fewer differ so far, the best
 * that differ in the foes' health.
 */
export function linesThatDiffer(game: Game, sample: GameState, plans: readonly Plan[], most: number, counter: SearchCounter): Plan[] {
  const kept = new Map<string, Plan>();
  const more = new Map<string, Plan>();
  const kinds = new Set<string>();
  const alike = new Set<string>();
  for (const plan of plans) {
    if (kept.size >= most || kinds.size >= most * LOOKED) break;
    if (plan.kind !== "" && kinds.has(plan.kind)) continue;
    const es = simIn(game, cloneState(sample, game));
    make(es, plan.plays, counter);
    if (es.enc.outcome === null && !plan.chance && plan.end !== null) {
      endTurnThroughEnemyTurn(es, plan.end);
      counter.steps++;
    }
    kinds.add(plan.kind === "" ? outcomeKey(es) : plan.kind);
    // The same cards played for the same worth, the foes left the same: one line in another order, or by another copy, where
    // a module keeps which card did what and does not say that it matters (core mechanic.ts `position`).
    const same = [plan.value, foesOf(es, true), ...plan.plays.map((a) => (a.t === "play" ? es.run.deck[a.card]?.card : a.t)).sort()].join();
    if (alike.has(same)) continue;
    alike.add(same);
    const draws = plan.chance ? "draws " : "";
    const [key, whole] = [draws + standing(es, false), draws + standing(es, true)];
    if (!kept.has(key)) kept.set(key, plan);
    else if (!more.has(whole)) more.set(whole, plan);
  }
  return [...kept.values(), ...more.values()].slice(0, most);
}

/** What the next `turns` turns come to after `plan` on this sample (mutated): where the last ends, or where the fight does. */
export function nextTurn(game: Game, state: GameState, plan: Plan, turn: number, small: T2Params, counter: SearchCounter, turns = 1): number {
  const es = simIn(game, state);
  const search = (): Plan => {
    const own: SearchCounter = { steps: 0, cap: small.maxSteps! };
    const best = searchTurn(game, state, small, own).plans[0]!;
    counter.steps += own.steps;
    return best;
  };
  play(es, plan, counter);
  // A line that stops at a draw, or that this sample stops, has its turn played to the end by the small search, and so has each turn before the last.
  for (let t = turn; t < turn + turns; t++) for (let i = 0; i < GOES_ON && es.enc.outcome === null && es.enc.turn === t; i++) if (!play(es, search(), counter)) break;
  if (es.enc.outcome === null) return search().value;
  // A fight lost sooner is worth less, a whole death for each turn it is looked at: with a death later priced by how far it
  // falls short and one now at a death's bare price, the player that saw no way through the next turn ended this one with a
  // hand that lived (2026-12-25, the Beast's last fight).
  const sooner = es.enc.outcome === "loss" ? (turn + turns - es.enc.turn) / turns : 0;
  return evaluate(es, small.weights) + small.weights.loss * sooner;
}

/** The lines of `result`, found on `sample`, that are worth playing on: at most `most`, the search's own best first. */
function linesToSeeOn(game: Game, sample: GameState, result: SearchResult, params: T2Params, most: number, counter: SearchCounter): Plan[] {
  const [first, ...others] = result.plans as [Plan, ...Plan[]];
  const { sizes, top } = otherEnds(game, sample, first, params, most * LOOKED, counter);
  return linesThatDiffer(game, sample, [first, ...sizes, ...(top.length === 0 ? others : [...others, ...top].sort((a, b) => b.value - a.value))], most, counter);
}

/** Which row of `values` (a line's next turns, one for each sample) is best: the first, or the one that gains most over it, sample by sample, `sure` standard errors taken off its mean gain. */
export function bestRow(values: readonly (readonly number[])[], sure = SURE): number {
  let best = { row: 0, gain: 0 };
  for (const [row, of] of values.entries()) {
    const gains = of.map((v, k) => v - values[0]![k]!);
    const mean = gains.reduce((a, g) => a + g, 0) / gains.length;
    const error = gains.length < 2 ? 0 : Math.sqrt(gains.reduce((a, g) => a + (g - mean) ** 2, 0) / (gains.length - 1) / gains.length);
    const gain = mean - sure * error;
    if (gain > best.gain + 1e-9) best = { row, gain };
  }
  return best.row;
}

/** The search of the turn after: in 600 steps as wide as C3's rollouts' (encounter-search.ts), and wider with more. Its draws are read as the sample has them. */
export function smallSearch(params: T2Params, steps: number): T2Params {
  const wide = (most: number, at600: number): number => Math.min(most, Math.max(at600, Math.round((at600 * steps) / 600)));
  return { ...params, beam: wide(params.beam, 4), maxNodes: wide(params.maxNodes, 24), chanceSamples: 0, habitSamples: 0, maxSteps: steps };
}

/** The health the hero is left with where a play of the plan ends the fight on `sample`, or the turn's end wins it; null of any other plan. */
function endsAt(game: Game, sample: GameState, plan: Plan, counter: SearchCounter): number | null {
  if (plan.chance) return null;
  const es = simIn(game, cloneState(sample, game));
  play(es, plan, counter);
  return plan.end === null || es.enc.outcome === "victory" ? es.run.hp : null;
}

/** The plan to play of those `result` found on `model.sample(0)`: the one whose next turn ends best, over `ahead.samples`. */
export function lookOn(game: Game, model: PublicModel, result: SearchResult, params: T2Params, ahead: Ahead, counter: SearchCounter): Plan {
  const first = result.plans[0]!;
  const sample = model.sample(0);
  // A line that wins the fight now is played, not looked past, whether a play wins it or the turn's end does: beside a win
  // a turn that leaves the fight open looks poor. Lines played on for several turns mostly come to a win too, and then the
  // health left tells them apart: a win now that costs health is looked at like any other line (2026-12-25, the Beast: the
  // front desk won in one turn left 38 health of 60, won in two 49).
  const left = endsAt(game, sample, first, counter);
  if (left !== null && ((ahead.turns ?? 1) === 1 || left >= simIn(game, sample).run.hp)) return first;
  const lines = linesToSeeOn(game, sample, result, params, ahead.lines, counter);
  if (lines.length < 2) return first;
  const { turn } = simIn(game, sample).enc;
  const small = smallSearch(params, ahead.steps);
  const samples = Array.from({ length: ahead.samples }, (_, k) => k + 1);
  return lines[bestRow(lines.map((line) => samples.map((k) => nextTurn(game, model.sample(k), line, turn, small, counter, ahead.turns))))]!;
}
