// The first two fights of a run on Hard, for somebody who does not know yet that climbing out is the point (the players' lead, 2026-12-24:
// a beginner's 72 runs all ended in the first act, 61 of them by the third fight).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { legalActions, newRun, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

const RUNS = Array.from({ length: 40 }, (_, i) => i + 1);
/** The fight on the first stop of this row, as she walks in: which it is, and how many are still to come. Null where that stop is no fight. */
function walks(run: number, row: number): { readonly id: string; readonly comes: number } | null {
  let state: GameState = newRun(game, { seed: seed(run), difficulty: "hard" });
  const map = state.run.map!;
  if (row > 0) { map.at = map.stops.find((s) => s.row === row - 1)!.id; state.run.day = row; }
  const go = legalActions(game, state).find((l) => l.key.startsWith("travel:"))!, went = step(game, state, go.action);
  if (!went.ok || went.state.screen.screen !== "encounter") return null;
  state = went.state;
  const { enc } = state.screen as Extract<GameState["screen"], { screen: "encounter" }>;
  return { id: enc.caseId, comes: enc.waves.length };
}

describe("a run on Hard", () => {
  it("has two fights that nobody joins before the first that somebody does", () => {
    const comes = (row: number): readonly number[] => RUNS.flatMap((n) => walks(n, row)?.comes ?? []);
    expect(comes(0).length + comes(1).length).toBe(2 * RUNS.length);
    expect([...comes(0), ...comes(1)].filter((n) => n > 0)).toEqual([]);
    expect(comes(2).filter((n) => n > 0).length).toBeGreaterThan(comes(2).length / 2);
  });
  it("never opens on a room that the road keeps from a small deck", () => {
    const kept = game.content.map!.caseRows ?? {}, early = [0, 1].flatMap((row) => RUNS.map((n) => ({ row, id: walks(n, row)?.id })));
    expect(early.filter(({ id }) => (kept[id as never] ?? 0) >= 5)).toEqual([]);
  });
});
