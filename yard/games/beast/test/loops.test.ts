// The loop finder (packages/sim/src/loops.ts) on the cage: a turn ends only on the cage's own payloads (press, or hold
// the door), never the empty one, so the probe threw "no way to end the turn" on every deck and `pnpm sim:loops` read
// nothing (A3 r1's integrator). It now ends the turn on the first end the game lists.

import { describe, expect, it } from "vitest";
import type { CaseId, Game } from "../../../packages/core/src/index.ts";
import { LOOP_PLAYS, applyOverrides, longestTurn, parseEntry, probeDefaults } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/keys.ts";

describe("the loop finder on the cage", () => {
  it("plays a turn of the starter and ends it on the cage's own end", () => {
    const o = { ...probeDefaults(game), caseId: fightId("moths") as CaseId, tries: 3 };
    const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
    const p = longestTurn(game, { cards: deck, relics: [] }, o);
    expect(p.plays).toBeGreaterThan(0);
  });

  // One rule keeps every turn of the cage finite: a played card stays out until the turn ends (`playedStaysOut`). Without it
  // four endless lines stood in 300 thin decks, and with it none in 2,100 (the count of 2026-12-23). The second half proves
  // that this test would see one.
  it("stops two Musical Chairs at two plays, and without the rule that keeps a played card out they never stop", () => {
    const plays = (g: Game) => longestTurn(g, { cards: ["beast_musical_chairs", "beast_musical_chairs"].map(parseEntry), relics: [] },
      { ...probeDefaults(g), caseId: fightId("moths") as CaseId, tries: 3 }).plays;
    expect(plays(game)).toBe(2);
    expect(plays(applyOverrides(game, { tuning: [{ path: ["playedStaysOut"], value: false }], content: [] }))).toBeGreaterThan(LOOP_PLAYS);
  });
});
