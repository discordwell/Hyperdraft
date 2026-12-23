// The processes of a census of pairs: each is pairs-worker.ts inside the build, and holds a slot of the machine's worker
// lock (packages/lock) as the sim's own do. They take work off one list, a few pairs at a time.

import { type ChildProcess, spawn } from "node:child_process";
import { createHash, randomBytes } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmSync } from "node:fs";
import { getPriority } from "node:os";
import { join } from "node:path";
import type { Lease } from "../../lock/src/index.ts";
import { envKind, lease } from "../../lock/src/index.ts";
import { niceFor } from "../../lock/src/polite.ts";
import { atEnd } from "../../tmp/src/index.ts";
import type { CaseSeen, Fight, Thing, Usual } from "./pairs-play.ts";
import type { FromWorker, ToWorker, Unit } from "./pairs-worker.ts";

/** What goes into the build. */
const FILES = ["pairs-play.ts", "pairs-worker.ts"] as const;
const SRC = import.meta.dirname;
/** pairs-worker.ts `NICE`, not imported: that file is a process's own. */
const NICE = "YARD_KIT_NICE";

/** The files as they stand, by a hash: fights of two states of them are not the same fights. */
export function pairsHash(): string {
  const h = createHash("sha256");
  for (const f of FILES) h.update(`${f}\n`).update(readFileSync(join(SRC, f)));
  return h.digest("hex").slice(0, 8);
}

/** Copies them into the build whose yard folder is `yard`, once, and returns their folder there. */
export function layPairs(yard: string): string {
  const at = join(yard, "packages/sim", `pairs-${pairsHash()}`);
  if (existsSync(at)) return at;
  const part = `${at}.${process.pid}-${randomBytes(3).toString("hex")}`;
  mkdirSync(part);
  for (const f of FILES) copyFileSync(join(SRC, f), join(part, f));
  try {
    renameSync(part, at);
  } catch (e) {
    rmSync(part, { recursive: true, force: true });
    if (!existsSync(at)) throw e;
  }
  return at;
}

/** This build cannot be played by the census. */
export class CannotPlay extends Error {}

type Asked = { readonly m: ToWorker; readonly done: (m: FromWorker) => void };
type Worker = { readonly child: ChildProcess; doing: Asked | null; ended: boolean; tail: string };

export type PoolOf = {
  readonly yard: string;
  /** The folder the files are run from: `layPairs`, or this one for the tree. */
  readonly dir: string;
  readonly pack: { readonly module: string; readonly export: string };
  readonly flags: readonly (readonly string[])[];
  readonly workers: number;
};

/** Units a worker is handed at once: a process is not asked for every few milliseconds of work. */
const AT_ONCE = 12;

export class Pool {
  private readonly o: PoolOf;
  private readonly workers = new Set<Worker>();
  private readonly queue: Asked[] = [];
  private readonly slots: Lease;
  private over = false;
  private failed: Error | null = null;
  private readonly fail: ((e: Error) => void)[] = [];
  private cases: readonly CaseSeen[] | null = null;
  private readonly opened: ((c: readonly CaseSeen[]) => void)[] = [];
  /** What every worker is told as it opens, after the game: the usual runs. */
  private usual: readonly Usual[] | null = null;
  private next = 0;

  constructor(o: PoolOf) {
    this.o = o;
    atEnd(() => this.close());
    this.slots = lease(o.workers, {
      what: "pairs",
      onGrant: (n) => {
        for (let i = 0; i < n && !this.over; i++) this.start();
      },
    });
  }

