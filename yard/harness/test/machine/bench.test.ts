// The bench (run/bench.ts, run/load.ts) gives a loop more time only for what others load the machine with, so that a loop which
// got slower by its own work still shows.

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { spawn } from "node:child_process";
import { join } from "node:path";
import { expect, it, onTestFinished, vi } from "vitest";
import { testDir } from "../../../packages/tmp/src/test.ts";
import { bench, scaleFrom } from "../../run/bench.ts";
import { loadSplit } from "../../run/load.ts";

it("a budget grows by the others' share of the load alone", async () => {
  expect(scaleFrom(3.5, { own: 12, outside: 0 }).scale).toBe(1);
  expect(scaleFrom(1.6, { own: 0, outside: 9 }).scale).toBe(1.6);
  expect(scaleFrom(1.8, { own: 5, outside: 5 }).scale).toBe(1.4);
  expect(scaleFrom(40, { own: 0, outside: 40 }).capped).toBe(true);
});

it("a process is the harness's by the folder it works in, and so is what it starts, wherever that works", async () => {
  const dir = testDir("yard-bench-"), [lane, away] = [join(dir, "lane"), join(dir, "away")], file = join(away, "pid"), burn = "const end = Date.now() + 20000; while (Date.now() < end) {}";
  for (const d of [lane, away]) mkdirSync(d);
  const parent = spawn(process.execPath, ["-e", `const c = require("node:child_process").spawn(process.execPath, ["-e", ${JSON.stringify(burn)}], { cwd: ${JSON.stringify(away)}, stdio: "ignore" }); require("node:fs").writeFileSync(${JSON.stringify(file)}, String(c.pid)); setTimeout(() => {}, 20000);`], { cwd: lane, stdio: "ignore" });
  const child = await vi.waitFor(() => Number(existsSync(file) && readFileSync(file, "utf8")) || Promise.reject(new Error("not started")), { timeout: 20_000, interval: 50 });
  onTestFinished(() => [parent.pid!, child].forEach((pid) => void process.kill(pid, "SIGKILL")));
  await vi.waitFor(() => {
    const split = loadSplit({ roots: [lane] });
    expect(split.ownProcs).toBe(2);
    expect(split.own).toBeGreaterThan(0.1);
  }, { timeout: 15_000, interval: 500 });
  expect(loadSplit({ roots: [join(dir, "elsewhere")] }).ownProcs).toBe(0);
});

// 2026-12-12: a system process held 48 GB and swap was full; the machine read as fast, and the stage was blamed for a loop that
// took four times as long.
it("a machine that is short of memory says so", async () => {
  const read = (pressure: number) => bench({ roots: [], threads: 1, units: 200_000, file: join(testDir("yard-bench-"), "m.json"), load: { total: 0, own: 0, outside: 0, ownProcs: 0 }, memory: { pressure, swapUsedMb: 1, swapTotalMb: 2 } });
  expect([(await read(1)).short, (await read(4)).short]).toEqual([false, true]);
});
