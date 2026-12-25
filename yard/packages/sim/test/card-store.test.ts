import { writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { CardStore } from "../src/card-store.ts";
import { FIND, TAKE } from "../src/find-cards.ts";
import { drawnRuns } from "./drawn-runs.ts";
import { testDir } from "../../tmp/src/test.ts";

// 22 December 2026: worths written down while their runs were still being played, or broken off, were read as found, and
// two builds were set side by side on worths from unlike numbers of runs.
it("what cards are worth is found when its finding has ended, and from as many runs for each build", () => {
  const rows = drawnRuns(FIND.runs, TAKE, (c) => (c === "card7" ? 1 : 0)).map((r) => `${JSON.stringify(r)}\n`);
  const store = new CardStore(testDir("yard-store-"));
  const has = (build: string, runs: number) => (writeFileSync(store.drawnFile(build), rows.slice(0, runs).join("")), store.isFound(build));
  expect([has("a", FIND.least + 30), has("b", FIND.runs)]).toEqual([false, true]);
  expect(store.runsForAll(["a", "b"])).toBe(FIND.least + 30);
  store.write("a", "made-up", FIND.least + 30);
  expect([store.isFound("a"), has("a", 10)]).toEqual([true, false]);
});
