// The deck a card is taken out of (ui/TakeOut.tsx) as it opens, on the desk and on a phone: no card of it is one press
// from gone, a card that stays in says why, and there is a way back. A pick is a browser's to press (gfx/input).

import type { ComponentProps } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { ActionKey, DesignBox, GameShape } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { boxOf } from "../src/layout/screens.ts";
import { WAY_BACK } from "../src/page.ts";
import type { TakeOutCard, TakeOutList } from "../src/ui/TakeOut.tsx";
import { TAKE_OUT, TakeOut } from "../src/ui/TakeOut.tsx";
import { TAP_WHOLE } from "../src/ui/Tip.tsx";
import { faceOf } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";
import type { Knot } from "./mounted.ts";
import { mounted } from "./mounted.ts";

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
  it("opens with nothing one press from gone, and a way back, on a desk and on a phone", () => {
    for (const box of [at(1440, 900), at(750, 340)]) {
      const m = drawn(box);
      expect(tagsWith(m, { "data-control": TAKE_OUT.pick(1), [TAP_WHOLE]: "" }), "a tap anywhere on a card picks it").toHaveLength(1);
      expect(m, "no key of a removal is on the page before a card is picked").not.toContain("data-action-key");
      expect(tagsWith(m, { "data-control": WAY_BACK })).toHaveLength(1);
      // Every game's removal, 2026-12-22: before a card was picked its price stood nowhere.
      const [take] = tagsWith(m, { "data-control": TAKE_OUT.take });
      expect(take).toMatch(/Pick a card first\..* disabled/);
      expect(m.slice(m.indexOf(take!)).split("</button>")[0], "its price").toMatch(/>50$/);
    }
  });

  it("opened to change a card, it shows that beside what it becomes", () => {
    const m = drawn(at(1440, 900), { cards: [{ ...CARDS[0]!, becomes: { ...faceOf(1, "hit"), text: "Deal 9 damage.", upgraded: true } }], first: 1 });
    expect(tagsWith(m, { "data-card-zone": "remove-large" })).toHaveLength(2);
    expect(m, "what is new of it is marked").toMatch(/<mark class="card-new">[^<]*9/);
  });

  // Regression (a game's lead, 2026-12-24): a card that takes two or three places of its row stood as narrow as one.
  it("a card that takes two places of its row is as wide as two", () => {
    const list: TakeOutList = { sizes: { listed: { least: 150, most: 200 }, large: { least: 184, most: 264 }, tall: 1.4, apart: { x: 10, y: 20 }, between: 40, aside: 32 }, tabLeast: 250, tab: () => null };
    const wide = (spans: number) => {
      let w = 0;
      drawn(at(1440, 900), { cards: [{ ...CARDS[0]!, spans }], list, draw: (_, at) => ((w = at.w), null) });
      return w;
    };
    expect(wide(2)).toBe(2 * wide(1) + 10);
  });

  // Regression (a player by finger, 2026-12-28): the arrow goes once the list is at its end, and a tap more where it had stood shut the deck,
  // which took back the last of several cards tuned there.
  it("stays open to a press where the arrow under the list stood", async () => {
    let shut = 0;
    const list = () => createElement(StoreContext.Provider, { value: testStore().store as unknown as Store<GameShape> },
      createElement(BoxContext.Provider, { value: at(844, 390) }, createElement(TakeOut, { cards: CARDS, words: WORDS, price: "50", zone: "remove", top: 0, onBack: () => shut++ })));
    const p = await mounted(list()), first = (is: (k: Knot) => boolean): Knot => (document.body as unknown as Knot).all().find(is)!, el = first((k) => k.style["overflowY"] === "auto");
    Object.assign(el, { clientHeight: 300, scrollHeight: 900, scrollTop: 600 });
    await p.after(() => p.draw(list()));
    await p.pressOn(first((k) => k.hasAttribute("data-scroll-end")), "touch");
    expect(shut, "where the arrow stood").toBe(0);
    await p.pressOn(first((k) => k.getAttribute("data-region") === "take-out"), "touch");
    expect(shut, "beside it all").toBe(1);
  });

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
