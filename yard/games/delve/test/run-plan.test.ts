// What a run of Delve! is planned from (wiki/plan.ts), held against the game: ten thousand runs dealt by it down the
// usual way, and four thousand down the one with the most hard fights.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults } from "../../../packages/wiki/src/plan/plan.ts";
import { EVENTS } from "../content/events.ts";
import { game } from "../content/index.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Delve!" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const most = plan.acts.map((a) => a.ways.find((w) => w.name === "Most hard fights")!.stops);
/** The plan as the page shows it before he opens a drawer; the cards and what they say stand apart. */
const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });

/** Two minutes of one core, and 1,015 s of a full machine (2026-12-23): past the ten minutes every other test has. */
const FULL = 1_800_000;

describe("the plan of a run", () => {
  it("can be drawn, and leaves out no card and no keepsake", () => {
    expect(planFaults(plan)).toEqual([]);
    expect(unplanned(source, plan)).toEqual([]);
  });

  it("keeps the last act's own fights and what an Event may be shut", () => {
    const events = plan.stops.find((s) => s.id === "bench")!.hidden!;
    const shut = plan.acts.at(-1)!.hidden!.flatMap((h) => h.lines);
    expect(shut).toContain("The King");
    for (const name of shut) expect(open).not.toContain(JSON.stringify(name));
    for (const e of EVENTS) expect(open).not.toContain(e.name);
    for (const e of EVENTS) for (const act of e.acts) expect(events[act - 1]!.lines.filter((l) => l.startsWith(`${e.name}.`))).toHaveLength(1);
  });

  // Regression: the plan said 12 in a hundred of a common card by the end of Act 1 where a run shows 27, for it left out
  // the second card of each pair the first morning lays out.
  it("counts both cards of a pair on the first morning", () => {
    const { cards, draw, partners } = game.content.firstChoice!;
    const [offer] = plan.opens!;
    expect(offer!.take).toBe(2);
    expect(offer!.draws.map((d) => d.times)).toEqual([draw, draw]);
    // A card two scalers come with (2026-12-23: the Plug Drill) is held once, twice as likely.
    const times = new Map<string, number>();
    for (const p of cards!.flatMap((c) => partners![c]!)) times.set(`c:${p.card}`, (times.get(`c:${p.card}`) ?? 0) + 1);
    expect(plan.pools[offer!.draws[1]!.pool]!.holds.map((h) => [h.id, h.weight ?? 1])).toEqual([...times]);
  });

  it("agrees with ten thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 10_000 }).apart).toEqual([]);
  }, FULL);

  it("agrees with four thousand down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: 4_000 }).apart).toEqual([]);
  }, FULL);
});
