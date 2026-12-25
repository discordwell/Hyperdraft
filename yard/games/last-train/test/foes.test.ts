// The foes on the train (unit foes; synthesis 3.7, 3.9, 10; LN219, LN220, LN284), on the fake port. Each promise's
// example is a function of the rule it shows, so a deliberate break runs the same example on a planted copy and fails.

import { describe, expect, it } from "vitest";
import { block, hit, move, word } from "../content/foes/rows.ts";
import type { Act } from "../mechanics/types.ts";
import { playAhead } from "../mechanics/train/forecast.ts";
import { trainObserve } from "../mechanics/train/view.ts";
import { endsAsSaid } from "./helpers/ahead.ts";
import { fightWith, gameWith, seen } from "./helpers/own-cards.ts";
import { gameOfFoes } from "./helpers/own-foes.ts";
import { endTurn, play, trainIn } from "./helpers/train-fixture.ts";

// ---- a foe that becomes another ------------------------------------------------------------------------------------

describe("a foe that becomes another as it falls (the Devil, aboard)", () => {
  const strike: Act = { do: "hit", n: 40 };
  const game = gameWith(
    { headbutt: { cost: 0, played: [strike] } },
    {},
    gameOfFoes(
      {
        first_half: { name: "First Half", role: "boss", hp: 40, data: { at: "alongside", role: "devil", then: { foe: "second_half", hp: 30, strength: 6 } }, cycle: [move("Hit", "fist", [hit(5)])] },
        second_half: { name: "Second Half", role: "boss", hp: 1, data: { at: "aboard" }, cycle: [move("Hit", "fist", [hit(5)])] },
      },
      ["first_half"],
    ),
  );

  // Regression (a look at the Devil on Hard, 2026-12-23): the turn that felled him on his horse said nothing of what comes
  // after, and he came to stand on the only carriage the train had.
  it("the turn that fells it says who comes, with how much health and on which carriage; so does a card held over it", () => {
    const held = fightWith(game, { foes: "second", hand: ["headbutt"], cars: ["brace", "brace"] });
    const front = seen(game, held.s).enemies[0]!.uid as number;
    expect(playAhead(game, held.s, `play:${held.hand[0]!}:e${front}`, "")!.arrives).toMatchObject([{ key: "second_half", came: 30, on: 2 }]);
    const guns = gameWith({ rivet_gun: { coupled: [strike] } }, {}, game);
    const { s } = fightWith(guns, { foes: "second", hand: [], cars: ["brace", "rivet_gun"] });
    const { said, state } = endsAsSaid(guns, s, ":hb");
    expect(said.arrives).toMatchObject([{ key: "second_half", came: 30, on: 2 }]);
    expect(Object.keys(trainIn(state, guns).boarders)).toEqual(["2"]);
  });
});

// ---- a hook of a foe's own -------------------------------------------------------------------------------------------

describe("a foe whose hook keeps carriages for another (Her Hook)", () => {
  const [take, wait] = [move("Take", null, [word("hook:rear")]), move("Wait", null, [block(1)])];
  const game = gameWith(
    { headbutt: { cost: 0, played: [{ do: "hit", n: 40 }] } },
    {},
    gameOfFoes(
      {
        widow: { name: "Widow", role: "elite", hp: 30, data: { at: "alongside" }, cycle: [move("Hit", "fist", [hit(5)])] },
        first_hook: { name: "First Hook", role: "regular", hp: 30, data: { at: "alongside", keeps: "widow" }, cycle: [take, wait] },
        second_hook: { name: "Second Hook", role: "regular", hp: 30, data: { at: "alongside", keeps: "widow" }, cycle: [wait, take] },
      },
    ),
  );
  /** Each hook has taken a carriage, a turn apart and the back one first, and the hand holds two hits of 40. */
  const { s, cars } = fightWith(game, { foes: "second", hand: [], cars: ["steam_hammer", "coal_shovel", "rivet_gun"], draw: ["brace", "brace", "brace", "brace", "brace", "headbutt", "headbutt"] });
  const taken = endTurn(endTurn(s, "", game).state, "", game).state;
  const [widow, one, two] = seen(game, taken).enemies.map((e) => e.uid as number);
  const [butt, again] = seen(game, taken).hand.filter((h) => h.name === "Headbutt").map((h) => h.uid as number);

  // Regression (a player's run on Hard, 2026-12-23): one hook took her Brace, and both wore it on the page.
  it("is told apart from the other: each card held has its own holder", () => {
    const view = trainObserve(game, trainIn(taken, game), {}) as { readonly holders: readonly (number | null)[] };
    expect(view.holders).toEqual([one, two]);
    expect((trainObserve(game, trainIn(play(taken, butt!, one!, game).state, game), {}) as typeof view).holders).toEqual([two]);
  });
});
