// The fight a run stands in, kept so that it can be begun again (the owner, 2026-12-24, "Why did I lose?"): the state it
// began in and the keys taken since, in the run's save and nowhere else. It is kept whether RECORD RUNS is on or off, for
// it is no record: nothing of it is ever sent, and a new run writes over it. With it stand the run's fights so far and the
// health each cost, so that the one that cost the most can be named. Pure: no DOM, no store.

import type { RunMark } from "@yard/protocol";
import type { ActionKey, Engine, GameShape, StateOf } from "../engine.ts";
import type { UndoHistory } from "../game.ts";
import { stateHash } from "../../../protocol/src/runlog/hash.ts";
import { seenIn } from "../session/seen.ts";
import { TOLD_WORDS } from "../kept/words.ts";
import type { Told } from "./talk.ts";

/** A fight behind the run: its name, and the health it cost. */
export type Fought = { readonly name: string; readonly cost: number };

/**
 * A fight and what was done in it. `id` and `name` are its encounter's, null in one a run was in already when it was first
 * kept, as `hp`, the health it began with. `whole` is false for one kept from somewhere in its middle: a save of a build
 * that kept none, or one whose first turns this build plays otherwise. `before`: the run's fights until then, null where
 * some of them are not known.
 */
export type FightKept<G extends GameShape = GameShape> = {
  readonly id: string | null;
  readonly name: string | null;
  readonly hp: number | null;
  readonly whole: boolean;
  readonly base: StateOf<G>;
  readonly keys: readonly ActionKey[];
  readonly before: readonly Fought[] | null;
  /** The run was lost in it, and it is what the ending asks about. */
  readonly lost?: true;
  /** What "Why did I lose?" found, once it had found all of it: it stands there from then on, in a later build without its `show`. */
  readonly told?: Told;
};

/** What a save keeps: the fight the run stands in or was lost in, or the fights behind it alone, between two of them. */
export type FightsKept<G extends GameShape = GameShape> = { readonly now: FightKept<G> | null; readonly before: readonly Fought[] | null };

type Reads<G extends GameShape> = Pick<Engine<G>, "marks" | "opening" | "observe" | "step" | "legal">;

/** What a run keeps where a fight or a stop begins, after the fights `before`: nothing yet, or the fight that opens there. */
export function keptAt<G extends GameShape>(engine: Reads<G>, state: StateOf<G>, before: FightsKept<G>["before"] = []): FightsKept<G> {
  const opens = engine.opening?.(seenIn(engine, state)) ?? null;
  return { now: opens === null ? null : { id: opens.id, name: opens.name, hp: opens.hp, whole: true, base: state, keys: [], before }, before };
}

/** What is kept after a step: `marks` are the step's own (Engine.marks), `after` the state it leads to. */
export function keptAfter<G extends GameShape>(was: FightsKept<G>, key: ActionKey, marks: readonly RunMark[], after: StateOf<G>, ended: "won" | "lost" | null): FightsKept<G> {
  let { now, before } = was;
  if (now !== null) now = { ...now, keys: [...now.keys, key] };
  for (const m of marks) {
    if (m.t === "fought") {
      if (ended === "lost" && m.result === "lost" && now !== null) return { now: { ...now, lost: true }, before };
      if (now !== null) before = before === null || now.name === null || now.hp === null ? null : [...before, { name: now.name, cost: now.hp - m.hp }];
      now = null;
    } else if (m.t === "fight") now = { id: m.id, name: m.name, hp: m.hp, whole: true, base: after, keys: [], before };
  }
  return { now, before };
}

/** What was kept `steps` steps before, where none of them ended a fight or began one; where one did, the fight is not known. */
export function keptBack<G extends GameShape>({ now, before }: FightsKept<G>, steps: number): FightsKept<G> {
  if (now === null) return { now, before };
  const { lost: _, told: __, ...fight } = now;
  return now.keys.length < steps ? { now: null, before: null } : { now: { ...fight, keys: now.keys.slice(0, now.keys.length - steps) }, before };
}

type Undone<G extends GameShape> = Pick<UndoHistory<G>, "base" | "keys" | "near"> | null;

/**
 * The run of a save that kept no fight: where it stands in one, the fight from here on, or from the oldest step in it that the
 * save's undo has at hand. An undo can go back over whole fights, and one of another build may lead elsewhere in this one.
 */
export function keptFrom<G extends GameShape>(engine: Reads<G>, state: StateOf<G>, undo: Undone<G>): FightsKept<G> {
  const fightAt = (s: StateOf<G>) => engine.opening?.(seenIn(engine, s)) ?? null;
  const inFight = fightAt(state);
  if (inFight === null) return { now: null, before: null };
  const { at, state: from } = undo?.near ?? { at: 0, state: undo?.base ?? state };
  const steps = ((undo?.keys ?? []) as readonly ActionKey[]).slice(at), states = statesOf(engine, { base: from, keys: steps });
  const fight = { id: inFight.id, name: inFight.name, hp: null, whole: false, before: null };
  if (states === null || stateHash(states.at(-1)!) !== stateHash(state)) return { now: { ...fight, base: state, keys: [] }, before: null };
  const began = states.findLastIndex((s) => fightAt(s)?.id !== inFight.id) + 1;
  return { now: { ...fight, base: states[began]!, keys: steps.slice(began) }, before: null };
}

