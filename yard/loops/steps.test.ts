// A loop's test step under the worker lock (BUILD.md E1): it runs on the slots it is granted, its `--maxWorkers` cut to
// the grant less the threads its tests start themselves, and the processes it starts are covered by its lease.

import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { lease } from "../packages/lock/src/index.ts";
import { runStep } from "./steps.ts";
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
