// Regression (12-24, filmed): in the last moment before the page turned, the two on the map were back on the floor they had come from.

import { expect, test } from "vitest";
import { game } from "../../content/index.ts";
import { crew } from "../../players/run.ts";
import { engine } from "../engine.ts";

test("where they have climbed to they stand, whatever waits there, until the map is asked again", () => {
  const run = game.rules, play = crew.near(3), met = new Set<string>();
  let s = run.newRun({ seed: 3, difficulty: "regular" }), climbed = 0;
  while (run.ended(s) === null && s.path.length < 9) {
    const act = play(s), r = engine.step(s, act as never);
    if (!r.ok || !("state" in r)) throw new Error("the player's own act was refused");
    const view = (r.log as readonly Parameters<typeof engine.fold>[1][]).reduce(engine.fold, engine.present(s)), on = r.state.place.at === "chart" && r.state.asks.length === 0;
    if (r.action.do === "go") {
      climbed++;
      met.add(on ? "nothing" : r.state.place.at === "fight" ? "a fight" : "a page");
      if (!on) expect(view.climbs, act).toBe(r.action.stop);
    }
    if (on) expect(view.climbs, act).toBeUndefined();
    s = r.state;
  }
  expect(climbed).toBeGreaterThan(5);
  expect([...met]).toEqual(expect.arrayContaining(["a fight", "a page"]));
});
