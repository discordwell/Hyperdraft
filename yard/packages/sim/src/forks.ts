// Forks 9 and 10 (bible part 1 section 9), measured on turns T2 meets in
// whole runs, on the bot's own sample of each.
//
// Fork 9, spending at the leaf: T2 scores one spend per signature at each
// leaf; the alternative scores every legal spend. The measurement is whether
// the two searches find the same best value and the same plan, overall and
// on turns holding what makes spending more than placing symbols: Grease
// Palm's spend limit, Both, Pocket, an open optional step.
//
// Fork 10, scry placement: T2 places each revealed card where the window
// value is best, one at a time; the alternative searches every sequence of
// placements. The exact search here knows the sample's whole reveal order,
// so it bounds from above what any placement policy could gain. Two
// measures: the window objective (scryObjective at the last placement) and
// the turn's value afterwards (T2's best plan from where the scry leaves
// the turn).

import type { Difficulty, EncSim, Game, GameState } from "@yard/core";
import { cloneState, faceOf, newRun, observe, placeScried, scryOptions, seed, step } from "@yard/core";
import { lastReveal } from "./turn-search.ts";
import { evaluate } from "./eval.ts";
import { publicModel, simIn } from "./model.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { botOptions, loadGame, makeBot } from "./task.ts";
import type { Plan, T2Params } from "./turn-search.ts";
import { expectedScryObjective, resolvePending, scryChoice, scryObjective, searchTurn } from "./turn-search.ts";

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
  /** The window objective expected over the unseen pile (each later reveal drawn from it), placing greedily and by expectimax; null past the search limit. */
  readonly greedyExpected: number | null;
  readonly exactExpected: number | null;
  /** On the sample's own reveal order: greedy, and the best sequence knowing every reveal in advance (hindsight). */
  readonly greedyWindow: number;
  readonly exactWindow: number;
  /** Null when the placements were too many to search the turn after each. */
  readonly greedyTurn: number | null;
  readonly exactTurn: number | null;
  readonly sequences: number;
};

export type ForkResult = { readonly spends: SpendCase[]; readonly scries: ScryCase[] };

export type ForkJob = { readonly game: GameRef; readonly spec: BotSpec; readonly seeds: readonly number[]; readonly difficulty: Difficulty; readonly spendEvery: number };

/** Sequences past this many are searched by the window objective only. */
const TURN_SEARCH_LIMIT = 150;
/** Sequences past this many are not searched at all. */
const WINDOW_SEARCH_LIMIT = 50_000;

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


/** Every sequence of placements from a pending scry: each leaf's state and its window objective at the last placement. */
function sequences(game: Game, state: GameState, out: { state: GameState; objective: number }[], limit: number): void {
  if (out.length > limit) return;
  const es = simIn(game, state);
  const last = lastReveal(es);
  for (const at of scryOptions(es.enc)) {
    const objective = last ? scryObjective(es, at) : 0;
    const child = cloneState(state);
    const ces = simIn(game, child);
    placeScried(ces, at);
    if (!last && ces.enc.pending?.choice.choice === "scryPlace") sequences(game, child, out, limit);
    else out.push({ state: child, objective });
  }
}

function expected(game: Game, state: GameState, policy: "greedy" | "exact"): number | null {
  return expectedScryObjective(simIn(game, state), policy, EXPECTIMAX_LIMIT);
}

/** Objective evaluations past which the expectimax gives up. */
const EXPECTIMAX_LIMIT = 300_000;

/** Fork 10 on one sample whose first reveal of a scry is pending. */
export function scryCase(game: Game, sample: GameState, t2: T2Params): ScryCase | null {
  const es0 = simIn(game, sample);
  const p = es0.enc.pending;
  if (p === null || p.choice.choice !== "scryPlace") return null;
  const n = 1 + Math.min(p.choice.remaining, es0.enc.piles.unseen.length);
  const window = es0.enc.piles.window.length;
  // Greedy: scryChoice at each reveal.
  const g = cloneState(sample);
  const ges = simIn(game, g);
  let greedyWindow = 0;
  for (let guard = 0; guard < 64 && ges.enc.pending?.choice.choice === "scryPlace"; guard++) {
    const last = lastReveal(ges);
    const a = scryChoice(ges);
    if (a.t !== "scryPlace") break;
    if (last) greedyWindow = scryObjective(ges, a.at);
    placeScried(ges, a.at);
    if (last) break;
  }
  const leaves: { state: GameState; objective: number }[] = [];
  sequences(game, sample, leaves, WINDOW_SEARCH_LIMIT);
  if (leaves.length > WINDOW_SEARCH_LIMIT) return null;
  const exactWindow = Math.max(...leaves.map((l) => l.objective));
  const searchTurns = leaves.length <= TURN_SEARCH_LIMIT;
  return {
    n,
    window,
    greedyExpected: expected(game, sample, "greedy"),
    exactExpected: expected(game, sample, "exact"),
    greedyWindow,
    exactWindow,
    greedyTurn: searchTurns ? turnValue(game, g, t2) : null,
    exactTurn: searchTurns ? Math.max(...leaves.map((l) => turnValue(game, l.state, t2))) : null,
    sequences: leaves.length,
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
    let prevScry = false;
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const obs = observe(game, state);
      const model = publicModel(game, state);
      if (state.screen.screen === "encounter") {
        const enc = state.screen.enc;
        const scrying = enc.pending?.choice.choice === "scryPlace";
        if (scrying && !prevScry) {
          const c = scryCase(game, model.sample(0), t2);
          if (c !== null) scries.push(c);
        }
        prevScry = scrying;
        if (enc.pending === null && enc.outcome === null && enc.turnState.played === 0 && turnStarts++ % spendEvery === 0) spends.push(spendCase(game, model.sample(0), t2));
      }
      const d = bot.decide(obs, model);
      const legal = obs.legal.find((l) => l.key === d.key);
      if (legal === undefined) throw new Error(`forks: ${d.key} is not legal`);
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
