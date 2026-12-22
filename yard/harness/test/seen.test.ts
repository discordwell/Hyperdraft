// What a verdict file is read as once a stage has landed (run/reading.ts `seenIn`, DESIGN 2.6): every class of check in
// every state, by the side its registration gives it, and a loop's failing steps by whose tests failed.

import { describe, expect, it } from "vitest";
import type { Verdict } from "../checks/types.ts";
import { type CheckFacts, loopFor, loopSteps, seenIn, seenInLoop, testIsGames } from "../run/reading.ts";
import type { VerdictFile } from "../run/verdict.ts";

type V = Partial<Verdict> & { readonly cls?: "gate" | "band" | "advisory"; readonly side?: string; readonly code?: string; readonly message?: string };

const fileOf = (vs: Readonly<Record<string, V>>): VerdictFile =>
  ({
    classes: Object.fromEntries(Object.entries(vs).map(([id, v]) => [id, v.cls ?? "gate"])),
    sides: Object.fromEntries(Object.entries(vs).flatMap(([id, v]) => (v.side === undefined ? [] : [[id, v.side]]))),
    verdicts: Object.entries(vs).map(([check, { cls: _, side: __, code, message, ...v }]) => ({
      check,
      state: "fail",
      examined: 3,
      evidence: `${check} says why`,
      ...(code === undefined && message === undefined ? {} : { faults: [{ code: code ?? check, path: "-", message: message ?? `${check} says why`, row: null, fix: null }] }),
      ...v,
    })),
    refused: [],
  }) as unknown as VerdictFile;

const FACTS: CheckFacts = { lineOf: () => 25, codesOf: (id) => (id === "fights.every-fight-ends" ? { "fights.never-ends": "no-end" } : {}) };
const one = (v: V, id = "a.check") => seenIn(fileOf({ [id]: v }), FACTS);

describe("a verdict, read once its stage has landed", () => {
  it("a check that passes is well; an advisory that passes with entries is still a list, by its count", () => {
    expect(one({ state: "pass" })).toEqual({ seen: [], passed: ["a.check"] });
    expect(one({ state: "pass", cls: "band" })).toEqual({ seen: [], passed: ["a.check"] });
    expect(one({ state: "pass", cls: "advisory", entries: [{ path: "bg.a" }, { path: "bg.b" }] })).toMatchObject({ seen: [{ kind: "list", size: 2, what: "2 listed: bg.a (and 1 more)" }], passed: [] });
  });

  it("a check that fails is a finding of its side: advice by its class, or before hosting, private or unplayable", () => {
    const kind = (v: V, id?: string) => one(v, id).seen.map((s) => s.kind);
    expect(kind({ side: "advice" })).toEqual(["rule"]);
    expect(kind({ side: "advice", cls: "band", value: 10, interval: [8, 12] })).toEqual(["band"]);
    expect(kind({ side: "advice", cls: "advisory" })).toEqual(["list"]);
    expect(kind({ side: "before hosting" })).toEqual(["before hosting"]);
    expect(kind({ side: "private" })).toEqual(["private"]);
    expect(one({ side: "unplayable", code: "fights.never-ends", message: "the pen and the frog, in act 2" }, "fights.every-fight-ends").seen).toMatchObject([{ kind: "unplayable", what: expect.stringMatching(/the pen and the frog, in act 2$/) }]);
    expect(kind({ side: "advice", code: "fights.soft-lock" }, "fights.every-fight-ends")).toEqual(["soft lock"]);
  });

  it("one that could not be read says so and accuses nobody, whatever its class or side", () => {
    const code = "check.threw";
    for (const v of [{ side: "advice" }, { side: "advice", cls: "band" }, { side: "private" }] as const) expect(one({ ...v, code, message: "no such file" }).seen, JSON.stringify(v)).toMatchObject([{ kind: "not read", what: "no such file" }]);
    for (const state of ["undecided", "untrusted"] as const) expect(one({ side: "advice", cls: "band", state }).seen).toMatchObject([{ kind: "not read", what: expect.stringMatching(new RegExp(`^read as ${state}: `)) }]);
    expect(seenIn({ ...fileOf({}), refused: [{ id: "b.check", reason: "it names no side" }] } as unknown as VerdictFile, FACTS).seen).toMatchObject([{ id: "b.check", kind: "not read", foreign: true }]);
  });

  it("a band's size is how far out it is, in its interval's half-widths, so the worst is first", () => {
    const size = (value: number) => one({ side: "advice", cls: "band", value, interval: [value - 2, value + 2] }).seen[0]!.size;
    expect(size(5)).toBeGreaterThan(size(20));
  });
});

