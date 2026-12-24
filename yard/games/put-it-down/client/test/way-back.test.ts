// UNDO held opens the list of the way back. Regression (12-24): the game named no place, so after nine floors the list said "Now" and nothing else.

import { expect, test } from "vitest";
import { linesOf } from "../../../../packages/shell/src/session/lines.ts";
import type { Stood } from "../../../../packages/shell/src/session/stood.ts";
import { crew } from "../../players/run.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.ts";
import { stood } from "../way-back.ts";

test("the way back has a line for every floor gone through", () => {
  const run = game.rules, play = crew.near(3), way: (Stood | null)[] = [];
  let s = run.newRun({ seed: 3, difficulty: "regular" });
  while (run.ended(s) === null && s.path.length < 8) {
    way.push(stood(engine.observe(s)));
    const next = run.step(s, play(s));
    if (!("state" in next)) throw new Error("the player's own act was refused");
    s = next.state;
  }
  const said = linesOf(way, way.length - 1).map((l) => l.says);
  for (let floor = 1; floor < 8; floor++) expect(said.some((x) => x.includes(`on floor ${floor}:`)), `floor ${floor}`).toBe(true);
});
