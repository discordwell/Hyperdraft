// The cards' pictures: the paintings in pictures/card/, and the emblem of a card nobody has painted yet.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { GONE } from "../../content/cards.ts";
import { art } from "../art.tsx";
import { emblem } from "../emblem.ts";

const cards = Object.values(game.content.cards);
const painted = Object.keys(import.meta.glob("../pictures/card/*.webp", { query: "?url" })).map((path) => path.slice(path.lastIndexOf("/") + 1, -5));

describe("the cards' pictures", () => {
  it("has a painting only of a card there is", () => {
    for (const key of painted) expect(game.content.cards, key).toHaveProperty(`moth_${key}`);
  });

  it("shows a card's painting, and no two cards the same one", () => {
    const shown = new Map(cards.filter((c) => !GONE.includes(c.id)).map((c) => [c.id as string, art.picture(`card/${c.id}`)] as const));
    for (const key of painted) expect(shown.get(`moth_${key}`), key).toMatch(/\.webp/);
    expect(new Set(shown.values()).size).toBe(shown.size);
  });

  // A run saved before those cards went may still hold one.
  it("shows a painting for a card that only a saved run holds", () => {
    for (const id of GONE) expect(art.picture(`card/${id}`), id).toMatch(/\.webp/);
  });

  it("draws an emblem for any card, with no number missing", () => {
    for (const card of cards) expect(emblem(card), card.id).not.toMatch(/NaN|undefined|Infinity/);
  });
});
