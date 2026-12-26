// Named tunings (2026-12-06, BRIEF 5.11: "If I say, 'The game feels tight and I want you to make it loose,' and then I
// want you to additionally go and make it extra loose. And let me play both"). One source tree carries several sets
// of numbers for one game. A tuning sets numbers, costs, caps, rarities, the economy and enemy sizes by content path;
// it never forks the card list or the rules' structure, so each value it sets replaces a value of the same kind (a
// number by a number, a word by a word, a list of words or numbers by another). Card text is rendered from the
// numbers, so a tuned card says what it does. A number a numbered rule states as text (noir's economy, its status
// factors) is the exception: a tuning that moved it would make that rule lie, so it stays until the rules read it.
//
// A run is started under one tuning and keeps it: the run's state names it (RunState.tuning, absent for the game's
// default), its content hash is the tuned content's, so a save, a replay and the trace each know which game they
// belong to. Callers pick the game a state plays under with `gameForRun`.

import type { CardDef, Carves, Content, DealRules } from "./content.ts";
import { indexById } from "./content.ts";
import type { NonEmpty } from "./symbols.ts";
import type { LegalAction } from "./actions.ts";
import type { Game } from "./rules.ts";
import type { CardUid } from "./ids.ts";
import type { GameState, RunState } from "./state.ts";
import { contentHash } from "./rng.ts";
import type { Json } from "./mechanic.ts";
import { initEncMech, initRunMech } from "./mechanic.ts";
import { observe } from "./observe.ts";
import { cloneState } from "./engine/clone.ts";
import { showMovesGone } from "./engine/intents.ts";
import { createLog } from "./engine/log.ts";
import { encSim } from "./engine/lookup.ts";
import { legalActions, step } from "./engine/step.ts";

/** A tuning's name as a save, a replay and a flag spell it ("extra-loose"). */
export type TuningName = string;

/** A value a tuning may set: a leaf of the content, or a list of leaves (a card's keywords, a table of odds). */
export type TuningValue = number | string | boolean | readonly (number | string)[];

export type NamedTuning = {
  readonly name: TuningName;
  /** As the screen shows it: "Extra loose". */
  readonly title: string;
  /** One sentence: what this tuning is for. */
  readonly about: string;
  /** Dotted content paths ("cards.bad_temper.base.cost") and the value each takes. The default's is empty. */
  readonly sets: Readonly<Record<string, TuningValue>>;
  /** Made to measure the game with, by whoever names it (`--tuning core-ash`): no player is offered it. */
  readonly measure?: true;
  /** A deal the player takes at a run's start, by its id (deals.ts), and not a tuning of the game: `title` is its name, `about` its face. */
  readonly deal?: string;
  /** What a run under that deal is never offered, by id (deals.ts `DealFile.leaves`). */
  readonly leaves?: readonly string[];
  /** The cards only a run under that deal holds (deals.ts `DealFile.adds`). */
  readonly adds?: readonly CardDef[];
  /** That a run under that deal starts with a big deck and cuts it down (deals.ts `DealFile.carves`). */
  readonly carves?: Carves;
  /** What that deal changes past the pack's numbers (deals.ts `DealFile.rules`). */
  readonly rules?: DealRules;
};

/**
 * A build the owner played whose runs go on: a tuning the game had before it was folded into the content or dropped (the
 * first game's loose and extra loose, 2026-12-08, BRIEF 5.19: "we shouldn't have two selectors"), or the content a hosted
 * build had before the pool changed (the first game's before its doubled pool, 2026-12-20). Its name as a state spelled it
 * (null for the default of its day, which a state did not spell) and the content hash its states carried.
 */
export type RetiredTuning = { readonly name: TuningName | null; readonly contentHash: string };

export type Tunings = {
  /** The content as written: the default tuning's. */
  readonly base: Content;
  /** Every tuning the game offers, the default first (it sets nothing). */
  readonly list: NonEmpty<NamedTuning>;
  /** What the game asks of its deals past laying three out after a win on Hard (deals.ts); absent for a game that asks nothing. */
  readonly asks?: DealAsks;
};

export type DealAsks = {
  /**
   * A run lost on Hard in this act, or a later one, lays one deal out for the next, and each such run one more, up to
   * three. (2026-12-23, asked for so: with one run on Hard in ten won, half the players had met no deal in six runs.)
   */
  readonly lostIn: number;
};

function isLeaf(v: unknown): v is number | string | boolean {
  return typeof v === "number" || typeof v === "string" || typeof v === "boolean";
}

function kindOf(v: unknown): string {
  if (isLeaf(v)) return typeof v;
  if (Array.isArray(v) && v.every((x) => typeof x === "number" || typeof x === "string")) return "list";
  return v === null ? "null" : typeof v;
}

