// The runs a browser remembers (the owner, 2026-12-22: "I want to try streaking on these runs."; session/past.ts): what
// counts, what is read back, and the words. The pages that show them are in past-parts.test.tsx.

import { describe, expect, it } from "vitest";
import type { Difficulty } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import type { Past, PastRun } from "../src/session/past.ts";
import { NO_PAST, pastOf, withRun } from "../src/session/past.ts";
import { firstPast, memoryStore, writePast } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";

const run = (won: boolean, difficulty: Difficulty = "hard", more: Partial<PastRun> = {}): PastRun => ({ won, difficulty, at: null, where: null, by: null, ...more });
/** The past after these runs on Hard, W won and L lost, oldest first. */
const after = (runs: string, difficulty: Difficulty = "hard", from: Past = NO_PAST): Past => [...runs].reduce((p, x) => withRun(p, run(x === "W", difficulty)).past, from);

describe("what a run does to the count", () => {
  it("a win adds one to its difficulty's row, a loss ends it, and the other difficulty's is untouched", () => {
    const p = after("WWLWWW", "hard", after("WW", "regular"));
    expect(p.streaks).toEqual({ regular: { now: 2, best: 2, wins: 2, runs: 2 }, hard: { now: 3, best: 3, wins: 5, runs: 6 } });
    expect(after("L", "hard", p).streaks).toEqual({ regular: p.streaks.regular, hard: { now: 0, best: 3, wins: 5, runs: 7 } });
  });
});

describe("what is read back", () => {
  it("reads nonsense, and a store that throws, as nothing remembered", () => {
    for (const raw of [null, 7, "x", [], { streaks: 3, last: 4 }, { streaks: { hard: { now: -1, best: "5", wins: 1.5 } }, last: [null, { won: 1 }, { won: true, difficulty: "odd" }] }]) expect(pastOf(raw), JSON.stringify(raw)).toEqual(NO_PAST);
    const store = memoryStore();
    store.setItem(storageKey(tiny.ns, KEY.past), "not JSON");
    expect(firstPast(store, tiny.ns)).toEqual(NO_PAST);
    const broken = { getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); }, removeItem: () => undefined };
    expect(firstPast(broken, tiny.ns)).toEqual(NO_PAST);
    expect(() => writePast(broken, tiny.ns, after("W"))).not.toThrow();
  });
});
