// The loop probe on a game whose cards are laid in the turn's end (ask delve A1-loops-blind): the second game lays
// every card in its Work, so a probe that plays cards and ends the turn on the empty payload laid nothing and read 0
// plays a turn by construction. It now lays the largest payload the defining module grows and counts what it fires.
// Held on the X4 fixture, whose cairn stacks up to three cards from the hand as the turn ends.

import { describe, expect, it } from "vitest";
import type { CaseId } from "@yard/core";
import { LOOP_PLAYS, longestTurn, probeDefaults } from "../src/index.ts";
import { fixture } from "./contract/fixture.ts";

describe("the loop probe on a laid turn", () => {
  it("lays the stack and counts its fires: the cairn's turn fires up to three, no loop", () => {
    const o = { ...probeDefaults(fixture), caseId: "scaffold_first" as CaseId };
    const deck = fixture.content.starterDeck.map((card) => ({ card, upgraded: false }));
    const p = longestTurn(fixture, { cards: deck, relics: [] }, o);
    expect(p.plays).toBeGreaterThan(0);
    expect(p.plays).toBeLessThanOrEqual(3);
    expect(p.plays).toBeLessThanOrEqual(LOOP_PLAYS);
  });
});
