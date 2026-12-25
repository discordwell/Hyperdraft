// What the page tells before the end of the turn, the text game (play:session) tells too: both read it out of core's view.
// Regression (2026-12-25, three rooms where the page was put right): the text said Rooke's question as a flat number, nothing
// of who comes in as Kid Donnelly climbs out, and "unknown" alone with Smoked Glasses on, whatever the truck was about to take.

import { expect, it } from "vitest";
import type { RelicId } from "@yard/core";
import { observe, spendAction, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { renderObservation } from "../../src/index.ts";
import { rand } from "./helpers.ts";
import { wideStart } from "./wide.ts";

/** What the text game prints at the start of the turn `turn` of a room, with nothing done before it; `relics` in place of what was dealt. */
function said(room: string, turn: number, relics?: readonly string[]): string {
  let s = wideStart(noir, rand(8), 8, room);
  s.run.hp = s.run.maxHp = 900;
  if (relics !== undefined) s.run.relics = relics as RelicId[];
  for (let t = 1; t < turn; t++) {
    const r = step(noir, s, spendAction([]));
    if (!r.ok) throw new Error("the turn does not end");
    s = r.state;
  }
  return renderObservation(observe(noir, s));
}

it("says of the turn after what your own turn may add to it, who comes in as the last of them leaves, and what is seen past Smoked Glasses", () => {
  expect(said("yes_or_no", 1)).toMatch(/next turn: intends the Question \d+, and \d+ for each different symbol after the first you spend/);
  expect(said("down_in_the_third", 3)).toMatch(/; then 1 Mugger and 1 Goon come in at the end of the enemy turn/);
  const glasses = said("both_sides_of_the_street", 3, ["smoked_glasses"]);
  expect(glasses).toMatch(/Incoming: unknown, enemy intents are hidden; 15 HP lost by your next turn, as far as you can see/);
  // The strikers may close the case among themselves before the truck comes.
  expect(glasses).not.toContain("at least 15");
});
