// The growth measure on the scaffold, played (src/growth.ts; ledger LN75, LN77): the four drafters and the next cards'
// arms, every arm on the same seeds. A drafter that takes cards plays other runs than taking none; a dead card added
// costs the starter health; the judgement reads every drafter against taking none by the act's end.

import { describe, expect, it } from "vitest";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { Pool, growthArms, judgeGrowth, knownGame, liveCards, playArms, rewardPool } from "../src/index.ts";
import type { GrowthMeasured } from "../src/index.ts";

describe("the growth measure, played", () => {
  it("plays each drafter and each added card against taking none", async () => {
    const ref = { module: "test:growth", export: "game" };
    knownGame(ref, scaffold);
    const live = liveCards(rewardPool(scaffold), 17, 5);
    const arms = await playArms({ pool: new Pool(0), ref, difficulty: "hard", runs: 16, seedPool: "dev", from: 0, per: 8, engine: [] }, growthArms("strongest", live).map((arm) => ({ arm, bot: { bot: "t2" as const } })));
    const m: GrowthMeasured = { tool: "discover:growth", game: "stub", contentHash: "t", engineHash: "t", playerHash: "t", difficulty: "hard", players: [{ name: "strongest", what: "the search", spec: { bot: "t2" } }], seeds: { pool: "dev", from: 0, runs: 16 }, deck: [], act: 1, live, engine: [], arms, spent: { runs: 0, threadHours: 0 } };
    const j = judgeGrowth(m);
    expect(j.drafters.map((d) => d.drafter)).toEqual(["none", "first", "random", "judged"]);
    const score = (id: string) => arms.find((a) => a.arm.id === `strongest:${id}`)!.runs.map((r) => r.score);
    // Taking every first offer plays other runs than taking none.
    expect(score("draft:first")).not.toEqual(score("draft:none"));
    // So does the player's own judgement, which leaves some offers.
    expect(score("draft:judged")).not.toEqual(score("draft:none"));
    expect(score("draft:judged")).not.toEqual(score("draft:first"));
    // Five dead cards cost the starter: its runs end with less health.
    expect(j.costs.find((c) => c.k === 5 && c.kind === "dead")!.score.mean).toBeGreaterThan(0);
  }, 120_000);
});
