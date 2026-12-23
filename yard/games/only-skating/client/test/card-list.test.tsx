// The lists of her deck (card-list.tsx): at a fix, at the cart, in the deck's drawer. The owner's look, 2026-12-23: the
// more cards she had the smaller they stood, their words cut to "+5…", and four of one card stood as four.
import { describe, expect, it } from "vitest";
import type { Listed } from "../card-list.tsx";
import { pilesOf } from "../card-list.tsx";
import { halved } from "../hand-slim.tsx";
import { SOFT_HYPHEN } from "../../../../packages/shell/src/ui/card/name.ts";
import type { CardFaceView } from "../../../../packages/core/src/index.ts";
import { faceOf } from "../table.tsx";
import { shopCard } from "../views.tsx";

const card = (id: string, uid: number, tier = 0): Listed => ({ uid, face: faceOf({ card: id, name: id, type: "attack", rarity: "common", cost: 1, symbols: [], upgraded: tier > 0, tier, tierMark: { word: null, plus: tier }, text: `The words of ${id}.` } as unknown as CardFaceView, uid) });

describe("a list of cards", () => {
  it("shows cards alike once, each with every one it stands for, and a fixed one apart from the others of its name", () => {
    const piles = pilesOf([card("ollie", 1), card("brace", 2), card("ollie", 3), card("ollie", 4, 1), card("ollie", 5)]);
    expect(piles.map((p) => p.map((c) => c.uid))).toEqual([[1, 3, 5], [2], [4]]);
  });

  it("keeps cards alike apart where a fix makes different ones of them", () => {
    const [a, b] = [card("ollie", 1), card("ollie", 2)];
    expect(pilesOf([{ ...a, now: a.face }, { ...b, now: card("ollie", 2, 1).face }])).toHaveLength(2);
  });
});

describe("the cart's shelves", () => {
  it("leave the card pointed at a place beside them, larger than any on them, wherever a window has room for both", () => {
    for (const [w, h] of [[1633, 828], [1408, 828], [2000, 900]] as const) {
      const c = shopCard({ w, h });
      expect(c.beside, `${w}x${h}`).toBeGreaterThan(c.w * 1.25);
      expect(7 * c.w + 6 * 12 + 2 * 40 + c.beside, `${w}x${h}`).toBeLessThanOrEqual(w);
    }
    expect(shopCard({ w: 992, h: 696 }).beside, "and none in a narrow one").toBe(0);
  });
});

describe("a name in a hand too full for its words", () => {
  it("breaks between its two words", () => {
    expect(["Boardslide", "Nosegrind", "Frontside 180", "Stalefish", "Caveman", "Slide"].map((n) => halved(n).split(SOFT_HYPHEN))).toEqual([["Board", "slide"], ["Nose", "grind"], ["Front", "side 180"], ["Stale", "fish"], ["Caveman"], ["Slide"]]);
  });
});
