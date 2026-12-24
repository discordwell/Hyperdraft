// What a run is told of the Hangman's taking of her back carriage before he does (mechanics/train/runstate.ts
// `backCarGoesAt`): the row of the chart, where he waits at the act's end and nowhere else, and how many carriages she
// comes to the stops from there on with. The sign on the chart is client/test/omen.test.tsx's.
// Regression (strangers' runs, 2026-12-24): he took it at the tenth stop, and nothing before it said he would.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { mapView } from "../../../packages/core/src/index.ts";
import { fight } from "../content/keys.ts";
import type { FightKey } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { stopsAhead } from "../mechanics/road/index.ts";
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
/** What the chart says of each stop of a kind still ahead, by its row. */
const says = (s: GameState, kind: string): readonly (readonly [number, string])[] =>
  mapView(game, s.run)!.stops.flatMap((x) => (x.kind === kind && x.been === undefined ? [[x.row, x.says ?? ""] as const] : []));

describe("the row where the Hangman takes her back carriage", () => {
  it("is known from the act's first page until she comes there, where he waits, and nowhere once he has it", () => {
    for (let rows = 0; rows < 9; rows++) expect(goesAt(on(rows)), `${rows} taken`).toBe(9);
    expect(goesAt(on(10, "a1_hangman", { train: { backCar: "taken" } }))).toBeNull();
    expect(goesAt(on(4, "a1_hangman", { train: { backCar: "taken" } }))).toBeNull();
  });

  it("is none where another boss waits, nor in a later act", () => {
    for (const boss of ["a1_queen", "a1_show"] as const) for (const rows of [0, 5, 8]) expect(goesAt(on(rows, boss)), `${boss}, ${rows} taken`).toBeNull();
    for (const act of [2, 3] as const) expect(goesAt(on(0, "a1_hangman", { act })), `act ${act}`).toBeNull();
  });
});

describe("a stop from that row on", () => {
  it("tells how many carriages she comes there with, once he has taken his", () => {
    let late = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const has = runTrain(on(0, "a1_hangman", { seed })).flatcars;
      for (const [row, said] of says(on(0, "a1_hangman", { seed }), "pickup")) {
        expect(said, `seed ${seed}, row ${row}`).toContain(row < 9 ? `You have ${has} of` : `You come there with ${has - 1} of`);
        if (row >= 9) late++;
      }
      for (const [row, said] of says(on(0, "a1_queen", { seed }), "pickup")) expect(said, `another boss, seed ${seed}, row ${row}`).toContain(`You have ${has} of`);
    }
    expect(late).toBeGreaterThan(3);
  });

  it("asks at an Unknown what it will ask of the train she comes there with", () => {
    let told = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const rides = { riders: ["ezra"], flatcars: 7 } as const;
      const now = on(6, "a1_hangman", { seed, train: rides });
      const then = on(6, "a1_hangman", { seed, train: { ...rides, backCar: "taken" } });
      const [ahead, after] = [stopsAhead(game, now.run)!, stopsAhead(game, then.run)!];
      for (const x of now.run.map!.stops.filter((o) => o.kind === "unknown" && o.row >= 9 && ahead[o.id] !== undefined)) {
        expect(ahead[x.id], `seed ${seed}, ${x.id}`).toEqual(after[x.id]);
        told++;
      }
    }
    expect(told).toBeGreaterThan(5);
  });
});
