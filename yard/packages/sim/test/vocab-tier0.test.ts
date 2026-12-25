// The engine's promises on random fights (src/invariants.ts checkedStep, every check on every step: what is offered is taken,
// no card is lost, what the page is told adds up to what it shows, a state survives being saved, health stays in bounds,
// what was foretold landed, and there is always something to do), in decks that draw on every word a card can have.

import { expect, it } from "vitest";
import { encounterState, playEncounter, rand, randomEncounterSetup } from "../src/index.ts";
import { vocabGame } from "../../content-noir/test/verify/vocab-content.ts";

// 2026-12-03. A fight cut off at 600 actions is no failure: these foes are mostly harmless.
it("random fights break none of the engine's promises", () => {
  const won = Array.from({ length: 150 }, (_, i) => {
    const r = rand(7_000_003 + i);
    return playEncounter(vocabGame, encounterState(vocabGame, randomEncounterSetup(vocabGame, r), 7_000_003 + i), r, { cap: 600, deep: true }).outcome === "victory";
  });
  expect(won).toContain(true);
}, 60_000);
