// Tier 0 over the vocabulary of bible part 4 section 10: random encounters
// whose decks, relics and cases draw on the content that isolates each
// addition (content-noir/test/verify/vocab-content.ts), with every check of
// checkedStep on every step: legal and accepted, no card lost, events fold to
// the new view, JSON round trip, HP in bounds, Incoming against what landed,
// and a legal action in every live state.
//
// That content's enemies are mostly harmless posts in front of a 40-symbol
// step, so random play can outlast the action cap; a capped encounter is not
// a failure here. A trigger loop never returns from `step`, so it fails by
// hanging the test rather than by a count.

import { describe, expect, it } from "vitest";
import { encounterState, playEncounter, rand, randomEncounterSetup } from "../src/index.ts";
import { vocabGame } from "../../content-noir/test/verify/vocab-content.ts";

const ENCOUNTERS = Number(process.env["YARD_RUNS"] ?? 400);

describe("Tier 0 with the section 10 vocabulary", () => {
  it(`${ENCOUNTERS} random encounters break no invariant`, () => {
    const outcomes = { victory: 0, loss: 0, capped: 0 };
    for (let i = 0; i < ENCOUNTERS; i++) {
      const r = rand(7_000_003 + i);
      const setup = randomEncounterSetup(vocabGame, r);
      outcomes[playEncounter(vocabGame, encounterState(vocabGame, setup, 7_000_003 + i), r, { cap: 600, deep: true }).outcome]++;
    }
    expect(outcomes.victory + outcomes.loss + outcomes.capped).toBe(ENCOUNTERS);
    expect(outcomes.victory).toBeGreaterThan(0);
    // About 2 s on an idle machine; the shared machine runs it at several times that (2026-12-03, load 90 on 16 cores).
  }, Math.max(60_000, ENCOUNTERS * 500));
});
