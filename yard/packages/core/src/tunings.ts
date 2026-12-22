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

import type { CardDef, Content } from "./content.ts";
import { indexById } from "./content.ts";
import type { NonEmpty } from "./symbols.ts";
import type { Game } from "./rules.ts";
import type { GameState, RunState } from "./state.ts";
import { contentHash } from "./rng.ts";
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
  /** A deal the player takes at a run's start, by its id (deals.ts), and not a tuning of the game: `title` is its name, `about` its face. */
  readonly deal?: string;
  /** What a run under that deal is never offered, by id (deals.ts `DealFile.leaves`). */
  readonly leaves?: readonly string[];
  /** The cards only a run under that deal holds (deals.ts `DealFile.adds`). */
  readonly adds?: readonly CardDef[];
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
  let content: unknown = t.deal === undefined ? base : { ...base, deal: t.deal, ...(t.leaves === undefined ? {} : { notOffered: t.leaves }) };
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
 * as it is; a foe about to make a move that is gone makes the one its pattern has there now. A state of a retired build (Game.retired) goes on as the game's own, and the tuning it named goes. A game
 * with `anyBuild` takes a state of any other build too, under the tuning or the deal its run was started with, where the
 * game still has it. Null when the state is this build's, or a build's the game does not take, when it names a tuning,
 * card or relic that is gone, or cannot be shown or played on: such a save is another build's (the one-tuning check,
 * 2026-12-08: Her Mark renamed the relic four_dollars to float, and a loose save that held it was continued and then
 * threw "unknown relic four_dollars" as it was shown; the Beast's lead, 2026-12-22: a run with a deal was refused, and a
 * save that is shown may still throw at its first action, so each is taken once on a copy).
 */
export function continueRetired(game: Game, state: GameState): GameState | null {
  const named = state.run.tuning ?? null;
  const listed = game.retired?.find((r) => r.contentHash === state.contentHash);
  if (listed === undefined ? game.anyBuild !== true : listed.name !== named) return null;
  if (listed === undefined && named !== null && game.tunings?.list.some((t) => t.name === named) !== true) return null;
  const under = listed === undefined ? gameForRun(game, state.run) : game;
  const hash = contentHash(under.content);
  if (state.contentHash === hash) return null;
  const { tuning: _dropped, ...run } = state.run;
  const moved: GameState = cloneState({ ...state, contentHash: hash, run: { ...run, ...runTuning(under) } });
  const { cards, relics } = under.content;
  if (!Object.values(moved.run.deck).every((c) => Object.hasOwn(cards, c.card)) || !moved.run.relics.every((r) => Object.hasOwn(relics, r))) return null;
  try {
    if (moved.screen.screen === "encounter") showMovesGone(encSim({ game: under, state: moved, log: createLog(false) }));
    observe(under, moved);
    if (!legalActions(under, moved).every((l) => step(under, moved, l.action, { events: false }).ok)) return null;
  } catch {
    return null;
  }
  return moved;
}
