// What a card held over somebody says is what letting it go does, and UNDO leads back to the same promises (held.ts), in the
// fights of the hunt's (hunt.ts) where one was once broken: a card that stops a man before it hits him said no hit, and one
// that draws said how the turn would end by the two ways it had tried. A hunt that finds another adds its seed here.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { gameForRun, observe } from "@yard/core";
import { wideStates } from "../../../protocol/test/truth/wide.ts";
import { checkHeld, checkUndo, sessionAt } from "./held.ts";

const FOUND = [90000000, 90000007, 90000022, 90000044];

describe("a card held over the room", () => {
  it("says what letting it go does, and taken back leaves every promise as it was", () => {
    const bad: string[] = [];
    let [held, undone] = [0, 0];
    for (const { state, seed, r } of wideStates(FOUND)) {
      const game = gameForRun(noir, state.run);
      const session = sessionAt(noir, state);
      const plays = observe(game, state).legal.filter((l) => l.action.t === "play");
      for (const l of plays) {
        bad.push(...checkHeld(session, game, state, l).bad.map((b) => `seed ${seed}: ${b}`));
        held++;
      }
      if (plays.length === 0) continue;
      const back = checkUndo(noir, state, plays[r.below(plays.length)]!);
      if (back.undone) undone++;
      bad.push(...back.bad.map((b) => `seed ${seed}: ${b}`));
    }
    expect(held).toBeGreaterThan(100);
    expect(undone).toBeGreaterThan(5);
    expect(bad.slice(0, 20)).toEqual([]);
  }, 60_000);
});
