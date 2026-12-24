// A game that reads its cards at one size (skin `FaceReads.one`; as asked, 2026-12-24: a card's words in one size on all
// cards of a hand, and every name on one line). A stranger saw several sizes in one hand: each card's words stood as large
// as its own face had room for.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import type { CardFace, DesignBox, FaceReads } from "../src/game.ts";
import type { Settable } from "../src/ui/card/Card.tsx";
import { Card, shareFace } from "../src/ui/card/Card.tsx";
import { lineNameSteps, nextNameStep } from "../src/ui/card/name.ts";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

/** Words of so many letters on a face 90 px wide, half as wide as they are high. */
const words = (letters: number): Settable => ({ lines: 1, opens: false, at: (px) => ({ px, first: px, broken: false, tall: Math.ceil((letters * px * 0.5) / 90) * px * 1.1 }) });
const share = (letters: number, one: boolean, level = 0) => shareFace(words(letters), 204, 160, 120, 16, undefined, () => level, one);

describe("one size for the words of all cards", () => {
  it("is the size the game gives, however few they are, and the picture has the rest", () => {
    expect([10, 40, 80].map((n) => share(n, true).px)).toEqual([16, 16, 16]);
    expect(share(10, false).px).toBeGreaterThan(16);
    expect(share(10, true).high).toBeGreaterThan(share(80, true).high);
  });

  it("has the pictures on the game's own level, and lower on the cards alone whose words need more", () => {
    const high = [10, 25, 40, 80].map((n) => share(n, true, 60).high);
    expect(high.slice(0, 3)).toEqual([high[0], high[0], high[0]]);
    expect(high[0]).toBeLessThan(share(10, true).high);
    expect(high[3]).toBe(share(80, true).high);
    expect(high[3]).toBeLessThan(high[0]!);
  });

  it("holds with no picture left, and gives way only to words that would not stand on the face at all", () => {
    expect(share(95, true)).toMatchObject({ px: 16, high: 0 });
    expect(share(140, true).px).toBeLessThan(16);
  });
});

describe("a name on one line", () => {
  it("has its letters closer, then smaller by half a px, and never a second line", () => {
    const steps = lineNameSteps(16);
    expect(steps.slice(0, 4)).toEqual([{ px: 16, wrap: false }, { px: 16, wrap: false, track: "-0.02em" }, { px: 15.5, wrap: false, track: "-0.02em" }, { px: 15, wrap: false, track: "-0.02em" }]);
    expect(steps.some((s) => s.wrap)).toBe(false);
  });

  it("goes at once to the first size that may hold it", () => {
    const steps = lineNameSteps(16), long = nextNameStep(steps, 0, 128, 96);
    expect(steps[long]!.px).toBe(12.5);
    expect(nextNameStep(steps, 0, 97, 96)).toBe(1);
    // It always goes on, and the last holds whatever comes.
    expect(nextNameStep(steps, long, 97, 96)).toBe(long + 1);
    expect(nextNameStep(steps, 0, 9000, 96)).toBe(steps.length - 1);
  });
});

describe("a face of such a game", () => {
  const face = { uid: 1, id: "beam", title: "Beam and Post", text: "Deal 9 damage.", kind: "attack", rarity: "common", art: null, glyph: "hit", cost: 1, upgraded: false } as unknown as CardFace;
  const drawn = (reads: FaceReads, form: "desk" | "phone", hand?: Partial<FaceReads>): string => {
    const own = { ...tiny.skin.skins[0]!, card: { reads: () => reads } };
    const { store } = testStore({ game: { ...tiny, skin: { skins: [own], pick: () => own } } });
    return render(store, createElement(BoxContext.Provider, { value: { form } as DesignBox }, createElement(Card, { face, w: 96, h: 157, reads: hand })));
  };

  it.each(["desk", "phone"] as const)("stands at the game's own sizes from the first on a %s, half a px too, its name on one line", (form) => {
    const html = drawn({ name: 14.5, words: 15.5, one: true }, form), rules = html.match(/data-words="rules"[^>]*style="([^"]*)"/)![1]!, name = html.match(/data-card-name="true"[^>]*style="([^"]*)"/)![1]!;
    expect(rules).toContain("font-size:15.5px");
    expect(name).toContain("white-space:nowrap");
    expect(html).toContain("font-size:14.5px");
    expect(html).not.toContain("data-smaller");
  });

  it("takes its hand's sizes over what the game reads a face of its own size at", () => {
    const html = drawn({ name: 14.5, words: 15.5, one: true }, "desk", { name: 13, words: 17 });
    expect(html.match(/data-words="rules"[^>]*style="([^"]*)"/)![1]).toContain("font-size:17px");
    expect(html).toContain("font-size:13px");
  });
});
