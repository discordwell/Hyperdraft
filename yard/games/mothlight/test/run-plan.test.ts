// What a run of Mothlight is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Mothlight" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => (a.ways.find((w) => w.name === "Most hard fights") ?? a.ways[0]!).stops);

describe("the plan of a run", () => {
  it("can be drawn, and leaves out no card and no relic", () => {
    expect(planFaults(plan)).toEqual([]);
    expect(unplanned(source, plan)).toEqual([]);
  });

  it("keeps the last act's own fights shut", () => {
    const shut = plan.acts.at(-1)!.hidden!.flatMap((h) => h.lines).filter((name) => !plan.acts.slice(0, -1).some((a) => Object.values(a.who ?? {}).flat().some((w) => w.name === name)));
    const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });
    expect(shut.length).toBeGreaterThan(0);
    for (const name of shut) if (!plan.acts.at(-1)!.name.includes(name)) expect(open).not.toContain(name);
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, 300_000);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, 200_000);
});
