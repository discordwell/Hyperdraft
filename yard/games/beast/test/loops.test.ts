// The loop finder (packages/sim/src/loops.ts) on the cage: a turn ends only on the cage's own payloads (press, or hold
// the door), never the empty one, so the probe threw "no way to end the turn" on every deck and `pnpm sim:loops` read
// nothing (A3 r1's integrator). It now ends the turn on the first end the game lists.

import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../packages/core/src/index.ts";
import { longestTurn, probeDefaults } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/keys.ts";

describe("the loop finder on the cage", () => {
  it("plays a turn of the starter and ends it on the cage's own end", () => {
    const o = { ...probeDefaults(game), caseId: fightId("moths") as CaseId, tries: 3 };
    const deck = game.content.starterDeck.map((card) => ({ card, upgraded: false }));
    const p = longestTurn(game, { cards: deck, relics: [] }, o);
    expect(p.plays).toBeGreaterThan(0);
  });
});
