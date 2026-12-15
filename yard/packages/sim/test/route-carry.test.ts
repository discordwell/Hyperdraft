// The route planner counts what a fight carries into the run (ask delve A1-route-carry; core Mechanic.carry). On delve's
// map the census's strongest player took the house's stops over fights (1,092 fights in 200 Hard runs where the lead
// board met 2,316), for the planner scored a fight stop by its health cost and an elite's relic only: the ore a fight
// digs, which raises the deck for every later fight, was not in it. A module now states what a fight of a tier carries,
// as health the act's last fight costs less, and the planner prices it as it prices walking past a stop, the other way.

import { describe, expect, it } from "vitest";
import type { Game, MapView, Mechanic } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import type { RunPolicy } from "../src/index.ts";
import { RUN_POLICY, boardInput, dot, routeFeatures } from "../src/index.ts";
import { game as plan } from "../../../games/stub-map/content/plan.ts";

/** A fork of a plain fight or a rest, then the act's last fight. */
const MAP: MapView = {
  stops: [
    { id: "1a", kind: "fight", row: 0, col: 0, says: "" },
    { id: "2a", kind: "fight", row: 1, col: 0, says: "" },
    { id: "2b", kind: "rest", row: 1, col: 1, says: "" },
    { id: "3a", kind: "last", row: 2, col: 0, says: "" },
  ],
  paths: [["1a", "2a"], ["1a", "2b"], ["2a", "3a"], ["2b", "3a"]],
  kinds: { fight: "Fight", rest: "Rest", last: "Boss" },
  at: "1a",
  next: ["2a", "2b"],
  rows: 2,
  hidden: 0,
};

const policy: RunPolicy = { weights: RUN_POLICY.weights, rates: { ...RUN_POLICY.rates, loss: { ...RUN_POLICY.rates.loss, boss: [30, 40, 50, 55, 58] } } };

const carrying = (n: number): Game => {
  const d = plan.rules.mechanics.defining;
  const defining: Mechanic = { ...d, carry: (_g, tier) => (tier === "elite" ? 2 * n : n) } as Mechanic;
  return { ...plan, rules: { ...plan.rules, mechanics: { ...plan.rules.mechanics, defining } } } as Game;
};

function scores(g: Game, hp: number): Record<string, number> {
  const b = { ...boardInput(observe(g, newRun(g, { seed: seed(3), difficulty: "hard" }))), map: MAP, act: 1, hp };
  return Object.fromEntries(["2a", "2b"].map((s) => [s, dot(policy.weights, routeFeatures(g, b, MAP, s, policy))]));
}

describe("what a fight carries, on the route", () => {
  it("a module that says a fight carries nothing is planned as before", () => {
    expect(scores(carrying(0), 45)).toEqual(scores(plan, 45));
  });

  it("the more a fight carries, the more its route is worth, and a fight that carries much is taken over the rest", () => {
    const none = scores(plan, 45);
    const some = scores(carrying(10), 45);
    const much = scores(carrying(30), 45);
    expect(some["2a"]! - some["2b"]!).toBeGreaterThan(none["2a"]! - none["2b"]!);
    expect(much["2a"]! - much["2b"]!).toBeGreaterThan(some["2a"]! - some["2b"]!);
    expect(much["2a"]).toBeGreaterThan(much["2b"]!);
  });
});