function sameKind(old: unknown, value: unknown): boolean {
  const k = kindOf(old);
  return (k === "number" || k === "string" || k === "boolean" || k === "list") && k === kindOf(value);
}

/**
 * A copy of `obj` with the value at `path` replaced, copying only the objects along the path. Fails on a path that
 * does not exist, so a typo cannot pass silently.
 */
export function setContentPath(obj: unknown, path: readonly string[], value: unknown, whole: readonly string[] = path): unknown {
  if (path.length === 0) return value;
  const [head, ...rest] = path as [string, ...string[]];
  if (obj === null || typeof obj !== "object" || !(head in (obj as object))) throw new Error(`path ${whole.join(".")} does not exist (at "${head}")`);
  if (Array.isArray(obj)) {
    const copy = [...obj];
    copy[Number(head)] = setContentPath(copy[Number(head)], rest, value, whole);
    return copy;
  }
  const record = obj as Record<string, unknown>;
  return { ...record, [head]: setContentPath(record[head], rest, value, whole) };
}

/** The value at a dotted path, or undefined when the path does not exist. */
export function contentAt(obj: unknown, path: string): unknown {
  let at: unknown = obj;
  for (const key of path.split(".")) {
    if (at === null || typeof at !== "object" || !(key in (at as object))) return undefined;
    at = (at as Record<string, unknown>)[key];
  }
  return at;
}

/**
 * Why a tuning cannot apply to `base`, one line a path; empty when it applies: every path exists, holds a number, a
 * word, a yes-or-no or a list of numbers or words, takes a value of the same kind, and changes it.
 */
export function tuningFaults(base: Content, t: NamedTuning): string[] {
  const out: string[] = [];
  for (const [path, value] of Object.entries(t.sets)) {
    const old = contentAt(base, path);
    if (old === undefined) out.push(`${t.name}: ${path} does not exist`);
    else if (!sameKind(old, value)) out.push(`${t.name}: ${path} holds a ${kindOf(old)} and cannot take ${JSON.stringify(value)} (a tuning changes numbers and words, never the content's structure)`);
    else if (JSON.stringify(old) === JSON.stringify(value)) out.push(`${t.name}: ${path} is already ${JSON.stringify(value)}`);
  }
  for (const id of t.leaves ?? []) if (!Object.hasOwn(base.cards, id) && !Object.hasOwn(base.relics, id)) out.push(`${t.name}: it leaves out ${id}, which is no card or relic`);
  for (const { id } of t.adds ?? []) if (Object.hasOwn(base.cards, id)) out.push(`${t.name}: it adds ${id}, which is a card already`);
  return out;
}

/** The content under a tuning; under a deal, it names the deal (`Content.deal`). Fails on any of tuningFaults. */
export function applyTuning(base: Content, t: NamedTuning): Content {
  const faults = tuningFaults(base, t);
  if (faults.length > 0) throw new Error(`tuning ${t.name} does not apply:\n  ${faults.join("\n  ")}`);
  let content: unknown = t.deal === undefined ? base : { ...base, deal: t.deal, ...(t.leaves === undefined ? {} : { notOffered: [...(base.notOffered ?? []), ...t.leaves] }), ...(t.carves === undefined ? {} : { carves: t.carves }), ...(t.rules === undefined ? {} : { dealRules: t.rules }) };
  if (t.adds !== undefined) content = { ...(content as Content), cards: { ...base.cards, ...indexById(t.adds) } };
  for (const [path, value] of Object.entries(t.sets)) content = setContentPath(content, path.split("."), value);
  return content as Content;
}

/** The game's default tuning's name, or null for a game with no named tunings. */
export function defaultTuning(game: Game): TuningName | null {
  return game.tunings?.list[0].name ?? null;
}

/** The tuning the game's content is under: its own name, else the default; null for a game with no named tunings. */
export function tuningOf(game: Game): TuningName | null {
  return game.tuningName ?? defaultTuning(game);
}

/** The named tuning the game's content is under, or null for a game with no named tunings. */
export function namedTuningOf(game: Game): NamedTuning | null {
  const name = tuningOf(game);
  return game.tunings?.list.find((t) => t.name === name) ?? null;
}

const tuned = new WeakMap<Tunings, Map<TuningName, Game>>();

/**
 * The game under the named tuning. The same game when it is already under it (overrides a tool put on top survive);
 * otherwise the tuning applied to the content as written, one Game object a name, so the same tuning is the same game.
 */
