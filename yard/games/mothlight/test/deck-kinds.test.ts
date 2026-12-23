import { expect, it } from "vitest";
import { deckKindsOf } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

it("names kinds of deck that hold every card you can find, each card once a kind", () => {
  const kinds = deckKindsOf(game);
  for (const k of kinds) expect(new Set(k.cards).size, k.name).toBe(k.cards.length);
  const held = new Set(kinds.flatMap((k) => k.cards));
  const found = Object.values(game.content.cards).filter((c) => c.rarity === "common" || c.rarity === "uncommon" || c.rarity === "rare");
  expect(found.filter((c) => !held.has(c.id)).map((c) => c.name)).toEqual([]);
});
