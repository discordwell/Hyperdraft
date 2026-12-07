// A session on disk, one folder per run:
//   session.json   the seed, difficulty and content hash (SessionMeta)
//   state.json     the current GameState, plain JSON
//   log.jsonl      one LogLine per applied action
//   rejects.jsonl  one Rejection per refused command (not replayed)
//   shown.json     card texts already shown this encounter, for --brief
// The log is written before the state, so a crash between the two leaves a
// state behind its log, which `load` rebuilds by replay.

import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Game, GameState } from "@yard/core";
import { stateHash } from "./hash.ts";
import { replay } from "./session.ts";
import type { LogLine, Rejection, SessionMeta } from "./session.ts";

export const FILES = {
  meta: "session.json",
  state: "state.json",
  log: "log.jsonl",
  rejects: "rejects.jsonl",
  shown: "shown.json",
  report: "report.json",
  player: "player.json",
} as const;

export class StoreError extends Error {}

function writeAtomic(path: string, text: string): void {
  const tmp = `${path}.tmp`;
  writeFileSync(tmp, text);
  renameSync(tmp, path);
}

function readJson(path: string): unknown {
  try {
    return JSON.parse(readFileSync(path, "utf8")) as unknown;
  } catch (e) {
    throw new StoreError(`cannot read ${path}: ${e instanceof Error ? e.message : String(e)}`);
  }
}

function readJsonl(path: string): unknown[] {
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8")
    .split("\n")
    .filter((l) => l.trim() !== "")
    .map((l, i) => {
      try {
        return JSON.parse(l) as unknown;
      } catch {
        throw new StoreError(`${path} line ${i + 1} is not JSON`);
      }
    });
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

export function readMeta(dir: string): SessionMeta {
  const path = join(dir, FILES.meta);
  if (!existsSync(path)) throw new StoreError(`${dir} holds no session (no ${FILES.meta}); start one with "new --dir ${dir} --seed N"`);
  const m = readJson(path);
  if (!isObject(m) || m["schema"] !== 1 || typeof m["seed"] !== "number" || (m["difficulty"] !== "regular" && m["difficulty"] !== "hard") || typeof m["start"] !== "string" || typeof m["contentHash"] !== "string" || typeof m["coldOpen"] !== "string" || (m["tuning"] !== undefined && typeof m["tuning"] !== "string"))
    throw new StoreError(`${path} is not a session file`);
  return m as SessionMeta;
}

export function readLog(dir: string): LogLine[] {
  return readJsonl(join(dir, FILES.log)).map((l, i) => {
    if (!isObject(l) || typeof l["line"] !== "number" || typeof l["key"] !== "string" || typeof l["before"] !== "string" || typeof l["after"] !== "string")
      throw new StoreError(`${join(dir, FILES.log)} line ${i + 1} is not a log line`);
    return l as LogLine;
  });
}

export function readRejections(dir: string): Rejection[] {
  return readJsonl(join(dir, FILES.rejects)) as Rejection[];
}

export function createStore(dir: string, meta: SessionMeta, state: GameState): void {
  if (existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} already holds a session; "show --dir ${dir}" prints its screen`);
  mkdirSync(dir, { recursive: true });
  writeAtomic(join(dir, FILES.meta), `${JSON.stringify(meta, null, 2)}\n`);
  writeAtomic(join(dir, FILES.state), JSON.stringify(state));
  writeFileSync(join(dir, FILES.log), "");
}

export type Loaded = {
  readonly meta: SessionMeta;
  readonly lines: readonly LogLine[];
  readonly state: GameState;
  /** Why state.json was rebuilt from the log, or null when it matched. */
  readonly rebuilt: string | null;
};

/** Reads a session, rebuilding state.json by replay when it does not match the log's last hash. */
export function load(game: Game, dir: string): Loaded {
  const meta = readMeta(dir);
  const lines = readLog(dir);
  const want = lines.length === 0 ? meta.start : lines[lines.length - 1]!.after;
  const path = join(dir, FILES.state);
  const onDisk = existsSync(path) ? (readJson(path) as GameState) : null;
  if (onDisk !== null && stateHash(onDisk) === want) return { meta, lines, state: onDisk, rebuilt: null };
  const state = replay(game, meta, lines);
  writeAtomic(path, JSON.stringify(state));
  return { meta, lines, state, rebuilt: onDisk === null ? `${FILES.state} was missing` : `${FILES.state} did not match the log's last line` };
}

/** Appends the batch's lines, then writes the new state. */
export function record(dir: string, lines: readonly LogLine[], state: GameState): void {
  if (lines.length > 0) appendFileSync(join(dir, FILES.log), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
  writeAtomic(join(dir, FILES.state), JSON.stringify(state));
}

export function recordRejection(dir: string, r: Rejection): void {
  appendFileSync(join(dir, FILES.rejects), `${JSON.stringify(r)}\n`);
}

/** Card texts shown in one encounter, for the brief form. `encounter` names it; another encounter starts empty. */
export type Shown = { readonly encounter: string | null; readonly texts: readonly string[] };

export function readShown(dir: string): Shown {
  const path = join(dir, FILES.shown);
  if (!existsSync(path)) return { encounter: null, texts: [] };
  const s = readJson(path);
  if (!isObject(s) || !Array.isArray(s["texts"])) return { encounter: null, texts: [] };
  return { encounter: typeof s["encounter"] === "string" ? s["encounter"] : null, texts: s["texts"].filter((t): t is string => typeof t === "string") };
}

export function writeShown(dir: string, shown: Shown): void {
  writeAtomic(join(dir, FILES.shown), `${JSON.stringify(shown)}\n`);
}