export function withNamedTuning(game: Game, name: TuningName): Game {
  if (tuningOf(game) === name) return game;
  const tunings = game.tunings;
  if (tunings === undefined) throw new Error(`the game has no named tunings, so not "${name}"`);
  const t = tunings.list.find((x) => x.name === name);
  if (t === undefined) throw new Error(`no tuning "${name}": the game has ${tunings.list.map((x) => x.name).join(", ")}`);
  let byName = tuned.get(tunings);
  if (byName === undefined) tuned.set(tunings, (byName = new Map()));
  let out = byName.get(name);
  if (out === undefined) byName.set(name, (out = { ...game, content: applyTuning(tunings.base, t), tuningName: name }));
  return out;
}

/** What a run records of the game's tuning: its name, or absent for the default (so a default run's state is as before). */
export function runTuning(game: Game): { readonly tuning?: TuningName } {
  const name = tuningOf(game);
  return name === null || name === defaultTuning(game) ? {} : { tuning: name };
}

/** A run's state as it would stand under the named tuning (null for the default) on that difficulty: for a page drawn of a run nobody played. */
export function stateUnder(game: Game, state: GameState, tuning: TuningName | null, difficulty: RunState["difficulty"]): GameState {
  const { tuning: _was, ...run } = state.run;
  const under = gameForRun(game, tuning === null ? {} : { tuning });
  return { ...state, contentHash: contentHash(under.content), run: { ...run, difficulty, ...runTuning(under) } };
}

/** The game a run plays under: the game under the tuning its state names (the default when it names none). */
export function gameForRun(game: Game, run: Pick<RunState, "tuning">): Game {
  const name = run.tuning ?? defaultTuning(game);
  return name === null ? game : withNamedTuning(game, name);
}

/**
 * A state saved by an earlier build of the game, moved onto the game as it is: the state's own numbers stay (an enemy in
 * a fight keeps its HP, a rolled offer its cards) and every card, relic and enemy still to come is read from the content
 * as it is; a foe about to make a move that is gone makes the one its pattern has there now, what a module did not keep
 * yet it starts anew, and what a fight no longer keeps goes. A state of a retired build (Game.retired) goes on as the game's own, and the tuning it named goes. A game
 * with `anyBuild` takes a state of any other build too, under the tuning or the deal its run was started with, where the
 * game still has it, and one of the same content: a build may keep more of a run than the last one did, or less, and leave
 * the content alone. Null when the state is a build's the game does not take, when it names a tuning,
 * a card, a relic or a fight ahead that is gone, or cannot be shown or played on: such a save is another build's (the one-tuning check,
 * 2026-12-08: Her Mark renamed the relic four_dollars to float, and a loose save that held it was continued and then
 * threw "unknown relic four_dollars" as it was shown; the Beast's lead, 2026-12-22: a run with a deal was refused, and a
 * save that is shown may still throw at its first action, so each is taken once on a copy).
 */
export function continueRetired(game: Game, state: GameState): GameState | null {
  const named = state.run.tuning ?? null;
  const listed = game.retired?.find((r) => r.contentHash === state.contentHash);
  if (listed === undefined ? game.anyBuild !== true : listed.name !== named) return null;
  if (listed === undefined && named !== null && game.tunings?.list.some((t) => t.name === named) !== true) return null;
  // A run that names none stays on the game it is asked under: a caller may have put that under the run's deal itself.
  const under = listed === undefined && named !== null ? withNamedTuning(game, named) : game;
  const hash = contentHash(under.content);
  const { tuning: _dropped, ...run } = state.run;
  const moved = (): GameState => asKeptNow(cloneState({ ...state, contentHash: hash, run: { ...run, ...runTuning(under) } }));
  if (!stillHere(under.content, state.run)) return null;
  const whole = moved(), lacked = fillsIn(under, whole);
  // One of the same content that lacks nothing needs no trial: that takes a tenth of a second a state, and the title waits for four.
  if (!lacked && state.contentHash === hash) return whole;
  // As it was saved, if it plays so: a module may have dropped a field on purpose, and is not given it again.
  return playedOn(under, moved()) ?? (lacked ? playedOn(under, whole) : null);
}

/**
 * What a run or a fight kept once and keeps no more goes. This build's steps leave such a field as it was, so the steps
 * played again would not end in a state saved with it, and UNDO, which goes back by them, would be gone (2026-12-25:
 * `closer`, the card a fight was closed with, kept since the 22nd; most runs saved in a fight lost some of UNDO or all of it).
 *
 * For part of 2026-12-24 the last card played before a case closed came along to the next case in Harrow, for nothing until
 * it was used. In a run saved then it is a card like any other: in the deck, or in the hand for what it costs.
 */
