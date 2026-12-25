// O5 (mechanics/cage/foes/director.ts): only a move of hers that gets past his Block makes her next ones harder.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { act } from "../helpers/cage-fixture.ts";

describe("O5", () => {

  // Regression (2026-12-22): a wind-up said its blow as written, 21, while her count made it 25.
  it("reaches for the switch with the blow it will be, her count in it", () => {
    let s = encounterState(game, { caseId: pieceCaseId({ key: "a2_boss" }), difficulty: "regular", soured: false, deck: Array.from({ length: 10 }, () => ({ card: kindId("surprise"), upgraded: false, tier: 0 })), relics: [], flags: [], hp: 500 }, 1);
    const said: string[] = [];
    for (let turn = 1; turn <= 5; turn++) {
      const { screen } = observe(game, s);
      if (screen.view !== "encounter") throw new Error("the fight is over");
      said.push(screen.enemies[0]!.intent!.text);
      s = act(s, "endTurn:press", game).state;
    }
    expect(said).toEqual(["Security to the Lift: calls one more in", "Hold Him 9", "Stand Aside 6x2", "Reach for the Switch: winds up, and hits for 25 next turn", "Shutters Down 25"]);
  });
});
