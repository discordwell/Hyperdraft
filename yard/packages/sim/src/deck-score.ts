// A deck scored without playing the run on (player-agents unit U0-5): what the act ahead costs it in trials (trials.ts),
// and the chance the route chain (route-chain.ts) gives it to get through the act. The test of unit U0-5 asks whether a
// higher score goes with more runs won; cards may be chosen by it only if it does.
//
// The two halves are apart so that the score is blind: `deckStarts` plays a whole run and keeps the state each later act
// starts in, and `deckScore` is given such a state and nothing of how the run went on.

import { gunzipSync, gzipSync } from "node:zlib";
import type { Difficulty, Game, GameState } from "@yard/core";
import { observe } from "@yard/core";
import type { Bot } from "./bots.ts";
import { playMeasuredRun } from "./harness.ts";
import { newStats } from "./metrics.ts";
import { mix } from "./model.ts";
import type { Overrides } from "./overrides.ts";
import { NO_OVERRIDES, applyOverrides } from "./overrides.ts";
import type { Walk } from "./route-chain.ts";
import { boardWalk, chainEconomy, mapWalk, routeChain, startAt } from "./route-chain.ts";
import { RouteLoss } from "./route-loss.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { botOptions, loadGame, makeBot } from "./task.ts";
import type { Pilot, Trial, TrialResult, TrialRole, TrialSet } from "./trials.ts";
import { TrialCache, runTrials, t2Pilot, trialSet, trialsOf } from "./trials.ts";

// ---------------------------------------------------------------------------
// The score

/** One case of the act, fought from full health on each sample. */
export type FightRead = {
  readonly role: TrialRole;
  readonly case: string;
  /** Health lost, sample by sample; all of it where the fight was lost. */
  readonly lost: readonly number[];
  /** The share of the foes' health left, sample by sample: 0 where it was won, null where it was cut off still going. */
  readonly foes: readonly (number | null)[];
  readonly turns: readonly number[];
};

export type DeckScore = {
  readonly act: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly samples: number;
  /** The chance to get through the act by its best way, from the health the run has. */
  readonly through: number;
  /** The same from full health: the deck's own, whatever the run lost before. */
  readonly throughFull: number;
  /**
   * The health (at the start, and as the most the run can hold) at which the deck would get through the act one time in
   * two, a lost fight priced at what it would have cost to win it (`unfinished`). Lower is better. It still tells two decks
   * apart where both chances are near 0 or near 1. Null: not even at ASKS_MOST times the health it has.
   */
  readonly asks: number | null;
  readonly fights: readonly FightRead[];
};

const ASKS_MOST = 8;
/** The most a fight not won is taken to cost, in times the full health. */
const UNFINISHED_MOST = 4;

/** What a trial costs in health, one not won at the rate it had cost so far: half the foes' health gone for all of it, twice that. */
export function unfinished(r: TrialResult): number {
  if (r.end === "won") return r.hpLost;
  const spent = r.end === "lost" ? r.maxHp : Math.max(1, r.hpLost);
  return Math.min(UNFINISHED_MOST * r.maxHp, spent / Math.max(1e-9, 1 - r.foesLeft));
}

/** The act ahead from where `state` stands between fights, as the chain walks it: the map, else the lead board with no harder lead to come. */
function walkFrom(game: Game, state: GameState): Walk {
  const obs = observe(game, state);
  const walk = mapWalk(game, obs) ?? boardWalk(game, obs, { hardShare: 0 });
  if (walk === null) throw new Error(`no way ahead to walk from ${state.screen.screen} (act ${state.run.act}, day ${state.run.day})`);
  return walk;
}

/**
 * The act's trials for the run on `seed`. The set's own key is one for every run of a game with no map, so its shuffles
 * would be too, and their luck would not go away however many runs were scored. By the seed, two ways of drafting still
 * meet the same shuffles on the same seed.
 */
export function seededSet(game: Game, state: GameState, seed: number): TrialSet {
  const set = trialSet(game, state);
  return { ...set, key: mix(set.key, seed) };
}

