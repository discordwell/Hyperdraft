// What a player makes grow in a run, beside what a person did (src/growth.ts).

import { fileURLToPath } from "node:url";
import { expect, it } from "vitest";
import { NO_GROWTH, growthSide, judgeGrowth, peopleRuns } from "../src/index.ts";

const DIR = fileURLToPath(new URL("./fixtures/runlogs-growth", import.meta.url));

// 2026-12-11: the owner's runs of a build nobody won on any more were read beside today's player as if of one game.
it("a person's runs of the build the player is read on are read, and no other, the rest counted", () => {
  const same = peopleRuns(DIR, "grower", "hard", "b1");
  expect([same.map((r) => r.result), same.other]).toEqual([["won", "won"], 1]);
  expect(peopleRuns(DIR, "grower", "hard", "another build")).toHaveLength(0);
});

// 2026-12-07: the second game's player raised its cards 3 times a run against a person's 16 and won 0 of 200, and the
// game was judged by it.
it("a player that wins less than a person did, or grows under half as much, is named as the cause", () => {
  const person = growthSide("a person", peopleRuns(DIR, "grower", "hard"));
  const verdict = (won: number, hub: number) => judgeGrowth("grower", "hard", growthSide("the player", Array.from({ length: 100 }, (_, i) => ({ result: i < won ? "won" : "lost", growth: { ...NO_GROWTH, hub } }))), person);
  expect([verdict(0, 6), verdict(60, 1)].map((r) => [r.verdict, r.reasons.length])).toEqual([["player", 1], ["player", 1]]);
  expect(verdict(60, 6).verdict).not.toBe("player");
});
