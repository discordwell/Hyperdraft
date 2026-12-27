// A run of HOLD FAST on disk, laid out as a session's (../store.ts):
//   session.json   the game, the difficulty, what weigh goes by, and the name of the place where the rest is kept (../kept.ts)
//   log.jsonl      a line per key: what was typed, what happened
//   rejects.jsonl  a line per command that was refused
// and apart from it, for its player must not see them:
//   session.json   the seed
//   state.json     the run as it stands, her deck in its order
//   costs.json     what the chart has reckoned of fights: a page shows it again and again, and it takes seconds
// The log is written before the state, so a state that lags behind it is played again from the seed.

import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { GameState } from "@yard/core";
import { stateHash } from "../hash.ts";
import { keepAway, keptOf } from "../kept.ts";
import { FILES, StoreError } from "../store.ts";
import { GAME } from "./game.ts";
import type { Hold, RunState, SeenStop } from "./game.ts";
import { reckon } from "./page-between.ts";
import type { Reckon } from "./page-between.ts";
import type { Cost } from "./page.ts";

/** What `look` and `weigh` go by: what this run has met, or the wiki too; "none": the run is played without them. */
export type Knows = "page" | "all" | "none";
export type Meta = { readonly game: string; readonly seed: number; readonly difficulty: "regular" | "hard"; readonly knows: Knows };
/** `after`: the hash of the run once it was done. `stays`: it showed something that was hidden or ended the run, so it can't be undone. */
export type Line = { readonly line: number; readonly key: string; readonly words: string; readonly happened: readonly string[]; readonly after: string; readonly stays?: true };
/** The key of a line that undoes the last one that stands. */
export const UNDO = "undo";
export type Refusal = { readonly afterLine: number; readonly command: string; readonly reason: string };

const COSTS = "costs.json";
export const hashOf = (s: unknown): string => stateHash(s as GameState);
const write = (path: string, text: string): void => { writeFileSync(`${path}.tmp`, text); renameSync(`${path}.tmp`, path); };
const read = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch (e) { throw new StoreError(`cannot read ${path}: ${e instanceof Error ? e.message : String(e)}`); } };
const hidden = (dir: string): string => keptOf(dir, FILES.meta);

export function create(dir: string, meta: Meta, state: RunState): void {
  if (existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} already holds a session; "show --dir ${dir}" prints its screen`);
  mkdirSync(dir, { recursive: true });
  const { kept, at } = keepAway();
  write(join(at, FILES.meta), `${JSON.stringify(meta)}\n`);
  write(join(at, FILES.state), JSON.stringify(state));
  writeFileSync(join(dir, FILES.log), "");
  write(join(dir, FILES.meta), `${JSON.stringify({ game: meta.game, difficulty: meta.difficulty, knows: meta.knows, kept })}\n`);
}

export function metaOf(dir: string): Meta {
  if (!existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} holds no session (no ${FILES.meta})`);
  const meta = read(join(hidden(dir), FILES.meta)) as Meta;
  if (meta.game !== GAME) throw new StoreError(`${dir} holds a run of ${meta.game}: play it by session.ts`);
  return meta;
}
export function logOf(dir: string): readonly Line[] {
  return readFileSync(join(dir, FILES.log), "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Line);
}

/** The lines that are not undone. */
export const standing = (lines: readonly Line[]): readonly Line[] => lines.reduce<Line[]>((had, l) => { if (l.key === UNDO) had.pop(); else had.push(l); return had; }, []);
/** What "undo" takes back now, as on the game's page: the last thing done, unless it showed something that was hidden. */
export const undoable = (lines: readonly Line[]): Line | null => { const last = standing(lines).at(-1); return last === undefined || last.stays === true ? null : last; };

/** The run from its seed by its keys; `each` sees every step that was not undone. */
export function replayed(h: Hold, meta: Meta, lines: readonly Line[], each: (before: RunState, after: RunState) => void = () => {}): RunState {
  let state = h.run.newRun(meta);
  for (const { line, key } of standing(lines)) {
    const r = h.run.step(state, key);
    if (!r.ok) throw new StoreError(`line ${line} of the log can't be done again: ${r.why}. The game has changed since this run began.`);
    each(state, r.state);
    state = r.state;
  }
  return state;
}

export type Loaded = { readonly meta: Meta; readonly lines: readonly Line[]; readonly state: RunState };
export function load(h: Hold, dir: string): Loaded {
  const meta = metaOf(dir), lines = logOf(dir), path = join(hidden(dir), FILES.state), state = existsSync(path) ? (read(path) as RunState) : null, last = lines.at(-1);
  if (state !== null && hashOf(state) === (last === undefined ? hashOf(h.run.newRun(meta)) : last.after)) return { meta, lines, state };
  const again = replayed(h, meta, lines);
  if (last !== undefined && hashOf(again) !== last.after) throw new StoreError(`the log of ${dir} does not lead to where it says: the game has changed since this run began`);
  write(path, JSON.stringify(again));
  return { meta, lines, state: again };
}

export function record(dir: string, lines: readonly Line[], state: RunState): void {
  if (lines.length > 0) appendFileSync(join(dir, FILES.log), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
  write(join(hidden(dir), FILES.state), JSON.stringify(state));
}
export const refuse = (dir: string, r: Refusal): void => appendFileSync(join(dir, FILES.rejects), `${JSON.stringify(r)}\n`);

/** What fights cost, each reckoned once. */
export function costsOf(h: Hold, dir: string): Reckon {
  // A run begun before 26 December 2026 may have sentences there: those are reckoned again.
  const path = join(hidden(dir), COSTS), had: Record<string, Cost | string> = existsSync(path) ? read(path) : {};
  return (stop: SeenStop) => {
    const key = hashOf(stop.meets), was = had[key];
    if (typeof was === "object") return was;
    const cost = reckon(h, stop);
    had[key] = cost;
    write(path, JSON.stringify(had));
    return cost;
  };
}
