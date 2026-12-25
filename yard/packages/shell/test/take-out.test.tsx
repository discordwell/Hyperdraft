// The deck a card is taken out of (ui/TakeOut.tsx) as it opens, on the desk and on a phone: no card of it is one press
// from gone, a card that stays in says why, and there is a way back. A pick is a browser's to press (gfx/input).

import type { ComponentProps } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { ActionKey, DesignBox } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import { WAY_BACK } from "../src/page.ts";
import type { TakeOutCard } from "../src/ui/TakeOut.tsx";
import { TAKE_OUT, TakeOut } from "../src/ui/TakeOut.tsx";
import { TAP_WHOLE } from "../src/ui/Tip.tsx";
import { faceOf } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const at = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w}x${h}`);
  return r.box;
};
const WORDS = { ask: "Which one goes?", gone: "It's gone for good.", take: "Take it out", stays: "Greyed cards stay in." };
const CARDS: readonly TakeOutCard[] = [
  { uid: 1, face: faceOf(1, "hit"), key: "remove:1" as ActionKey },
  { uid: 2, face: faceOf(2, "guard"), key: null, why: "It's your last guard." },
];
const drawn = (box: DesignBox, more: Partial<ComponentProps<typeof TakeOut>> = {}): string =>
  render(testStore().store, createElement(BoxContext.Provider, { value: box }, createElement(TakeOut, { cards: CARDS, words: WORDS, price: "50", zone: "remove", top: 0, onBack: () => {}, ...more })));

describe("the deck a card is taken out of", () => {
  for (const [form, box] of [["desk", at(1440, 900)], ["phone", at(750, 340)]] as const)
    it(`opens with nothing one press from gone, and a way back (${form})`, () => {
      const m = drawn(box);
      expect(tagsWith(m, { "data-control": TAKE_OUT.pick(1), [TAP_WHOLE]: "" }), "a tap anywhere on a card picks it").toHaveLength(1);
      expect(m, "no key of a removal is on the page before a card is picked").not.toContain("data-action-key");
      expect(tagsWith(m, { "data-control": WAY_BACK })).toHaveLength(1);
    });

  // Regression (every game's removal, photographed at 1728x934, 2026-12-22): until a card was picked the column beside the
  // deck held Back alone, so a third of the page was bare and the price stood nowhere on it.
  for (const [form, box] of [["desk", at(1440, 900)], ["phone", at(750, 340)]] as const)

  it("a card that stays in can be read and not picked, and says why", () => {
    const m = drawn(at(1440, 900));
    expect(tagsWith(m, { "data-control": TAKE_OUT.pick(2) })).toHaveLength(0);
    expect(tagsWith(m, { "data-stays-in": "", "data-control": `${TAKE_OUT.reads}2` })).toHaveLength(1);
    expect(m).toContain("It&#x27;s your last guard.");
    expect(m).toContain(WORDS.stays);
    expect(drawn(at(1440, 900), { cards: CARDS.slice(0, 1) }), "said only while a card stays in").not.toContain(WORDS.stays);
  });

  it("equal cards stand once with their count, and by what the game says they share", () => {
    const hits = [1, 3, 4].map((uid): TakeOutCard => ({ uid, face: faceOf(uid, "hit"), key: `remove:${uid}` as ActionKey }));
    const deck: readonly TakeOutCard[] = [...hits, CARDS[1]!, { ...CARDS[1]!, uid: 5, face: faceOf(5, "guard") }];
    const picks = (m: string) => m.match(/data-control="pick-out:\d+"/g);
    for (const box of [at(1440, 900), at(750, 340)]) {
      const m = drawn(box, { cards: deck });
      expect(picks(m)).toEqual(['data-control="pick-out:1"']);
      expect(tagsWith(m, { "data-many": "3" })).toHaveLength(1);
      expect(tagsWith(m, { "data-stays-in": "" })).toHaveLength(1);
    }
    expect(picks(drawn(at(1440, 900), { cards: hits.map((c, i) => ({ ...c, copy: i === 0 ? "bent" : "hit" })) }))).toHaveLength(2);
  });
});
