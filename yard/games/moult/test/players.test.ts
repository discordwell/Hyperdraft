// The players that measure the game (players/): what they must not do, or every number they give is wrong.

import { expect, it } from "vitest";
import { actionKey, observe } from "../../../packages/core/src/index.ts";
import { PILOTS } from "../players/run.ts";
import { costs, does, enc, fight, game, go, inFight } from "./helpers/fight.ts";

// 23 December 2026: a life with little hope was worth less to them than death, so they ended turns in which three Plates would have saved them.
// Of eleven deaths in one room five were such.
it("whoever knows the game does not die with the Plates in the hand that stop the blow", () => {
  const start = fight("a3_seam", "plate plate plate plate plate", { energy: 3 }), least = costs(go(start, "plate plate plate"));
  expect(costs(start)).toBeGreaterThan(least + 1);
  let s = start;
  s.run.hp = least + 1;
  for (const pilot = PILOTS["knows"]!(); inFight(s) && enc(s).turn === 1; ) { const move = pilot.fight(game, s, observe(game, s), () => 0), key = typeof move === "string" ? move : actionKey(move); s = does(s, (l) => l.key === key); }
  expect([inFight(s), s.run.hp]).toEqual([true, 1]);
});
