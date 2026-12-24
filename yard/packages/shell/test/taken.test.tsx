// A thing whose press can't be taken back (ui/CardList.tsx `useTaken`, ui/TakeOut.tsx `holds`): a press takes it up, and its
// button alone does it. Regressions (a player at a shop and a rest, 2026-12-23): "one press buys or improves at once. I
// thought I was only looking."; (another at a stall, 2026-12-24): the press that had shown one thing large bought the next.

import { createElement, useState } from "react";
import { expect, it, vi } from "vitest";
import type { DesignBox } from "../src/game.ts";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import { boxOf } from "../src/layout/screens.ts";
import type { ListSizes } from "../src/ui/CardList.tsx";
import { CardList, TAKEN_UP, WITH_TAKEN, listLay, useTaken } from "../src/ui/CardList.tsx";
import { TAKE_OUT, TakeOut } from "../src/ui/TakeOut.tsx";
import { faceOf } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const SIZES: ListSizes = { listed: { least: 150, most: 200 }, large: { least: 184, most: 264 }, tall: 1.4, apart: { x: 10, y: 20 }, between: 40, aside: 32 };

it("takes a card of a list up by a press, does it by its button alone, and puts it back by a second press on it, one elsewhere, Escape or the other button", async () => {
  const did: string[] = [];
  let step!: (now: number) => void;
  function Page() {
    const [now, next] = useState(0), [pointed, point] = useState<string | null>(null);
    step = next;
    const taken = useTaken(now), large = taken.up ?? pointed;
    return createElement("div", null,
      createElement(CardList<string>, { items: ["a", "b", "kept"], keyOf: (x) => x, draw: (x) => createElement("button", { "data-is": x, onClick: () => void did.push(x) }), lay: listLay({ w: 900, h: 600 }, SIZES, 1), sizes: SIZES, tall: 600, name: "x", point, taken, takes: (x) => x !== "kept" }),
      createElement("i", { ...WITH_TAKEN, large }),
      taken.up === null ? null : createElement("button", { ...WITH_TAKEN, "data-pays": "", "data-is": "its button", onClick: () => void did.push(`${taken.up} by its button`) }));
  }
  const page = await mounted(createElement(Page));
  /** The window hears a press before the page does. */
  const press = async (what: string, on: "a thing" | "elsewhere" = "a thing") => {
    await page.tells("click", { type: "click", target: { closest: () => (on === "a thing" ? {} : null) } });
    if (on === "elsewhere") return;
    await page.point("data-is", what);
    await page.click();
  };
  const up = () => page.of("span").findIndex((k) => TAKEN_UP in k);
  const large = () => page.of("i")[0]!["large"];

  await press("a");
  expect([did, up(), large()], "the first press").toEqual([[], 0, "a"]);
  await page.point("data-is", "kept");
  expect(large(), "the pointer goes over another on its way").toBe("a");
  await press("b");
  expect([did, up(), large()], "a press on another").toEqual([[], 1, "b"]);
  await page.click({ detail: 2 });
  expect([did, up()], "the second of two quick presses on it").toEqual([[], 1]);
  await press("b");
  expect([did, up()], "a second press on it").toEqual([[], -1]);
  await press("b");
  await press("its button");
  expect(did).toEqual(["b by its button"]);

  const heard = { preventDefault: vi.fn(), stopImmediatePropagation: vi.fn() };
  for (const back of [() => press("", "elsewhere"), () => page.tells("keydown", { type: "keydown", key: "Escape", ...heard }), () => page.tells("contextmenu", { type: "contextmenu", ...heard }), () => page.after(() => step(1))]) {
    await press("a");
    expect(up()).toBe(0);
    await back();
    expect(up(), String(back)).toBe(-1);
  }
  expect(heard.stopImmediatePropagation, "no key of the page, and no other thing, hears them").toHaveBeenCalledTimes(2);
  expect(did).toHaveLength(1);
});

// Regression (2026-12-24): "sometimes when you're taking a card, you have to decide on the map", and the map opened to
// decide by put the card back.
it("keeps what is taken up while the player opens something to look at, and puts it away again", async () => {
  const { store } = testStore();
  store.newRun("regular", { seed: 1, mode: "fixture" });
  let taken!: ReturnType<typeof useTaken>;
  function Page() {
    taken = useTaken(0);
    return createElement("span", taken.on("a"), createElement("button", { "data-is": "a" }));
  }
  const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(Page)));
  /** A press somewhere: `on` is the attribute its place carries. */
  const press = (on: string | null) => page.tells("click", { type: "click", target: { closest: (what: string) => (on !== null && what.includes(`[${on}]`) ? {} : null) } });
  const escape = { type: "keydown", key: "Escape", preventDefault: vi.fn(), stopImmediatePropagation: vi.fn() };
  await page.point("data-is", "a");
  await page.click();
  expect(taken.up).toBe("a");
  await press("data-tip-through");
  store.openDrawer("deck");
  await press(null);
  await page.tells("keydown", escape);
  expect([taken.up, escape.stopImmediatePropagation.mock.calls.length], "the drawer hears Escape").toEqual(["a", 0]);
  store.openDrawer(null);
  expect(taken.up).toBe("a");
  await press(null);
  expect(taken.up).toBeNull();
});

it("takes a card out of the deck by its button alone, however often the one picked is pressed", async () => {
  const r = boxOf({ w: 1440, h: 900 }, ["desk"]);
  if (!r.ok) throw new Error("no box");
  for (const holds of [true, false]) {
    const { store } = testStore();
    store.newRun("regular", { seed: 1, mode: "fixture" });
    // Any action the page offers now stands for the removal: a control sends no other.
    const { key } = store.getSnapshot().offered[0]!, sent = vi.spyOn(store, "send").mockImplementation(() => undefined as never), taken: number[] = [];
    vi.stubGlobal("addEventListener", () => {});
    vi.stubGlobal("removeEventListener", () => {});
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: r.box as DesignBox }, createElement(TakeOut, {
      cards: [1, 2].map((uid) => ({ uid, face: faceOf(uid, "hit"), key })), words: { ask: "Which one goes?", gone: "", take: "Take it out" }, price: "50", zone: "remove", top: 0, onBack: () => {}, onTaken: (uid) => void taken.push(uid),
      list: { sizes: SIZES, tabLeast: 150, tab: () => null }, draw: (c, at) => createElement("b", { "data-large": at.large ? String(c.uid) : undefined }), holds,
    }))));
    const press = async (uid: number) => (await page.point("data-control", TAKE_OUT.pick(uid)), await page.click());
    await press(1);
    await press(2);
    expect([sent.mock.calls, taken], "one press on each").toEqual([[], []]);
    await press(2);
    await press(2);
    await press(2);
    expect([sent.mock.calls, taken], "more presses on it").toEqual([[], []]);
    // Held, a second press puts it back and a third takes it up again.
    if (holds) await press(2);
    await page.point("data-control", TAKE_OUT.take);
    await page.click();
    expect([sent.mock.calls, taken]).toEqual([[[{ kind: "act", key }]], [2]]);
  }
});
