// A test that brings its worker down every time it runs is its file's failure, not the machine's (the HX check). The
// loop runs a step whose worker was killed by a signal again (harness unit HX, gap 1), and a worker killed again with no
// failing test was read as the machine's, so the stage held at its gate and was read again at every advance, for ever,
// with no round to mend it. Vitest's own words for such a file, from a planted test that aborts (vitest 5.1.2, a fork
// worker): its file is named both times, the second time run alone on one worker.

import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MACHINE_EXIT, YARD, failLines, finish, rerunUnderLoad } from "./steps.ts";
import type { Step } from "./steps.ts";

// What `finish` prints is the loop's own words, which the loop reads in its step's output (loops/steps-quiet.test.ts).
beforeEach(() => void vi.spyOn(console, "log").mockImplementation(() => undefined));
afterEach(() => vi.restoreAllMocks());

const step: Step = { name: "fast tests", cmd: "node_modules/.bin/vitest", args: ["run", "--project", "game*", "--maxWorkers=7"], slots: { hold: 7 } };
const crashed = (signal: string, file: string | null) =>
  ` Test Files  61 passed (62)\n      Tests  1875 passed (1876)\n     Errors  1 error\n⎯⎯⎯⎯⎯⎯ Unhandled Error ⎯⎯⎯⎯⎯⎯⎯\nError: [vitest-pool]: Worker forks emitted error.\nCaused by: Error: Worker exited unexpectedly with signal ${signal} during started state${file === null ? "" : ` while running test file ${file}`}\n`;
const games = "games/stub/test/digs.test.ts";
const abs = join(YARD, games);

describe("a worker killed each time a file runs", () => {
  it("is the file's: the step fails, names the file as failing, and the loop exits 1, not the machine's 75", async () => {
    const ran: Step[] = [];
    const [d] = await rerunUnderLoad([{ step, ok: false, seconds: 200, output: crashed("SIGABRT", abs) }], new Set([`yard/${games}`]), async (s) => (ran.push(s), { step: s, ok: false, seconds: 1, output: crashed("SIGABRT", abs) }), () => true);
    expect(ran).toHaveLength(1);
    expect([d!.ok, d!.machine]).toEqual([false, undefined]);
    expect(failLines(d!.output)).toEqual([games]);
    expect(d!.output).toMatch(/its test worker was killed by SIGABRT each time it ran, alone too/);
    expect(finish("pnpm game", 0, [d!])).toBe(1);
  });

  it("is only the file whose worker dies when it runs by itself, where a shared worker named several", async () => {
    const other = "loops/fine.test.ts";
    const both = crashed("SIGABRT", `${abs}, ${join(YARD, other)}`);
    const ran: (readonly string[])[] = [];
    const run = async (s: Step) => (ran.push(s.args), { step: s, ok: s.args.at(-1) === other, seconds: 1, output: s.args.at(-1) === other ? "" : both });
    const [d] = await rerunUnderLoad([{ step, ok: false, seconds: 200, output: both }], new Set(), run, () => true);
    expect(ran.map((a) => a.slice(4))).toEqual([[abs, join(YARD, other)], [games], [other]]);
    expect([d!.machine, failLines(d!.output)]).toEqual([undefined, [games]]);
  });

  it("is still the machine's when the worker died before any file, or was killed for want of memory", async () => {
    const [d] = await rerunUnderLoad([{ step, ok: false, seconds: 200, output: crashed("SIGILL", null) }], new Set(), async (s) => ({ step: s, ok: false, seconds: 1, output: crashed("SIGILL", null) }), () => true);
    expect(d!.machine).toBe("a test worker killed by SIGILL twice, with no failing test");
    const [e] = await rerunUnderLoad([{ step, ok: false, seconds: 200, output: crashed("SIGKILL", abs) }], new Set(), async (s) => ({ step: s, ok: false, seconds: 1, output: crashed("SIGKILL", abs) }), () => true);
    expect(e!.machine).toBe("a test worker killed by SIGKILL twice, with no failing test");
    expect(finish("pnpm game", 0, [d!, e!])).toBe(MACHINE_EXIT);
  });
});
