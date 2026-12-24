// The kinds of deck Harrow means to be won with: a reading forces each, so each must hold enough of the pool to draft.

import { describe, expect, test } from "vitest";
import { deckKindsOf } from "@yard/core";
import { bridgeCards, noir } from "../src/index.ts";

const kinds = deckKindsOf(noir);

describe("Harrow's kinds of deck", () => {
  test.each(kinds.map((k) => [k.name, k] as const))("%s has twenty cards or more to be offered", (_, k) => {
    expect(new Set(k.cards).size).toBe(k.cards.length);
    expect(k.cards.length).toBeGreaterThanOrEqual(20);
  });

  test("a bridge feeds two trades", () => {
    const lone = bridgeCards.filter((c) => kinds.filter((k) => k.cards.includes(c.id)).length < 2).map((c) => c.id);
    expect(lone).toEqual([]);
  });
});
