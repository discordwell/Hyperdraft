// The worker lock (BUILD.md E1) on a folder of its own and 3 slots, so the tests never compete with real jobs for the
// machine. Holders in other processes are the fixtures in ./fixtures.

import { execFile, spawn, spawnSync } from "node:child_process";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { chmodSync, existsSync, readdirSync, rmSync, unlinkSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { threadId } from "node:worker_threads";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POLL_MS, capacity, fastCores, holders, lease, machineSlots, withSlots } from "../src/index.ts";
import type { Lease } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const FIX = fileURLToPath(new URL("./fixtures/", import.meta.url));
const SLOTS = 3;
let dir = "";
const started: ChildProcessWithoutNullStreams[] = [];
const leases: Lease[] = [];
// Put back after each test: the game project runs the next file in this process (loops/shared-worker.ts).
const saved = { ...process.env };

beforeEach(() => {
  dir = testDir("yard-lock-test-");
  process.env["YARD_LOCK_DIR"] = dir;
  process.env["YARD_LOCK_SLOTS"] = String(SLOTS);
  delete process.env["YARD_LOCK_COVER"];
});

afterEach(() => {
  for (const l of leases.splice(0)) l.release();
  for (const c of started.splice(0)) if (c.exitCode === null && c.signalCode === null) c.kill("SIGKILL");
  rmSync(dir, { recursive: true, force: true });
  process.env = { ...saved };
});

const held = (): number => holders().held;
const files = (): string[] => readdirSync(dir).filter((n) => n.endsWith(".json"));

async function until(ok: () => boolean, ms = 5000): Promise<void> {
  const t0 = performance.now();
  while (!ok()) {
    if (performance.now() - t0 > ms) throw new Error(`not within ${ms} ms`);
    await new Promise((r) => setTimeout(r, 5));
  }
}

/** `p`, or a failure after `ms`: a lock that never frees a slot fails fast instead of at the test's timeout. */
function within<T>(p: Promise<T>, ms = 10_000): Promise<T> {
  return Promise.race([p, new Promise<T>((_, reject) => setTimeout(() => reject(new Error(`not within ${ms} ms`)), ms))]);
}

function take(want: number, opts: Parameters<typeof lease>[1] = {}): Lease {
  const l = lease(want, opts);
  leases.push(l);
  return l;
}

type State = { held: number; polls: number };
/** A holder in its own process (fixtures/holder.ts). `state` is the last line it printed. */
function holder(...args: string[]): { child: ChildProcessWithoutNullStreams; state: () => State; exited: Promise<void> } {
  const child = spawn(process.execPath, [join(FIX, "holder.ts"), ...args], { env: process.env });
  started.push(child);
  let state: State = { held: -1, polls: 0 };
  let buf = "";
  child.stdout.on("data", (d: Buffer) => {
    buf += d.toString();
    const lines = buf.split("\n");
    buf = lines.pop()!;
    for (const line of lines) if (line.trim() !== "") state = JSON.parse(line) as State;
  });
  const exited = new Promise<void>((r) => child.once("exit", () => r()));
  return { child, state: () => state, exited };
}

/** A process id that is no longer running. */
const deadPid = (): number => spawnSync(process.execPath, ["-e", ""]).pid!;

function plant(name: string, h: { pid: number; thread?: number; held: number; want?: number }): string {
  const path = join(dir, `${name}.json`);
  writeFileSync(path, JSON.stringify({ pid: h.pid, thread: h.thread ?? 0, want: h.want ?? h.held, min: 1, held: h.held, since: Date.now() - 60_000, what: "planted" }));
  return path;
}

