// A run of PONDEROUS on disk, laid out as HOLD FAST's (../hold/store.ts):
//   session.json   the game, the difficulty, and the name of the place where the rest is kept (../kept.ts)
//   log.jsonl      a line per command: what was typed, what happened
//   rejects.jsonl  a line per command that was refused
// and apart from it, for its player must not see them:
//   session.json   the seed
//   state.json     the run as it stands, with the captain's sealed swing, and what an Undo goes back to
// The log is written before the state, so a state that lags behind it is played again from the seed.

import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { GameState } from "@yard/core";
import { stateHash } from "../hash.ts";
import type { Knows } from "../hold/store.ts";
import { keepAway, keptOf } from "../kept.ts";
import { FILES, StoreError } from "../store.ts";
import { GAME, stays } from "./game.ts";
import type { Happening, Hard, Run, Ship } from "./game.ts";

/** `knows`: what look and weigh may go by (../hold/store.ts); a run begun before it had them may go by all. */
export type Meta = { readonly game: string; readonly seed: number; readonly difficulty: Hard; readonly knows: Knows };
/** `after`: the hash of the run once it was done. */
export type Line = { readonly line: number; readonly key: string; readonly words: string; readonly happened: readonly string[]; readonly after: string };
export type Refusal = { readonly afterLine: number; readonly command: string; readonly reason: string };

/** A run, and how far Undo goes back: `base` is the last state that stays, `keys` lead from there to `run`. */
export type Kept = { readonly run: Run; readonly base: Run; readonly keys: readonly string[] };
export const UNDO = "undo";

export const hashOf = (s: unknown): string => stateHash(s as GameState);
const write = (path: string, text: string): void => { writeFileSync(`${path}.tmp`, text); renameSync(`${path}.tmp`, path); };
const read = (path: string): any => { try { return JSON.parse(readFileSync(path, "utf8")); } catch (e) { throw new StoreError(`cannot read ${path}: ${e instanceof Error ? e.message : String(e)}`); } };
const hidden = (dir: string): string => keptOf(dir, FILES.meta);

export type Stepped = { readonly kept: Kept; readonly events: readonly Happening[]; /** the state his orders were given in, where he gave some */ readonly met: Run | null; readonly his: readonly Happening[] };
/** One key. Where a captain is to order first he does, for nobody can do anything before that. */
export function stepped(g: Ship, { run, base, keys }: Kept, key: string): Stepped {
  if (key === UNDO) {
    const left = keys.slice(0, keys.length - g.undone(keys).steps);
    return { kept: { run: left.reduce((s, k) => g.run.step(s, k).state, base), base, keys: left }, events: [], met: null, his: [] };
  }
  const { state, events } = g.run.step(run, key), final = stays(g, run, state, key, events);
  if (state.place !== "fight" || state.fight === null || !g.fight.see(state.fight).waits) return { kept: final ? { run: state, base: state, keys: [] } : { run: state, base, keys: [...keys, key] }, events, met: null, his: [] };
  const his = g.run.step(state, "his");
  return { kept: { run: his.state, base: his.state, keys: [] }, events, met: state, his: his.events };
}
export const begun = (run: Run): Kept => ({ run, base: run, keys: [] });

export function create(dir: string, meta: Meta, kept: Kept): void {
  if (existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} already holds a session; "show --dir ${dir}" prints its screen`);
  mkdirSync(dir, { recursive: true });
  const { kept: name, at } = keepAway();
  write(join(at, FILES.meta), `${JSON.stringify(meta)}\n`);
  write(join(at, FILES.state), JSON.stringify(kept));
  writeFileSync(join(dir, FILES.log), "");
  write(join(dir, FILES.meta), `${JSON.stringify({ game: meta.game, difficulty: meta.difficulty, knows: meta.knows, kept: name })}\n`);
}

export function metaOf(dir: string): Meta {
  if (!existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} holds no session (no ${FILES.meta})`);
  const meta = { knows: "all", ...read(join(hidden(dir), FILES.meta)) } as Meta;
  if (meta.game !== GAME) throw new StoreError(`${dir} holds a run of ${meta.game}, not of ${GAME}`);
  return meta;
}
export function logOf(dir: string): readonly Line[] {
  return readFileSync(join(dir, FILES.log), "utf8").split("\n").filter((l) => l !== "").map((l) => JSON.parse(l) as Line);
}

function replayed(g: Ship, meta: Meta, lines: readonly Line[]): Kept {
  let kept = begun(g.run.start(meta.seed, meta.difficulty));
  for (const { line, key } of lines) {
    try { ({ kept } = stepped(g, kept, key)); } catch { throw new StoreError(`line ${line} of the log can't be done again. The game has changed since this run began.`); }
  }
  return kept;
}

export type Loaded = { readonly meta: Meta; readonly lines: readonly Line[]; readonly kept: Kept };
export function load(g: Ship, dir: string): Loaded {
  const meta = metaOf(dir), lines = logOf(dir), path = join(hidden(dir), FILES.state), kept = existsSync(path) ? (read(path) as Kept) : null, last = lines.at(-1);
  if (kept !== null && hashOf(kept.run) === (last === undefined ? hashOf(g.run.start(meta.seed, meta.difficulty)) : last.after)) return { meta, lines, kept };
  const again = replayed(g, meta, lines);
  if (last !== undefined && hashOf(again.run) !== last.after) throw new StoreError(`the log of ${dir} does not lead to where it says: the game has changed since this run began`);
  write(path, JSON.stringify(again));
  return { meta, lines, kept: again };
}

export function record(dir: string, lines: readonly Line[], kept: Kept): void {
  if (lines.length > 0) appendFileSync(join(dir, FILES.log), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
  write(join(hidden(dir), FILES.state), JSON.stringify(kept));
}
export const refuse = (dir: string, r: Refusal): void => appendFileSync(join(dir, FILES.rejects), `${JSON.stringify(r)}\n`);
