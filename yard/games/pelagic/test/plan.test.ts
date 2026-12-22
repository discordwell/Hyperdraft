// What the plan of a run says (wiki/plan.ts, drawn on the wiki's plan page) held against the game: runs dealt by it down
// the usual way, and down the one with the most hard fights. How far a share may stray follows from how many are dealt:
// two thousand find a wrong number in seconds, `RUNS=10000` finds a smaller one in minutes.

import { describe, expect, it } from "vitest";
import { coreDeal, corePlan, unplanned } from "../../../packages/wiki/src/plan/core.ts";
import type { PlanSource } from "../../../packages/wiki/src/plan/core.ts";
import { held, rolls } from "../../../packages/wiki/src/plan/held.ts";
import { planFaults, usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { game } from "../content/index.ts";
import { KIN } from "../content/keys.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { unknownPool } from "../mechanics/fall/gang.ts";
import { own } from "../wiki/plan.ts";

const source: PlanSource = { game, wiki: { title: "Pelagic" }, art: { card: (id) => `card/${id}`, relic: (id) => `relic/${id}` } };
const plan = corePlan(source, own);
const deal = coreDeal(source, own);
const RUNS = Number(process.env["RUNS"] ?? 2_000);
const most = plan.acts.map((a) => a.ways.find((w) => w.name === "Most hard fights")!.stops);

describe("the plan of a run", () => {
  it("can be drawn, and leaves out no card but the kin a fight turns to her side", () => {
    expect(planFaults(plan)).toEqual([]);
    expect(unplanned(source, plan).sort()).toEqual(KIN.flatMap((k) => [1, 2, 3].map((act) => `c:${idOf(k)}_${act}`)).sort());
  });

  it("keeps the last act's hunters and what an Unknown may be shut", () => {
    const open = JSON.stringify({ ...plan, things: [], acts: plan.acts.map(({ hidden: _h, ...a }) => a), stops: plan.stops.map(({ hidden: _h, ...s }) => s) });
    const kept = plan.acts.at(-1)!.hidden!.flatMap((h) => h.lines);
    expect(kept.sort()).toEqual(["Carmine", "Frozen Squid", "Hagfish", "Long Legs", "Shell and Legs", "The One That Hasn't Eaten"]);
    for (const name of kept) expect(open).not.toContain(JSON.stringify(name));
    expect(plan.stops.find((s) => s.id === "unknown")!.hidden!.map((h) => h.lines.length)).toEqual([1, 2, 3].map((act) => unknownPool(act).length));
  });

  it("deals a run as the game does, though it looks the page's weights up once", () => {
    const { game: _quick, ...slow } = own.deal!;
    const plain = coreDeal(source, { deal: slow });
    const route = usualRoute(plan);
    for (let run = 0; run < 40; run++) {
      const [a, b] = [rolls(run), rolls(run)];
      expect(deal(run, route, (n) => Math.floor(a() * n))).toEqual(plain(run, route, (n) => Math.floor(b() * n)));
    }
  });

  it("agrees with the runs down the usual way", () => {
    expect(held(plan, deal, { runs: RUNS }).apart).toEqual([]);
  }, 300_000);

  it("agrees with half as many down the way with the most hard fights", () => {
    expect(held(plan, deal, { route: most, runs: RUNS / 2 }).apart).toEqual([]);
  }, 200_000);
});
