// What a run of Only Skating is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights. test/plan.test.ts is another plan's: the game's
// own, in bible/plan.ts.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import type { PartKey } from "../content/keys.ts";
import { part } from "../content/keys.ts";
import { PARTS } from "../content/parts.ts";
import { blessingsOf } from "../mechanics/debt/blessings.ts";
import { debtTuning } from "../mechanics/debt/tuning.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Only Skating" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => (a.ways.find((w) => w.name === "Most hard fights") ?? a.ways[0]!).stops);

describe("the plan of a run", () => {
  it("can be drawn, and leaves out only the cards no run brings", () => {
    expect(planFaults(plan)).toEqual([]);
    const cards = new Map(Object.values(game.content.cards).map((c) => [`c:${c.id}`, c.rarity as string]));
    // A part a spot's trick alone gives is told at its spot, and no plan can count on it.
    const tricks = new Set(Object.entries(PARTS).flatMap(([k, p]) => (typeof p.from === "object" && "trick" in p.from ? [`r:${part(k as PartKey)}`] : [])));
    expect(unplanned(source, plan).filter((id) => cards.get(id) !== "special" && !tricks.has(id))).toEqual([]);
  });

  it("holds every blessing of the gods", () => {
    const t = debtTuning(game);
    expect(plan.things.filter((x) => x.kind === "blessing").map((x) => x.name)).toEqual(blessingsOf(t).map((b) => b.name));
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, 300_000);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, 200_000);
});
