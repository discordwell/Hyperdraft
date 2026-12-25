// The case bench (src/case-bench.ts): fights played again from the boards a run met them on, on other shuffles.

import { expect, it } from "vitest";
import { noir } from "./fixtures/first-game.ts";
import { fightBuild, harvestBoards, makeBot, replayBoards, seedsOf } from "../src/index.ts";

// The promise of a named build: each board is played as it was met, and one shuffle gives one fight.
it("each board is played with its own case, deck and health, the same way twice, and the shuffle moves the fight", () => {
  const spec = { bot: "greedy" } as const;
  const some = harvestBoards(noir, makeBot(noir, { bot: "random" }), seedsOf("dev", 1, 4502), "regular").filter((b) => b.board !== null).slice(0, 2);
  const once = replayBoards(noir, spec, some, 3, "regular");
  expect(once.map((r) => r.fights.length)).toEqual([3, 3]);
  once.forEach((r, i) => {
    const { caseId, day, board } = some[i]!;
    for (const f of r.fights) expect(f).toMatchObject({ case: caseId, day, hpStart: board!.run.hp, build: fightBuild(noir, board!.run) });
  });
  expect(replayBoards(noir, spec, some, 3, "regular")).toEqual(once);
  expect(once.some((r) => new Set(r.fights.map((f) => `${f.hpEnd}/${f.turns}`)).size > 1)).toBe(true);
});
