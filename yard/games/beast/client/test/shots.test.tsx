// Each card's picture is a still of his own act for it (skin/shots.ts, skin/stills.ts; 2026-12-22: "14 of 15 cards only a
// sign"), or one staged from a place of its own (skin/staged.ts; 2026-12-23: "the images get samey"). What a picture looks like is looked at on the page; here, that no card is left without one, and that a page
// with no 3D keeps every sign. Run from yard/:
//   node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/shots.test.tsx

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { ART_STEPS, GLYPH_WINDOW, NARROW_UNDER, windowHeight } from "../../../../packages/shell/src/ui/card/Card.tsx";
import { CSS, bareFrom, cardPicture } from "../pictured.tsx";
import { keyOf } from "../skin/acts.ts";
import { faceAcross, liesIn, pictureOf } from "../skin/pictures.ts";
import { ACROSS, BORROWED, BY_FOOT, BY_TOP, SHOTS, shotOf } from "../skin/shots.ts";
import { STAGED } from "../skin/staged.ts";
import { shots } from "../skin/stills.ts";

const CARDS = Object.keys(game.content.cards);

describe("the cards' pictures", () => {
  it("has one picture planned for every card of the pack, and none for anything else", () => {
    expect([...Object.keys(SHOTS), ...Object.keys(STAGED), ...Object.keys(BORROWED)].sort()).toEqual(CARDS.map(keyOf).sort());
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

  it("in his own acts has one thing or three jump out of its skin in every scare", () => {
    for (const card of Object.keys(SHOTS)) {
      const { kind, things } = shotOf(card);
      if (kind === "scare") expect([1, 3], card).toContain(things.length);
    }
  });

  // Regression (a phone's hand, 2026-12-23): its windows are lower than the pictures, and Duck's face was under his marks.
  it("shows the end of a picture where its one thing stands, in a window that is too low for all of it", () => {
    // The style as it is written, since no page stands here: the last rule that names the card's picture, else the one for all.
    const at = (card: string): string | undefined => {
      const rules = CSS.split("}").filter((rule) => rule.includes("object-position"));
      const own = rules.filter((rule) => rule.includes(`img[data-art="${pictureOf(card)}"]`)).at(-1);
      return /object-position: ([^;]+);/.exec(own ?? rules[0]!)?.[1];
    };
    const three = ["beast_duck", "beast_surprise", "beast_selfie"];
    expect(three.map(at)).toEqual(["50% 100%", "50% 0%", "50% 38%"]);
    // A tab of the phone's hand, which places its picture itself.
    expect(three.map((card) => liesIn(pictureOf(card), 132, 47))).toEqual(["50% 100%", "50% 0%", "50% 38%"]);
    const placed = [...BY_TOP, ...BY_FOOT];
    expect(placed.filter((card) => !CARDS.map(keyOf).includes(card))).toEqual([]);
    expect(new Set(placed).size).toBe(placed.length);
  });

  // Regression (a desk's hand of ten, 2026-12-23): Found You! showed the edge of his teeth, and Duck half his grin.
  it("shows the thing itself in a window that is too narrow for the picture, where it does not stand in the middle", () => {
    // A covered card of ten: 110 px in sight of a window 164 by 174.
    const seenAt = (card: string): number => faceAcross(pictureOf(card)) * 348 + (parseFloat(liesIn(pictureOf(card), 164, 174, 110)) / 100) * (164 - 348);
    for (const card of ["beast_duck", "beast_found_you", "beast_dont_flinch"]) expect(seenAt(card), card).toBeCloseTo(55, 0);
    expect(faceAcross(pictureOf("beast_found_you"))).toBeLessThan(0.42);
    expect(Object.keys(ACROSS).filter((card) => !CARDS.map(keyOf).includes(card))).toEqual([]);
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
