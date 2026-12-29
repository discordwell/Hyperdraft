// One worker lock for the machine (docs/yard/harness/BUILD.md E1; DESIGN.md 2.5 "Sim workers", 10 row 26). The sim's
// pool, the lab's pool and the loops' test runners all take their worker threads from it, whoever started them, so
// jobs from different sessions share the fast cores and never stack.
//
// A job holds a lease: slots it would use (`want`), the least it starts with (`min`), what it holds now. A pool
// starts a worker for each slot it is granted and gives the slot back when the worker ends. Slots are split by
// shares.ts. A holder that dies frees its slots on the next poll of any waiter, and nothing waits for ever: a dead
// process, a file left untouched for ten minutes and a mutex left by a holder that died inside it are all taken back.

import { execFileSync } from "node:child_process";
import { availableParallelism } from "node:os";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { threadId } from "node:worker_threads";
import { STALE_MS, lockDir, readHolders, removeHolder, withMutex, writeHolder } from "./folder.ts";
import type { Holder } from "./folder.ts";
import { type ClaimKind, kindOf, shares } from "./shares.ts";
import type { Share } from "./shares.ts";

export { STALE_MS, lockDir } from "./folder.ts";
export type { Holder } from "./folder.ts";
export { CLAIM_KINDS, kindOf, shares } from "./shares.ts";
export { BROWSER_COVER_ENV, browserDir, browserHolders, browserSlots, openInSlot, withBrowser } from "./browsers.ts";
export type { Closes } from "./browsers.ts";
export type { Claim, ClaimKind, Share } from "./shares.ts";

/** How often a lease reads the folder. A dead holder's slots go to a waiter within one poll. */
export const POLL_MS = 100;
/** How often a live holder touches its file (STALE_MS is twenty of these). */
export const HEARTBEAT_MS = 30_000;
/**
 * How long a lease holding part of its share waits for the rest before it starts on what it holds (YARD_LOCK_PATIENCE_MS
 * sets another). A job above its share gives a slot back only when one of its workers ends, and a long sim's worker
 * does not end for hours: on 2026-12-08 a stage's loop held four slots of a share of five behind such a job and waited
 * until its budget ran out, twice. A lease that holds half its share or more now starts once this has passed.
 */
export const PATIENCE_MS = 15_000;
const patience = (): number => {
  const n = Number(process.env["YARD_LOCK_PATIENCE_MS"]);
  return Number.isFinite(n) && n >= 0 && process.env["YARD_LOCK_PATIENCE_MS"] !== undefined && process.env["YARD_LOCK_PATIENCE_MS"] !== "" ? n : PATIENCE_MS;
};
/** The env var that tells a process its parent's lease covers it (withSlots). */
export const COVER_ENV = "YARD_LOCK_COVER";
/** The env var that says what a process's claims are for (shares.ts ClaimKind): `stage-end` from a stage's end,
 * `measure` from a measuring job; absent, `other`. Its children inherit it. */
export const KIND_ENV = "YARD_LOCK_KIND";

/** What this process's claims are for, from the env. */
export const envKind = (): ClaimKind => kindOf(process.env[KIND_ENV]);

let fast: number | null = null;

/** The file in the lock's folder that holds the fast cores a process outside a sandbox read (ask delve T3-lock-sandbox). */
export const CORES_FILE = "fast-cores";

/**
 * The fast cores, from `read` (the machine's own count; null where the platform has none, so every core counts): what
 * it reads is written into `dir` for a process that cannot read it. Where `read` throws (a sandbox refuses `sysctl`:
 * delve's T3 r5 codex seat counted 12 cores where the machine gives 8 slots), the count written there; with none, it
 * refuses and names YARD_LOCK_SLOTS, never every core.
 */