/** Scores the deck `state` holds as its act starts, with `samples` of each trial of `seed` played by `pilot`. */
export function scoreDeck(game: Game, state: GameState, pilot: Pilot, samples: number, seed: number): DeckScore {
  const walk = walkFrom(game, state);
  const set = seededSet(game, state, seed);
  const trials = trialsOf(game, set, pilot, { cache: new TrialCache() });
  const play: ConstructorParameters<typeof RouteLoss>[1]["play"] = (option, k, of) => runTrials(trials, state, option, k, of);
  const economy = chainEconomy(game, observe(game, state));
  const after = (): number => 1;

  const real = new RouteLoss(game, { state, set, samples, play });
  const chain = routeChain({ ...economy, loss: (f) => real.of(f), after });
  const through = chain.value(walk, startAt(state.run.hp));
  const throughFull = chain.value(walk, startAt(economy.maxHp));

  const priced = new RouteLoss(game, { state, set, samples, play, endOf: unfinished });
  const lives = (health: number): boolean => routeChain({ ...economy, maxHp: health, loss: (f) => priced.of(f), after }).value(walk, startAt(health)) >= 0.5;
  let lo = 0;
  let hi = ASKS_MOST * economy.maxHp;
  const asks = lives(hi);
  while (asks && hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2);
    if (lives(mid)) hi = mid;
    else lo = mid;
  }

  const roleOf = new Map(set.trials.map((t) => [t.caseId, t.role]));
  const ready = set.trials.filter((t) => t.role === "ready" && !real.results.has(t.caseId));
  const readies = new Map(ready.map((t) => [t.caseId, [] as TrialResult[]]));
  for (let k = 0; k < samples; k++) play(null, k, ready).forEach((r, i) => readies.get(ready[i]!.caseId)!.push(r));
  const read = (role: TrialRole, id: Trial["caseId"], rs: readonly TrialResult[]): FightRead => ({
    role,
    case: id,
    lost: rs.map((r) => Math.round(r.hpLost)),
    foes: rs.map((r) => (r.end === "won" ? 0 : r.end === "cut" ? null : Math.round(r.foesLeft * 1000) / 1000)),
    turns: rs.map((r) => r.turns),
  });
  const tierRole = (id: Trial["caseId"]): TrialRole => (game.content.cases[id]?.tier === "elite" ? "hard" : "plain");
  return {
    act: state.run.act,
    hp: state.run.hp,
    maxHp: economy.maxHp,
    samples,
    through,
    throughFull,
    asks: asks ? hi : null,
    fights: [...[...real.results].map(([id, rs]) => read(roleOf.get(id) ?? tierRole(id), id, rs)), ...[...readies].map(([id, rs]) => read("ready", id, rs))],
  };
}

// ---------------------------------------------------------------------------
// The two jobs (jobs.ts)

/** A state as text, packed: a run's is some tens of kilobytes. */
export const packState = (s: GameState): string => gzipSync(JSON.stringify(s)).toString("base64");
export const unpackState = (t: string): GameState => JSON.parse(gunzipSync(Buffer.from(t, "base64")).toString("utf8")) as GameState;

type On = { readonly game: GameRef; readonly spec: BotSpec; readonly overrides: Overrides };

export type DeckStartsJob = On & { readonly seed: number; readonly difficulty: Difficulty };

/** An act as the run came to it: its deck ("+" after a card for each tier it was raised) and its state, packed. */
export type DeckStart = { readonly act: number; readonly hp: number; readonly deck: readonly string[]; readonly relics: readonly string[]; readonly state: string };

export type DeckRun = {
  readonly seed: number;
  readonly result: "won" | "lost" | "capped" | "stalled";
  readonly act: number;
  readonly day: number;
  readonly seconds: number;
  readonly deck: readonly string[];
  readonly starts: readonly DeckStart[];
};

const cardsOf = (s: GameState): string[] => Object.values(s.run.deck).map((c) => `${c.card}${"+".repeat(c.tier)}`).sort();

/** Plays a run by `bot`; the first state between fights of each act after the first, where the way on is chosen. */
export function playStarts(game: Game, bot: Bot, seed: number, difficulty: Difficulty, over: Overrides = NO_OVERRIDES): DeckRun {
  const starts: DeckStart[] = [];
  let last: GameState | null = null;
  const seen = new Set<number>([1]);
  const row = playMeasuredRun(game, seed, bot, newStats(), {
    difficulty,
    cap: 20_000,
    tier0: "off",
    relics: over.relics ?? [],
    cards: over.cards ?? [],
    onStep: ({ after }) => {
      last = after;
      if (after.screen.screen !== "board" || seen.has(after.run.act)) return;
      seen.add(after.run.act);
      starts.push({ act: after.run.act, hp: after.run.hp, deck: cardsOf(after), relics: [...after.run.relics], state: packState(after) });
    },
  });
  return { seed, result: row.result, act: row.act, day: row.day, seconds: Math.round(row.seconds * 10) / 10, deck: last === null ? [] : cardsOf(last), starts };
}

export async function deckStarts(job: DeckStartsJob): Promise<DeckRun> {
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  return playStarts(game, makeBot(game, job.spec), job.seed, job.difficulty, job.overrides);
}

/** Who fights the trials: "cheap", the trials' own quick player; "own", the search of the player that played the run. */
export type PilotName = "cheap" | "own";

/** `spec`: the player whose numbers the pilot fights by; it must be one spec for every deck that is compared. `seed`: the run's. */
export type DeckScoreJob = On & { readonly seed: number; readonly state: string; readonly pilot: PilotName; readonly samples: number };

export async function deckScore(job: DeckScoreJob): Promise<DeckScore & { readonly seconds: number }> {
  const from = performance.now();
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const o = botOptions(job.spec);
  const score = scoreDeck(game, unpackState(job.state), job.pilot === "own" ? t2Pilot(game, o, {}) : t2Pilot(game, o), job.samples, job.seed);
  return { ...score, seconds: Math.round((performance.now() - from) / 100) / 10 };
}
