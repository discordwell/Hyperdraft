// O-5 (mechanics/cage/foes/director.ts): only a move of hers that gets past his Block makes her next ones harder.

import { describe, expect, it } from "vitest";
import { observe } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import { pieceCaseId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { kindId } from "../../mechanics/cage/cards.ts";
import { act } from "../helpers/cage-fixture.ts";
import type { Entry } from "../helpers/cage-fixture.ts";
import type { FoeFight } from "../helpers/foe-fight.ts";
import { asShown, foeFight, moveOf, playIn } from "../helpers/foe-fight.ts";

/** O-5 on the move named, his hand and pile so many Ducks (5 Block each). */
const facing = (move: string, hand: readonly Entry[] = []): FoeFight => foeFight([{ key: "director", move }], hand);
const signs = (t: ReturnType<typeof asShown>) => t.signs.map((s) => [s.kind, s.n]);

describe("O-5", () => {
  it("hits 2 harder after a move that got past his Block, and it is drawn before he ends the turn", () => {
    const turn = asShown(facing("Hold Him"));
    expect([turn.lost, signs(turn), moveOf(turn.after, 0)]).toEqual([9, [["harder", 2]], "Hold Him 11"]);
  });

  it("hits no harder after a move he blocked whole, or one a prize took", () => {
    const f = facing("Hold Him", ["duck", "duck"]);
    const blocked = asShown(playIn(playIn(f, 0), 1));
    expect([blocked.lost, signs(blocked), moveOf(blocked.after, 0)]).toEqual([0, [], "Hold Him 9"]);
    const paid = asShown(playIn(facing("Hold Him", ["prize"]), 0, 0));
    expect([paid.lost, signs(paid)]).toEqual([0, []]);
  });

  it("counts a move that hits twice once, though both hits land", () => {
    const turn = asShown(facing("Stand Aside"));
    expect([turn.lost, signs(turn), moveOf(turn.after, 0)]).toEqual([8, [["harder", 2]], "Hold Him 11"]);
  });

  it("brings the shutters down on her own man too, who makes no move that turn", () => {
    const turn = asShown(foeFight([{ key: "director", move: "Shutters Down" }, "security"]));
    expect([turn.lost, moveOf(turn.after, 1)]).toEqual([21, "Bolt Cutters 10"]);
    expect(asShown(foeFight([{ key: "director", move: "Hold Him" }, "security"])).lost).toBe(16);
  });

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