describe("the worker lock", () => {
  it("never hands out more than its slots across leases, and passes a freed slot on", async () => {
    const ls = [take(3), take(3), take(3), take(2)];
    let most = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < 600) {
      most = Math.max(most, ls.reduce((a, l) => a + l.held, 0), held());
      await new Promise((r) => setTimeout(r, 5));
    }
    expect(most).toBe(SLOTS);
    const first = ls.find((l) => l.held > 0)!;
    first.release();
    await until(() => ls.filter((l) => l !== first).reduce((a, l) => a + l.held, 0) === SLOTS);
  });

  it("never lets two processes asking for more than the machine hold more than its slots together", async () => {
    const a = holder("8", "1", "yield");
    const b = holder("8", "1", "yield");
    let most = 0;
    const t0 = performance.now();
    while (performance.now() - t0 < 1500) {
      most = Math.max(most, held());
      await new Promise((r) => setTimeout(r, 10));
    }
    expect(most).toBeLessThanOrEqual(SLOTS);
    // Both have a share, and between them every slot is used.
    await until(() => a.state().held > 0 && b.state().held > 0 && a.state().held + b.state().held === SLOTS);
  });

  it("gives a killed holder's slots to a waiter within one poll", async () => {
    const h = holder("3");
    await until(() => h.state().held === SLOTS);
    const l = take(2, { min: 2 });
    await until(() => l.polls >= 3);
    expect(l.held).toBe(0);
    h.child.kill("SIGKILL");
    await h.exited;
    const p0 = l.polls;
    const t0 = performance.now();
    expect(await within(l.ready())).toBe(2);
    const ms = performance.now() - t0;
    console.log(`a killed holder's 3 slots: the waiter held 2 at poll ${l.polls - p0} after the death, ${ms.toFixed(0)} ms later`);
    expect(l.polls - p0, `${ms.toFixed(0)} ms after the holder died`).toBeLessThanOrEqual(1);
    expect(files().some((f) => f.startsWith(`${h.child.pid}-`))).toBe(false);
  });

  it("takes back a file whose process is gone, and one untouched for ten minutes", async () => {
    const ghost = plant(`${deadPid()}-0-1-ghost`, { pid: deadPid(), held: SLOTS });
    expect(await within(take(SLOTS).ready())).toBe(SLOTS);
    expect(existsSync(ghost)).toBe(false);
    leases.splice(0).forEach((l) => l.release());

    // A live process (its id reused, or a zombie) whose file nobody has touched: the heartbeat rule takes it back.
    const sleeper = spawn(process.execPath, ["-e", "setTimeout(() => {}, 60000)"]);
    try {
      const stale = plant(`${sleeper.pid}-0-1-stale`, { pid: sleeper.pid!, held: SLOTS });
      const old = new Date(Date.now() - 11 * 60_000);
      utimesSync(stale, old, old);
      expect(await within(take(SLOTS).ready())).toBe(SLOTS);
      expect(existsSync(stale)).toBe(false);
    } finally {
      sleeper.kill("SIGKILL");
    }
  });

  it("keeps a live holder's fresh file", async () => {
    const sleeper = spawn(process.execPath, ["-e", "setTimeout(() => {}, 60000)"]);
    try {
      plant(`${sleeper.pid}-0-1-live`, { pid: sleeper.pid!, held: 2 });
      const l = take(SLOTS);
      expect(await l.ready()).toBe(1);
      await until(() => l.polls >= 5);
      expect(l.held).toBe(1);
      expect(held()).toBe(SLOTS);
    } finally {
      sleeper.kill("SIGKILL");
    }
  });

  it("takes back a file this process and thread left in an earlier life", async () => {
    const path = plant(`${process.pid}-${threadId}-999-old`, { pid: process.pid, thread: threadId, held: SLOTS });
    expect(await take(SLOTS).ready()).toBe(SLOTS);
    expect(existsSync(path)).toBe(false);
  });

  it("breaks a mutex its holder left behind, and waits on a live one", async () => {
    const mutex = join(dir, ".mutex");
    writeFileSync(mutex, `${deadPid()} 0 x`);
    expect(await take(1).ready()).toBe(1);
    leases.splice(0).forEach((l) => l.release());

    writeFileSync(mutex, "");
    const old = new Date(Date.now() - 20_000);
    utimesSync(mutex, old, old);
    expect(await take(1).ready()).toBe(1);
    leases.splice(0).forEach((l) => l.release());

    const sleeper = spawn(process.execPath, ["-e", "setTimeout(() => {}, 60000)"]);
    try {
      writeFileSync(mutex, `${sleeper.pid} 0 x`);
      const l = take(1);
      // Its first poll waits on the mutex.
      await new Promise((r) => setTimeout(r, 400));
      expect(l.polls).toBe(1);
      expect(l.held).toBe(0);
      unlinkSync(mutex);
      expect(await l.ready()).toBe(1);
      leases.splice(0).forEach((x) => x.release());

      // A lease released while it waits on the mutex stops waiting, and does not make the folder again.
      writeFileSync(mutex, `${sleeper.pid} 0 x`);
      const gone = take(1);
      await new Promise((r) => setTimeout(r, 50));
      gone.release();
      rmSync(dir, { recursive: true, force: true });
      await new Promise((r) => setTimeout(r, 100));
      expect(existsSync(dir)).toBe(false);
    } finally {
      sleeper.kill("SIGKILL");
    }
  });

  it("never widens the machine: a job asking for more than its slots asks for its slots", async () => {
    const l = take(16);
    expect(l.want).toBe(SLOTS);
    expect(await l.ready()).toBe(SLOTS);
  });

  it("makes a job above its share give back while another waits, and lets it grow back after", async () => {
    const big: Lease = take(3, { onExcess: (k) => big.give(k) });
    await until(() => big.held === SLOTS);
    const loop = take(2, { min: 2 });
    expect(await loop.ready()).toBe(2);
    expect(big.held).toBe(1);
    loop.release();
    await until(() => big.held === SLOTS);
  });

  it("serves waiting jobs in the order they asked, so a big job is not starved by small ones", async () => {
    const first = take(3);
    await until(() => first.held === SLOTS);
    const big = take(3, { min: 3 });
    await new Promise((r) => setTimeout(r, 20));
    const small = take(1);
    await until(() => big.polls >= 2 && small.polls >= 2);
    first.release();
    expect(await big.ready()).toBe(SLOTS);
    expect(small.held).toBe(0);
    big.release();
    expect(await small.ready()).toBe(1);
  });

  it("starts on half its share or more once its patience has passed, behind a job that never gives back", async () => {
    // 2026-12-08: a stage's loop held four slots of a share of five behind a long sim that held one above its share,
    // and waited until its budget ran out. A long sim's worker does not end for hours, so the slot never came.
    process.env["YARD_LOCK_PATIENCE_MS"] = "300";
    const sim = take(2);
    await until(() => sim.held === 2);
    const loop = take(SLOTS, { min: SLOTS });
    await until(() => loop.held === 1);
    let ready = false;
    const p = loop.ready().then((n) => ((ready = true), n));
    await new Promise((r) => setTimeout(r, 100));
    expect(ready).toBe(false);
    expect(await within(p, 3000)).toBe(1);
    expect(sim.held).toBe(2);
  });

  it("says who holds the slots while a job waits", async () => {
    const h = holder("3");
    await until(() => h.state().held === SLOTS);
    const lines: string[] = [];
    take(1, { what: "a waiting test", onWait: (l) => lines.push(l) });
    await until(() => lines.length > 0, 3000);
    expect(lines[0]).toContain("a waiting test waits for slots");
    expect(lines[0]).toContain(`pid ${h.child.pid} test holder 3`);
  });

  it("puts back its own file when a reader removed it", async () => {
    const l = take(2);
    await l.ready();
    const mine = files().find((f) => f.startsWith(`${l.id}.`))!;
    unlinkSync(join(dir, mine));
    const p = l.polls;
    await until(() => l.polls >= p + 2);
    expect(existsSync(join(dir, mine))).toBe(true);
    expect(held()).toBe(2);
  });
});

