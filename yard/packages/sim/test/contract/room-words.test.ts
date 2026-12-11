// The room's line in a game whose foes are not killed (HR check, 2026-12-10): with the last of them in, the text game
// said "beat the 1 standing to win the fight" on the third game's shape too, where a thing is caged and nothing is beaten
// down (LN12 (3)). A game says what the player does to them (`Words.beat`); the first two games say nothing and keep
// "beat".

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { caseId, observe } from "@yard/core";
import { renderObservation } from "@yard/protocol";
import { encounterState } from "../../src/index.ts";
import { herdGame } from "./herd.ts";

function lastIn(game: Game): string[] {
  const s: GameState = encounterState(game, { caseId: caseId("scaffold_first"), difficulty: "regular", soured: false, deck: Array.from({ length: 10 }, () => ({ card: "scaffold_strike" as never, upgraded: false })), relics: [], flags: [], hp: 60 }, 7);
  return renderObservation(observe(game, s)).split("\n").filter((l) => /standing to/.test(l));
}

describe("the room's line", () => {
  it("says the game's own word for what the player does to the last standing", () => {
    expect(lastIn(herdGame)).toEqual(["The last of them are in: beat the 1 standing to win the fight."]);
    const roped = { ...herdGame, words: { ...herdGame.words, beat: "rope in" } } as Game;
    expect(lastIn(roped)).toEqual(["The last of them are in: rope in the 1 standing to win the fight."]);
  });
});
