// The sim's pool and the lab's pool under the worker lock (BUILD.md E1), on a folder of their own and 2 slots: each
// starts a thread for each slot it is granted, never holds more than the machine's slots, waits while the machine is
// full, gives every slot back, and still returns the same results.

import { spawn } from "node:child_process";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Pool } from "../../discover/src/pool.ts";
import type { HarvestJob } from "../../discover/src/harvest.ts";
import { runJobs } from "../../sim/src/pool.ts";
import { NO_OVERRIDES } from "../../sim/src/overrides.ts";
import { runTask } from "../../sim/src/task.ts";
import type { Task } from "../../sim/src/task.ts";
import { holders, lease } from "../src/index.ts";

const FIX = fileURLToPath(new URL("./fixtures/", import.meta.url));
let dir = "";
const started: ChildProcessWithoutNullStreams[] = [];
// Put back after each test: the game project runs the next file in this process (loops/shared-worker.ts).
const saved = { ...process.env };

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "yard-lock-pools-"));
  process.env["YARD_LOCK_DIR"] = dir;
  process.env["YARD_LOCK_SLOTS"] = "2";
  delete process.env["YARD_LOCK_COVER"];
});

afterEach(() => {
  for (const c of started.splice(0)) if (c.exitCode === null && c.signalCode === null) c.kill("SIGKILL");
  rmSync(dir, { recursive: true, force: true });
  process.env = { ...saved };
});

const files = (): string[] => readdirSync(dir).filter((n) => n.endsWith(".json"));

/** Samples the folder every 5 ms while `run` goes; the most held at once. */
async function most<T>(run: Promise<T>): Promise<{ out: T; most: number }> {
  let m = 0;
  let done = false;
  const sampler = (async () => {
    while (!done) {
      m = Math.max(m, holders().held);
      await new Promise((r) => setTimeout(r, 5));
    }
  })();
  const out = await run.finally(() => (done = true));
  await sampler;
  return { out, most: m };
}

async function until(ok: () => boolean, ms = 10_000): Promise<void> {
  const t0 = performance.now();
  while (!ok()) {
    if (performance.now() - t0 > ms) throw new Error(`not within ${ms} ms`);
    await new Promise((r) => setTimeout(r, 5));
  }
}

const tasks: Task[] = [1, 3, 5, 7, 9, 11].map((s) => ({ game: { module: "@yard/content-noir", export: "noir" }, spec: { bot: "random" }, seeds: [s, s + 1], difficulty: "regular", overrides: NO_OVERRIDES }));
const harvests: HarvestJob[] = [1, 3, 5, 7].map((s) => ({ game: { module: "@yard/content-plant", export: "plant1" }, shape: { masks: [], stress: 1 }, bot: { bot: "random" }, rules: [], seeds: [s, s + 1], difficulty: "regular", act: 1, force: [], guide: null, uses: false }));

describe("the sim's pool under the lock", () => {
  it("asks for 8, holds at most the machine's 2, gives every slot back, and returns what one thread returns", async () => {
    const { out, most: m } = await most(runJobs("runs", tasks, 8));
    expect(m).toBeLessThanOrEqual(2);
    expect(m).toBeGreaterThan(0);
    expect(files()).toEqual([]);
    // The same runs, timings aside.
    const untimed = (rows: readonly object[]): object[] => rows.map((r) => Object.fromEntries(Object.entries(r).filter(([k]) => !/seconds$/i.test(k))));
    const alone = await Promise.all(tasks.map((t) => runTask(t)));
    expect(out.map((r) => untimed(r!.rows))).toEqual(alone.map((r) => untimed(r.rows)));
  });

  it("waits while another process holds every slot, and runs once that holder is killed", async () => {
    const h = spawn(process.execPath, [join(FIX, "holder.ts"), "2"], { env: process.env });
    started.push(h);
    await until(() => holders().held === 2);
    let results = 0;
    const run = runJobs("runs", tasks.slice(0, 2), 8, () => void results++);
    await new Promise((r) => setTimeout(r, 1500));
    expect(results).toBe(0);
    h.kill("SIGKILL");
    const out = await Promise.race([run, new Promise<never>((_, reject) => setTimeout(() => reject(new Error("the pool never started")), 20_000))]);
    expect(out.filter((r) => r !== undefined)).toHaveLength(2);
    expect(files()).toEqual([]);
  });
});

describe("the lab's pool under the lock", () => {
  it("asks for 8, holds at most the machine's 2, gives every slot back at close, and returns what this thread returns", async () => {
    const pool = new Pool(8);
    let run: { out: unknown; most: number };
    try {
      run = await most(pool.all("harvest", harvests));
    } finally {
      await pool.close();
    }
    const { out, most: m } = run;
    expect(m).toBeLessThanOrEqual(2);
    expect(m).toBeGreaterThan(0);
    expect(files()).toEqual([]);
    const here = new Pool(0);
    expect(out).toEqual(await here.all("harvest", harvests));
  });

  it("ends idle threads when another job waits for its share, and still runs its jobs", async () => {
    const pool = new Pool(2);
    await pool.all("harvest", harvests);
    expect(holders().held).toBe(2);
    const loop = lease(2, { min: 2, what: "a loop" });
    try {
      // The pool's least is 1, asked first; the loop gets the other slot.
      expect(await loop.ready()).toBe(1);
      const lab = holders().holders.find((h) => h.what === "lab")!;
      expect(lab.held).toBe(1);
      expect(await pool.all("harvest", harvests.slice(0, 2))).toHaveLength(2);
    } finally {
      loop.release();
      await pool.close();
    }
    expect(files()).toEqual([]);
  });
});
