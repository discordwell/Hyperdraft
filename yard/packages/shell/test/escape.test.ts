// Escape on a page that shuts something by it (ui/escape.ts), under a layer the shell shuts by it (app/keys.ts).

import { createElement } from "react";
import { expect, it, vi } from "vitest";
import { routeKey } from "../src/app/keys.ts";
import { useEscape } from "../src/ui/escape.ts";
import { testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

// Regression (2026-12-24): with the deck's drawer open over a deck a card is picked from, one Escape shut the drawer and
// put the picked card back.
it("is the drawer's while one is open over the page, and the page's with the next", async () => {
  const { store } = testStore();
  store.newRun("regular", { seed: 1, mode: "fixture" });
  store.openDrawer("deck");
  const heard: ((e: object) => void)[] = [];
  vi.stubGlobal("addEventListener", (_: string, fn: (e: object) => void) => void heard.push(fn));
  vi.stubGlobal("removeEventListener", () => undefined);
  let shut = 0;
  await mounted(createElement(() => (useEscape(() => void shut++), null)));
  const escape = () => {
    const e = { key: "Escape", repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, defaultPrevented: false, preventDefault: () => void (e.defaultPrevented = true) };
    routeKey(store, e);
    for (const fn of heard) fn(e);
    return [store.getSnapshot().shell.drawer, shut];
  };
  expect(escape()).toEqual([null, 0]);
  expect(escape()).toEqual([null, 1]);
});
