// What a run of Harrow, 1931 is planned from (wiki/plan.ts), held against the game: two thousand runs dealt by it down the
// usual way, and a thousand down the one with the most hard cases.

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

  it("says what each act's own table pays, which kinds of lead pay no cards, and what is under the counter", () => {
    const { economy, acts, jobs } = game.content;
    const [fight] = plan.stops.filter((s) => s.as === "fight");
    const gold = acts.map((a) => (a.gold?.normal ?? economy.gold.normal) as { readonly min: number; readonly max: number });
    expect(new Set(gold.map((g) => g.max)).size).toBeGreaterThan(1);
    expect(fight!.gives![0]).toBe(`Pays ${gold.map((g, i) => `${i === 0 ? "$" : ""}${g.min} to ${i === 0 ? "$" : ""}${g.max} in Act ${acts[i]!.act}`).join(", ").replace(/, (?!.*, )/, " and ")}.`);
    expect(plan.acts.map((a) => a.pays![fight!.id]![0])).toEqual(gold.map(({ min, max }) => ({ what: "money", least: min, most: max, but: true })));
    const cash = Object.values(jobs!.kinds).find((k) => k.id === "cash_up_front")!.name;
    expect(fight!.gives!.find((l) => l.includes("pay no cards"))).toContain(cash);
    const sold = plan.stops.find((s) => s.as === "shop")!.offers!;
    expect(sold.find((o) => o.price?.["boss"] === String(economy.fence.counter))!.draws).toEqual([{ pool: "boss" }]);
  });

  it("tells whose answer brings what only a morning's caller gives, behind the press", () => {
    const given = Object.values(game.content.relics).filter((r) => r.place?.at === "caller").map((r) => plan.things.find((t) => t.id === `r:${r.id}`));
    expect(given.length).toBeGreaterThan(0);
    for (const t of given) expect(t).toMatchObject({ hidden: true, from: expect.stringMatching(/^An answer to .+ brings it, one morning in Act \d\.$/) });
  });

  it("keeps the last act's own fights shut", () => {
    const shut = plan.acts.at(-1)!.hidden!.flatMap((h) => h.lines).filter((name) => !plan.acts.slice(0, -1).some((a) => Object.values(a.who ?? {}).flat().some((w) => w.name === name)));
    const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });
    expect(shut.length).toBeGreaterThan(0);
    for (const name of shut) if (!plan.acts.at(-1)!.name.includes(name)) expect(open).not.toContain(name);
  });

  it("agrees with two thousand runs down the usual way", () => {
    expect(held(plan, deal, { runs: 2_000 }).apart).toEqual([]);
  }, 300_000);

  it("agrees with a thousand down the way with the most hard cases", () => {
    expect(held(plan, deal, { route: most, runs: 1_000 }).apart).toEqual([]);
  }, 200_000);
});
