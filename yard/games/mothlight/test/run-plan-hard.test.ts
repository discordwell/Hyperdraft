// The plan of a run (wiki/plan.ts) held against four thousand runs dealt by the game down the way with the most hard fights.

import { expect, it } from "vitest";
import { coreDeal, corePlan } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { game } from "../content/index.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Mothlight" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const most = plan.acts.map((a) => (a.ways.find((w) => w.name === "Most hard fights") ?? a.ways[0]!).stops);

it("agrees with four thousand down the way with the most hard fights", () => {
  expect(held(plan, coreDeal(source, own), { route: most, runs: 4_000 }).apart).toEqual([]);
}, 200_000);
