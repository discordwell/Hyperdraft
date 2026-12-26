// The shared look sorted by taps (ui/Sort.tsx): a tap lifts a card, and the places that take it are marked until the next.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { boxFor } from "../src/layout/screens.ts";
import { SortPanel, sortLayout } from "../src/ui/Sort.tsx";
import type { SortCardView } from "../src/ui/sort.ts";
import { SORT } from "../src/ui/sort.ts";
import { boxAt, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const card = (uid: number): SortCardView => ({ uid, card: `card-${uid}`, name: `Card ${uid}`, type: "trick", rarity: "common", cost: 1, text: "" });

const phoneBox = (w: number, h: number) => {
  const at = boxFor({ w, h }, "phone");
  if (!at.ok) throw new Error(`no box at ${w} by ${h}`);
  return at.box;
};

async function look(uids: readonly number[] = [7, 3], box = boxAt(1440, 900)) {
  const { store } = testStore();
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(SortPanel, { box, choice: { cards: uids.map(card), by: null, takes: false } })));
  let at = 1000;
  return {
    order: () => page.of("button").find((b) => b["data-control"] === SORT.done)?.["data-action-key"],
    out: () => page.of("button").filter((b) => b[SORT.outAttr] !== undefined).map((b) => Number(b[SORT.cardAttr])),
    switches: () => page.of("button").filter((b) => b[SORT.discardAttr] !== undefined).map((b) => Number(b[SORT.discardAttr])),
    /** The click that follows a tap where a switch has come up under the finger. */
    clickAfter: async (uid: number) => {
      await page.point(SORT.discardAttr, String(uid));
      await page.click({ timeStamp: at });
    },
    pressSwitch: async (uid: number) => {
      await page.press(SORT.discardAttr, String(uid), { pointerType: "touch", pointerId: 1, button: 0, clientX: 10, clientY: 10, timeStamp: (at += 1000) });
      await page.point(SORT.discardAttr, String(uid));
      await page.click({ timeStamp: at });
    },
    /** A finger's tap on a card with no card lifted, up to the click after it. */
    down: async (uid: number) => {
      const how = { pointerType: "touch", pointerId: 1, button: 0, clientX: 10, clientY: 10 };
      await page.press(SORT.cardAttr, String(uid), { ...how, timeStamp: (at += 1000) });
      await page.release(SORT.cardAttr, String(uid), { ...how, timeStamp: (at += 60) });
    },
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

// Regression (2026-12-24): from nine cards on, in the least window, the first of the row and the last stood off the page, out of reach.
it("a look stands on the page with all of its cards, a finger's width each", () => {
  for (const box of [boxAt(1024, 768), phoneBox(844, 390)])
    for (const n of [9, 12, 18]) {
      const l = sortLayout(box, n), each = Math.max(l.card.w, l.switchW), row = l.across * each + (l.across - 1) * l.gap, spare = (l.width - row) / 2;
      expect(l.left + spare, `${n} cards`).toBeGreaterThanOrEqual(0);
      expect(l.left + l.width - spare).toBeLessThanOrEqual(box.size.w);
      expect(spare, "in their panel").toBeGreaterThan(0);
      expect(each).toBeGreaterThanOrEqual(44);
    }
});

describe("a look in two rows on a phone", () => {
  const eighteen = Array.from({ length: 18 }, (_, i) => i + 1);
  it("shows a card's switch on the lifted card alone and on a marked one, and takes no press of it from the tap that lifted the card", async () => {
    const l = await look(eighteen, phoneBox(844, 390));
    expect(l.switches()).toEqual([]);
    await l.down(5);
    expect(l.switches()).toEqual([5]);
    await l.clickAfter(5);
    expect([l.out(), l.marks()]).toEqual([[], 18]);
    await l.pressSwitch(5);
    expect([l.out(), l.switches(), l.marks()]).toEqual([[5], [5], 0]);
    expect(l.order()).toBe(`scryPlace:${eighteen.filter((u) => u !== 5).join(",")}`);
    await l.pressSwitch(5);
    expect([l.out(), l.switches()]).toEqual([[], []]);
  });
});
