// A player that gets to know a game by playing it, run after run: how a fight is fought, what each card saves, and so what
// deck it wants. Each round it plays runs with what it knows, meets the fights again with other cards in the deck, and
// learns from all of them. It starts as a newcomer and is told nothing.

import type { Board, Ran } from "./boards.ts";
import { LENT } from "./boards.ts";
import type { Care } from "./fighter.ts";
import { QUICK } from "./fighter.ts";
import type { Threads } from "./many.ts";
import type { Plan } from "./planner.ts";
import { fightsIn } from "./planner.ts";
import { fightsOf, runsOf, spread } from "./plays.ts";
import type { Trial, Worths } from "./tried.ts";
import { worths } from "./tried.ts";
import type { Lesson, Sum, Worth } from "./worth.ts";
import { NEWCOMER, learn } from "./worth.ts";

/** What it knows: how to weigh what stands, and what each card is worth. All of it plain, to be kept and read again. */
export type Known = {
  readonly worth: Worth;
  readonly plan: Plan | null;
  readonly boards: readonly Board[];
  readonly trials: readonly Trial[];
  readonly lessons: readonly Lesson[];
  readonly rounds: number;
  /** Fights played to come to know it. */
  readonly fights: number;
};
export const NOTHING: Known = { worth: NEWCOMER, plan: null, boards: [], trials: [], lessons: [], rounds: 0, fights: 0 };

/** A round: so many runs, as many that go on, so many of the fights they met, each fought so often with other cards, and so often in the exam. */
export type Round = { readonly runs: number; readonly on: number; readonly boards: number; readonly trials: number; readonly exam: number; readonly patience: number; readonly care: Care };
export const ROUND: Round = { runs: 12, on: 12, boards: 48, trials: 20, exam: 4, patience: 1, care: QUICK };

const seeds = (from: number, n: number): number[] => Array.from({ length: n }, (_, i) => from + i);

export async function round(threads: Threads, game: string, was: Known, o: Round = ROUND, say: (line: string) => void = () => {}): Promise<Known> {
  const k = was.rounds;
  const by = was.plan === null ? {} : { by: was.plan };
  // Half the runs go on whatever a fight costs, so that the late fights are met before it can win its way to them.
  const [ran, on] = await Promise.all([runsOf(threads, game, was.worth, o.care, seeds(1 + k * 1000, o.runs), by), runsOf(threads, game, was.worth, o.care, seeds(501 + k * 1000, o.on), { on: true, ...by })]);
  say(`${ran.length + on.length} runs`);
  // Half of the fights as real runs meet them, the early ones most, and half spread over the acts and kinds.
  const near = ran.flatMap((r: Ran) => r.boards);
  const half = Math.min(near.length, o.boards / 2);
  const boards = [...near.filter((_, i) => i % Math.max(1, Math.floor(near.length / half)) === 0).slice(0, half), ...spread(on.flatMap((r: Ran) => r.boards), o.boards / 2)];

  // The same fights again with other cards in the deck, and with health lent: every one of them teaches both how to fight
  // and what the cards are worth.
  const from = 1_000_000 * (k + 1);
  const piece = 10;
  const parts = await threads.many("tries", boards.flatMap((board, at) => Array.from({ length: Math.ceil(o.trials / piece) }, (_, i) => ({ game, worth: was.worth, care: o.care, board, at: was.boards.length + at, from: from + i * piece, fights: piece }))));
  const trials = [...was.trials, ...parts.flatMap((p) => p.trials)];
  let lessons = recent([...was.lessons, ...parts.flatMap((p) => p.lessons)], 6000);

  say(`${trials.length - was.trials.length} fights to learn from`);
  // What it thinks it has learnt it keeps where it loses less health with it, on the same shuffles as what it knew. What
  // it did wrong with a new thought is the best lesson of all, so it thinks twice, the second time knowing how the first went.
  const exam = seeds(from + 1000, o.exam);
  /** What each board cost with this way to weigh things, over the exam's shuffles. */
  const costs = async (w: Worth): Promise<number[]> => {
    const sat = async (of: readonly number[]): Promise<number[][]> => {
      const p = await fightsOf(threads, game, w, o.care, boards, of, { tries: 2, lent: LENT, learns: true });
      lessons = recent([...lessons, ...p.lessons], 6000);
      return p.fought.map((f) => f.flatMap((x) => (x === null ? [] : [x.cost])));
    };
    const first = await sat(exam.slice(0, 1));
    // A thought that goes badly wrong, as most first ones do, is seen to at once: it stands about for twenty turns, and need not do so again.
    const rest = known !== null && mean(first.flat()) > 1.3 * known ? [] : await sat(exam.slice(1));
    return first.map((f, i) => mean([...f, ...(rest[i] ?? [])]));
  };
  let known: number | null = null;
  const thought: Sum[] = [was.worth];
  const marks = [await costs(was.worth)];
  known = mean(marks[0]!);
  const best = (at: (b: Board) => boolean): number => {
    const of = marks.map((m) => mean(boards.flatMap((b, i) => (at(b) ? [m[i]!] : []))));
    return of.indexOf(Math.min(...of));
  };
  for (let twice = 0; twice < 2; twice++) {
    const next = learn(lessons, NEWCOMER);
    marks.push(...(await Promise.all(next.map(costs))));
    thought.push(...next);
  }
  const whole = best(() => true);
  // An act for itself, where something else does better there: what a number is worth grows with the foes.
  const acts = [...new Set(boards.map((b) => b.act))];
  const own = acts.flatMap((act) => {
    const of = lessons.filter((l) => l.act === act);
    return of.length < 200 ? [] : [[act, learn(of, thought[whole]!, [0.1])[0]!] as const];
  });
  const mine = own.length === 0 ? [] : await costs({ ...thought[whole]!, acts: new Map(own) });
  const kept = new Map(was.worth.acts ?? []);
  for (const act of acts) {
    const here = boards.flatMap((b, i) => (b.act === act ? [i] : []));
    const i = best((b) => b.act === act);
    const [general, special] = [mean(here.map((h) => marks[i]![h]!)), own.some(([a]) => a === act) ? mean(here.map((h) => mine[h]!)) : Infinity];
    kept.set(act, special < general ? own.find(([a]) => a === act)![1] : i === 0 ? (was.worth.acts?.get(act) ?? was.worth) : thought[i]!);
  }
  const worth: Worth = { ...thought[whole]!, acts: kept };
  say(`the exam: ${marks.map((m) => mean(m).toFixed(1)).join(", ")} health a fight, by act for itself ${mean(mine).toFixed(1)}`);

  const all = [...was.boards, ...boards];
  const w: Worths = worths(recent(trials, 12_000), all);
  return {
    worth, lessons, trials, boards: all.map((b, i) => (i < all.length - 200 ? { ...b, state: null, into: null } : b)), rounds: k + 1,
    plan: { worths: w, fights: fightsIn(on), patience: o.patience },
    fights: was.fights + boards.length * ((thought.length + 1) * o.exam + o.trials) + [...ran, ...on].reduce((a, r) => a + r.met.length, 0),
  };
}

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, x) => a + x, 0) / xs.length);

/** The latest of them: what a card did in the hands of somebody who could not play it yet is soon forgotten. */
const recent = <T>(of: readonly T[], n: number): readonly T[] => of.slice(Math.max(0, of.length - n));
