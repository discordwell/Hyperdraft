// A run of MAKE THEM WORK! on disk, laid out as a session's (../store.ts):
//   session.json   the game, the difficulty, and the name of the place where the rest is kept (../kept.ts)
//   log.jsonl      a line per command: what was typed, what happened
//   rejects.jsonl  a line per command that was refused
// and apart from it, for its player must not see it: session.json with the seed, or with the run it was opened from.
// The state is not kept: the run is played again from its log, and UNDO needs the way there anyway.

import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { GameState } from "@yard/core";
import type { ActionKey } from "../../../shell/src/engine.ts";
import { beginsAt, floorOf, stepped, wayFrom } from "../../../shell/src/session/way.ts";
import type { Begins, Taken, Way as PageWay } from "../../../shell/src/session/way.ts";
import { stateHash } from "../hash.ts";
import { keepAway, keptOf } from "../kept.ts";
import { FILES, StoreError } from "../store.ts";
import { GAME, newRun } from "./game.ts";
import type { Difficulty, Mtw, RunState, Shown } from "./game.ts";

/** `start`: the run it was opened from (`open`), in place of a seed. */
export type Meta = { readonly game: string; readonly difficulty: Difficulty; readonly seed?: number; readonly start?: RunState };
/** `key`: the run's own, or `UNDO`. `after`: the hash of the run once it was done. */
export type Line = { readonly line: number; readonly key: string; readonly words: string; readonly happened: readonly string[]; readonly after: string };
export type Refusal = { readonly afterLine: number; readonly command: string; readonly reason: string };

/** A step that still stands: what the game says it told, and what its fight showed. */
export type Step = { readonly key: string; readonly words: string; readonly before: RunState; readonly after: RunState; readonly told: readonly string[]; readonly shown: readonly Shown[]; readonly reveals: boolean };
/** `back`: the page's own way back over these steps, which forgets with each step what UNDO reaches no more; none before the first. */
export type Way = { readonly difficulty: Difficulty; readonly start: RunState; readonly steps: readonly Step[]; readonly back?: PageWay<null> };
export const UNDO = "undo";
export const stateOf = (way: Way): RunState => way.steps.at(-1)?.after ?? way.start;
/** Why UNDO goes no further back than it does. */
export const begins = ({ back, difficulty }: Way): Begins => (back === undefined ? "run" : beginsAt(back, difficulty));

/** The way with one step more. What a step is to UNDO is told as the page tells it (packages/shell session.ts `from`). */
export function stepOn(g: Mtw, way: Way, key: string, words: string): Way | { readonly why: string } {
  const before = stateOf(way), done = g.engine.step(before, key as ActionKey);
  if (!done.ok) return { why: done.reason };
  const { state: after, action, log } = done, ended = g.engine.ended(log), was = g.engine.observe(before), is = g.engine.observe(after), marks = g.engine.marks?.(log, was, is) ?? [], there = is.chart.at;
  const undoable = g.engine.undoable(action, log, before), stands = g.engine.stands?.(action, log, before) === true;
  const taken: Taken = { key: key as ActionKey, undoable, ...(stands ? { stands: true } : {}), won: ended === "won", fight: marks.some((m) => m.t !== "play"), stop: marks.some((m) => m.t === "fight") || (!marks.some((m) => m.t === "fought") && there !== null && there !== was.chart.at) };
  const shown = log.flatMap((e) => ("e" in e && e.e === "moment" ? [e.shown] : []));
  return { ...way, steps: [...way.steps, { key, words, before, after, told: g.engine.narrate(log, was, is), shown, reveals: !undoable }], back: stepped(way.back ?? wayFrom(null), taken, null, way.difficulty) };
}
/** What one UNDO takes back: the way without it, and the step it is named by; null with none. */
export function undoOn(g: Mtw, way: Way): { readonly way: Way; readonly named: Step } | null {
  const { steps, back } = way, floor = back === undefined ? 0 : floorOf(back, way.difficulty);
  if (back === undefined || floor === back.at) return null;
  const span = g.undoSpan(back.steps.slice(floor, back.at).map((s) => s.key)), first = steps.length - (back.at - floor);
  return { way: { ...way, steps: steps.slice(0, -span.steps), back: { ...back, at: back.at - span.steps } }, named: steps[first + span.named]! };
}

