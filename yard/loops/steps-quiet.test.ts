// The loop's own tests print nothing the loop reads (the HX check). They hand `finish` a crashed worker's words and a
// failing file's line, and `finish` prints them; vitest passes a test's printing into the fast tests' output, so when
// that step failed for any other reason the stage end read a worker killed by SIGILL and a failing core test that never
// ran: it ran the whole step again (fifteen minutes on the box) and named a test that does not exist.

import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { YARD, failLines, workerSignals } from "./steps.ts";

/** The environment without what tells vitest it runs under an agent, whose reporter hides a passing test's printing:
 * the box's loops, run over plain ssh, print it. */
const plainEnv = (): NodeJS.ProcessEnv => Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^(CLAUDE|AGENT|CODEX|CURSOR|GEMINI|CI$)/i.test(k)));

describe("the loop's own tests", () => {
  it("print no worker's crash and no failing file into the output the loop reads", () => {
    const r = spawnSync("node_modules/.bin/vitest", ["run", "--project", "game", "--maxWorkers=1", "loops/steps.test.ts", "loops/steps-crash.test.ts"], { cwd: YARD, encoding: "utf8", env: plainEnv() });
    expect(r.status, r.stdout + r.stderr).toBe(0);
    const out = `${r.stdout}${r.stderr}`;
    expect(workerSignals(out)).toEqual([]);
    expect(failLines(out)).toEqual([]);
    expect(out).not.toMatch(/^---- .* failed: /m);
  }, 120_000);
});
