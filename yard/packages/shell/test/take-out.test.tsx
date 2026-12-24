// The deck a card is taken out of (ui/TakeOut.tsx) as it opens, on the desk and on a phone: no card of it is one press
// from gone, a card that stays in says why, and there is a way back. A pick is a browser's to press (gfx/input).

import type { ComponentProps } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { ActionKey, DesignBox } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { boxOf } from "../src/layout/screens.ts";
import { WAY_BACK } from "../src/page.ts";
import type { ListSizes } from "../src/ui/CardList.tsx";
import { listLay } from "../src/ui/CardList.tsx";
import type { TakeOutCard, TakeOutList } from "../src/ui/TakeOut.tsx";
import { TAKE_OUT, TAKE_OUT_FACES, TakeOut, wideCard } from "../src/ui/TakeOut.tsx";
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
  it("a picked card drawn wide is wider than its plain shape on every phone, and leaves the room under it", () => {
    for (const h of [300, 340, 390, 430]) {
      const c = wideCard(h - 48);
      expect(c.w).toBeGreaterThan(TAKE_OUT_FACES.phone.big.w);
      expect(c.h + 18 + 44, `${h} tall`).toBeLessThanOrEqual(h - 48 - 24);
      expect(c.h, `${h} tall`).toBeGreaterThan(TAKE_OUT_FACES.phone.small.h);
    }
  });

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
    it(`keeps the picked card's place and the button with its price from the start, shut till one is picked (${form})`, () => {
      const m = drawn(box);
      expect(tagsWith(m, { "data-take-out-place": "" })).toHaveLength(1);
      const [take] = tagsWith(m, { "data-control": TAKE_OUT.take });
      expect(take).toContain("disabled");
      expect(take).toContain("Pick a card first.");
      expect(m.slice(m.indexOf(take!)).split("</button>")[0], "its price").toMatch(/>50$/);
    });

  it("opens with a card picked where the way in named one, and with none for one that stays in", () => {
    const m = drawn(at(1440, 900), { first: 1 });
    expect(tagsWith(m, { "data-take-out-large": "" })).toHaveLength(1);
    expect(tagsWith(m, { "data-control": TAKE_OUT.take })[0]).not.toContain("Pick a card first.");
    expect(tagsWith(drawn(at(1440, 900), { first: 2 }), { "data-take-out-place": "" })).toHaveLength(1);
  });

  it("a card that stays in is no control, and says why", () => {
    const m = drawn(at(1440, 900));
    expect(tagsWith(m, { "data-control": TAKE_OUT.pick(2) })).toHaveLength(0);
    expect(tagsWith(m, { "data-stays-in": "" })).toHaveLength(1);
    expect(m).toContain("It&#x27;s your last guard.");
    expect(m).toContain(WORDS.stays);
    expect(drawn(at(1440, 900), { cards: CARDS.slice(0, 1) }), "said only while a card stays in").not.toContain(WORDS.stays);
  });

  it("copies stand as one pile where the game says what they share, each its own control, and one that stays in stands alone", () => {
    const hits = [1, 3, 4].map((uid): TakeOutCard => ({ uid, face: faceOf(uid, "hit"), key: `remove:${uid}` as ActionKey, copy: "hit" }));
    const deck: readonly TakeOutCard[] = [...hits, { ...CARDS[1]!, copy: "guard" }, { ...CARDS[1]!, uid: 5, copy: "guard" }];
    for (const [box, strip] of [[at(1440, 900), 40], [at(750, 340), 44]] as const) {
      const m = drawn(box, { cards: deck });
      expect(tagsWith(m, { "data-take-out-pile": "3" })).toHaveLength(1);
      expect(m.match(/data-take-out-pile/g)).toHaveLength(1);
      const widths = hits.map((c) => /width:(\d+)px/.exec(tagsWith(m, { "data-control": TAKE_OUT.pick(c.uid) })[0]!)?.[1]);
      expect(widths, "a finger's width of each copy under the top one shows, and the top one whole").toEqual([String(strip), String(strip), undefined]);
      expect(tagsWith(m, { "data-stays-in": "" })).toHaveLength(2);
    }
    expect(drawn(at(1440, 900), { cards: hits.map(({ copy: _, ...c }) => c) }), "a game that says nothing of copies keeps them side by side").not.toContain("data-take-out-pile");
  });
});

// As asked for every game, 2026-12-23: every card of a list is read without pointing, equal ones stand once with their
// count, and the one pointed at stands large beside the list and never over it.
describe("the deck as a list", () => {
  const SIZES: ListSizes = { listed: { least: 150, most: 200 }, large: { least: 184, most: 264 }, tall: 1.4, apart: { x: 10, y: 20 }, between: 40, aside: 32 };
  const list: TakeOutList = { sizes: SIZES, tabLeast: 250, tab: (c, { n }) => createElement("i", { "data-tab": n }, c.face.text) };
  const deck: readonly TakeOutCard[] = [1, 3, 4].map((uid): TakeOutCard => ({ uid, face: faceOf(uid, "hit"), key: `remove:${uid}` as ActionKey, copy: "hit" })).concat([{ ...CARDS[1]!, copy: "guard" }, { ...CARDS[1]!, uid: 5, copy: "guard" }]);

  it("has each card once, one press from picked, and one that stays in one press from read", () => {
    for (const box of [at(1440, 900), at(844, 390)]) {
      const m = drawn(box, { cards: deck, list });
      expect(m.match(/data-control="pick-out:\d+"/g)).toEqual(['data-control="pick-out:1"']);
      expect(tagsWith(m, { "data-stays-in": "", "data-control": `${TAKE_OUT.reads}2` })).toHaveLength(1);
      expect(m, "why, to a reader").toContain("It&#x27;s your last guard.");
      expect(m, "no removal before a card is picked").not.toContain("data-action-key");
    }
    expect(drawn(at(844, 390), { cards: deck, list })).toContain('data-tab="3"');
  });

  it("shows the card picked large at a size of its own, and one that stays in with why and nothing to take", () => {
    const large = (first: number): string => drawn(at(1440, 900), { cards: deck, list, first }).split("data-take-out-side=")[1]!;
    expect(large(1)).toContain('data-take-out-large=""');
    expect(tagsWith(large(1), { "data-control": TAKE_OUT.take })[0]).not.toContain("Pick a card first.");
    expect(large(2)).toContain('data-take-out-large=""');
    expect(large(2)).toContain(">It&#x27;s your last guard.<");
    expect(tagsWith(large(2), { "data-control": TAKE_OUT.take })[0]).toContain("disabled");
  });

  it("lies in a window with its cards no smaller for how many there are, and room beside them for the large one", () => {
    for (const [w, h] of [[1024, 640], [1440, 780], [1665, 800]] as const)
      for (const beside of [1, 2] as const) {
        const l = listLay({ w, h }, SIZES, beside);
        expect([l.card.w >= SIZES.listed.least, l.large.w >= SIZES.large.least, l.perRow >= 2], `${w}, ${beside}`).toEqual([true, true, true]);
        expect(l.perRow * (l.card.w + SIZES.apart.x) + SIZES.aside + l.side, `${w}, ${beside}`).toBeLessThanOrEqual(w);
        expect(l.large.h, `${w}, ${beside}`).toBeLessThanOrEqual(h);
      }
  });
});
