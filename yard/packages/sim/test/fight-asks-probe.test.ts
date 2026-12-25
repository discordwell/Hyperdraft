// The answer probe's deck (src/fight-asks.ts `playBoard` with `deck`) on a boss's board whose day ended on a step that
// changes the run's deck. T5 r3: the scaffold's player studied on its last day, so the step into its boss was an upgrade
// of a card of the run's own deck; on the probe's deck it was rejected (harness fights.test.ts, "the follow into
// scaffold_last was rejected"), and on a deck that held that uid it would have upgraded the probe's card.

import { describe, expect, it } from "vitest";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import { harvestBoards, makeBot, playBoard, seedsOf } from "../src/index.ts";

describe("the answer probe on a boss's board ended by a Study", () => {
  // Stays: the scaffold: the boss was tried on another deck than the one named, 16 December 2026.
  it("opens the boss's fight on the probe's cards alone, at their own tiers", () => {
    const bot = makeBot(scaffold, { bot: "greedy" });
    const boards = harvestBoards(scaffold, bot, seedsOf("dev", 2, 0), "hard", ["boss"]);
    const b = boards.find((x) => x.follow?.t === "upgrade");
    expect(b, "a boss's day the player ended with a Study's upgrade").toBeDefined();
    expect(b!.board!.screen).toEqual({ screen: "study", left: 1 });
    // On the probe's empty deck, and on one card whose uid is the one the run's upgrade named.
    const named = b!.follow!.t === "upgrade" ? b!.follow!.card : 0;
    const one = { card: "scaffold_heavy", tier: 0 };
    const deck = Array.from({ length: named }, () => one);
    const empty = playBoard(scaffold, b!, 0, bot, { difficulty: "hard", stopAfter: 1, deck: [] });
    expect(empty?.case).toBe(b!.caseId);
    expect(empty?.hand).toEqual([]);
    const held = playBoard(scaffold, b!, 0, bot, { difficulty: "hard", stopAfter: 1, deck });
    expect(held?.case).toBe(b!.caseId);
    expect(held!.hand.length).toBeGreaterThan(0);
    expect(held!.hand.every((c) => c.card === one.card && c.tier === 0)).toBe(true);
  });
});
