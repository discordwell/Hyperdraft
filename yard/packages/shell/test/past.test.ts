// The runs a browser remembers (the owner, 2026-12-22: "I want to try streaking on these runs."; session/past.ts): what
// counts, what is read back, and the words. The pages that show them are in past-parts.test.tsx.

import { describe, expect, it } from "vitest";
import type { Difficulty } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import type { Past, PastRun } from "../src/session/past.ts";
import { NO_PAST, PAST_RUNS, endLine, givesUpLine, pastFromIndex, pastOf, pastRunWords, runKeptOf, streakLine, whenOf, withRun } from "../src/session/past.ts";
import { firstPast, memoryStore, storedPast, writePast } from "../src/session/save.ts";
import { tiny } from "./fixture/game.tsx";

const run = (won: boolean, difficulty: Difficulty = "hard", more: Partial<PastRun> = {}): PastRun => ({ won, difficulty, at: null, where: null, by: null, ...more });
/** The past after these runs on Hard, W won and L lost, oldest first. */
const after = (runs: string, difficulty: Difficulty = "hard", from: Past = NO_PAST): Past => [...runs].reduce((p, x) => withRun(p, run(x === "W", difficulty)).past, from);
const line = (runs: string) => streakLine(after(runs).streaks.hard, "hard");
const ended = (runs: string) => endLine(withRun(after(runs.slice(0, -1)), run(runs.endsWith("W"))).end);

describe("what a run does to the count", () => {
  it("a win adds one to its difficulty's row, a loss ends it, and the other difficulty's is untouched", () => {
    const p = after("WWLWWW", "hard", after("WW", "regular"));
    expect(p.streaks).toEqual({ regular: { now: 2, best: 2, wins: 2, runs: 2 }, hard: { now: 3, best: 3, wins: 5, runs: 6 } });
    expect(after("L", "hard", p).streaks).toEqual({ regular: p.streaks.regular, hard: { now: 0, best: 3, wins: 5, runs: 7 } });
  });

  it("keeps the last runs, newest first, and no more than it shows", () => {
    const p = after("WL".repeat(PAST_RUNS));
    expect(p.last).toHaveLength(PAST_RUNS);
    expect(p.last.slice(0, 3).map((r) => r.won)).toEqual([false, true, false]);
  });
});

describe("what is read back", () => {
  it("reads what it wrote", () => {
    const store = memoryStore();
    const p = withRun(after("WW"), run(false, "hard", { at: "2026-12-22T05:00:00.000Z", where: "on day 4", by: "The Digger", says: "It dug you in.", foe: "digger", best: 5040, left: true, run: "r-1" })).past;
    writePast(store, tiny.ns, p);
    expect(storedPast(store, tiny.ns)).toEqual(p);
  });

  it("reads nonsense, and a store that throws, as nothing remembered", () => {
    for (const raw of [null, 7, "x", [], { streaks: 3, last: 4 }, { streaks: { hard: { now: -1, best: "5", wins: 1.5 } }, last: [null, { won: 1 }, { won: true, difficulty: "odd" }] }]) expect(pastOf(raw), JSON.stringify(raw)).toEqual(NO_PAST);
    const store = memoryStore();
    store.setItem(storageKey(tiny.ns, KEY.past), "not JSON");
    expect(firstPast(store, tiny.ns)).toEqual(NO_PAST);
    const broken = { getItem: () => { throw new Error("no"); }, setItem: () => { throw new Error("no"); }, removeItem: () => undefined };
    expect(firstPast(broken, tiny.ns)).toEqual(NO_PAST);
    expect(() => writePast(broken, tiny.ns, after("W"))).not.toThrow();
  });

  it("starts from the index of recorded runs once, when nothing is stored yet: the won and the lost, not the abandoned or the unfinished", () => {
    const store = memoryStore();
    const index = ["won", "won", "abandoned", "won", "unfinished", "lost", "won"].map((result, i) => ({ runId: `r-${i}`, startedAt: null, endedAt: `2026-12-2${i}T00:00:00.000Z`, result, difficulty: i === 6 ? "regular" : "hard", actions: 1, chars: 1 }));
    store.setItem(storageKey(tiny.ns, KEY.runs), JSON.stringify(index));
    const p = firstPast(store, tiny.ns);
    expect(p).toEqual(pastFromIndex(index));
    expect(p.streaks).toEqual({ regular: { now: 1, best: 1, wins: 1, runs: 1 }, hard: { now: 0, best: 3, wins: 3, runs: 4 } });
    expect(p.last[0]).toEqual({ won: true, difficulty: "regular", at: "2026-12-26T00:00:00.000Z", where: null, by: null, run: "r-6" });
    store.setItem(storageKey(tiny.ns, KEY.runs), JSON.stringify([...index, index[0]]));
    expect(firstPast(store, tiny.ns)).toEqual(p);
  });

  it("reads what a save keeps of its run, and none of it from a save that names no difficulty", () => {
    const end = withRun(after("WW"), run(true)).end;
    expect(runKeptOf(JSON.parse(JSON.stringify({ difficulty: "hard", fought: true, end })))).toEqual({ difficulty: "hard", fought: true, end });
    expect(runKeptOf({ difficulty: "hard" })).toEqual({ difficulty: "hard", fought: false });
    for (const raw of [undefined, null, "hard", { fought: true }]) expect(runKeptOf(raw)).toBeNull();
  });
});