export const hashOf = (s: RunState): string => stateHash(s as unknown as GameState);
const write = (path: string, text: string): void => { writeFileSync(`${path}.tmp`, text); renameSync(`${path}.tmp`, path); };
const linesIn = (path: string): string[] => (existsSync(path) ? readFileSync(path, "utf8").split("\n").filter((l) => l !== "") : []);

export function create(dir: string, meta: Meta): void {
  if (existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} already holds a session; "show --dir ${dir}" prints its screen`);
  mkdirSync(dir, { recursive: true });
  const { kept, at } = keepAway();
  write(join(at, FILES.meta), `${JSON.stringify(meta)}\n`);
  writeFileSync(join(dir, FILES.log), "");
  write(join(dir, FILES.meta), `${JSON.stringify({ game: meta.game, difficulty: meta.difficulty, kept })}\n`);
}
/** A run as it was saved: by itself in a file, or one of several under their names (players/states.ts). */
export function savedIn(g: Mtw, file: string, name: string | undefined): RunState {
  if (!existsSync(file)) throw new StoreError(`there is no ${file}`);
  const all = JSON.parse(readFileSync(file, "utf8")) as Readonly<Record<string, unknown>>, alone = "chart" in all && "deck" in all;
  if (!alone && (name === undefined || all[name] === undefined)) throw new StoreError(`${file} holds these runs: ${Object.keys(all).sort().join(", ")}`);
  const run = g.engine.migrateSave?.(alone ? all : all[name!], "", "") as RunState | null | undefined;
  if (run == null) throw new StoreError(`that run can't go on in the game as it is now`);
  return run;
}

function metaOf(dir: string): Meta {
  if (!existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} holds no session (no ${FILES.meta})`);
  const path = join(keptOf(dir, FILES.meta), FILES.meta);
  if (!existsSync(path)) throw new StoreError(`what ${dir} keeps apart is gone, so its run can't go on`);
  const meta = JSON.parse(readFileSync(path, "utf8")) as Meta;
  if (meta.game !== GAME) throw new StoreError(`${dir} holds a run of ${meta.game}: play it by session.ts`);
  return meta;
}
export const startOf = (g: Mtw, { start, seed = 0, difficulty }: Meta): Way => ({ difficulty, start: start ?? newRun(g, { seed, difficulty }), steps: [] });

export type Loaded = { readonly lines: readonly Line[]; readonly way: Way; readonly rejected: number };
export function load(g: Mtw, dir: string): Loaded {
  const lines = linesIn(join(dir, FILES.log)).map((l) => JSON.parse(l) as Line);
  let way = startOf(g, metaOf(dir));
  for (const { line, key, words } of lines) {
    const back = key === UNDO ? undoOn(g, way) : null, next = key !== UNDO ? stepOn(g, way, key, words) : back === null ? { why: "nothing to take back" } : back.way;
    if ("why" in next) throw new StoreError(`line ${line} of the log can't be done again: ${next.why}. The game has changed since this run began.`);
    way = next;
  }
  const last = lines.at(-1);
  if (last !== undefined && hashOf(stateOf(way)) !== last.after) throw new StoreError(`the log of ${dir} does not lead to where it says: the game has changed since this run began`);
  return { lines, way, rejected: linesIn(join(dir, FILES.rejects)).length };
}
export const record = (dir: string, lines: readonly Line[]): void => appendFileSync(join(dir, FILES.log), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
export const refuse = (dir: string, r: Refusal): void => appendFileSync(join(dir, FILES.rejects), `${JSON.stringify(r)}\n`);
