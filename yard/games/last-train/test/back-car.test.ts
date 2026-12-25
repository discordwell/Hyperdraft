// What a run is told of the Hangman's taking of her back carriage before he does (mechanics/train/runstate.ts
// `backCarGoesAt`): the row of the chart, where he waits at the act's end and nowhere else, and how many carriages she
// comes to the stops from there on with. The sign on the chart is client/test/omen.test.tsx's.
// Regression (strangers' runs, 2026-12-24): he took it at the tenth stop, and nothing before it said he would.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { fight } from "../content/keys.ts";
import type { FightKey } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { backCarGoesAt } from "../mechanics/train/runstate.ts";
import { onChart } from "./helpers/on-chart.ts";
import { runTrain } from "./helpers/chart-walk.ts";
import type { Run } from "./helpers/road-stops.ts";

/** A run on the chart with `rows` stops taken and this boss at the end of Act 1. */
function on(rows: number, boss: FightKey = "a1_hangman", x: Run = {}): GameState {
  const s = onChart(rows, x);
  const { deal } = s.run;
  return { ...s, run: { ...s.run, deal: { ...deal!, places: { ...deal!.places, 1: { ...deal!.places[1], boss: fight(boss) as CaseId } } } } };
}
const goesAt = (s: GameState): number | null => backCarGoesAt(game, s.run, runTrain(s));

describe("the row where the Hangman takes her back carriage", () => {
  it("is known from the act's first page until she comes there, where he waits, and nowhere once he has it", () => {
    for (let rows = 0; rows < 9; rows++) expect(goesAt(on(rows)), `${rows} taken`).toBe(9);
    expect(goesAt(on(10, "a1_hangman", { train: { backCar: "taken" } }))).toBeNull();
    expect(goesAt(on(4, "a1_hangman", { train: { backCar: "taken" } }))).toBeNull();
  });
});
