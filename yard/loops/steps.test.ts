// A loop's test step under the worker lock (BUILD.md E1): it runs on the slots it is granted, its `--maxWorkers` cut to
// the grant less the threads its tests start themselves, and the processes it starts are covered by its lease.

import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { lease } from "../packages/lock/src/index.ts";
import { ALONE_TIMEOUT_TIMES, aloneArgs, failedFiles, rerunFailures, rerunTimeouts, runStep, timedOutOnly, timeoutIn } from "./steps.ts";
import type { Step } from "./steps.ts";

let dir = "";
const saved = { ...process.env };

beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), "yard-steps-lock-"));
  process.env["YARD_LOCK_DIR"] = dir;
  process.env["YARD_LOCK_SLOTS"] = "3";
  delete process.env["YARD_LOCK_COVER"];
});

afterEach(() => {
  process.env = { ...saved };
  rmSync(dir, { recursive: true, force: true });
});

/** A step that prints the arguments it was given and whether a lease covers it. */
const echo = (slots?: Step["slots"]): Step => ({
  name: "echo",
  cmd: process.execPath,
  args: ["-e", "console.log(process.argv.slice(1).join(' ') + ' ' + (process.env.YARD_LOCK_COVER ? 'covered' : 'bare'))", "--", "--maxWorkers=6"],
  ...(slots === undefined ? {} : { slots }),
});

describe("a loop's step", () => {
  it("with no slots runs as written, under no lease", async () => {
    const d = await runStep(echo());
    expect(d.ok).toBe(true);
    expect(d.output.trim()).toBe("--maxWorkers=6 bare");
  });

  it("runs on what the lock grants, less its inner threads, covered, and gives the slots back", async () => {
    const other = lease(1, { min: 1, what: "another job" });
    try {
      await other.ready();
      // 3 slots, one held elsewhere: the step asks for 6 and gets 2; its tests' own thread leaves 1 for vitest.
      const d = await runStep(echo({ hold: 6, inner: 1 }));
      expect(d.ok).toBe(true);
      expect(d.output.trim()).toBe("--maxWorkers=1 covered");
    } finally {
      other.release();
    }
    expect(readdirSync(dir).filter((n) => n.endsWith(".json"))).toEqual([]);
  });
});

// Regression (the second game's T5 stage end, 2026-12-09): a sample that took 126 s under load, past vitest's 60 s,
// failed the stage, though it passes alone in about 30 s. A timed-out test is run again alone before the loop fails.
describe("a test that times out under load", () => {
  const timedOut = (file: string) => ` FAIL  |game| ${file} > digests a sample\nError: Test timed out in 60000ms.\nIf this is a long-running test, pass a timeout value.\n`;
  const failed = (file: string) => ` FAIL  ${file} > adds\nAssertionError: expected 3 to be 4\n`;

  it("names the files whose every failure is a timeout, and nothing when any failure is another", () => {
    expect(timedOutOnly(`${timedOut("packages/sim/test/a.test.ts")}${timedOut("packages/sim/test/b.test.ts")}`)).toEqual(["packages/sim/test/a.test.ts", "packages/sim/test/b.test.ts"]);
    expect(timedOutOnly(`${timedOut("packages/sim/test/a.test.ts")}${failed("packages/sim/test/c.test.ts")}`)).toBeNull();
    expect(timedOutOnly("Error: something else\n")).toBeNull();
    expect(timedOutOnly(` FAIL  test/x.test.tsx > h\nError: Hook timed out in 10000ms.\n`)).toEqual(["test/x.test.tsx"]);
  });

  it("runs those files again alone on one worker, and passes the step when they pass", async () => {
    const step: Step = { name: "fast tests", cmd: "node_modules/.bin/vitest", args: ["run", "--project", "game*", "--maxWorkers=4"] };
    const ran: Step[] = [];
    const run = async (s: Step) => {
      ran.push(s);
      return { step: s, ok: true, seconds: 1, output: "" };
    };
    const [d] = await rerunTimeouts([{ step, ok: false, seconds: 130, output: timedOut("packages/sim/test/a.test.ts") }], run);
    expect(d!.ok).toBe(true);
    // The run alone gets four times the timeout that was passed (block world's A2 stage end, 2026-12-12: the run alone
    // timed out too on a machine at a load of 30).
    expect(ran.map((s) => s.args)).toEqual([["run", "--project", "game*", "--maxWorkers=1", "--testTimeout=240000", "--hookTimeout=240000", "packages/sim/test/a.test.ts"]]);
    // A real failure beside it, or a step that is not vitest's, is left failed and not run again.
    ran.length = 0;
    const mixed = await rerunTimeouts([{ step, ok: false, seconds: 1, output: `${timedOut("a.test.ts")}${failed("c.test.ts")}` }, { step: { ...step, cmd: "node" }, ok: false, seconds: 1, output: timedOut("a.test.ts") }], run);
    expect(mixed.map((x) => x.ok)).toEqual([false, false]);
    expect(ran).toEqual([]);
    // Failing alone too, the step stays failed.
    const [alone] = await rerunTimeouts([{ step, ok: false, seconds: 1, output: timedOut("a.test.ts") }], async (s) => ({ step: s, ok: false, seconds: 1, output: timedOut("a.test.ts") }));
    expect(alone!.ok).toBe(false);
  });

  it("gives the run alone the longest timeout named, four times over, in place of one the step set", () => {
    const out = `${timedOut("a.test.ts")} FAIL  b.test.ts > h\nError: Hook timed out in 120000ms.\n`;
    expect(timeoutIn(out)).toBe(120_000);
    expect(timeoutIn("AssertionError: expected 3 to be 4")).toBeNull();
    expect(aloneArgs(["run", "--testTimeout=5000", "--maxWorkers=4"], ["a.test.ts", "b.test.ts"], out)).toEqual(["run", "--maxWorkers=1", `--testTimeout=${120_000 * ALONE_TIMEOUT_TIMES}`, `--hookTimeout=${120_000 * ALONE_TIMEOUT_TIMES}`, "a.test.ts", "b.test.ts"]);
    // With no output given, the step's own arguments stand.
    expect(aloneArgs(["run", "--maxWorkers=4"], ["a.test.ts"])).toEqual(["run", "--maxWorkers=1", "a.test.ts"]);
  });
});

