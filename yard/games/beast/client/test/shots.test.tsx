// Each card's picture is a still of his own act for it (skin/shots.ts, skin/stills.ts; 2026-12-22: "14 of 15 cards only a
// sign"). What a picture looks like is looked at on the page; here, that no card is left without one, and that a page
// with no 3D keeps every sign. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/shots.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { cardPicture } from "../pictured.tsx";
import { keyOf } from "../skin/acts.ts";
import { SHOTS, shotOf } from "../skin/shots.ts";
import { shots } from "../skin/stills.ts";

const CARDS = Object.keys(game.content.cards);

describe("the cards' pictures", () => {
  it("has a picture planned for every card of the pack, and for nothing else", () => {
    expect(Object.keys(SHOTS).sort()).toEqual(CARDS.map(keyOf).sort());
  });

  it("puts the cage in every card for the cage, one thing or three in every scare, and on the crowd's stage only the one he stares down", () => {
    for (const card of Object.keys(SHOTS)) {
      const { kind, cage, things } = shotOf(card);
      if (kind === "bars" || kind === "calm") expect(cage, card).not.toBeNull();
      if (kind === "scare" || kind === "dread") expect([1, 3], card).toContain(things.length);
      if (kind === "crowd") expect(things.length, card).toBe(card === "dont_flinch" ? 1 : 0);
    }
  });

  it("leaves a card its sign where the page draws no 3D", () => {
    for (const card of CARDS) expect(cardPicture(card), card).toBeNull();
    expect(shots.of("surprise")).toBe("none");
  });
});
