// Forks 9 and 10 (bible part 1 section 9), measured on turns T2 meets in
// whole runs, on the bot's own sample of each.
//
// Fork 9, spending at the leaf: T2 scores one spend per signature at each
// leaf; the alternative scores every legal spend. The measurement is whether
// the two searches find the same best value and the same plan, overall and
// on turns holding what makes spending more than placing symbols: Grease
// Palm's spend limit, Both, Pocket, an open optional step.
//
// Fork 10, the scry's answer: a scry shows every card at once (rules 86-87,
// 2026-12-06), so nothing about it is hidden when it is answered. T2 builds its
// answer by insertion and single moves (scryChoice); the alternative tries
// every answer (scryAnswers). Two measures: the window objective
// (scryObjective of the answer) and the turn's value afterwards (T2's best
// plan from where the scry leaves the turn).

import type { CardUid, Difficulty, EncSim, Game, GameState } from "@yard/core";
import { cloneState, faceOf, legalAction, newRun, observe, placeScried, seed, step } from "@yard/core";
import { evaluate } from "./eval.ts";
import { publicModel, simIn } from "./model.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { botOptions, loadGame, makeBot } from "./task.ts";
import type { Plan, T2Params } from "./turn-search.ts";
import { resolvePending, scryAnswers, scryChoice, scryObjective, searchTurn } from "./turn-search.ts";

export type SpendCase = {
  readonly tags: readonly string[];
  readonly grouped: number;
  readonly full: number;
  readonly samePlan: boolean;
  readonly stepsGrouped: number;
  readonly stepsFull: number;
};

export type ScryCase = {
  /** Cards this scry reveals, and the window it starts on. */
  readonly n: number;
  readonly window: number;
  /** The window objective of T2's answer (scryChoice) and of the best answer of all. */
  readonly greedyWindow: number;
  readonly exactWindow: number;
  /** Null when the answers were too many to search the turn after each. */
  readonly greedyTurn: number | null;
  readonly exactTurn: number | null;
  /** Answers tried. */
  readonly answers: number;
};

export type ForkResult = { readonly spends: SpendCase[]; readonly scries: ScryCase[] };

export type ForkJob = { readonly game: GameRef; readonly spec: BotSpec; readonly seeds: readonly number[]; readonly difficulty: Difficulty; readonly spendEvery: number };

/** Answers past this many are searched by the window objective only. */
const TURN_SEARCH_LIMIT = 150;

function samePlan(a: Plan, b: Plan): boolean {
  return JSON.stringify([a.plays, a.end?.spend.toSorted((x, y) => x - y), a.end?.optionalFirst]) === JSON.stringify([b.plays, b.end?.spend.toSorted((x, y) => x - y), b.end?.optionalFirst]);
}

function spendTags(es: EncSim): string[] {
  const tags: string[] = [];
  const faces = es.enc.piles.hand.map((h) => faceOf(es.game, es.run, h.uid));
  const has = (f: (face: NonNullable<(typeof faces)[number]>) => boolean) => faces.some((x) => x !== null && f(x));
  if (has((f) => JSON.stringify(f.effect).includes('"spendLimit"'))) tags.push("grease palm");
  if (has((f) => f.keywords.includes("both")) || es.enc.turnState.nextPlayHasBoth) tags.push("both");
  if (has((f) => f.keywords.includes("pocket"))) tags.push("pocket");
  if (es.game.rules.caseTrack.hasOpenOptional(es)) tags.push("optional");
  if (has((f) => f.spent !== undefined)) tags.push("spent text");
  return tags;
}

/** Fork 9 on one player-phase sample. */
export function spendCase(game: Game, sample: GameState, t2: T2Params): SpendCase {
  const a = { steps: 0 };
  const b = { steps: 0 };
  const grouped = searchTurn(game, sample, t2, a).plans[0]!;
  const full = searchTurn(game, sample, { ...t2, fullSpends: true }, b).plans[0]!;
  return { tags: spendTags(simIn(game, cloneState(sample))), grouped: grouped.value, full: full.value, samePlan: samePlan(grouped, full), stepsGrouped: a.steps, stepsFull: b.steps };
}

/** The turn's value once the scry has resolved: the encounter's end, or T2's best plan from there. */
function turnValue(game: Game, state: GameState, t2: T2Params): number {
  const es = simIn(game, state);
  resolvePending(es, { steps: 0 });
  if (es.enc.outcome !== null) return evaluate(es, t2.weights);
  return searchTurn(game, state, { ...t2, chanceSamples: 0 }, { steps: 0 }).plans[0]!.value;
}

/** The state after answering the sample's pending scry with `window`. */
function answered(game: Game, sample: GameState, window: readonly CardUid[]): GameState {
  const child = cloneState(sample);
  placeScried(simIn(game, child), window);
  return child;
}

/** Fork 10 on one sample whose scry is pending, or null when it shows more cards than every answer can be tried for. */
export function scryCase(game: Game, sample: GameState, t2: T2Params): ScryCase | null {
  const es = simIn(game, sample);
  const p = es.enc.pending;
  if (p === null || p.choice.choice !== "scryPlace") return null;
  const all = scryAnswers(es);
  if (all === null) return null;
  const greedy = scryChoice(es);
  if (greedy.t !== "scryPlace") return null;
  const scored = all.map((w) => ({ w, v: scryObjective(es, w) }));
  const exactWindow = Math.max(...scored.map((x) => x.v));
  const searchTurns = all.length <= TURN_SEARCH_LIMIT;
  return {
    n: p.choice.revealed.length,
    window: es.enc.piles.window.length,
    greedyWindow: scryObjective(es, greedy.window),
    exactWindow,
    greedyTurn: searchTurns ? turnValue(game, answered(game, sample, greedy.window), t2) : null,
    exactTurn: searchTurns ? Math.max(...all.map((w) => turnValue(game, answered(game, sample, w), t2))) : null,
    answers: all.length,
  };
}

/** Plays T2 runs and measures both forks on the bot's samples: Fork 9 on every `spendEvery`-th turn start, Fork 10 at every scry. */
export function forkRuns(game: Game, spec: BotSpec, seeds: readonly number[], difficulty: Difficulty, spendEvery: number): ForkResult {
  const t2 = botOptions(spec).t2;
  const bot = makeBot(game, spec);
  const spends: SpendCase[] = [];
  const scries: ScryCase[] = [];
  let turnStarts = 0;
  for (const s of seeds) {
    let state: GameState = newRun(game, { seed: seed(s), difficulty });
    bot.reset();
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const obs = observe(game, state);
      const model = publicModel(game, state);
      if (state.screen.screen === "encounter") {
        const enc = state.screen.enc;
        // Each pending scry is one decision: one action answers it.
        if (enc.pending?.choice.choice === "scryPlace") {
          const c = scryCase(game, model.sample(0), t2);
          if (c !== null) scries.push(c);
        }
        if (enc.pending === null && enc.outcome === null && enc.turnState.played === 0 && turnStarts++ % spendEvery === 0) spends.push(spendCase(game, model.sample(0), t2));
      }
      const d = bot.decide(obs, model);
      const legal = legalAction(game, state, d.key);
      if (legal === null) throw new Error(`forks: ${d.key} is not legal`);
      const r = step(game, state, legal.action, { events: false });
      if (!r.ok) throw new Error("forks: a legal action was rejected");
      state = r.state;
    }
  }
  return { spends, scries };
}

export async function forkJob(job: ForkJob): Promise<ForkResult> {
  return forkRuns(await loadGame(job.game), job.spec, job.seeds, job.difficulty, job.spendEvery);
}
