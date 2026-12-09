// The text game names an elite's take and shows a card's rarity where it is offered (the maintainer's late notes,
// 2026-12-07, teeth-check item 3: "The text game shows the take as a bare 'Choose a card:' and no card's rarity
// anywhere"; the model players read it).

import { describe, expect, it } from "vitest";
import type { CardFaceView, Observation } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { renderObservation } from "../src/index.ts";

const base = observe(noir, newRun(noir, { seed: seed(3), difficulty: "regular" }));
const face = (card: string, rarity: CardFaceView["rarity"]): CardFaceView => ({ card: card as CardFaceView["card"], name: card, type: "skill", rarity, cost: 1, symbols: [], upgraded: false, tier: 0, tierMark: { word: null, plus: 0 }, text: "Draw 1 card.", upgrade: null });
const reward = (take: string | null): Observation => ({ ...base, legal: [], screen: { view: "reward", choice: { choice: "card", options: [face("Bad Temper", "uncommon"), face("Airtight Case", "rare"), face("Jab", "starter")], take } } });

describe("the text game's take and rarity", () => {
  it("names the take by its case, and a plain card choice as before", () => {
    expect(renderObservation(reward("Big Sal's take"))).toContain("Big Sal's take: choose a card:");
    expect(renderObservation(reward(null))).toContain("Choose a card:");
    expect(renderObservation(reward(null))).not.toContain("take");
  });

  it("shows each offered card's rarity, a starter's none", () => {
    const text = renderObservation(reward(null));
    expect(text).toContain("Bad Temper (1), uncommon: Draw 1 card.");
    expect(text).toContain("Airtight Case (1), rare: Draw 1 card.");
    expect(text).toContain("Jab (1): Draw 1 card.");
  });
});
