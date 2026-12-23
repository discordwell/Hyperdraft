// An upgrade may show symbols of its own (core CardFace.symbols). What reads a deck reads what each card in it shows, so
// an upgraded card counts by its upgraded face (2026-12-22: the deck's shares read the plain card's).
import { describe, expect, it } from "vitest";
import type { CardId, Game } from "@yard/core";
import { noir } from "@yard/content-noir";
import { printedShares } from "../src/policy.ts";

const lens = Object.entries(noir.content.cards).flatMap(([id, c]) => (c.type !== "junk" && c.symbols.join() === "lens" && c.upgraded.symbols === undefined ? [{ id, card: c }] : []));
const { id, card } = lens[0]!;
/** The game with that one card's upgrade showing a boot where the plain card shows a lens. */
const game = { ...noir, content: { ...noir.content, cards: { ...noir.content.cards, [id as CardId]: { ...card, upgraded: { ...card.upgraded, symbols: ["boot"] } } } } } as Game;

describe("an upgrade's own symbols", () => {
  it("count in a deck's shares when the card is upgraded, and the plain card's when it is not", () => {
    expect(printedShares(game, [[id, false]])).toMatchObject({ lens: 1, boot: 0 });
    expect(printedShares(game, [[id, true]])).toMatchObject({ lens: 0, boot: 1 });
  });
});
