// The route planner counts what a route walks past (harness unit HR-A; harness-HP.md "Not built"): on the map's fixture
// plan each hard fight walked past is one more enemy at the act's last fight (its `passed` flag, read by a slot of the
// boss), and a planner that scored only the stops it took routed round every hard fight and lost the runs a random
// route won (HP's check: 48% against 72% on Hard). A route now carries what the stops it walks past add to the last
// fight, scored where it walks past them; a map whose stops set no flag a later fight reads is planned as before.

import { describe, expect, it } from "vitest";
import type { Game, MapView } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import type { RunPolicy } from "../src/index.ts";
import { RUN_POLICY, boardInput, dot, routeFeatures } from "../src/index.ts";
import { game as plan } from "../../../games/stub-map/content/plan.ts";

/** A fork of two ways, a hard fight or a plain one, then a rest, then the act's last fight. */
const MAP: MapView = {
  stops: [
    { id: "1a", kind: "fight", row: 0, col: 0, says: "" },
    { id: "2a", kind: "hard", row: 1, col: 0, says: "" },
    { id: "2b", kind: "fight", row: 1, col: 1, says: "" },
    { id: "3a", kind: "rest", row: 2, col: 0, says: "" },
    { id: "4a", kind: "last", row: 3, col: 0, says: "" },
  ],
  paths: [["1a", "2a"], ["1a", "2b"], ["2a", "3a"], ["2b", "3a"], ["3a", "4a"]],
  kinds: { fight: "Fight", hard: "Hard fight", rest: "Rest", last: "Boss" },
  at: "1a",
  next: ["2a", "2b"],
  rows: 3,
  hidden: 0,
};

/** The run policy with last fights that cost about what the fixture's gate costs at Hard, as its own census reads it. */
const policy: RunPolicy = { weights: RUN_POLICY.weights, rates: { ...RUN_POLICY.rates, loss: { ...RUN_POLICY.rates.loss, boss: [30, 40, 50, 55, 58] } } };

function scores(g: Game): Record<string, number> {
  const b = { ...boardInput(observe(g, newRun(g, { seed: seed(3), difficulty: "hard" }))), map: MAP, act: 1 };
  return Object.fromEntries(["2a", "2b"].map((s) => [s, dot(policy.weights, routeFeatures(g, b, MAP, s, policy))]));
}

describe("the route planner and the stops a route walks past", () => {
  it("takes the hard fight whose walking past adds an enemy to the last fight", () => {
    const s = scores(plan);
    expect(s["2a"]).toBeGreaterThan(s["2b"]!);
  });

  it("plans as before where no stop sets a flag a later fight reads: the plain fight", () => {
    const quiet: Game = { ...plan, content: { ...plan.content, map: { ...plan.content.map!, passed: {} } } };
    const s = scores(quiet);
    expect(s["2b"]).toBeGreaterThan(s["2a"]!);
  });
});
