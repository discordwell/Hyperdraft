// content.card-words (ask delve T7-card-words-budget): every card the game can deal, at every tier, said in the words a
// card holds (targets.ts `cards.words`). It passes the cards the owner accepted (the first game's) and the scaffold's,
// and fails its plant, a card whose effect runs eight times over.

import { describe, expect, it } from "vitest";
import type { Ctx, Game } from "../checks/types.ts";
import check, { wordCount } from "../checks/content/card-words.check.ts";
import long from "../plants/content/card-words-long.plant.ts";
import { TARGETS } from "../targets.ts";
import { game as scaffold } from "../scaffold/content/index.ts";
import { noir } from "../../packages/content-noir/src/index.ts";

const STAMP = { player: "none", difficulty: "none", acts: "none", seeds: "none", mechanicsHash: "test", contentHash: "test", commit: "test", load: 0 };
const ctx: Ctx = { gameId: "stub", plan: { source: "a test", counts: {} }, root: "/nowhere", stamp: STAMP, workers: 0, plant: null };

describe("content.card-words", () => {
  it("counts the words a player reads", () => {
    expect(wordCount("Gain 4 Block. Draw 1 card.")).toBe(6);
    expect(wordCount("Deal 6 damage — twice.")).toBe(4);
  });

  it("passes the first game's cards, the ones the owner accepted, and the scaffold's", async () => {
    for (const g of [noir, scaffold] as unknown as Game[]) {
      const v = await check.run(g, ctx);
      expect(v.state, v.evidence).toBe("pass");
      expect(v.value).toBeLessThanOrEqual(TARGETS["cards.words"].value);
      expect(v.examined).toBeGreaterThan(0);
    }
  });

  it("fails a card that says too much, naming it and its count", async () => {
    const made = await long.make(scaffold as unknown as Game, ctx);
    const v = await check.run(made.game, made.ctx);
    expect(v.state).toBe("fail");
    expect(v.faults!.map((f) => f.code)).toEqual(["content.card-words"]);
    expect(v.faults![0]!.message).toMatch(new RegExp(`^Scaffold \\w+ says itself in \\d+ words at tier 0 \\(2 of its tiers over\\), over the ${TARGETS["cards.words"].value} a card holds$`));
  });
});
