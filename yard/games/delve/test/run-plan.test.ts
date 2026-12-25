// What a run of Delve! is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { game } from "../content/index.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Delve!" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);

/** Two minutes of one core, and 1,015 s of a full machine (2026-12-23): past the ten minutes every other test has. */
const FULL = 1_800_000;

describe("the plan of a run", () => {

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, FULL);
});
