// The shared look sorted by taps (ui/Sort.tsx): a tap lifts a card, and the places that take it are marked until the next.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { SortPanel } from "../src/ui/Sort.tsx";
import type { SortCardView } from "../src/ui/sort.ts";
import { SORT } from "../src/ui/sort.ts";
import { boxAt, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const card = (uid: number): SortCardView => ({ uid, card: `card-${uid}`, name: `Card ${uid}`, type: "trick", rarity: "common", cost: 1, text: "" });

async function look() {
  const { store } = testStore();
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(SortPanel, { box: boxAt(1440, 900), choice: { cards: [card(7), card(3)], by: null, takes: false } })));
  let at = 1000;
  return {
    order: () => page.of("button").find((b) => b["data-control"] === SORT.done)?.["data-action-key"],
    marks: () => page.of("span").filter((x) => x[SORT.placeAttr] !== undefined).length,
    /** A finger's tap, and the click the browser sends after it to whatever then lies there: the card, or once one is lifted the place over it. */
    tap: async (uid: number, place: number) => {
      const under = (): readonly [string, string] => (page.of("span").some((x) => x[SORT.placeAttr] === String(place)) ? [SORT.placeAttr, String(place)] : [SORT.cardAttr, String(uid)]);
      const how = { pointerType: "touch", pointerId: 1, button: 0, clientX: 10, clientY: 10 }, on = under();
      await page.press(...on, { ...how, timeStamp: (at += 1000) });
      await page.release(...on, { ...how, timeStamp: (at += 60) });
      await page.point(...under());
      await page.click({ timeStamp: at });
    },
  };
}

describe("a look sorted by taps", () => {
  // Regression (tried on a phone's page, 2026-12-24): the click after the tap that lifted a card came to the place marked over it, and put it down again.
  it("keeps the card a tap has lifted until the next, with every place that takes it marked, and puts it where that one is", async () => {
    const l = await look();
    expect([l.order(), l.marks()]).toEqual(["scryPlace:7,3", 0]);
    await l.tap(7, 0);
    expect([l.order(), l.marks()]).toEqual(["scryPlace:7,3", 2]);
    await l.tap(3, 1);
    expect([l.order(), l.marks()]).toEqual(["scryPlace:3,7", 0]);
    await l.tap(3, 0);
    await l.tap(3, 0);
    expect([l.order(), l.marks()]).toEqual(["scryPlace:3,7", 0]);
  });
});
