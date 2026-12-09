// Rule 105: a lead that reads a set flag says so on the board in words, never
// as the flag's id (review R13).

import { describe, expect, it } from "vitest";
import type { BoardView, FlagId, GameState, LeadId } from "@yard/core";
import { SCHEMA, contentHash, initialRun, observe, seed } from "@yard/core";
import { renderObservation } from "../../src/index.ts";
import { noir } from "./helpers.ts";

const MIDPOINT = "a1_midpoint_the_jungle_under_the_viaduct" as LeadId;
const FIRE = "fire_unanswered" as FlagId;

function board(flags: FlagId[]): GameState {
  const run = initialRun(noir, { seed: seed(1), difficulty: "regular", forced: {}, hp: 70, gold: 99, relics: [], flags });
  run.leads = [{ lead: MIDPOINT, lastDay: 11, soured: false }];
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
}

describe("rule 105 on the board", () => {
  it("the midpoint lead with fire_unanswered set adds the flag's sentence, not its id", () => {
    // The first game's leads carry no text of their own (BUILD-WORDS W5): the flag's sentence is the board's whole line.
    const off = (observe(noir, board([])).screen as BoardView).leads[0]!.text;
    const on = (observe(noir, board([FIRE])).screen as BoardView).leads[0]!.text;
    expect(off).toBe("");
    expect(on).toBe("Nobody answered the fire on Tar Street.");
    expect(renderObservation(observe(noir, board([FIRE])))).not.toContain("fire_unanswered");
  });
});
