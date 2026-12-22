// What a run of Harrow, 1931 is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard cases.

import { describe, expect, it } from "vitest";
import { noir as game } from "../../../packages/content-noir/src/index.ts";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Harrow, 1931" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => (a.ways.find((w) => w.name === "Most hard fights") ?? a.ways[0]!).stops);

describe("the plan of a run", () => {
  it("can be drawn, and leaves out only what no case gives", () => {
    expect(planFaults(plan)).toEqual([]);
    // Favors nobody owes yet, and the drink a crowd puts in his hand.
    const given = new Map(Object.values(game.content.cards).map((c) => [`c:${c.id}`, c.rarity as string]));
    expect(unplanned(source, plan).filter((id) => given.get(id) !== "special")).toEqual([]);
  });

  it("has a hard case's page of five: a power, a rare, and three more", () => {
    const [, page] = plan.stops.find((s) => s.as === "hard")!.offers!;
    expect(page!.draws.map((d) => [d.pool, d.times ?? 1])).toEqual([["powers", 1], ["cards", 1], ["cards", 3]]);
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

  it("agrees with four thousand down the way with the most hard cases", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, 200_000);
});
