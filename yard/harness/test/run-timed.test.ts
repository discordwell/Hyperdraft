// A command run under a limit is in a process group of its own, which hears nothing when the one that runs it is stopped.
// Regression (2026-12-22): `pnpm yard playable` was stopped by hand, and its browser run went on alone and held the
// machine's one browser slot for as long as it lasted.

import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, expect, it, vi } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";

const dir = testDir("yard-run-timed-");
afterAll(() => rmSync(dir, { recursive: true, force: true }));
const alive = (pid: number): boolean => {
  try {
    process.kill(pid, 0);
    return true;
  } catch {
    return false;
  }
};

it("a command run under a limit ends when the process that runs it is stopped", async () => {
  const file = join(dir, "pid");
  const command = `require("node:fs").writeFileSync(${JSON.stringify(file)}, String(process.pid)); setInterval(() => undefined, 1000)`;
  const runner = `const { runTimed } = await import(${JSON.stringify(join(import.meta.dirname, "..", "run", "push.ts"))});
await runTimed(process.execPath, ["-e", ${JSON.stringify(command)}], ".", 60_000);`;
  const p = spawn(process.execPath, ["--input-type=module-typescript", "-e", runner], { stdio: "ignore" });
  const pid = await vi.waitFor(() => Number(existsSync(file) && readFileSync(file, "utf8")) || Promise.reject(new Error("not started")), { timeout: 40_000, interval: 50 });
  expect(alive(pid)).toBe(true);
  p.kill("SIGTERM");
  await vi.waitFor(() => expect(alive(pid)).toBe(false), { timeout: 10_000, interval: 50 });
});
