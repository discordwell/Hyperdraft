// 5.99, the owner, 2026-12-22: "a divine golden hand reaches out and gives you a high five", with coin, for the longest line of the run.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { STARTER, fight } from "../content/keys.ts";
import { lineTuning } from "../mechanics/line/tuning.ts";
import { edit, endTurn, fightOf, flat, lineIn, mechEvents, nextFight } from "./helpers/fight.ts";
import { lineFor, standing, tricksFor, viewOf } from "./helpers/spots.ts";
import { wonHere } from "./helpers/stops.ts";

it("a golden hand comes for the longest line of the run, of five tricks at the least, with coin, and for no other; LAND says so", () => {
  const { tricks, coin } = lineTuning(game).hand, PLAIN = "a1-new-boots";
  let s: GameState = fightOf(game, fight(PLAIN), STARTER);
  const lands = (n: number): readonly [hand: boolean, coin: number, said: boolean] => {
    const at = edit(game, n === 0 ? lineFor(s, 9) : tricksFor(s, Array.from({ length: n }, () => [3, "grind"] as const)), (es) => es.enc.enemies.forEach((e) => void Object.assign(e, { hp: 9000 })));
    const said = viewOf(at).lands[0]!.words.includes("A new best line"), after = endTurn(game, edit(game, at, (es) => void (lineIn(game, es.state).grip = 9, es.run.hp = 60)), `land:${standing(at)[0]!.uid}`);
    s = after.state;
    return [mechEvents(after.events).some((e) => e.ev === "hand"), flat(after.events as never).reduce((sum, e) => sum + (e.e === "gold" && e.delta > 0 ? e.delta : 0), 0), said];
  };
  const none = [false, 0, false], hand = [true, coin, true];
  expect([lands(tricks - 1), lands(tricks), lands(tricks), lands(tricks + 1)]).toEqual([none, hand, none, hand]);
  s = nextFight(game, wonHere(s), fight(PLAIN));
  expect([lands(tricks + 1), lands(tricks + 2)]).toEqual([none, hand]);
});
