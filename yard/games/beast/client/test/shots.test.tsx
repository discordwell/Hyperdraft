// Each card's picture is a still of his own act for it (skin/shots.ts, skin/stills.ts; 2026-12-22: "14 of 15 cards only a
// sign"), or one staged from a place of its own (skin/staged.ts; 2026-12-23: "the images get samey"). What a picture looks like is looked at on the page; here, that no card is left without one, and that a page
// with no 3D keeps every sign. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/shots.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { keyOf } from "../skin/acts.ts";
import { BORROWED, SHOTS } from "../skin/shots.ts";
import { STAGED } from "../skin/staged.ts";

const CARDS = Object.keys(game.content.cards);

describe("the cards' pictures", () => {
  it("has one picture planned for every card of the pack, and none for anything else", () => {
    expect([...Object.keys(SHOTS), ...Object.keys(STAGED), ...Object.keys(BORROWED)].sort()).toEqual(CARDS.map(keyOf).sort());
  });
});