  private start(): void {
    const nice = niceFor(envKind(), process.env, getPriority());
    const child = spawn(process.execPath, ["--disable-warning=ExperimentalWarning", join(this.o.dir, "pairs-worker.ts")], {
      cwd: this.o.yard,
      env: { ...process.env, ...this.slots.env, ...(nice === null ? {} : { [NICE]: String(nice) }) },
      stdio: ["ignore", "ignore", "pipe", "ipc"],
    });
    const w: Worker = { child, doing: null, ended: false, tail: "" };
    this.workers.add(w);
    child.stderr!.on("data", (b: Buffer) => void (w.tail = `${w.tail}${b.toString("utf8")}`.slice(-2000)));
    child.on("message", (m: FromWorker) => {
      if (m.t === "cannot") return this.stop(new CannotPlay(m.why));
      if (m.t === "ready") {
        this.cases ??= m.cases;
        for (const f of this.opened.splice(0)) f(m.cases);
        if (this.usual !== null) w.child.send({ t: "things", id: -1, usual: this.usual } satisfies ToWorker);
        return this.feed(w);
      }
      if (m.t === "things" && m.id === -1) return;
      const { doing } = w;
      w.doing = null;
      if (m.t === "bad") return this.stop(new Error(`a fight could not be played: ${m.why}`));
      doing?.done(m);
      this.feed(w);
    });
    child.on("error", (e) => this.stop(e));
    child.on("exit", (code, signal) => {
      this.workers.delete(w);
      if (!w.ended && !this.over) this.stop(new Error(`a process of the census ended (${signal ?? `code ${code}`}): ${w.tail.trim()}`));
    });
    w.child.send({ t: "open", pack: this.o.pack, flags: this.o.flags } satisfies ToWorker);
  }

  private stop(e: Error): void {
    this.failed ??= e;
    for (const f of this.fail.splice(0)) f(e);
    this.close();
  }

  private feed(w: Worker): void {
    if (this.over || w.doing !== null) return;
    const job = this.queue.shift();
    if (job === undefined) return;
    w.doing = job;
    w.child.send(job.m);
  }

  private ask<K extends FromWorker["t"]>(m: ToWorker, _answer: K): Promise<Extract<FromWorker, { readonly t: K }>> {
    return new Promise((resolve, reject) => {
      if (this.failed !== null) return reject(this.failed);
      this.fail.push(reject);
      this.queue.push({ m, done: (a) => resolve(a as Extract<FromWorker, { readonly t: K }>) });
      for (const w of this.workers) if (w.doing === null && this.cases !== null) this.feed(w);
    });
  }

  /** The game's fights, once a worker has it open. */
  open(): Promise<readonly CaseSeen[]> {
    return this.cases !== null
      ? Promise.resolve(this.cases)
      : new Promise((resolve, reject) => {
          if (this.failed !== null) return reject(this.failed);
          this.fail.push(reject);
          this.opened.push(resolve);
        });
  }

  /** The usual runs begun on these seeds, in their order. */
  async usualRuns(seeds: readonly number[]): Promise<Usual[]> {
    const runs = await Promise.all(seeds.map((seed) => this.ask({ t: "usual", id: this.next++, seed }, "usual")));
    return runs.flatMap((r) => r.runs);
  }

  /** What can be owned; every worker has the usual runs from here on. */
  async things(usual: readonly Usual[]): Promise<readonly Thing[]> {
    this.usual = usual;
    const { things } = await this.ask({ t: "things", id: this.next++, usual }, "things");
    for (const w of this.workers) w.child.send({ t: "things", id: -1, usual } satisfies ToWorker);
    return things;
  }

  /** Plays each unit; `onDone` hears of each as it ends. */
  async play(units: readonly Unit[], onDone: (i: number, fights: readonly Fight[]) => void): Promise<void> {
    const parts: number[][] = [];
    const at = Math.max(1, Math.min(AT_ONCE, Math.floor(units.length / (4 * this.o.workers))));
    for (let i = 0; i < units.length; i += at) parts.push(units.slice(i, i + at).map((_, k) => i + k));
    await Promise.all(
      parts.map(async (part) => {
        const { fights } = await this.ask({ t: "play", id: this.next++, units: part.map((i) => units[i]!) }, "played");
        part.forEach((i, k) => onDone(i, fights[k]!));
      }),
    );
  }

  close(): void {
    if (this.over) return;
    this.over = true;
    for (const w of this.workers) {
      w.ended = true;
      w.child.kill("SIGKILL");
    }
    this.slots.release();
  }
}