describe("a folder it cannot write", () => {
  it("fails a new job with a clear error, and never fails a running one", async () => {
    const l = take(2);
    expect(await l.ready()).toBe(2);
    const lines: string[] = [];
    const write = process.stderr.write.bind(process.stderr);
    process.stderr.write = ((s: string) => (lines.push(String(s)), true)) as typeof process.stderr.write;
    chmodSync(dir, 0o500);
    try {
      expect(() => lease(1)).toThrow(/cannot write its folder .*YARD_LOCK_DIR/);
      expect(() => l.give(1)).not.toThrow();
      expect(l.held).toBe(1);
      expect(lines.some((x) => x.includes("worker lock: cannot write"))).toBe(true);
    } finally {
      chmodSync(dir, 0o700);
      process.stderr.write = write;
    }
  });
});

describe("the machine's slots", () => {
  it("are YARD_LOCK_SLOTS when it is set, and otherwise the fast cores less 4 on a Mac and less 1 elsewhere", () => {
    expect(capacity()).toBe(SLOTS);
    delete process.env["YARD_LOCK_SLOTS"];
    expect(capacity()).toBe(machineSlots());
    expect(machineSlots()).toBe(Math.max(1, fastCores() - (process.platform === "darwin" ? 4 : 1)));
    process.env["YARD_LOCK_SLOTS"] = "0";
    expect(() => capacity()).toThrow("YARD_LOCK_SLOTS needs a whole number of 1 or more");
  });
});