export function countFastCores(read: (() => number) | null, dir: string, every: number): number {
  if (read === null) return every;
  const file = join(dir, CORES_FILE);
  let n: number;
  try {
    n = read();
  } catch (err) {
    let written = NaN;
    try {
      written = Number(readFileSync(file, "utf8").trim());
    } catch {
      // none written yet
    }
    if (Number.isInteger(written) && written > 0) return written;
    throw new Error(
      `the worker lock cannot count this machine's fast cores here (${err instanceof Error ? err.message.split("\n")[0] : String(err)}), and no process outside has written them to ${file}: set YARD_LOCK_SLOTS to the machine's worker slots (slots.sim-workers), or run any lock job outside first`,
    );
  }
  if (!Number.isInteger(n) || n < 1) return every;
  try {
    mkdirSync(dir, { recursive: true });
    if (!existsSync(file) || readFileSync(file, "utf8").trim() !== String(n)) writeFileSync(file, `${n}\n`);
  } catch {
    // A folder this process cannot write: the count is still its own.
  }
  return n;
}

/** The machine's fast cores: on Apple silicon its performance cores (sysctl hw.perflevel0), elsewhere every core. */
export function fastCores(): number {
  if (fast !== null) return fast;
  const sysctl = (): number => {
    try {
      return Number(execFileSync("sysctl", ["-n", "hw.perflevel0.physicalcpu"], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim());
    } catch (err) {
      // A Mac with no performance levels (an Intel one) has no such count: every core is a fast one.
      if (String((err as { readonly stderr?: unknown }).stderr ?? "").includes("unknown oid")) return 0;
      throw err;
    }
  };
  fast = countFastCores(process.platform === "darwin" ? sysctl : null, lockDir(), availableParallelism());
  return fast;
}

/**
 * The machine's worker slots, at least 1 (the sim's default workers, loops-game 2026-12-05). On a Mac the fast cores less 4, for somebody
 * sits at it: 8 on one with 12. Any other machine is there to be full, and keeps 1 back (2026-12-29: half of each rented one stood idle).
 */
export function machineSlots(): number {
  return Math.max(1, fastCores() - (process.platform === "darwin" ? 4 : 1));
}

/** The slots the lock hands out: `YARD_LOCK_SLOTS` (a test lowers it), or machineSlots(). */
export function capacity(): number {
  const env = process.env["YARD_LOCK_SLOTS"];
  if (env === undefined || env === "") return machineSlots();
  const n = Number(env);
  if (!Number.isInteger(n) || n < 1) throw new Error(`YARD_LOCK_SLOTS needs a whole number of 1 or more, got ${env}`);
  return n;
}

export type LeaseOptions = {
  /** The least the job starts with; it waits for that, or for its share beside older jobs, and after PATIENCE_MS starts on half of it or more. Default 1. */
  readonly min?: number;
  /** What the job is, for the folder and the waiting line. Default: the script's name. */
  readonly what?: string;
  /** What the claim is for (shares.ts ClaimKind). Default: `YARD_LOCK_KIND`, else `other`. */
  readonly kind?: ClaimKind;
  /** Called with the number of slots each time the lease takes more. Start a worker for each. */
  readonly onGrant?: (added: number) => void;
  /** Called after a poll that finds the lease above its share while another job waits. End idle workers now. */
  readonly onExcess?: (excess: number) => void;
  /** Where a waiting line goes, a second into a wait and each minute after. Default: stderr. */
  readonly onWait?: (line: string) => void;
};

export interface Lease {
  readonly id: string;
  /** Slots the job would use, never more than the machine's. */
  readonly want: number;
  /** Slots it holds now. */
  readonly held: number;
  /** Slots above its share while another job waits: give them back at the next job boundary. */
  readonly excess: number;
  /** Times it has read the folder. */
  readonly polls: number;
  /** Env vars for a child process this lease covers: its pools take no slots of their own. */
  readonly env: Readonly<Record<string, string>>;
  /** Resolves with the slots held once the lease holds its least (or its share beside older jobs, at least 1), or half of that after PATIENCE_MS. */
  ready(): Promise<number>;
  /** Gives `n` slots back now (a worker ended); the lease may take them again later. */
  give(n: number): void;
  /** Sets what the job would use; slots held above it go back. */
  setWant(n: number): void;
  /** Gives every slot back and leaves the folder. */
  release(): void;
}

const live = new Map<string, Held>();
let heartbeat: ReturnType<typeof setInterval> | null = null;
let exitHooked = false;
let seq = 0;

/** A lease on up to `want` slots (fewer than 1 asks for 1; more than the machine's asks for the machine's). */
export function lease(want: number, opts: LeaseOptions = {}): Lease {
  const dir = lockDir();
  const cap = capacity();
  const w = Math.max(1, Math.min(Math.floor(want), cap));
  const cover = process.env[COVER_ENV];
  if (cover !== undefined && cover !== "" && readHolders(dir, mineIds()).some((h) => h.id === cover)) return new Covered(w, cover, dir, opts);
  return new Held(dir, cap, w, opts);
}

/** Holds `n` slots (its share, at least 1) while `fn` runs, and gives them back after, however `fn` ends. */
export async function withSlots<T>(n: number, fn: (grant: { readonly slots: number; readonly env: Readonly<Record<string, string>> }) => T | Promise<T>, opts: Pick<LeaseOptions, "what" | "onWait" | "kind"> = {}): Promise<T> {
  const l = lease(n, { ...opts, min: n });
  try {
    const slots = await l.ready();
    // A test runner is sized when it starts, so the lease stops growing.
    l.setWant(slots);
    return await fn({ slots, env: l.env });
  } finally {
    l.release();
  }
}

/** The folder as it stands: the machine's slots, and each live holder with its share. */
export function holders(): { readonly dir: string; readonly slots: number; readonly held: number; readonly holders: readonly (Holder & Share)[] } {
  const dir = lockDir();
  const slots = capacity();
  const hs = readHolders(dir, mineIds());
  const s = shares(hs, slots);
  return { dir, slots, held: hs.reduce((a, h) => a + h.held, 0), holders: hs.map((h) => ({ ...h, ...s.get(h.id)! })) };
}

function mineIds(): ReadonlySet<string> {
  return new Set(live.keys());
}

function waitingLine(l: Held, hs: readonly Holder[], cap: number): string {
  const used = hs.reduce((a, h) => a + h.held, 0);
  const others = hs.filter((h) => h.id !== l.id && h.held > 0).map((h) => `pid ${h.pid} ${h.what} ${h.held}`);
  return `worker lock: ${l.what} waits for slots (wants ${l.want}, holds ${l.held}); ${used} of ${cap} held${others.length === 0 ? "" : `: ${others.join(", ")}`} (${lockDir()})`;
}

class Held implements Lease {
  readonly id: string;
  readonly what: string;
  readonly kind: ClaimKind;
  private wanted: number;
  private readonly min: number;
  private holding = 0;
  private over = 0;
  private first = 0;
  private readonly since = Date.now();
  private count = 0;
  private closed = false;
  private timer: ReturnType<typeof setTimeout> | null = null;
  private waitingSince: number | null = null;
  private lastLine = 0;
  private isReady = false;
  private warned = false;
  private waiters: { resolve: (n: number) => void; reject: (e: Error) => void }[] = [];
  private readonly dir: string;
  private readonly cap: number;
  private readonly opts: LeaseOptions;

  constructor(dir: string, cap: number, want: number, opts: LeaseOptions) {
    this.dir = dir;
    this.cap = cap;
    this.opts = opts;
    this.id = `${process.pid}-${threadId}-${++seq}-${Math.random().toString(36).slice(2, 8)}`;
    this.what = opts.what ?? basename(process.argv[1] ?? "node");
    this.kind = opts.kind ?? envKind();
    this.wanted = want;
    this.min = Math.max(1, Math.min(Math.floor(opts.min ?? 1), want));
    try {
      writeHolder(dir, this.holder());
    } catch (err) {
      throw new Error(`worker lock: cannot write its folder ${dir} (YARD_LOCK_DIR names another, outside git): ${String((err as Error)?.message ?? err)}`);
    }
    live.set(this.id, this);
    if (!exitHooked) {
      exitHooked = true;
      process.once("exit", () => {
        for (const l of live.values()) l.leave();
      });
    }
    if (heartbeat === null) {
      heartbeat = setInterval(() => {
        for (const l of live.values()) l.touch();
      }, HEARTBEAT_MS);
      heartbeat.unref();
    }
    this.schedule(0);
  }

  get want(): number {
    return this.wanted;
  }
  get held(): number {
    return this.holding;
  }
  get excess(): number {
    return this.over;
  }
  get polls(): number {
    return this.count;
  }
  get env(): Readonly<Record<string, string>> {
    return { [COVER_ENV]: this.id, YARD_LOCK_DIR: this.dir };
  }

  ready(): Promise<number> {
    if (this.isReady) return Promise.resolve(this.holding);
    if (this.closed) return Promise.reject(new Error("worker lock: the lease was released before it held a slot"));
    return new Promise((resolve, reject) => this.waiters.push({ resolve, reject }));
  }

  give(n: number): void {
    const k = Math.max(0, Math.min(Math.floor(n), this.holding));
    if (k === 0 || this.closed) return;
    this.holding -= k;
    this.over = Math.max(0, this.over - k);
    this.write();
    this.keepAlive();
  }

  setWant(n: number): void {
    if (this.closed) return;
    this.wanted = Math.max(0, Math.min(Math.floor(n), this.cap));
    if (this.holding > this.wanted) {
      this.over = Math.max(0, this.over - (this.holding - this.wanted));
      this.holding = this.wanted;
    }
    this.write();
    this.keepAlive();
  }

  release(): void {
    if (this.closed) return;
    this.closed = true;
    if (this.timer !== null) clearTimeout(this.timer);
    this.timer = null;
    this.leave();
    this.holding = 0;
    for (const w of this.waiters.splice(0)) w.reject(new Error("worker lock: the lease was released before it held a slot"));
  }

  /** Removes the file (release, and at the process's exit). A file that cannot be removed is reaped as dead later. */
  leave(): void {
    live.delete(this.id);
    if (live.size === 0 && heartbeat !== null) {
      clearInterval(heartbeat);
      heartbeat = null;
    }
    try {
      removeHolder(this.dir, this.id);
    } catch {
      // its process ends or it stops touching the file, and a reader removes it
    }
  }

  /** The heartbeat: rewrites the file, which also puts back a file a reader judged stale while this process was stopped. */
  touch(): void {
    if (!this.closed) this.write();
  }

  private holder(): Holder {
    return { id: this.id, pid: process.pid, thread: threadId, want: this.wanted, min: this.min, held: this.holding, since: this.since, what: this.what, kind: this.kind };
  }

  /**
   * Writes the file; false when it cannot (a full disk). A job that is running never fails for this: a slot it gives
   * back still shows as held (others wait a little longer), and a slot it could not record is not taken.
   */
  private write(): boolean {
    if (this.closed) return true;
    try {
      writeHolder(this.dir, this.holder());
      return true;
    } catch (err) {
      if (!this.warned) {
        this.warned = true;
        process.stderr.write(`worker lock: cannot write ${this.dir}: ${String((err as Error)?.message ?? err)}\n`);
      }
      return false;
    }
  }

  private schedule(ms: number): void {
    if (this.closed) return;
    this.timer = setTimeout(() => void this.poll(), ms);
    this.keepAlive();
  }

  /**
   * Until it holds its least, and while it holds nothing and still wants slots, the lease keeps the process alive; once
   * it runs on what it holds, the workers do. A lease holding part of its least has started nothing yet (L1, 2026-12-07).
   */
  private keepAlive(): void {
    if (this.timer === null) return;
    if (this.wanted > 0 && (this.holding === 0 || !this.isReady)) this.timer.ref();
    else this.timer.unref();
  }

  /** The holders, with this lease's own file put back if a reader removed it. */
  private read(): Holder[] {
    const hs = readHolders(this.dir, mineIds());
    if (hs.some((h) => h.id === this.id)) return hs;
    this.write();
    return [...hs, this.holder()];
  }

  private async poll(): Promise<void> {
    this.timer = null;
    if (this.closed) return;
    this.count++;
    try {
      let hs = this.read();
      let share = shares(hs, this.cap).get(this.id)!;
      const used = hs.reduce((a, h) => a + h.held, 0);
      let added = 0;
      if (this.holding < share.target && used < this.cap) {
        const took = await withMutex(this.dir, () => {
          if (this.closed) return null;
          const now = this.read();
          const s = shares(now, this.cap).get(this.id)!;
          const free = this.cap - now.reduce((a, h) => a + h.held, 0);
          let add = Math.max(0, Math.min(s.target - this.holding, free));
          if (add > 0) {
            this.holding += add;
            if (!this.write()) {
              this.holding -= add;
              add = 0;
            }
          }
          return { hs: now, share: s, add };
        }, () => !this.closed);
        if (took === null) return;
        ({ hs, share, added } = { hs: took.hs, share: took.share, added: took.add });
      }
      this.settle(hs, share);
      if (added > 0) this.opts.onGrant?.(added);
      if (this.over > 0) this.opts.onExcess?.(this.over);
    } catch (err) {
      if (!this.isReady) {
        for (const w of this.waiters.splice(0)) w.reject(err as Error);
      }
      process.stderr.write(`worker lock: ${String((err as Error)?.message ?? err)}\n`);
    } finally {
      this.schedule(POLL_MS);
    }
  }

  private settle(hs: readonly Holder[], share: Share): void {
    this.first = share.first;
    this.over = Math.max(0, this.holding - share.target);
    const need = Math.max(1, this.first);
    const part = this.waitingSince !== null && this.holding >= Math.max(1, Math.ceil(need / 2)) && Date.now() - this.waitingSince >= patience();
    if (this.holding >= need || part) {
      this.waitingSince = null;
      if (!this.isReady) {
        this.isReady = true;
        for (const w of this.waiters.splice(0)) w.resolve(this.holding);
      }
      return;
    }
    const now = Date.now();
    this.waitingSince ??= now;
    if (now - this.waitingSince >= 1000 && (this.lastLine === 0 || now - this.lastLine >= 60_000)) {
      this.lastLine = now;
      const line = waitingLine(this, hs, this.cap);
      if (this.opts.onWait !== undefined) this.opts.onWait(line);
      else process.stderr.write(`${line}\n`);
    }
  }
}

/** A lease inside a process its parent's lease covers: it holds what it asks for and takes nothing from the folder. */
class Covered implements Lease {
  readonly id: string;
  readonly polls = 0;
  readonly excess = 0;
  private wanted: number;
  private holding: number;
  readonly env: Readonly<Record<string, string>>;

  constructor(want: number, cover: string, dir: string, opts: LeaseOptions) {
    this.id = `${cover}/${process.pid}-${++seq}`;
    this.wanted = want;
    this.holding = want;
    this.env = { [COVER_ENV]: cover, YARD_LOCK_DIR: dir };
    queueMicrotask(() => opts.onGrant?.(want));
  }

  get want(): number {
    return this.wanted;
  }
  get held(): number {
    return this.holding;
  }
  ready(): Promise<number> {
    return Promise.resolve(this.holding);
  }
  give(n: number): void {
    this.holding = Math.max(0, this.holding - Math.max(0, Math.floor(n)));
  }
  setWant(n: number): void {
    this.wanted = Math.max(0, Math.floor(n));
    this.holding = Math.min(this.holding, this.wanted);
  }
  release(): void {
    this.holding = 0;
  }
}

