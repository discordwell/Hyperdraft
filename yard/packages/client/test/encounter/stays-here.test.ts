// What the discard pile says of a card played once a turn: with the draw pile empty and only such cards here, a card that
// says it draws draws nothing, and nothing on the page said why (2026-12-23).

import { describe, expect, it } from "vitest";
import type { CardView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { staysHere } from "../../src/encounter/Piles.tsx";

const lying = (...cards: readonly (readonly [string, boolean])[]) => staysHere(noir.content, cards.map(([card, upgraded]) => ({ card, upgraded })) as unknown as readonly CardView[]);

describe("the discard pile's words", () => {
  it("say that a card played once a turn stays, while one lies there", () => expect(lying(["duck", false], ["case_file", true])).toMatch(/Once a turn stays here until your turn ends/));
  it("say nothing of it otherwise: the plain Case File is shuffled like any card", () => expect(lying(["duck", false], ["case_file", false], ["hangover", false])).toBeNull());
});
