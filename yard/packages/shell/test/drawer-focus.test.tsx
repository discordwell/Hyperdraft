// Where the focus is once the drawers are shut: on what opened the first of them (app/App.tsx `DrawerLayer`). The page
// stood here has a focus as a browser's has: an inert thing takes none, and one taken away leaves it to the body.

import { createElement, useSyncExternalStore } from "react";
import { expect, it } from "vitest";
import { DrawerLayer } from "../src/app/App.tsx";
import { StoreContext } from "../src/app/context.tsx";
import type { Store } from "../src/app/store.ts";
import { SETTINGS_DRAWER } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { CREDITS_DRAWER } from "../src/ui/Credits.tsx";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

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
