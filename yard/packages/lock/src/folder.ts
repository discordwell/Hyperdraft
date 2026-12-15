// The lock's folder: one file a holder, named for its process, and a short mutex for taking slots. Outside git, the
// same folder for every session and worktree on the machine.

import { closeSync, linkSync, mkdirSync, openSync, readdirSync, readFileSync, renameSync, statSync, unlinkSync, writeFileSync, writeSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { threadId } from "node:worker_threads";
import { type Claim, kindOf } from "./shares.ts";

/** A holder whose file is not touched for this long is dead, whatever its process id says (a reused id, a zombie). */
export const STALE_MS = 10 * 60_000;
/** The mutex is held for a few milliseconds; one older than this was left by a holder that died inside it. */
export const MUTEX_STALE_MS = 10_000;

/** A holder's file. */
export type Holder = Claim & {
  readonly pid: number;
  /** The thread inside the process that holds it (0: the main thread). */
  readonly thread: number;
  /** What the job is: "sim runs", "lab", a loop's step. */
  readonly what: string;
};

/** The folder: `YARD_LOCK_DIR`, or `~/.cache/yard/workers`. Not the OS temp folder, which a sandbox can give each session its own of. */
export function lockDir(): string {
  const env = process.env["YARD_LOCK_DIR"];
  return env !== undefined && env !== "" ? env : join(homedir(), ".cache", "yard", "workers");
}

/** Whether a process exists (EPERM: it exists and is another user's). */
export function alive(pid: number): boolean {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === "EPERM";
  }
}

const code = (err: unknown): string | undefined => (err as NodeJS.ErrnoException).code;

function parse(text: string, id: string): Holder | null {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof v !== "object" || v === null) return null;
  const o = v as Record<string, unknown>;
  const int = (k: string): number | null => (typeof o[k] === "number" && Number.isInteger(o[k]) && (o[k] as number) >= 0 ? (o[k] as number) : null);
  const pid = int("pid");
  const thread = int("thread");
  const want = int("want");
  const min = int("min");
  const held = int("held");
  const since = int("since");
  if (pid === null || pid === 0 || thread === null || want === null || min === null || held === null || since === null) return null;
  return { id, pid, thread, want, min, held, since, what: typeof o["what"] === "string" ? o["what"] : "", kind: kindOf(o["kind"]) };
}

/**
 * Every live holder in the folder. A dead holder's file is removed here, by whoever reads first, so its slots come
 * back on the next poll. `mine` names this thread's live holders: a file with this process and thread that is not
 * one of them was left by an earlier process with the same id, and goes too.
 */
export function readHolders(dir: string, mine: ReadonlySet<string>, now = Date.now()): Holder[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch (err) {
    if (code(err) === "ENOENT") return [];
    throw err;
  }
  const out: Holder[] = [];
  for (const name of names) {
    const path = join(dir, name);
    if (name.startsWith(".")) {
      // A temporary file or a broken mutex's grave, left by a process that died between two calls.
      if (name.startsWith(".tmp-") || name.startsWith(".mutex.")) {
        try {
          if (now - statSync(path).mtimeMs > STALE_MS) unlinkSync(path);
        } catch {
          // gone already
        }
      }
      continue;
    }
    if (!name.endsWith(".json")) continue;
    const id = name.slice(0, -".json".length);
    let h: Holder | null;
    let mtime: number;
    try {
      mtime = statSync(path).mtimeMs;
      h = parse(readFileSync(path, "utf8"), id);
    } catch {
      continue; // released between the listing and the read
    }
    if (h === null) continue; // not a holder's file: neither counted nor removed
    const leftover = h.pid === process.pid && h.thread === threadId && !mine.has(id);
    if (leftover || !alive(h.pid) || now - mtime > STALE_MS) {
      try {
        unlinkSync(path);
      } catch {
        // another reader removed it first
      }
      continue;
    }
    out.push(h);
  }
  return out;
}

/** Writes a holder's file whole (a temporary file, then a rename), so a reader sees the old file or the new one. */
export function writeHolder(dir: string, h: Holder): void {
  const body = JSON.stringify({ pid: h.pid, thread: h.thread, want: h.want, min: h.min, held: h.held, since: h.since, what: h.what, kind: h.kind ?? "other" });
  const tmp = join(dir, `.tmp-${h.id}`);
  try {
    writeFileSync(tmp, body);
  } catch (err) {
    if (code(err) !== "ENOENT") throw err;
    mkdirSync(dir, { recursive: true });
    writeFileSync(tmp, body);
  }
  renameSync(tmp, join(dir, `${h.id}.json`));
}

export function removeHolder(dir: string, id: string): void {
  try {
    unlinkSync(join(dir, `${id}.json`));
  } catch (err) {
    if (code(err) !== "ENOENT") throw err;
  }
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

/**
 * Runs `fn` (synchronous, a few file calls) holding the folder's mutex: a file created exclusively, holding this
 * process's id. A mutex whose process is gone, or older than MUTEX_STALE_MS, is broken. Gives up, with null, once
 * `wanted` says the caller no longer needs it (a lease released while it waited).
 */
export async function withMutex<T>(dir: string, fn: () => T, wanted: () => boolean = () => true): Promise<T | null> {
  const path = join(dir, ".mutex");
  const token = `${process.pid} ${threadId} ${Math.random().toString(36).slice(2)}`;
  for (;;) {
    if (!wanted()) return null;
    let fd: number | null = null;
    try {
      fd = openSync(path, "wx");
    } catch (err) {
      if (code(err) === "ENOENT") mkdirSync(dir, { recursive: true });
      else if (code(err) !== "EEXIST") throw err;
    }
    if (fd !== null) {
      try {
        writeSync(fd, token);
        closeSync(fd);
        fd = null;
        return fn();
      } finally {
        if (fd !== null) closeSync(fd);
        // Remove the mutex only while it is still this one.
        try {
          if (readFileSync(path, "utf8") === token) unlinkSync(path);
        } catch {
          // broken as stale meanwhile: it is no longer ours to remove
        }
      }
    }
    breakIfStale(path);
    await sleep(1 + Math.random() * 4);
  }
}

function breakIfStale(path: string): void {
  let text: string;
  let mtime: number;
  try {
    text = readFileSync(path, "utf8");
    mtime = statSync(path).mtimeMs;
  } catch {
    return; // released: try again
  }
  const pid = Number(text.split(" ")[0]);
  const dead = Number.isInteger(pid) && pid > 0 && !alive(pid);
  if (!dead && Date.now() - mtime < MUTEX_STALE_MS) return;
  // Move it aside, then make sure what moved is the one judged stale; a mutex taken in between is put back.
  const grave = `${path}.${process.pid}.${Math.random().toString(36).slice(2)}`;
  try {
    renameSync(path, grave);
  } catch {
    return;
  }
  try {
    if (readFileSync(grave, "utf8") !== text) linkSync(grave, path);
  } catch {
    // a new mutex is already in place
  }
  try {
    unlinkSync(grave);
  } catch {
    // gone
  }
}
