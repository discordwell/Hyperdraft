// A fight that is won ends, and one that is lost is over. Each found by the random trains, 22 December: the state stood still.

import { expect, it } from "vitest";
import type { Act, Rule } from "../mechanics/types.ts";
import { endsAsSaid } from "./helpers/ahead.ts";
import { fightWith, gameWith } from "./helpers/own-cards.ts";
import { scene } from "./helpers/scene.ts";
import { edit, play, read } from "./helpers/train-fixture.ts";

const won = (then: readonly Act[]): readonly Rule[] => [{ do: "on", hears: "won", then }];

// A Cinder leaves the deck as the fight is won, and was still read in the hand, or off the train.
it.each<readonly [string, readonly Act[]]>([
  ["in the hand", [{ do: "discard", what: "hand" }, { do: "draw", n: 3 }]],
  ["on the train", [{ do: "draw", n: 2, per: "wallCars" }, { do: "draw", n: 1, per: "cars" }]],
])("a fight won with a Cinder %s ends, whatever asks for it as it does", (where, then) => {
  const game = gameWith({ headbutt: { cost: 0, played: [{ do: "hit", n: 999 }] } }, { cab_lantern: won(then) });
  const { s, hand } = fightWith(game, { hand: ["headbutt", "cinder", "brace"], cars: ["brace"], draw: ["cinder"], fittings: ["cab_lantern"] });
  const stands = where === "in the hand" ? s : edit(s, (es, t) => { t.cars["2"] = hand[1]!; es.enc.piles.hand = es.enc.piles.hand.filter((h) => h.uid !== hand[1]); }, game);
  expect(play(stands, hand[0]!, read(stands, game).enc.enemies[0]!.uid as number, game).state.screen.screen).not.toBe("encounter");
});

// A Cinder burned in the hand took her last health, and the turn threw as a fitting kept her up.
it.each([["fourth_stomach", "encounter"], [null, "over"]] as const)("the last health burned away in the hand, with %s: %s", (fitting, screen) => {
  const s = scene({ hand: ["cinder"], ...(fitting === null ? {} : { fittings: [fitting] }) });
  const { state } = endsAsSaid(s.game, edit(s.s, (es) => void (es.run.hp = 1), s.game));
  expect([state.screen.screen, state.run.hp > 0]).toEqual([screen, screen === "encounter"]);
});