/** The states of a fight kept, from its first to where its keys lead; null where this build refuses one of them. */
export function statesOf<G extends GameShape>(engine: Pick<Engine<G>, "step">, fight: Pick<FightKept<G>, "base" | "keys">): readonly StateOf<G>[] | null {
  const out: StateOf<G>[] = [fight.base];
  try {
    for (const key of fight.keys) {
      const r = engine.step(out.at(-1)!, key);
      if (!r.ok) return null;
      out.push(r.state);
    }
  } catch {
    return null;
  }
  return out;
}

/**
 * What a run gone on with keeps. A save of this build is taken at its word. One carried over from another build
 * (`carried`: its base moved onto this one, or null where it cannot be) stands only if its keys still lead to where the run
 * is; else the fight goes on from here. One a player has been told about stands with what he was told. Regression (a player by hand,
 * 2026-12-28): with a new build between the loss and his second look his last page had neither the question nor the answer.
 */
export function keptOn<G extends GameShape>(engine: Reads<G>, saved: FightsKept<G> | null, state: StateOf<G>, undo: Undone<G>, carried: boolean): FightsKept<G> {
  if (saved === null) return keptFrom(engine, state, undo);
  if (saved.now === null || !carried || saved.now.told !== undefined) return saved;
  const end = statesOf(engine, saved.now)?.at(-1);
  if (end !== undefined && stateHash(end) === stateHash(state)) return saved;
  const from = keptFrom(engine, state, undo).now;
  if (from === null) return { now: saved.now.lost === true ? unasked(saved.now, state) : null, before: saved.before };
  return { now: { ...from, name: saved.now.name, hp: saved.now.hp, before: saved.now.before }, before: saved.before };
}

/** A lost fight that this build cannot begin again, and nobody had asked about: his last page says so where it would ask. `now`: the state the run ended in. */
const unasked = <G extends GameShape>(fight: FightKept<G>, now: StateOf<G>): FightKept<G> => ({ ...fight, base: now, keys: [], whole: false, told: { lines: [TOLD_WORDS.why], end: "cannot" } });

const isObj = (x: unknown): x is Readonly<Record<string, unknown>> => typeof x === "object" && x !== null && !Array.isArray(x);
const textOf = (x: unknown): string | null => (typeof x === "string" ? x : null);
const numberOf = (x: unknown): number | null => (typeof x === "number" && Number.isFinite(x) ? x : null);

function foughtOf(x: unknown): readonly Fought[] | null {
  if (!Array.isArray(x)) return null;
  const all = x.flatMap((f: unknown) => (isObj(f) && typeof f["name"] === "string" && typeof f["cost"] === "number" ? [{ name: f["name"], cost: f["cost"] }] : []));
  return all.length === x.length ? all : null;
}

/** A fight of a save another build wrote, on what this one makes of the state it began in (`base`, null for nothing); null where it cannot be begun again and nothing was told of it. */
export function fightCarried<G extends GameShape>(fight: FightKept<G>, base: StateOf<G> | null, now: StateOf<G>): FightKept<G> | null {
  if (fight.told === undefined) return base !== null ? { ...fight, base } : fight.lost === true ? unasked(fight, now) : null;
  const { show: _, ...told } = fight.told;
  return { ...fight, ...(base === null ? { base: now, keys: [], whole: false } : { base }), told };
}

const ENDS: readonly unknown[] = ["found", "nothing", "cannot"];
function toldOf(x: unknown): Told | null {
  if (!isObj(x) || !Array.isArray(x["lines"]) || !x["lines"].every((l) => typeof l === "string") || !ENDS.includes(x["end"])) return null;
  const { lines, end, show } = x as { readonly lines: readonly string[]; readonly end: Told["end"]; readonly show?: unknown };
  return { lines, end, ...(isObj(show) && Array.isArray(show["ways"]) ? { show: show as unknown as NonNullable<Told["show"]> } : {}) };
}

/** What a save says it kept, or null for one of a build that kept nothing, or nonsense. The states are read by the engine that wrote them. */
export function fightsKeptOf<G extends GameShape>(x: unknown): FightsKept<G> | null {
  if (!isObj(x)) return null;
  const before = foughtOf(x["before"]), n = x["now"];
  if (!isObj(n)) return { now: null, before };
  const keys = n["keys"];
  if (n["base"] === undefined || n["base"] === null || !Array.isArray(keys) || !keys.every((k) => typeof k === "string")) return { now: null, before: null };
  return { now: { id: textOf(n["id"]), name: textOf(n["name"]), hp: numberOf(n["hp"]), whole: n["whole"] === true, base: n["base"] as StateOf<G>, keys: keys as ActionKey[], before: foughtOf(n["before"]), ...(n["lost"] === true ? { lost: true as const } : {}), ...((told) => (told === null ? {} : { told }))(toldOf(n["told"])) }, before };
}
