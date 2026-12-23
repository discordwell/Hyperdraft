// Which cards of a list stand together: those the game tells nothing different of (run/CardRoom.tsx `once`). A card made
// better, one that costs less today or one that is not for sale is one by itself, or the press for it would be another's.

import { describe, expect, it } from "vitest";
import type { CardView } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import { noir } from "@yard/content-noir";
import { once } from "../../src/run/CardRoom.tsx";

describe("equal cards of a list", () => {
  it("stand once with their count, and a card that differs in anything stands by itself", () => {
    const deck = observe(noir, newRun(noir, { seed: seed(1), difficulty: "regular" })).run.deck;
    const [card] = deck as readonly [CardView];
    const twin: CardView = { ...card, uid: 900 as CardView["uid"] };
    expect(once([card, twin], (c) => c)).toEqual([[card, twin]]);
    for (const told of Object.keys(card).filter((k) => k !== "uid")) expect(once([card, { ...twin, [told]: "another" }], (c) => c), told).toHaveLength(2);
    expect(once([card, twin], (c) => c, (c) => c.uid === 900)).toHaveLength(2);
  });
});