describe("the words", () => {
  it("says his wins in a row and his best, and never calls one win a row", () => {
    expect(["", "L", "W", "WLL", "WLWL", "WW", "WWL", "WWLW", "WWWLWW"].map(line)).toEqual([
      null,
      null,
      "You won your last run on Hard.",
      "1 win on Hard.",
      "2 wins on Hard.",
      "2 in a row on Hard. Your best.",
      "Best 2 in a row on Hard.",
      "You won your last run on Hard. Best 2 in a row.",
      "2 in a row on Hard. Best 3.",
    ]);
  });

  it("says on an ending what the run did to them", () => {
    expect(["W", "WLW", "WW", "WWLWW", "WWWLWW", "WWLW", "L", "WL", "WWL", "WWWLWWL", "WWLL"].map(ended)).toEqual([
      "Your first win on Hard.",
      "2 wins on Hard.",
      "2 in a row on Hard. Your best yet.",
      "2 in a row on Hard. Level with your best.",
      "2 in a row on Hard. Best 3.",
      "You won on Hard. Best 2 in a row.",
      null,
      null,
      "Your 2 in a row ends here. It is your best.",
      "Your 2 in a row ends here. Best 3.",
      "Best 2 in a row on Hard.",
    ]);
  });

  it("says of a past run how it ended, how far it got and what beat it, as far as it knows", () => {
    expect(pastRunWords(run(true, "regular", { where: "on day 9" }))).toEqual({ title: "Won on Regular", line: "" });
    // One whose end is dated begins with the day and the time, by the player's own clock.
    const at = new Date(2025, 11, 4, 9, 5).toISOString(), now = new Date(2026, 0, 2);
    expect(whenOf(at, new Date(2025, 11, 24))).toBe("4 December, 09:05");
    expect(whenOf(at, now)).toBe("4 December 2025, 09:05");
    expect(whenOf("nonsense", now)).toBeNull();
    expect(pastRunWords(run(false, "hard", { at, where: "on day 9", by: "The Digger" }))).toEqual({ title: whenOf(at), line: "Lost on Hard. It ended on day 9. The Digger beat you." });
    expect(pastRunWords(run(false, "hard", { where: "on day 9", by: "The Digger" }))).toEqual({ title: "Lost on Hard", line: "It ended on day 9. The Digger beat you." });
    // What is not said to beat anybody has the game's own sentence.
    expect(pastRunWords(run(false, "hard", { where: "in Act 2", by: "The foes closing in", says: "They closed in." })).line).toBe("It ended in Act 2. They closed in.");
    expect(pastRunWords(run(false, "hard", { where: "on day 4", left: true }))).toEqual({ title: "Given up on Hard", line: "It ended on day 4." });
    expect(pastRunWords(run(false))).toEqual({ title: "Lost on Hard", line: "" });
  });

  it("says before a new run what it gives up and ends", () => {
    expect(givesUpLine({ where: "on day 4", difficulty: "hard", ends: 3 })).toBe("You have a run on day 4. A new one gives it up, and ends your 3 in a row on Hard.");
    expect(givesUpLine({ where: "on day 4", difficulty: "hard", ends: 1 })).toBe("You have a run on day 4. A new one gives it up, and that counts as a loss on Hard.");
    expect(givesUpLine({ where: null, difficulty: "hard", ends: 0 })).toBe("You have a saved run. A new one gives it up.");
  });
});
