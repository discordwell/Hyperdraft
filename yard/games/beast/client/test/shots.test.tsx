// Each card's picture is a still of his own act for it (skin/shots.ts, skin/stills.ts; 2026-12-22: "14 of 15 cards only a
// sign"), or one staged from a place of its own (skin/staged.ts; 2026-12-23: "the images get samey"). What a picture looks like is looked at on the page; here, that no card is left without one, and that a page
// with no 3D keeps every sign. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/shots.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { ART_STEPS, GLYPH_WINDOW, NARROW_UNDER, windowHeight } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { bareFrom, cardPicture } from "../pictured.tsx";
import { keyOf } from "../skin/acts.ts";
import { SHOTS, shotOf } from "../skin/shots.ts";
import { STAGED } from "../skin/staged.ts";
import { shots } from "../skin/stills.ts";

const CARDS = Object.keys(game.content.cards);

describe("the cards' pictures", () => {
  it("has one picture planned for every card of the pack, and none for anything else", () => {
    expect([...Object.keys(SHOTS), ...Object.keys(STAGED)].sort()).toEqual(CARDS.map(keyOf).sort());
  });

  // Most windows show the middle two thirds of a picture's width, and a page may ask where to look (stills.ts `face`).
  it("has what a staged picture is about in the part that every window shows, and no two taken from one place", () => {
    for (const [card, { middle: [across, down] }] of Object.entries(STAGED)) {
      expect(Math.abs(across - 0.5), card).toBeLessThan(1 / 3);
      expect(Math.abs(down - 0.5), card).toBeLessThan(1 / 3);
    }
    const eyes = Object.values(STAGED).map(({ eye }) => JSON.stringify(eye));
    expect(new Set(eyes).size).toBe(eyes.length);
  });

  it("in his own acts puts the cage in every card for the cage, one thing or three in every scare, and on the crowd's stage only the one he stares down", () => {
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

  // Regression (2026-12-22): at 1280 by 720 sixteen cards of many words showed a strip of him 13 px high.
  it("shows no picture in a window lower than a sign's own least, and one in every higher window", () => {
    // The hand's card at 1280 wide, a reward's, and the phone's shop's, at every step the shell takes a window down by.
    for (const [w, h] of [[120, 170], [230, 320], [75, 210]] as const) {
      const pad = w < NARROW_UNDER ? 5 : 7, from = Number(bareFrom(w, h).replace("--bare-", ""));
      expect([w, ART_STEPS.map((_, k) => windowHeight(w - 2 * pad, h, pad, k) >= GLYPH_WINDOW)]).toEqual([w, ART_STEPS.map((_, k) => k < from)]);
    }
  });
});
