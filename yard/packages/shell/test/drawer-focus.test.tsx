// Where the focus is once the drawers are shut, by their mark or by a press on the page beside them: on what opened the
// first of them (app/App.tsx `DrawerLayer`). The page
// stood here has a focus as a browser's has: an inert thing takes none, and one taken away leaves it to the body.

import { createElement, useSyncExternalStore } from "react";
import { expect, it, vi } from "vitest";
import { DrawerLayer } from "../src/app/App.tsx";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { SETTINGS_DRAWER } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { CREDITS_DRAWER } from "../src/ui/Credits.tsx";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

// The press that opened a drawer: its second, made at once in the same place, does nothing there.
const openedByPress = vi.hoisted(() => vi.fn());
vi.mock("../src/ui/click.ts", async (actual) => ({ ...(await actual<typeof import("../src/ui/click.ts")>()), useOpenedByPress: openedByPress }));

type Thing = { readonly parentNode: Thing | null; getAttribute(name: string): string | null; focus(): void };

const inert = (at: Thing | null): boolean => at !== null && (at.getAttribute("inert") !== null || inert(at.parentNode));
const stands = (at: Thing | null): boolean => at !== null && (at === (document.body as unknown) || stands(at.parentNode));

it.each([[[SETTINGS_DRAWER]], [[SETTINGS_DRAWER, CREDITS_DRAWER]], [["deck", SETTINGS_DRAWER, CREDITS_DRAWER]]])("goes back to what opened the first drawer after %j", async (way) => {
  const { store } = testStore();
  const Page = () => {
    const { drawer } = useSyncExternalStore(store.subscribe, store.getSnapshot).shell;
    return createElement("main", null, createElement("div", { inert: drawer !== null }, createElement("button", { ref: (el) => void (el !== null && (opener = el as unknown as Thing)) })), drawer !== null && createElement(DrawerLayer, { box: {} as never, name: drawer }));
  };
  let opener!: Thing, held: Thing | null = null;
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page)));
  Object.assign(Object.getPrototypeOf(document.body) as object, { focus(this: Thing) { if (stands(this) && !inert(this)) held = this; } });
  Object.defineProperty(document, "activeElement", { get: () => (stands(held) ? held : document.body) });
  opener.focus();
  for (const name of way) {
    await page.after(() => store.openDrawer(name));
    expect(held === opener, name).toBe(false);
  }
  await page.after(() => store.openDrawer(null));
  expect(document.activeElement === (opener as unknown)).toBe(true);
});

// Regression (a run played by finger, 2026-12-23): on a phone the page stands in sight beside an open drawer, and a tap
// there did nothing.
it.each([["deck"], [SETTINGS_DRAWER], [CREDITS_DRAWER]])("shuts %s at a press on the page beside it, and gives the focus back", async (name) => {
  const { store } = testStore();
  let held: Thing | null = null, opener!: Thing;
  const Page = () => {
    const { drawer } = useSyncExternalStore(store.subscribe, store.getSnapshot).shell;
    return createElement("main", null, createElement("button", { ref: (el) => void (el !== null && (opener = el as unknown as Thing)) }), drawer !== null && createElement(DrawerLayer, { box: {} as never, name: drawer }));
  };
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page)));
  Object.assign(Object.getPrototypeOf(document.body) as object, { focus(this: Thing) { if (stands(this)) held = this; } });
  Object.defineProperty(document, "activeElement", { get: () => (stands(held) ? held : document.body) });
  opener.focus();
  openedByPress.mockClear();
  await page.after(() => store.openDrawer(name));
  expect(openedByPress).toHaveBeenCalled();
  const beside = page.of("div").filter((at) => at["data-drawer-beside"] !== undefined);
  expect(beside).toHaveLength(1);
  // It lies over the whole page, under the drawer alone, and is no stop of a reader's.
  expect(beside[0]!["aria-hidden"]).toBe("true");
  expect(page.of("div").findIndex((at) => at["data-drawer-beside"] !== undefined)).toBeLessThan(page.of("div").findIndex((at) => at["role"] === "dialog"));
  await page.clicked("data-drawer-beside", { detail: 1, clientX: 40, clientY: 200, timeStamp: 5_000 });
  expect(store.getSnapshot().shell.drawer).toBeNull();
  expect(document.activeElement === (opener as unknown)).toBe(true);
});
