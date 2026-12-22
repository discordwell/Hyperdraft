// What a run of Everybody Back In is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { oneHandPays } from "../wiki/parts.ts";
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

  // Regression (2026-12-22, a reader who planned a Hard run from the wiki alone): it stood behind a press, with no count.
  it("says in the open what a Hard fight he goes past does, with how many stand and how many one way passes", () => {
    const sum = (of: (a: (typeof plan.acts)[number]) => number): number => plan.acts.reduce((n, a) => n + of(a), 0);
    const [stand, least, most] = [sum((a) => a.holds["hard"]!.least), sum((a) => a.passes!["hard"]!.least), sum((a) => a.passes!["hard"]!.most)];
    expect(sum((a) => a.holds["hard"]!.most)).toBe(stand);
    const gives = plan.stops.find((s) => s.id === "hard")!.gives!;
    expect(gives.some((g) => g.includes("goes on ahead to the front gate"))).toBe(true);
    expect(gives).toContain(`${stand} Hard fights stand in the three acts and one way passes ${least} to ${most} of them, so at least ${stand - most} go on ahead.`);
  });

  // Regression (the same reader): every Unknown was given a choice of cards, and these rooms' own prizes stood nowhere.
  it("gives each room one hand long its own prizes behind the press, and says in the open that they pay no cards", () => {
    const odd = plan.stops.find((s) => s.id === "odd")!;
    expect(odd.gives!.join(" ")).toMatch(/one hand long.* no other prize money or cards/);
    const shut = odd.hidden!.flatMap((h) => h.lines);
    for (const c of ONE_HAND.flat()) expect(shut).toContain(`${game.content.cases[c]!.name}: one hand long. ${oneHandPays(game, c)}`);
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, FULL);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, FULL);
});
