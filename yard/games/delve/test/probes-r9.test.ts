// The defects the lookers found in T5 round 9 (the run's results/T5/r9/p0/looker-rules.md R1, R2 and R7,
// looker-screen.md V7, looker-first-timer.md F3 and F5 to F8), one example each, kept as their regression tests: each
// fails on the lane before the round's fix. R2's and F3's first hands are in course.test.ts (promise 20), R2's leaf in
// value.test.ts's road terms and here, F7's and V7's refusals in row.test.ts, probes-r2.test.ts, probes-r4.test.ts and
// probes-r8.test.ts.

import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { CardUid, Game, GameState } from "../../../packages/core/src/index.ts";
import { observe } from "../../../packages/core/src/index.ts";
import { publicModel } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { POPULATIONS, seatsFor } from "../players/forks.ts";

// ---- R1: the strong player lays a card that lifts the cards to its right before them (LN89, LN90) ----------------------

/**
 * A state the strong player met in a whole Hard run on the lane before T5 r9 (test/fixtures), as its search's sample 0,
 * and the row it laid there: a card that lifts the cards to its right laid after one it lifts. 2026-12-22: read on
 * Regular, whose foes hit as those did (content/hard.ts grew Hard's since).
 */
function saved(name: string): { readonly row: readonly string[]; readonly state: GameState } {
  const { row, state } = JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), "utf8")) as { row: string[]; state: GameState };
  return { row, state: { ...state, run: { ...state.run, difficulty: "regular" } } };
}

/** The strong player's row on a state (the forks' seat: t2 at beam 60, ore at 3), as kinds at their blocks from 0. */
function strongRow(game: Game, st: GameState): string[] {
  const s = seatsFor(game, POPULATIONS["light-room"]!).get("without-light-the-room")!.seat;
  s.bot.reset();
  const key = s.bot.decide(observe(s.botGame, st), publicModel(s.botGame, st)).key.replace(/^endTurn:/, "");
  return key.split(",").filter((p) => p !== "").map((p) => `${st.run.deck[Number(p.split("@")[0]) as CardUid]!.card.replace(/^delve_/, "")}@${p.split("@")[1]}`);
}

/** Where the first card of a kind lies in a row, by its block. */
const blockOf = (row: readonly string[], k: string): number => Number(row.find((x) => x.startsWith(`${k}@`))!.split("@")[1]);

describe("R1: the strong player lays a card that lifts the cards to its right before them (LN89, LN90)", () => {

  // The cairn road with Staircase given after fight 2, Hard, dev seed 1000003, the Great Tor: "Cairn, wall, Grain,
  // Pick". Laid before the wall, Staircase builds it a tier up, with more health.
  it("R1: where it laid a wall, then Staircase, it lays Staircase before the wall", () => {
    const { row, state } = saved("r9-grain-first");
    expect(row).toEqual(["cairn@0", "wall@1", "grain@2", "pick@3"]);
    const now = strongRow(pack, state);
    expect(blockOf(now, "grain")).toBeLessThan(blockOf(now, "wall"));
  });
});

// ---- R2: a road's scaler is paid once at the leaf ("Two Folds do not add up") ----------------------------------------

// ---- R7: a spike rings each time it fires ----------------------------------------------------------------------------

// ---- F5, F6, F8: words a first-timer read wrong ----------------------------------------------------------------------
