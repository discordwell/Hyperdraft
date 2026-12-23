// What the plan of a run says (wiki/plan.ts, drawn on the wiki's plan page) held against the game: ten thousand runs
// dealt by it down the usual way, and four thousand down the one with the most hard fights. test/plan.test.ts is another
// plan's: the game's own, in bible/plan.ts.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { wikiData } from "../wiki/index.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, lastAct: wikiData.lastAct!, wiki: { title: "Last Train" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => (a.ways.find((w) => w.name === "Most hard fights") ?? a.ways[0]!).stops);

// The two long ones take two minutes of one core each, and several times that on a machine at work.
describe("the plan of a run", () => {
  it("can be drawn, and leaves out no card and no fitting", () => {
    expect(planFaults(plan)).toEqual([]);
    expect(unplanned(source, plan)).toEqual([]);
  });

  // Regression (a player's run, 2026-12-23): a Pick-up, an Unknown and a Wreck were one question mark.
  it("draws each kind of stop by a sign of its own", () => {
    const signs = plan.stops.map((s) => s.sign);
    expect(signs).not.toContain(undefined);
    expect(new Set(signs).size).toBe(plan.stops.length);
  });

  it("keeps Act 3's own fights, the last boss and The Offer shut", () => {
    const last = plan.acts.at(-1)!;
    const shut = [...last.hidden!.flatMap((h) => h.lines), "The Offer"];
    const open = JSON.stringify({ ...plan, acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });
    expect(shut.length).toBeGreaterThan(4);
    for (const name of shut) expect(open).not.toContain(name);
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, 900_000);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, 900_000);
});
