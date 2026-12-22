// What a run of Everybody Back In is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Everybody Back In" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => a.ways.find((w) => w.name === "Most hard fights")!.stops);
/** The plan as the page shows it before he opens a drawer; the cards and what they say stand apart. */
const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });

/** A minute or two on a machine that does nothing else, and over five on a full one. */
const FULL = 900_000;

describe("the plan of a run", () => {
  it("can be drawn, and leaves out no card and no trophy", () => {
    expect(planFaults(plan)).toEqual([]);
    expect(unplanned(source, plan)).toEqual([]);
  });

  it("keeps who waits behind an Unknown, the last act's own rooms, its boss and the boss's second form shut", () => {
    const shut = [...plan.acts.flatMap((a) => a.hidden!.filter((h) => h.title === "What stands behind Unknown")), ...plan.acts.at(-1)!.hidden!.filter((h) => h.title !== "What the last boss does")].flatMap((h) => h.lines);
    expect(shut).toContain("The Front Gate");
    for (const name of [...shut, "Doorman"]) expect(open).not.toContain(name);
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, FULL);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, FULL);
});
