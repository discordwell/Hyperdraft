// The player's road past the Hard rooms (the Hard tuning, 2026-12-22). A regression: its table (players/run-policy.json)
// charged a Hard room its health on top of the health it already takes off the rest of the route, so a healthy player
// walked round nearly every one, and every measure of the three acts was of runs without their trophies.

import { describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import type { MapView } from "../../../packages/core/src/index.ts";
import { newRun, observe, seed } from "../../../packages/core/src/index.ts";
import { boardInput, dot, loadTable, routeFeatures } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";

const table = loadTable(fileURLToPath(new URL("../players/run-policy.json", import.meta.url)));

/** A fork of a Hard room and a plain one, then a Rest, then the act's boss. */
const FORK: MapView = {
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

/** What the route through the Hard room scores past the one through the plain room, at `hp`. */
function hardAhead(hp: number): number {
  const b = { ...boardInput(observe(game, newRun(game, { seed: seed(3), difficulty: "hard" }))), map: FORK, act: 1 as const, hp };
  const at = (stop: string): number => dot(table.weights, routeFeatures(game, b, FORK, stop, table));
  return at("2a") - at("2b");
}

describe("the player and the Hard rooms", () => {
  it("goes into one when healthy, and round it when nearly dead", () => {
    expect(hardAhead(70)).toBeGreaterThan(0);
    expect(hardAhead(12)).toBeLessThan(0);
  });
});