// The second game's style stage was read twice on the first game's pictures (2026-12-08): the graphics loop drew the
// first game, in a lane that held neither that game's pictures nor its recorded frames.
describe("a loop, read on the stage's own game", () => {
  it("is given the game, and what the stage changed; the graphics loop is not run for a game with no client", () => {
    expect(loopFor({ cmd: ["pnpm", "game"], budget: 90, what: "pnpm game" }, "second", false)).toEqual(["pnpm", "game", "--game", "second"]);
    expect(loopFor({ cmd: ["pnpm", "game"], budget: 90, what: "pnpm game" }, "second", false, "changed.txt")).toEqual(["pnpm", "game", "--game", "second", "--stage-changed", "changed.txt"]);
    expect(loopFor({ cmd: ["pnpm", "gfx"], budget: 360, what: "pnpm gfx" }, "second", true)).toEqual(["pnpm", "gfx", "--game", "second"]);
    expect(loopFor({ cmd: ["pnpm", "gfx"], budget: 360, what: "pnpm gfx" }, "second", false)).toBeNull();
    expect(loopFor({ cmd: ["sh", "-c", "true"], budget: 5, what: "a test's loop" }, "second", false)).toEqual(["sh", "-c", "true"]);
  });

  const printed = (sections: string) => `ok   typecheck core (4.0 s)\nFAIL harness tests (31.2 s): Test Files 1 failed | 15 passed (16)\nok   wiki check (2.0 s)\n\n${sections}\n\npnpm game: 1 of 30 steps FAILED in 90.0 s`;
  const GRAPH = "---- harness tests failed: node_modules/.bin/vitest run --config harness/test/vitest.config.ts\n FAIL  graph.test.ts > holds every edge\nAssertionError: expected 1 to be 2";
  const OWN = "---- harness tests failed: node_modules/.bin/vitest run --config harness/test/vitest.config.ts\n FAIL  games.test.ts > loads games/second/game.json\nAssertionError: expected 1 to be 2";
  const steps = (out: string) => loopSteps(out, (p) => p.startsWith("yard/harness/test/"));

  it("names each failing step's tests, by file from its config's folder", () => {
    expect(steps(printed(GRAPH)).map((s) => [s.step, s.ok, s.tests])).toEqual([
      ["typecheck core", true, []],
      ["harness tests", false, [{ file: "yard/harness/test/graph.test.ts", test: "holds every edge" }]],
      ["wiki check", true, []],
    ]);
  });

  it("gives the game the tests that are its own, and the harness the rest, a finding each", () => {
    expect(seenInLoop(steps(printed(GRAPH)), "second", []).seen).toMatchObject([{ id: "loop:harness tests", kind: "test", foreign: true, file: "yard/harness/test/graph.test.ts" }]);
    const own = seenInLoop(steps(printed(OWN)), "second", []);
    expect(own.seen).toMatchObject([{ id: "loop:harness tests", kind: "test" }]);
    expect(own.seen[0]!.foreign).toBeUndefined();
    expect(own.passed).toContain("loop:typecheck core");
  });

  it("a test is the game's under its folders, where it names the game, or in shared code the stage changed", () => {
    const t = (file: string, test = "") => ({ file, test });
    expect(testIsGames(t("yard/games/second/test/a.test.ts"), "second", [])).toBe(true);
    expect(testIsGames(t("yard/games/first/test/a.test.ts"), "second", [])).toBe(false);
    expect(testIsGames(t("yard/packages/sim/test/walk.test.ts"), "second", [])).toBe(false);
    expect(testIsGames(t("yard/packages/sim/test/walk.test.ts"), "second", ["yard/packages/sim/src/walk.ts"])).toBe(true);
    expect(testIsGames(t("yard/harness/test/x.test.ts", "reads games/second/"), "second", [])).toBe(true);
  });
});
