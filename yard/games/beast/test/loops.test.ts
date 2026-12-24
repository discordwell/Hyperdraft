// The search for turns without end (packages/sim/src/loops.ts) on the cage: a turn ends only on the cage's own payloads
// (press, or hold the door), never the empty one, so the search ends its turns by what the game lists.

import { describe, expect, it } from "vitest";
import type { CaseId, Game } from "../../../packages/core/src/index.ts";
import { LoopFinder, applyOverrides } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/keys.ts";

const finderOf = (g: Game) => new LoopFinder(g, fightId("moths") as CaseId);

describe("a turn without end on the cage", () => {
  it("ends the turn on the cage's own end, to read what it came to", () => {
    const finder = finderOf(game);
    const shows = finder.numbers(finder.begin(game.content.starterDeck, 1)!);
    expect(shows).toHaveProperty(["damage to you once it ends"]);
  });

  // One rule keeps every turn of the cage finite: a played card stays out until the turn ends (`playedStaysOut`). Without it
  // four endless lines stood in 300 thin decks, and with it none in 2,100 (the count of 2026-12-23). The second half proves
  // that this test would see one.
  it("stops two Nowhere to Hide, and without the rule that keeps a played card out they never stop", () => {
    const chairs = ["beast_musical_chairs", "beast_musical_chairs"];
    expect(finderOf(game).endless(chairs)).toBeNull();
    const free = finderOf(applyOverrides(game, { tuning: [{ path: ["playedStaysOut"], value: false }], content: [] }));
    expect(free.shrink(free.endless(chairs)!)!.pieces).toEqual(chairs);
  });
});
