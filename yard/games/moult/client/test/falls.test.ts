// The page stands through a boss's fall, from the blow to its relics. It went blank as the Dor fell: the ball asked for the place of a foe
// that was gone (2026-12-24).

import { expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { encounterOf } from "../table.tsx";
import { ROOMS, begin, clock, draw, encOf, fight, keyOf, open } from "./page.tsx";

it.each(ROOMS.filter((room) => game.content.cases[room as never]!.tier === "boss" && !room.startsWith("a3")))("%s", (room) => {
  const state = fight(room, { cards: "cut cut cut cut cut cut cut cut cut cut", hp: 9000 });
  for (const e of encOf(state).enemies) Object.assign(e, { hp: 1, block: 0 });
  const store = open(state), stand = () => encounterOf(store.getSnapshot().obs)?.enemies.length ?? 0;
  let fell = 0;
  for (let i = 0; i < 40 && stand() > 0; i++) {
    const before = stand();
    begin(store, keyOf(store, "play") === undefined ? "endTurn" : "play");
    for (let ms = 0; ms < 5000; ms += 250) {
      clock.advance(250);
      if (stand() < before) expect(draw(store)).toContain("<");
    }
    if (stand() < before) fell++;
  }
  expect([fell > 0, stand()]).toEqual([true, 0]);
});