// Regression (harness unit HW): `yard new`'s proof ran the loop once at a load of 78 on 16 cores and failed two steps
// whose failures were not timeouts; both passed alone, and the game started only when the command was run again by
// hand. The loop runs again alone only a step whose every failure is a timeout (above); the proof runs again alone every
// failed step (`rerunFailures`, `pnpm game --rerun-failed-alone`), and a step that fails alone too stays failed.
describe("yard new's proof: every failed step run again alone", () => {
  const failed = (file: string) => ` FAIL  |game| ${file} > keeps its order\nAssertionError: expected 3 to be 4\n`;
  const step: Step = { name: "fast tests", cmd: "node_modules/.bin/vitest", args: ["run", "--project", "game*", "--maxWorkers=4"], slots: { hold: 4 } };

  it("runs a vitest step's failed files alone, whatever failed them, and a step that is not vitest's whole", async () => {
    const ran: Step[] = [];
    const run = async (s: Step) => (ran.push(s), { step: s, ok: true, seconds: 2, output: "" });
    const [v, other, green] = await rerunFailures([{ step, ok: false, seconds: 90, output: `${failed("packages/sim/test/a.test.ts")}${failed("packages/sim/test/b.test.ts")}` }, { step: { name: "art tool tests", cmd: "node", args: ["x.ts"] }, ok: false, seconds: 3, output: "exit 1" }, { step, ok: true, seconds: 1, output: "" }], run);
    expect([v!.ok, other!.ok, green!.ok]).toEqual([true, true, true]);
    expect(ran.map((s) => [s.name, s.args, s.slots ?? null])).toEqual([
      ["fast tests: packages/sim/test/a.test.ts, packages/sim/test/b.test.ts failed under load, run again alone", ["run", "--project", "game*", "--maxWorkers=1", "packages/sim/test/a.test.ts", "packages/sim/test/b.test.ts"], { hold: 1 }],
      ["art tool tests: failed under load, run again alone", ["x.ts"], null],
    ]);
    expect(v!.output).toContain("passed alone in 2.0 s");
    // The loop's own rule leaves the same assertion failure failed, and runs nothing.
    ran.length = 0;
    expect((await rerunTimeouts([{ step, ok: false, seconds: 90, output: failed("a.test.ts") }], run))[0]!.ok).toBe(false);
    expect(ran).toEqual([]);
  });

  it("leaves failed a step that fails alone too", async () => {
    const [d] = await rerunFailures([{ step, ok: false, seconds: 1, output: failed("a.test.ts") }], async (s) => ({ step: s, ok: false, seconds: 1, output: failed("a.test.ts") }));
    expect(d!.ok).toBe(false);
    expect(d!.output).toContain("failed alone too");
    expect(failedFiles("Unhandled Rejection: boom\n FAIL  a.test.ts > x\n")).toBeNull();
  });
});
