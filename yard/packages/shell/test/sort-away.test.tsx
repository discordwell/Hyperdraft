// A card of the shared look (ui/Sort.tsx) that is taken away from the pointer that carries it (ui/taken-away.ts): it goes home,
// and the order stays. Regression (2026-12-24): it stayed in the air at Escape, at the mouse's other button and as the window
// lost the focus, and lay wherever the pointer then came up. And (the same day, on the page): the other button is a move of the
// mouse, and the card, taken away as the window heard it, was picked up again by the same move as it came to the card.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { SortPanel, sortLayout } from "../src/ui/Sort.tsx";
import { SORT } from "../src/ui/sort.ts";
import { cancelDrags } from "../src/ui/taken-away.ts";
import { boxAt, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const card = (uid: number) => ({ uid, card: `card-${uid}`, name: `Card ${uid}`, type: "trick", rarity: "common", cost: 1, text: "" }) as const;

/** A look of two, the first of them carried over the second's place. */
async function carried(pointerType: string) {
  const { store } = testStore();
  const box = boxAt(1440, 900), l = sortLayout(box, 2), along = (Math.max(l.card.w, l.switchW) + l.gap) * box.scale;
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(SortPanel, { box, choice: { cards: [card(7), card(3)], by: null, takes: false } })));
  const how = { pointerId: 1, isPrimary: true, pointerType, button: 0, buttons: 1, clientX: 10, clientY: 10, timeStamp: 1000 }, there = { ...how, clientX: 10 + along };
  const moved = (e: object) => page.moves(SORT.cardAttr, "7", e);
  await page.press(SORT.cardAttr, "7", how);
  await moved(there);
  const places = () => page.of("span").filter((x) => x[SORT.placeAttr] !== undefined).length;
  expect(places(), "it is up, and the places are marked").toBe(2);
  return {
    page, there, moved, places,
    order: () => page.of("button").find((b) => b["data-control"] === SORT.done)?.["data-action-key"],
    letGo: () => page.release(SORT.cardAttr, "7", { ...there, timeStamp: 2000 }),
  };
}
type Look = Awaited<ReturnType<typeof carried>>;

describe("a card of the look in the air", () => {
  it.each(["mouse", "touch"])("lies where it is let go, by %s", async (kind) => {
    const look = await carried(kind);
    await look.letGo();
    expect([look.order(), look.places()]).toEqual(["scryPlace:3,7", 0]);
  });

  const ways: readonly (readonly [string, string, (look: Look) => unknown])[] = [
    ["Escape", "mouse", (l) => l.page.key("Escape", () => expect.unreachable("the page's own Escape"))],
    ["the mouse's other button", "mouse", (l) => l.moved({ ...l.there, buttons: 3 })],
    ["a button come up outside the window", "mouse", (l) => l.moved({ ...l.there, buttons: 0 })],
    ["a window that lost the focus", "mouse", (l) => l.page.tells("blur", {})],
    ["the wiki opened over it", "mouse", (l) => l.page.after(cancelDrags)],
    ["a finger the browser took", "touch", (l) => l.page.tells("pointercancel", l.there)],
  ];
  it.each(ways)("goes home at %s, and its release puts it nowhere", async (_, kind, happens) => {
    const look = await carried(kind);
    await happens(look);
    expect(look.places()).toBe(0);
    await look.letGo();
    expect([look.order(), look.places()]).toEqual(["scryPlace:7,3", 0]);
  });

  it("stays with the finger that has it as a second comes down on another", async () => {
    const look = await carried("touch");
    await look.page.press(SORT.cardAttr, "3", { ...look.there, pointerId: 2, isPrimary: false });
    await look.letGo();
    expect(look.order()).toBe("scryPlace:3,7");
  });
});
