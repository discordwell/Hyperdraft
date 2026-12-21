// Temp folders go when their owner does: a test's when its file ends, a process's when it ends however it ends, and a
// killed process's when its test run ends. Each run here gets a temp folder of its own (TMPDIR), read after it.
// Every vitest config in yard/ gives its tests both hooks; a config without them leaves its folders to the worker's exit.

import { spawn, spawnSync } from "node:child_process";
import { existsSync, globSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { Worker } from "node:worker_threads";
import { describe, expect, it } from "vitest";
import { testDir } from "../src/test.ts";

const YARD = fileURLToPath(new URL("../../..", import.meta.url));
const INDEX = new URL("../src/index.ts", import.meta.url).href;

const home = testDir("yard-tmp-proof-");
let n = 0;
const ownTmp = (): string => {
  const d = join(home, `tmp-${n++}`);
  mkdirSync(d);
  return d;
};

type Ended = { readonly dir: string; readonly code: number | null; readonly signal: NodeJS.Signals | null; readonly err: string };

/** A node process that makes a temp folder, prints it and runs `then`; `signal` is sent once it has printed. */
function child(tmp: string, then: string, signal?: NodeJS.Signals): Promise<Ended> {
  const code = `import { tempDir } from ${JSON.stringify(INDEX)}; console.log(tempDir("yard-tmp-child-")); ${then}`;
  const p = spawn(process.execPath, ["--input-type=module", "-e", code], { env: { ...process.env, TMPDIR: tmp }, stdio: ["ignore", "pipe", "pipe"] });
  let err = "";
  p.stderr.on("data", (b: Buffer) => (err += b.toString()));
  const dir = new Promise<string>((done) => createInterface({ input: p.stdout }).once("line", done));
  void dir.then(() => signal !== undefined && p.kill(signal));
  return new Promise((done) => p.on("close", async (code, signal) => done({ dir: await dir, code, signal, err })));
}

describe("tempDir: a process's folder goes when it ends", () => {
  it("at its end", async () => {
    const r = await child(ownTmp(), "");
    expect([r.code, existsSync(r.dir)]).toEqual([0, false]);
  });

  it("on an error that ends it, which still ends it as an error", async () => {
    const r = await child(ownTmp(), `throw new Error("the job broke");`);
    expect(r.code).toBe(1);
    expect(r.err).toContain("the job broke");
    expect(existsSync(r.dir)).toBe(false);
  });

  it("with the exit code the process set", async () => {
    const r = await child(ownTmp(), "process.exitCode = 3;");
    expect([r.code, existsSync(r.dir)]).toEqual([3, false]);
  });

  it.each(["SIGTERM", "SIGINT"] as const)("on %s, which still ends it by that signal", async (sig) => {
    const r = await child(ownTmp(), "setInterval(() => {}, 1000);", sig);
    expect([r.signal, existsSync(r.dir)]).toEqual([sig, false]);
  });

  it("on SIGTERM to a process that handles it, which decides how it ends", async () => {
    const r = await child(ownTmp(), `process.on("SIGTERM", () => process.exit(4)); setInterval(() => {}, 1000);`, "SIGTERM");
    expect([r.code, existsSync(r.dir)]).toEqual([4, false]);
  });
});

describe("testDir: a test's folder goes when its file ends; a killed process's when its run ends", () => {
  const VITEST = [join(YARD, "node_modules/vitest/vitest.mjs"), "run", "--config", fileURLToPath(new URL("fixture/vitest.config.ts", import.meta.url))];
  const env = (tmp: string, out: string, o: { ledger: boolean; stop?: boolean }): NodeJS.ProcessEnv => ({ ...process.env, TMPDIR: tmp, TMP_FIXTURE_OUT: out, TMP_FIXTURE_LEDGER: o.ledger ? "1" : "0", TMP_FIXTURE_STOP: o.stop ? "1" : "0" });
  const newOut = (): string => {
    const out = join(home, `made-${n}.txt`);
    writeFileSync(out, "");
    return out;
  };

  /** The fixture files run in a vitest of their own: the folders each wrote down, and what is left after. */
  const fixtureRun = (ledger: boolean): { readonly made: readonly (readonly [string, string])[]; readonly left: readonly string[] } => {
    const tmp = ownTmp();
    const out = newOut();
    const r = spawnSync(process.execPath, VITEST, { cwd: YARD, encoding: "utf8", env: env(tmp, out, { ledger }) });
    expect(r.status, `${r.stdout}\n${r.stderr}`).toBe(0);
    const made = readFileSync(out, "utf8").trim().split("\n").map((l) => l.split(" ") as [string, string]);
    return { made, left: readdirSync(tmp) };
  };
  const name = (dir: string): string => dir.split("/").at(-1)!;

  it("without the ledger: each file's folders last its file and are gone when the next starts; the killed process's is left", () => {
    const { made, left } = fixtureRun(false);
    expect(made.map(([f, d]) => `${f} ${name(d).slice(0, -6)}`).sort()).toEqual(["a yard-tmp-before-", "a yard-tmp-test-", "a yard-tmp-top-", "b yard-tmp-before-", "b yard-tmp-test-", "b yard-tmp-top-", "killed yard-tmp-killed-"]);
    expect(left).toEqual([name(made.find(([f]) => f === "killed")![1])]);
  }, 120_000);

  it("with the ledger: nothing is left", () => {
    const { made, left } = fixtureRun(true);
    expect(made).toHaveLength(7);
    expect(left).toEqual([]);
  }, 120_000);

  it("a run stopped with SIGTERM while a test runs: nothing is left, and no worker", async () => {
    const tmp = ownTmp();
    const out = newOut();
    const p = spawn(process.execPath, VITEST, { cwd: YARD, env: env(tmp, out, { ledger: true, stop: true }), stdio: "ignore" });
    const ended = new Promise((done) => p.on("close", done));
    while (readFileSync(out, "utf8").split("\n").length < 4) await new Promise((r) => setTimeout(r, 100));
    const [top, inTest, worker] = readFileSync(out, "utf8").trim().split("\n");
    expect(readdirSync(tmp)).toEqual(expect.arrayContaining([name(top!), name(inTest!)]));
    p.kill("SIGTERM");
    await ended;
    expect(readdirSync(tmp)).toEqual([]);
    const alive = (): boolean => {
      try {
        return process.kill(Number(worker), 0);
      } catch {
        return false;
      }
    };
    for (let i = 0; i < 100 && alive(); i++) await new Promise((r) => setTimeout(r, 100));
    expect(alive()).toBe(false);
  }, 120_000);

  // Regression (2026-12-21): harness/test/dryrun/walk.ts loads test code in a worker thread, where no test file runs.
  it("outside a test file, in a worker thread: when the worker ends", async () => {
    const w = new Worker(new URL("fixture/worker.ts", import.meta.url));
    const dir = await new Promise<string>((done) => w.once("message", done));
    await new Promise((done) => w.once("exit", done));
    expect(existsSync(dir)).toBe(false);
  });
});

describe("every vitest config in yard/", () => {
  it("gives its tests packages/tmp's setup and global setup", () => {
    const configs = globSync("**/vitest*.config.ts", { cwd: YARD, exclude: (f) => /(^|\/)(node_modules|notes|runs|fixture)$/.test(f) });
    expect(configs.length).toBeGreaterThan(20);
    const gives = (t: string): boolean => /\.\.\.tmpTest\s*[,}]/.test(t) || (t.includes("tmpTest.setupFiles") && t.includes("tmpTest.globalSetup"));
    expect(configs.filter((c) => !gives(readFileSync(join(YARD, c), "utf8")))).toEqual([]);
  });
});
