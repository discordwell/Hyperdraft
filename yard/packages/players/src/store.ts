// A session on disk, one folder per run:
//   session.json   the game, the difficulty, and the name of the place where the rest is kept (kept.ts)
//   log.jsonl      one LogLine per applied action
//   rejects.jsonl  one Rejection per refused command (not replayed)
//   shown.json     card texts already shown this encounter, for --brief, and the words told in the run
// and apart from it, for its player must not see them:
//   session.json   the seed, difficulty and content hash (SessionMeta)
//   state.json     the current GameState, plain JSON
//   runlog.jsonl   the run as a run log, which names the seed
// The log is written before the state, so a crash between the two leaves a
// state behind its log, which `load` rebuilds by replay.

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Game, GameState } from "@yard/core";
import type { Who } from "@yard/protocol";
import { linesOf, runLogFromActions } from "@yard/protocol";
import { stateHash } from "./hash.ts";
import { keepAway, keptOf } from "./kept.ts";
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
  runlog: "runlog.jsonl",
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

/** Where a run's hidden files lie. */
export const hiddenIn = (dir: string): string => keptOf(dir, FILES.meta);

export function readMeta(dir: string): SessionMeta {
  const path = join(hiddenIn(dir), FILES.meta);
  if (!existsSync(join(dir, FILES.meta))) throw new StoreError(`${dir} holds no session (no ${FILES.meta}); start one with "new --dir ${dir} --seed N"`);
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
  const { kept, at } = keepAway();
  writeAtomic(join(at, FILES.meta), `${JSON.stringify(meta, null, 2)}\n`);
  writeAtomic(join(at, FILES.state), JSON.stringify(state));
  writeAtomic(join(dir, FILES.meta), `${JSON.stringify({ game: meta.game, difficulty: meta.difficulty, ...(meta.knows === undefined ? {} : { knows: meta.knows }), kept })}\n`);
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
  const path = join(hiddenIn(dir), FILES.state);
  const onDisk = existsSync(path) ? (readJson(path) as GameState) : null;
  if (onDisk !== null && stateHash(onDisk) === want) return { meta, lines, state: onDisk, rebuilt: null };
  const state = replay(game, meta, lines);
  writeAtomic(path, JSON.stringify(state));
  return { meta, lines, state, rebuilt: onDisk === null ? `${FILES.state} was missing` : `${FILES.state} did not match the log's last line` };
}

/** Appends the batch's lines, then writes the new state. */
export function record(dir: string, lines: readonly LogLine[], state: GameState): void {
  if (lines.length > 0) appendFileSync(join(dir, FILES.log), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
  writeAtomic(join(hiddenIn(dir), FILES.state), JSON.stringify(state));
}

export function recordRejection(dir: string, r: Rejection): void {
  appendFileSync(join(dir, FILES.rejects), `${JSON.stringify(r)}\n`);
}

/** Card texts shown in one encounter, for the brief form: `encounter` names it, and another starts empty. `words`: those of the game told since the run began (words.ts), by their ids. */
export type Shown = { readonly encounter: string | null; readonly texts: readonly string[]; readonly words: readonly string[] };

export function readShown(dir: string): Shown {
  const path = join(dir, FILES.shown);
  const s = existsSync(path) ? readJson(path) : null;
  const strings = (v: unknown): readonly string[] => (Array.isArray(v) ? v.filter((t): t is string => typeof t === "string") : []);
  if (!isObject(s)) return { encounter: null, texts: [], words: [] };
  return { encounter: typeof s["encounter"] === "string" ? s["encounter"] : null, texts: strings(s["texts"]), words: strings(s["words"]) };
}

export function writeShown(dir: string, shown: Shown): void {
  writeAtomic(join(dir, FILES.shown), `${JSON.stringify(shown)}\n`);
}

/** Who plays the session: the model player.json names ({ "model": ... }), else a model called "session". */
export function whoOf(dir: string): Who {
  const path = join(dir, FILES.player);
  if (!existsSync(path)) return { kind: "model", name: "session" };
  try {
    const p = JSON.parse(readFileSync(path, "utf8")) as { model?: unknown; runner?: unknown };
    const name = [p.runner, p.model].filter((x): x is string => typeof x === "string").join(":");
    return { kind: "model", name: name === "" ? "session" : name };
  } catch {
    return { kind: "model", name: "session" };
  }
}

/**
 * The session as a run log (BRIEF 5.13, @yard/protocol): runlog.jsonl, written again after each batch from the seed
 * and the logged keys, so a model's run reads like a player's and a bot's. Its run id is the session folder's; it has
 * no times (a batch is one shell call). The footer once the run is over.
 */
export function writeSessionRunLog(game: Game, dir: string, meta: SessionMeta, lines: readonly LogLine[], commit: string | null): void {
  const name = dir.replace(/\/+$/, "").split("/").pop() ?? "session";
  const id = `s-${name}`.replace(/[^A-Za-z0-9-]/g, "-").slice(0, 64).padEnd(8, "0");
  const built = runLogFromActions(
    game,
    { runId: id, playerId: "model-session-0000", who: whoOf(dir), commit, startedAt: null, setup: { seed: meta.seed, difficulty: meta.difficulty, coldOpen: meta.coldOpen, ...(meta.tuning === undefined ? {} : { tuning: meta.tuning }), ...(meta.byHand === undefined ? {} : { byHand: meta.byHand }) } },
    "live",
    lines.map((l) => ({ key: l.key })),
  );
  if (!built.ok) return;
  writeAtomic(join(hiddenIn(dir), FILES.runlog), linesOf(built.log).map((l) => `${JSON.stringify(l)}\n`).join(""));
}

/** This checkout's commit, "-dirty" with tracked changes; null outside git: the build a session's run log names. */
export function gitCommit(): string | null {
  const yard = new URL("../../..", import.meta.url).pathname;
  try {
    const head = execFileSync("git", ["rev-parse", "--short=8", "HEAD"], { cwd: yard, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
    const dirty = execFileSync("git", ["status", "--porcelain", "--untracked-files=no", "--", "."], { cwd: yard, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim() !== "";
    return dirty ? `${head}-dirty` : head;
  } catch {
    return null;
  }
}
