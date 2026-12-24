import { expect, it } from "vitest";
import { deckKindsOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

it("names kinds of deck a run can be built toward: four cards or more each, every one found on the way and none twice", () => {
  const kinds = deckKindsOf(game);
  expect(kinds.length).toBeGreaterThanOrEqual(3);
  for (const k of kinds) {
    expect(k.cards.length, k.name).toBeGreaterThanOrEqual(4);
    expect(new Set(k.cards).size, k.name).toBe(k.cards.length);
    for (const c of k.cards) expect(["common", "uncommon", "rare"], `${k.name}: ${c}`).toContain(game.content.cards[c]!.rarity);
  }
});
