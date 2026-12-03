// The cheap run scorer against what P4's lookahead found (balance-bots notes,
// 2026-12-03): the first RUN_WEIGHTS followed a lead on nearly every board day
// and lost the act's four off-duty days (rule 109), while P4, which rests,
// studies and visits the Fence, won 100 of 100 paired runs to T2's 86. The
// fitted weights must keep going off duty.

import { describe, expect, it } from "vitest";
import { newRun, observe, seed, step } from "@yard/core";
import type { GameState } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { RunWeights } from "../src/index.ts";
import { BOT_DEFAULTS, RUN_WEIGHTS, SearchBot, publicModel, seedsOf } from "../src/index.ts";

/** Off-duty days greedy (which uses the run scorer outside fights) takes per run. */
function offDutyPerRun(run: RunWeights, runs: number): number {
  const bot = new SearchBot(noir, { ...BOT_DEFAULTS, run }, true);
  let taken = 0;
  for (const s of seedsOf("dev", runs, 5000)) {
    let state: GameState = newRun(noir, { seed: seed(s), difficulty: "regular" });
    bot.reset();
    for (let i = 0; i < 20_000 && state.screen.screen !== "over"; i++) {
      const obs = observe(noir, state);
      const d = bot.decide(obs, publicModel(noir, state));
      const action = obs.legal.find((l) => l.key === d.key)!.action;
      if (action.t === "offDuty") taken++;
      const r = step(noir, state, action, { events: false });
      if (!r.ok) throw new Error("rejected");
      state = r.state;
    }
  }
  return taken / runs;
}

describe("the run scorer", () => {
  it("goes off duty on most of the act's off-duty days", () => {
    expect(offDutyPerRun(RUN_WEIGHTS, 8)).toBeGreaterThanOrEqual(2.5);
  }, 60_000);
});
