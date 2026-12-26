// A run of PUT IT DOWN on disk, laid out as a session's (../store.ts):
//   session.json   the game, the difficulty, and the name of the place where the seed is kept (../kept.ts)
//   log.jsonl      a line per command: what was typed, what happened
//   rejects.jsonl  a line per command that was refused
// and apart from it, for its player must not see it: session.json with the seed.
// The state is not kept: a whole run is played again from its log in a fraction of a second, and UNDO needs the way there anyway.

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
import type { Difficulty, Pid, RunState, Stepped } from "./game.ts";

/** What `weigh` and `look` may go by: what this run has met, the wiki too, or nothing: then neither is given. */
export type Knows = "page" | "all" | "none";
export type Meta = { readonly game: string; readonly seed: number; readonly difficulty: Difficulty; readonly knows: Knows };
/** `key`: the run's own, or `UNDO`. `after`: the hash of the run once it was done. */
export type Line = { readonly line: number; readonly key: string; readonly words: string; readonly happened: readonly string[]; readonly after: string };
export type Refusal = { readonly afterLine: number; readonly command: string; readonly reason: string };

/** A step that still stands. */
export type Step = { readonly key: string; readonly words: string; readonly before: RunState; readonly done: Stepped };
/** `back`: the page's own way back over these steps, which forgets with each step what UNDO reaches no more; none before the first. */
export type Way = { readonly difficulty: Difficulty; readonly start: RunState; readonly steps: readonly Step[]; readonly back?: PageWay<null> };
export const UNDO = "undo";
export const stateOf = (way: Way): RunState => way.steps.at(-1)?.done.state ?? way.start;

/** Why UNDO goes no further back than it does. */
export const begins = ({ back, difficulty }: Way): Begins => (back === undefined ? "run" : beginsAt(back, difficulty));

/** The way with one step more. What a step is to UNDO is told as the page tells it (packages/shell session.ts `from`, the game's client/engine.ts `undoable` and `marks`). */
export function stepOn(p: Pid, way: Way, key: string, words: string): Way | { readonly why: string } {
  const before = stateOf(way), done = p.run.step(before, key);
  if (!done.ok) return done;
  const ended = p.run.ended(done.state), at = (s: RunState): string | null => p.client.engine.observe(s).chart.at;
  const begun = done.events.some((e) => e.e === "fightBegun"), fought = ended === "lost" || done.events.some((e) => e.e === "fightWon"), there = at(done.state);
  const taken: Taken = { key: key as ActionKey, undoable: !done.reveals && ended === null, won: ended === "won", fight: begun || fought, stop: begun || (!fought && there !== null && there !== at(before)) };
  return { ...way, steps: [...way.steps, { key, words, before, done }], back: stepped(way.back ?? wayFrom(null), taken, null, way.difficulty) };
}
/** What one UNDO takes back: the way without it, and the step it is named by; null with none. */
export function undoOn(p: Pid, way: Way): { readonly way: Way; readonly named: Step } | null {
  const { steps, back } = way, floor = back === undefined ? 0 : floorOf(back, way.difficulty);
  if (back === undefined || floor === back.at) return null;
  const span = p.undoSpan(back.steps.slice(floor, back.at).map((s) => s.key)), first = steps.length - (back.at - floor);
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
  write(join(dir, FILES.meta), `${JSON.stringify({ game: meta.game, difficulty: meta.difficulty, knows: meta.knows, kept })}\n`);
}

function metaOf(dir: string): Meta {
  if (!existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} holds no session (no ${FILES.meta})`);
  const path = join(keptOf(dir, FILES.meta), FILES.meta);
  if (!existsSync(path)) throw new StoreError(`what ${dir} keeps apart is gone, so its run can't go on`);
  // A run from before 2026-12-25 was begun without a word of what it knows.
  const meta = { knows: "all", ...JSON.parse(readFileSync(path, "utf8")) } as Meta;
  if (meta.game !== GAME) throw new StoreError(`${dir} holds a run of ${meta.game}: play it by session.ts`);
  return meta;
}

export type Loaded = { readonly meta: Meta; readonly lines: readonly Line[]; readonly way: Way; readonly rejected: number };
export function load(p: Pid, dir: string): Loaded {
  const meta = metaOf(dir), lines = linesIn(join(dir, FILES.log)).map((l) => JSON.parse(l) as Line);
  let way: Way = { difficulty: meta.difficulty, start: newRun(p, meta), steps: [] };
  for (const { line, key, words } of lines) {
    const back = key === UNDO ? undoOn(p, way) : null, next = key !== UNDO ? stepOn(p, way, key, words) : back === null ? { why: "nothing to take back" } : back.way;
    if ("why" in next) throw new StoreError(`line ${line} of the log can't be done again: ${next.why}. The game has changed since this run began.`);
    way = next;
  }
  const last = lines.at(-1);
  if (last !== undefined && hashOf(stateOf(way)) !== last.after) throw new StoreError(`the log of ${dir} does not lead to where it says: the game has changed since this run began`);
  return { meta, lines, way, rejected: linesIn(join(dir, FILES.rejects)).length };
}

export const record = (dir: string, lines: readonly Line[]): void => appendFileSync(join(dir, FILES.log), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
export const refuse = (dir: string, r: Refusal): void => appendFileSync(join(dir, FILES.rejects), `${JSON.stringify(r)}\n`);
