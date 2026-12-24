// Fixtures for the test hooks and screenshots (SPEC §14.2 FixtureSpec): a
// seeded new run, a wiki example after some of its actions, or the wine cellar
// with its first N stated shuffles and then empty ends of turn. Fixture
// sessions never write the save unless asked.

import type { Action, CardId, CaseId, Example, FavorId, FlagId, Game, GameState, JobId, RelicId, RunExample } from "@yard/core";
import { actionKey, buildExampleState, caseDef, cloneState, contentHash, createCard, createLog, FALLS_MOST, finishEndedEncounters, gameForRun, initialRun, LAST_WAVE_AGAIN, observe, runRunExample, SCHEMA, seed, spendAction, startEncounter, step } from "@yard/core";
import { wineCellarExample } from "@yard/content-noir";
import { Session } from "../session/session.ts";
import { NEW_CLIENT_PROFILE } from "../session/profile.ts";
import { hashOf } from "../session/save.ts";
import { exampleAction } from "./example-action.ts";
// Request K9 (SPEC §13) asks the wiki to export its examples; until then the client reads them by path, as
// encounter/card/keywords.ts reads the wiki's rules.
import { wikiExamples } from "../../../../wiki/src/examples/index.ts";
import { clientExamples } from "./scenarios.ts";
import type { ReferenceId } from "./reference.ts";
import { REFERENCES, STAGE_STATES, referenceGame, referenceState } from "./reference.ts";

const REFERENCE_IDS: readonly ReferenceId[] = [...REFERENCES, ...STAGE_STATES].map((r) => r.id);

export type FixtureSpec =
  | { readonly newRun: { readonly seed: number; readonly difficulty: "regular" | "hard"; readonly coldOpen?: string; readonly tuning?: string } }
  | {
      readonly example: string;
      readonly at: "start" | "end" | number;
      /**
       * The enemies' uids left to right, an arrangement the content never deals (arrivals stand at the right, so Big
       * Sal is always left of his Goons), for measuring the stage: the maintainer asked for Big Sal between two Goons.
       */
      readonly order?: readonly number[];
    }
  | { readonly cellar: { readonly shuffles: number; readonly emptyTurns: number } }
  /** A case on its first turn (firstTurnSession), with the starting deck and any `cards` beside it, on Hard where asked. */
  | ({ readonly firstTurn: string } & FirstTurn)
  /** One of the combat screen's reference states (reference.ts), on the cases as content stages them. */
  | { readonly reference: ReferenceId }
  /** The last act's boss won on day 12, at its reward (seamSession): the step into `act` is the seam (rule 186). */
  | { readonly seam: { readonly act: 2 | 3; readonly hp?: number } }
  /** The last boss case one blow from won (endingSession): the blow plays the ending (R9; story v2 K7). */
  | { readonly ending: { readonly hp?: number } };

function act(s: Session, key: string): void {
  const r = s.act(key);
  if (!r.ok) throw new Error(`fixture action ${key} refused: ${r.reason}`);
}

