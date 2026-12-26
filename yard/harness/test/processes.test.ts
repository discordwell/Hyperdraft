// What the harness starts and must end (run/push.ts, run/serving.ts).

import { spawn } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it, onTestFinished, vi } from "vitest";
import { testDir } from "../../packages/tmp/src/test.ts";
import { startServing, stopServing } from "../run/serving.ts";

const alive = (pid: number): boolean => {
  try {
    return process.kill(pid, 0);
  } catch {
    return false;
  }
};

// Bug (2026-12-22): `yard playable` was stopped by hand, and its browser run went on alone and held the machine's one place
// for a browser as long as it lasted.
it("a command run under a limit ends when the process that runs it is stopped", async () => {
  const file = join(testDir("yard-run-timed-"), "pid");
  const command = `require("node:fs").writeFileSync(${JSON.stringify(file)}, String(process.pid)); setInterval(() => undefined, 1000)`;
  const p = spawn(process.execPath, ["--input-type=module-typescript", "-e", `const { runTimed } = await import(${JSON.stringify(join(import.meta.dirname, "../run/push.ts"))});
await runTimed(process.execPath, ["-e", ${JSON.stringify(command)}], ".", 60_000);`], { stdio: "ignore" });
  const pid = await vi.waitFor(() => Number(existsSync(file) && readFileSync(file, "utf8")) || Promise.reject(new Error("not started")), { timeout: 40_000, interval: 50 });
  expect(alive(pid)).toBe(true);
  p.kill("SIGTERM");
  await vi.waitFor(() => expect(alive(pid)).toBe(false), { timeout: 10_000, interval: 50 });
});

it("a game shown again keeps its address, and the server before it is gone", async () => {
  const dir = join(testDir("yard-serving-"), "game"), read = async (url: string): Promise<string> => (await fetch(url)).text();
  writeFileSync(`${dir}.mjs`, `import { createServer } from "node:http";
const arg = (n) => process.argv[process.argv.indexOf(n) + 1];
createServer((q, r) => r.end(arg("--says"))).listen(Number(arg("--port")), arg("--host"), function () { console.log("play server: http://127.0.0.1:" + this.address().port + "/ is up"); });`);
  onTestFinished(() => void stopServing(dir));
  const start = (says: string, port: number) => startServing({ dir, live: says === "live", args: [`${dir}.mjs`, "--says", says], cwd: "/", port, host: "127.0.0.1" });
  const built = await start("built", 0);
  expect(await read(built.url)).toBe("built");
  const live = await start("live", Number(new URL(built.url).port));
  expect([live.url, await read(live.url), alive(built.pid)]).toEqual([built.url, "live", false]);
});