function asKeptNow(state: GameState): GameState {
  type Gone = { along?: CardUid; lastPlayed?: CardUid; closer?: CardUid };
  delete (state.run as Gone).along;
  if (state.screen.screen !== "encounter") return state;
  const enc = state.screen.enc as typeof state.screen.enc & Gone;
  for (const h of enc.piles.hand) if (h.uid === enc.along) delete h.free;
  delete enc.along;
  delete enc.lastPlayed;
  delete enc.closer;
  return state;
}

/** Whether the content has every card and relic the run holds, and every lead and case it names that is still ahead of it. */
function stillHere(content: Content, run: RunState): boolean {
  const dealt = Object.entries(run.deal?.places ?? {}).flatMap(([act, p]) => (Number(act) < run.act || p === undefined ? [] : [p]));
  const leads = [...run.leads.map((l) => l.lead), run.tip, run.nextLead, ...dealt.flatMap((p) => [p.midpoint, ...(p.elites ?? []), ...(p.openings ?? [])])];
  const cases = [...(run.map?.stops ?? []).map((s) => s.case ?? undefined), ...Object.values(run.map?.dealt ?? {}), ...dealt.flatMap((p) => [p.boss, p.late])];
  const has = (of: object, ids: readonly (string | undefined)[]): boolean => ids.every((id) => id === undefined || Object.hasOwn(of, id));
  return has(content.cards, Object.values(run.deck).map((c) => c.card)) && has(content.relics, run.relics) && has(content.leads, leads) && has(content.cases, cases);
}

/** The state where this game can show it and take each of its legal actions, and each of the next turn's first ones, and counts right in all of them, else null. */
function playedOn(game: Game, state: GameState): GameState | null {
  const shows = (s: GameState): boolean => counts(s) && counts(observe(game, s));
  const after = (s: GameState, l: LegalAction): GameState | null => {
    const r = step(game, s, l.action, { events: false });
    return r.ok && shows(r.state) ? r.state : null;
  };
  const goesOn = (s: GameState): boolean => legalActions(game, s).every((l) => after(s, l) !== null);
  try {
    if (state.screen.screen === "encounter") showMovesGone(encSim({ game, state, log: createLog(false) }));
    if (!shows(state) || !goesOn(state)) return null;
    // A turn saved with nothing left to play breaks at the next one's first card (Only Skating's lead, 2026-12-23).
    const end = legalActions(game, state).find((l) => l.action.t === "endTurn");
    const next = end === undefined ? state : after(state, end);
    return next !== null && (next === state || goesOn(next)) ? state : null;
  } catch {
    return null;
  }
}

/** That no number in it, and none its words say, is NaN: what a sum makes of a number the save lacks ("Deal NaN damage", Moult's lead, 2026-12-23). */
function counts(x: unknown): boolean {
  if (typeof x === "number") return !Number.isNaN(x);
  if (typeof x === "string") return !/\bNaN\b/.test(x);
  return typeof x !== "object" || x === null || Object.values(x).every(counts);
}

/**
 * Puts into the state what a module keeps now and did not when the run was saved (Last Train's lead, 2026-12-22), as it
 * keeps it at a run's and a fight's start. False where nothing was lacking, and the state is as it was.
 */
function fillsIn(game: Game, state: GameState): boolean {
  const { run, screen } = state;
  let lacked = false;
  const fill = (of: { mech?: Record<string, Json> }, start: Record<string, Json> | undefined): void => {
    for (const [id, fresh] of Object.entries(start ?? {})) {
      const own = of.mech?.[id];
      const whole = own == null ? fresh : filled(own, fresh);
      if (whole === own) continue;
      of.mech = { ...of.mech, [id]: whole };
      lacked = true;
    }
  };
  try {
    fill(run, initRunMech(game, cloneState(state).run));
    if (screen.screen === "encounter") {
      const es = encSim({ game, state: cloneState(state), log: createLog(false) });
      delete es.enc.mech;
      fill(screen.enc, initEncMech(es));
    }
  } catch {
    // A module that cannot start from this run: it is another build's, and `playedOn` says so.
    return true;
  }
  return lacked;
}

/** `own` with what it lacks of `fresh`, at any depth, and `own` itself where it lacks nothing: a module may keep its fields in groups. */
function filled(own: Json, fresh: Json): Json {
  if (!isRecord(own) || !isRecord(fresh)) return own;
  const all = Object.fromEntries(Object.entries(fresh).map(([k, start]) => [k, Object.hasOwn(own, k) ? filled(own[k]!, start) : start]));
  return Object.entries(all).every(([k, v]) => Object.hasOwn(own, k) && own[k] === v) ? own : { ...own, ...all };
}

const isRecord = (x: Json | undefined): x is Readonly<Record<string, Json>> => typeof x === "object" && x !== null && !Array.isArray(x);