describe("withSlots", () => {
  it("gives its slots back however its function ends", async () => {
    await expect(withSlots(2, () => Promise.reject(new Error("boom")))).rejects.toThrow("boom");
    expect(files()).toEqual([]);
    expect(await withSlots(2, ({ slots }) => slots)).toBe(2);
    expect(files()).toEqual([]);
  });

  // Regression (L1, 2026-12-07): a lease that held part of its least let its process end, as though workers kept it
  // alive, so `pnpm game` exited 13 ("unsettled top-level await") with no line for its fast tests when they waited on a
  // busy machine after its other steps had ended.
  it("keeps its process alive while it waits holding part of its least", async () => {
    const big = take(SLOTS, { min: 1, what: "a job above its share" });
    await within(big.ready());
    await until(() => big.held === SLOTS);
    const child = spawn(process.execPath, [join(FIX, "step.ts")], { env: process.env });
    started.push(child);
    let out = "";
    child.stdout.on("data", (d: Buffer) => void (out += d.toString()));
    const exited = new Promise<number | null>((r) => child.once("exit", (code) => r(code)));
    const step = () => holders().holders.find((h) => h.what === "test step");
    await until(() => step() !== undefined);
    // The job above its share gives back one of the two slots it owes; the step takes it and still waits for its least.
    big.give(1);
    await until(() => child.exitCode !== null || step()?.held === 1);
    await new Promise((r) => setTimeout(r, 10 * POLL_MS));
    expect(child.exitCode).toBe(null);
    big.release();
    expect(await within(exited)).toBe(0);
    expect(JSON.parse(out)).toEqual({ slots: 2 });
  });

  it("covers the processes it starts, so a pool under a test runner never waits on the runner's own slots", async () => {
    const run = (env: NodeJS.ProcessEnv): Promise<string> =>
      new Promise((resolve, reject) => execFile(process.execPath, [join(FIX, "covered.ts")], { env, timeout: 20_000 }, (err, out) => (err === null ? resolve(out) : reject(err))));
    let waiting: Promise<string> | null = null;
    await withSlots(SLOTS, async ({ slots, env }) => {
      expect(slots).toBe(SLOTS);
      // Covered: it holds what it asked for at once and never reads the folder.
      expect(JSON.parse(await run({ ...process.env, ...env }))).toEqual({ held: 2, polls: 0 });
      expect(held()).toBe(SLOTS);
      // Not covered: the same child waits while the slots are held, and runs once they are given back.
      waiting = run({ ...process.env });
      const raced = await Promise.race([waiting.then(() => "ran"), new Promise((r) => setTimeout(() => r("waited"), 800))]);
      expect(raced).toBe("waited");
    });
    const after = JSON.parse(await waiting!) as State;
    expect(after.held).toBe(2);
    expect(after.polls).toBeGreaterThan(0);
  });
});
