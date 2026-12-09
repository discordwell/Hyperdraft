// X4b (yard/notes/harness-X4-check.md, finding 3): the wiki's card page reads a module's words for a card it fires
// (core Mechanic.cardText), as every screen does, and its text check reads those words as the card's effect.

import { describe, expect, it } from "vitest";
import type { CardId } from "@yard/core";
import { cairn, fixture } from "../../sim/test/contract/fixture.ts";
import type { GameArt } from "../src/art.ts";
import { cardFacts } from "../src/model.ts";

const art = { card: () => "" } as unknown as GameArt;

describe("the wiki's card page of a card a module words", () => {
  it("prints the module's words, at tier 0 and as upgraded at tier 1", () => {
    const def = fixture.content.cards["scaffold_strike" as CardId]!;
    const facts = cardFacts(fixture, art, [], def);
    expect([facts.text, facts.upgraded]).toEqual([cairn.cardText!(fixture, def, 0), cairn.cardText!(fixture, def, 1)]);
  });
});