/** The wine cellar with only its first `shuffles` stated shuffles, then `emptyTurns` ends of turn with nothing spent (SPEC §5.3's fixture). */
export function cellarSession(game: Game, spec: { readonly shuffles: number; readonly emptyTurns: number }): Session {
  const setup = { ...wineCellarExample.setup, shuffles: wineCellarExample.setup.shuffles.slice(0, spec.shuffles) };
  const s = new Session(game, buildExampleState(game, setup), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
  for (let i = 0; i < spec.emptyTurns; i++) act(s, actionKey(spendAction([])));
  return s;
}

/** An executable example as a starting state and the actions its script takes, in order. */
export type ExamplePlay = { readonly id: string; readonly state: GameState; readonly actions: readonly Action[] };

// The content's own by its name: its list of examples (`examples`) lies in the page's first scripts, and would bring them there.
const ALL: readonly (Example | RunExample)[] = [wineCellarExample, ...wikiExamples, ...clientExamples];

/** Every example id the fixtures can load. */
export const exampleIds: readonly string[] = ALL.map((e) => e.id);

/** A state without its forced rolls, to compare two states that differ only in the rolls an example states. */
const plain = (s: GameState): string => JSON.stringify({ ...s, run: { ...s.run, forced: {} } });

/**
 * The example's start and its actions. An encounter example's actions come from its labels. A run
 * example names offers by place, so each action is the legal one that takes its trace's state to the
 * next; the run example's own runner (core's `runRunExample`) has already checked every step.
 */
export function examplePlay(game: Game, id: string): ExamplePlay {
  const ex = ALL.find((e) => e.id === id);
  if (ex === undefined) throw new Error(`no example ${id}`);
  if (!("kind" in ex)) {
    const actions = ex.script.flatMap((st) => ("act" in st ? [exampleAction(ex.setup, st.act)] : []));
    return { id, state: buildExampleState(game, ex.setup), actions };
  }
  const report = runRunExample(game, ex);
  if (!report.ok || report.start === null) throw new Error(`example ${id} does not run: ${JSON.stringify(report.failures[0] ?? null)}`);
  const first = report.trace[0]?.before ?? report.start.state;
  const actions: Action[] = [];
  for (const t of report.trace) {
    const want = plain(t.after);
    // A scry's answer is any order of any of its cards, and the observation lists only a menu of them (rules 86-87,
    // BRIEF 5.12): the answer is the window the step left.
    const b = t.before.screen;
    const a = t.after.screen;
    if (b.screen === "encounter" && b.enc.pending?.choice.choice === "scryPlace" && a.screen === "encounter") {
      actions.push({ t: "scryPlace", window: [...a.enc.piles.window] });
      continue;
    }
    const legal = observe(game, t.before).legal.find((l) => {
      // A forced shuffle throws when another action leaves a different pile to shuffle.
      try {
        const r = step(game, t.before, l.action);
        return r.ok && plain(r.state) === want;
      } catch {
        return false;
      }
    });
    if (legal === undefined) throw new Error(`example ${id}: no legal action makes step ${t.at}`);
    actions.push(legal.action);
  }
  return { id, state: first, actions };
}

/** An executable example after `at` of its actions, content's or the wiki's; with `order`, its enemies then stand in that order. */
export function exampleSession(game: Game, id: string, at: "start" | "end" | number, order?: readonly number[]): Session {
  if (order === undefined) {
    const play = examplePlay(game, id);
    const n = at === "start" ? 0 : at === "end" ? play.actions.length : at;
    const s = new Session(game, play.state, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
    for (const a of play.actions.slice(0, n)) act(s, actionKey(a));
    return s;
  }
  return new Session(game, exampleState(game, id, at, order), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
}

/** The state exampleSession opens on (the graphics loop's frames record it). */
export function exampleState(game: Game, id: string, at: "start" | "end" | number, order?: readonly number[]): GameState {
  const play = examplePlay(game, id);
  const n = at === "start" ? 0 : at === "end" ? play.actions.length : at;
  let state = play.state;
  for (const a of play.actions.slice(0, n)) {
    const r = step(game, state, a, { events: false });
    if (!r.ok) throw new Error(`fixture action ${actionKey(a)} refused`);
    state = r.state;
  }
  if (order === undefined) return state;
  const moved = cloneState(state);
  if (moved.screen.screen !== "encounter") throw new Error(`example ${id} is not in an encounter at ${at}`);
  const enc = moved.screen.enc;
  if (order.length !== enc.enemies.length || !order.every((uid) => enc.enemies.some((e) => e.uid === uid))) throw new Error(`order ${order.join(",")} does not name the enemies on the board`);
  enc.enemies = order.map((uid) => enc.enemies.find((e) => e.uid === uid)!);
  return moved;
}

/**
 * An Act 1 case on its first turn as a run meets it: the starter deck at full HP, a street case on day 2, and Night
 * Court closed, so the Ragman's Debtors wear faces the run has met (rule 146) as a run that reaches him has. Built by
 * the engine's own run and encounter start, so everything on the screen is the engine's (screen M3's pictures).
 */
export function firstTurnSession(game: Game, id: string, how: FirstTurn = {}): Session {
  return new Session(game, firstTurnState(game, id, how), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
}

export type FirstTurn = { /** One of its men left, one blow from won. */ readonly oneBlow?: true; readonly seed?: number; readonly hard?: true; readonly cards?: readonly string[]; readonly day?: number; /** The kind of lead it came as (content-noir/src/jobs.ts), "quiet_job". */ readonly job?: string; /** What the run has done, for the men who come of it. */ readonly flags?: readonly string[]; /** What it holds. */ readonly relics?: readonly string[]; /** Who owes it one. */ readonly favors?: readonly string[] };

/** The state firstTurnSession opens on. */
export function firstTurnState(game: Game, id: string, how: FirstTurn = {}): GameState {
  const caseId = id as CaseId;
  const run = initialRun(game, { seed: seed(how.seed ?? 1), difficulty: how.hard === true ? "hard" : "regular", forced: {}, hp: game.content.economy.maxHp, gold: 99, relics: (how.relics ?? []) as RelicId[], flags: (how.flags ?? []) as FlagId[] });
  run.closed = [NIGHT_COURT];
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  if (how.day !== undefined) run.day = how.day;
  if (how.favors !== undefined) run.favors = how.favors as readonly FavorId[];
  for (const card of how.cards ?? []) createCard(run, card as CardId, 0, "run", "start");
  startEncounter(sim, { caseId, soured: false, job: how.job === undefined ? undefined : { id: how.job as JobId, since: run.day }, street: caseDef(game.content, caseId).street ? { act: run.act, day: 2 } : null });
  finishEndedEncounters(sim);
  return how.oneBlow === true ? oneBlowLeft(state) : state;
}

const NIGHT_COURT = "night_court" as CaseId;

/**
 * The act before `act` at its boss's reward (rule 101), the boss case won on day 12 (its fallback form): answering the
 * boss relic and the rare card is the step that ends the act (rule 186), so a test or a spec can play the seam in full.
 * Built by the engine's own run, encounter start and close, so everything after is the engine's.
 */
export function seamState(game: Game, act: 2 | 3, hp?: number): GameState {
  const { state, sim } = bossCase(game, act - 1, hp);
  if (state.screen.screen !== "encounter") throw new Error("the boss case did not start");
  state.screen.enc.outcome = "victory";
  finishEndedEncounters(sim);
  if ((state.screen.screen as string) !== "reward") throw new Error(`not at the boss's reward: ${state.screen.screen}`);
  return state;
}

/** A fight one blow from won: one of its men left, at 1 HP, fallen as often as he gets up again, and every wave come in as often as it can (rule 182). */
export function oneBlowLeft(state: GameState): GameState {
  if (state.screen.screen !== "encounter") throw new Error("not in a fight");
  const enc = state.screen.enc;
  enc.enemies = [{ ...enc.enemies[0]!, hp: 1, falls: FALLS_MOST }];
  enc.waves = enc.waves.map((w) => ({ ...w, due: null, came: LAST_WAVE_AGAIN + 1 }));
  return state;
}

/**
 * The last act's boss case one blow from won, its fallback form on its first turn. A hit on the man left wins the run
 * (rule 102), and that step's events carry the ending's pictures (R9), so a test plays the ending as a player meets it
 * (story v2 K7).
 */
export function endingState(game: Game, hp?: number): GameState {
  const { state } = bossCase(game, game.content.acts[game.content.acts.length - 1]!.act, hp);
  return oneBlowLeft(state);
}

/** Act `act`'s boss case started on day 12, its fallback form, by the engine's own run and encounter start. */
function bossCase(game: Game, act: number, hp?: number): { readonly state: GameState; readonly sim: { readonly game: Game; readonly state: GameState; readonly log: ReturnType<typeof createLog> } } {
  const before = game.content.acts.find((a) => a.act === act);
  if (before === undefined) throw new Error(`no act ${act}`);
  const run = initialRun(game, { seed: seed(1), difficulty: "regular", forced: {}, hp: hp ?? Math.floor(game.content.economy.maxHp / 2), gold: 99, relics: [], flags: [] });
  run.act = before.act;
  run.day = game.content.economy.daysPerAct;
  run.closed = [NIGHT_COURT];
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(game.content), run, screen: { screen: "board" } };
  const sim = { game, state, log: createLog(false) };
  startEncounter(sim, { caseId: before.boss.fallback, soured: false, street: null });
  return { state, sim };
}

export function seamSession(game: Game, act: 2 | 3, hp?: number): Session {
  return new Session(game, seamState(game, act, hp), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
}

export function endingSession(game: Game, hp?: number): Session {
  return new Session(game, endingState(game, hp), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
}

/**
 * A save (a GameState as the engine writes it: a frame of the graphics loop, loops/README.md) as a fixture session, on
 * the game whose content it was written from: the page's under the variant the state names (a frame of
 * `pnpm game:frames --tuning NAME`), or a reference state's staged game.
 */
export function saveSession(game: Game, save: GameState): Session {
  const played = (g: Game): Game | null => {
    try {
      return gameForRun(g, save.run);
    } catch {
      return null;
    }
  };
  const on = [game, ...REFERENCE_IDS.map(referenceGame)].find((g) => [g, played(g)].some((x) => x !== null && hashOf(x) === save.contentHash));
  if (on === undefined) throw new Error(`the save is from other content (${save.contentHash})`);
  return new Session(on, save, { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
}

/** A reference state (reference.ts) as a fixture session, on the staged game, so the screen reads the staged cases. */
export function referenceSession(id: ReferenceId): Session {
  return new Session(referenceGame(id), referenceState(id), { mode: "fixture", store: null, profile: NEW_CLIENT_PROFILE });
}
