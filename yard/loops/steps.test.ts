// The steps of `pnpm game` and `pnpm typecheck` (steps.ts, typecheck.ts).

import { globSync } from "node:fs";
import { dirname } from "node:path";
import { expect, it } from "vitest";
import type { Step } from "./steps.ts";
import { YARD, rerunTimeouts } from "./steps.ts";
import { typecheckProjects } from "./typecheck.ts";

// 2026-12-09: a test that takes thirty seconds took two minutes on a busy machine, and failed a stage. 2026-12-12: so did the second
// try, alone. Later a file whose set-up ran out of time threw as it cleaned up, and was read as a fault of its own.
it("a test that ran out of time is run again alone with four times as long, and one that failed is not", async () => {
  const step: Step = { name: "fast tests", cmd: "node_modules/.bin/vitest", args: ["run", "--maxWorkers=4"] }, late = " FAIL  |game| a.test.ts > plays a run\nError: Test timed out in 60000ms.\n", hook = " FAIL  a.test.ts [ a.test.ts ]\nHookTimeoutError: Hook timed out in 60000ms.\n FAIL  a.test.ts [ a.test.ts ]\nTypeError: Cannot read properties of undefined (reading 'remove')\n", wrong = " FAIL  c.test.ts > adds\nAssertionError: expected 3 to be 4\n";
  const again = async (output: string, alone: boolean) => {
    const ran: (readonly string[])[] = [], [d] = await rerunTimeouts([{ step, ok: false, seconds: 130, output }], async (s) => (ran.push(s.args), { step: s, ok: alone, seconds: 1, output: alone ? "" : output }));
    return [d!.ok, ran];
  };
  const alone = [["run", "--maxWorkers=1", "--testTimeout=240000", "--hookTimeout=240000", "a.test.ts"]];
  expect([await again(late, true), await again(hook, true), await again(late, false), await again(late + wrong, true)]).toEqual([[true, alone], [true, alone], [false, alone], [false, []]]);
});

// 2026-12-11: the types of the template's client tests were checked by nothing.
it("every TypeScript project is in the typecheck", () => {
  const named = new Set(typecheckProjects()), there = globSync("**/tsconfig.json", { cwd: YARD, exclude: (f) => /(^|\/)(node_modules|games|runs)$/.test(f) }).map((f) => dirname(f));
  expect([there.length > 10, there.filter((d) => !named.has(d))]).toEqual([true, []]);
});
