// What shows while a step that leaves a page replays (SPEC §3.4: the page of the step's first observation stays up
// until a cut; game.ts `Beat` cut). Regression (2026-12-03, VERIFY-client defect 10): a page drew from the newest
// observation, already the next page, so it went blank or showed the next page for the length of the cue that left it.

import { describe, expect, it } from "vitest";
import { newRun } from "./fixture/engine.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

describe("a step that leaves a page", () => {
  it("keeps the fight drawn through the winning blow until the cut, then draws the reward", () => {
    const { store, clock } = testStore({ speed: "normal" });
    // One Hit from the reward: the foe at 6.
    let s = newRun({ seed: 1, difficulty: "regular", variant: null });
    s = { ...s, foe: { ...s.foe!, hp: 6 }, hand: [{ uid: 1, card: "hit" }, ...s.hand.slice(1)] };
    store.loadFixture(s);
    expect(store.press("play:1")).toBeNull();
    const seen: string[] = [];
    for (let t = 0; t < 3000 && store.getSnapshot().shell.busy; t += 20) {
      const route = store.game.views.route(store.getSnapshot().model, store.getSnapshot().shell).view;
      if (seen.at(-1) !== route) seen.push(route);
      if (route === "fight") expect(tagsWith(render(store), { "data-region": "fight" }), `the fight at ${t} ms`).toHaveLength(1);
      clock.advance(20);
    }
    seen.push(store.game.views.route(store.getSnapshot().model, store.getSnapshot().shell).view);
    expect(seen[0]).toBe("fight");
    expect(seen.at(-1)).toBe("reward");
    expect(tagsWith(render(store), { "data-region": "reward" })).toHaveLength(1);
  });

});
