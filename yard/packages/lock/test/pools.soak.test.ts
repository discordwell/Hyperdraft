// BUILD.md E1's check: two processes each start a pool asking for 8 workers; sampled every 100 ms, the live worker
// threads of both never pass the machine's slots. Another run may be measuring on this machine, so the slots are
// lowered to 3 here instead of filling eight cores: the cap is proved the same way at any size. One process runs the
// sim's pool, the other the lab's. Threads are counted by the operating system, not by the lock.

import { execFileSync, spawn } from "node:child_process";
import type { ChildProcessWithoutNullStreams } from "node:child_process";
import { readdirSync, rmSync } from "node:fs";
import { loadavg } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, beforeEach, expect, it } from "vitest";
import { holders } from "../src/index.ts";
import { testDir } from "../../tmp/src/test.ts";

const FIX = fileURLToPath(new URL("./fixtures/", import.meta.url));
const SLOTS = 3;
let dir = "";
const started: ChildProcessWithoutNullStreams[] = [];

beforeEach(() => {
  dir = testDir("yard-lock-soak-");
  process.env["YARD_LOCK_DIR"] = dir;
  process.env["YARD_LOCK_SLOTS"] = String(SLOTS);
  delete process.env["YARD_LOCK_COVER"];
});

afterEach(() => {
  for (const c of started.splice(0)) if (c.exitCode === null && c.signalCode === null) c.kill("SIGKILL");
  rmSync(dir, { recursive: true, force: true });
});

/** OS threads of each process (a process that has ended has none). */
function threads(pids: readonly number[]): Map<number, number> {
  const out = new Map(pids.map((p) => [p, 0]));
  if (process.platform === "linux") {
    for (const p of pids) {
      try {
        out.set(p, readdirSync(`/proc/${p}/task`).length);
      } catch {
        // ended
      }
    }
    return out;
  }
  let text = "";
  try {
    text = execFileSync("ps", ["-M", "-p", pids.join(",")], { encoding: "utf8" });
  } catch {
    return out; // none is running
  }
  for (const line of text.split("\n").slice(1)) {
    const tokens = line.trim().split(/\s+/).slice(0, 2).map(Number);
    const pid = tokens.find((t) => out.has(t));
    if (pid !== undefined) out.set(pid, out.get(pid)! + 1);
  }
  return out;
}

type Child = { proc: ChildProcessWithoutNullStreams; lines: string[]; exited: Promise<number | null> };
function child(kind: string, jobs: number): Child {
  const proc = spawn(process.execPath, [join(FIX, "pool-child.ts"), kind, String(jobs)], { env: process.env });
  started.push(proc);
  const lines: string[] = [];
  let buf = "";
  proc.stdout.on("data", (d: Buffer) => {
    buf += d.toString();
    const parts = buf.split("\n");
    buf = parts.pop()!;
    lines.push(...parts.filter((l) => l.trim() !== ""));
  });
  let err = "";
  proc.stderr.on("data", (d: Buffer) => void (err += d.toString()));
  const exited = new Promise<number | null>((r) => proc.once("exit", (code) => (code === 0 ? r(code) : (console.error(err), r(code)))));
  return { proc, lines, exited };
}

const sleep = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

it.skipIf(process.platform !== "darwin" && process.platform !== "linux")(
  "two processes each asking for 8 workers never run more live worker threads together than the machine's slots",
  async () => {
    const load0 = loadavg()[0]!;
    const sim = child("sim", 24);
    const lab = child("lab", 40);
    const kids = [sim, lab];
    const t0 = performance.now();
    while (!kids.every((k) => k.lines.includes("ready"))) {
      if (performance.now() - t0 > 60_000) throw new Error("the pool processes did not start");
      await sleep(20);
    }
    const pids = kids.map((k) => k.proc.pid!);
    // Each process's threads before its pool: the least of a few samples, so a worker is never taken for a base thread.
    const base = new Map(pids.map((p) => [p, Infinity]));
    for (let i = 0; i < 5; i++) {
      for (const [p, n] of threads(pids)) base.set(p, Math.min(base.get(p)!, n));
      await sleep(50);
    }
    for (const k of kids) k.proc.stdin.write("go\n");

    const ended = Promise.all(kids.map((k) => k.exited));
    let finished = false;
    void ended.then(() => (finished = true));
    const samples: { sim: number; lab: number; held: number }[] = [];
    const s0 = performance.now();
    while (!finished) {
      const tick = performance.now();
      const n = threads(pids);
      const workers = (p: number): number => (n.get(p)! === 0 ? 0 : n.get(p)! - base.get(p)!);
      samples.push({ sim: workers(pids[0]!), lab: workers(pids[1]!), held: holders().held });
      await sleep(Math.max(0, 100 - (performance.now() - tick)));
    }
    const seconds = (performance.now() - s0) / 1000;
    expect(await ended).toEqual([0, 0]);
    expect(JSON.parse(sim.lines.at(-1)!)).toEqual({ done: 24 });
    expect(JSON.parse(lab.lines.at(-1)!)).toEqual({ done: 40 });

    const most = Math.max(...samples.map((s) => s.sim + s.lab));
    const both = samples.filter((s) => s.sim > 0 && s.lab > 0).length;
    console.log(
      `two pools asking for 8 under ${SLOTS} slots: ${samples.length} samples over ${seconds.toFixed(1)} s (one each ${((seconds * 1000) / samples.length).toFixed(0)} ms); ` +
        `most live workers at once ${most} (sim ${Math.max(...samples.map((s) => s.sim))}, lab ${Math.max(...samples.map((s) => s.lab))}); ` +
        `both running in ${both} samples; most slots held ${Math.max(...samples.map((s) => s.held))}; load ${load0.toFixed(1)} at the start, ${loadavg()[0]!.toFixed(1)} at the end`,
    );
    expect(samples.length).toBeGreaterThan(20);
    expect(most).toBeLessThanOrEqual(SLOTS);
    // The machine was used, and shared: every slot busy at some point, and both pools running at once.
    expect(most).toBe(SLOTS);
    expect(both).toBeGreaterThan(0);
    expect(readdirSync(dir).filter((f) => f.endsWith(".json"))).toEqual([]);
  },
  900_000,
);
