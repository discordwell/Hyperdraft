// The first two fights of a run on Hard, for somebody who does not know yet that climbing out is the point (the players' lead, 2026-12-24:
// a beginner's 72 runs all ended in the first act, 61 of them by the third fight).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

const RUNS = Array.from({ length: 40 }, (_, i) => i + 1);
/** The fight on the stop of this row, as she walks in. */
function walks(run: number, row: number): { readonly id: string; readonly comes: number } {
  let state: GameState = newRun(game, { seed: seed(run), difficulty: "hard" });
  const map = state.run.map!;
  if (row > 0) { map.at = map.stops.find((s) => s.row === row - 1)!.id; state.run.day = row; }
  const go = legalActions(game, state).find((l) => l.key.startsWith("travel:"))!, went = step(game, state, go.action);
  if (!went.ok || went.state.screen.screen !== "encounter") throw new Error(`run ${run}: no fight on row ${row + 1}`);
  state = went.state;
  const { enc } = state.screen as Extract<GameState["screen"], { screen: "encounter" }>;
  return { id: enc.caseId, comes: enc.waves.length };
}

describe("a run on Hard", () => {
  it("opens on a fight that nobody joins, and somebody joins most of the second ones", () => {
    expect(RUNS.map((n) => walks(n, 0)).filter((f) => f.comes > 0)).toEqual([]);
    expect(RUNS.map((n) => walks(n, 1)).filter((f) => f.comes > 0).length).toBeGreaterThan(RUNS.length / 2);
  });
  it("never opens on a room that the road keeps from a small deck", () => {
    const kept = game.content.map!.caseRows ?? {}, early = [0, 1].flatMap((row) => RUNS.map((n) => ({ row, id: walks(n, row).id })));
    expect(early.filter(({ id }) => (kept[id as never] ?? 0) >= 5)).toEqual([]);
  });
});
