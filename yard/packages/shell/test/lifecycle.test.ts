// The run through the browser's life on a phone (session/lifecycle.ts; ruling 5.51): a page that was away never goes on
// from an older run than the one that is saved.

import { expect, it } from "vitest";
import type { Store } from "../src/app/store.ts";
import { keepRun } from "../src/session/lifecycle.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

/** A page of the browser on this storage: put away and brought back, or kept in the back-forward cache. */
function page(storage: ReturnType<typeof memoryStore>, wasDiscarded = false) {
  const win = new EventTarget(), doc = Object.assign(new EventTarget(), { visibilityState: "visible", wasDiscarded }), { store } = testStore({ storage });
  const turns = (to: "hidden" | "visible"): void => void ((doc.visibilityState = to), doc.dispatchEvent(new Event("visibilitychange")));
  keepRun(store, { win, doc, storage, ns: tiny.ns, persist: null, coarse: false });
  return {
    store,
    away: (cached: boolean) => (cached && win.dispatchEvent(Object.assign(new Event("pagehide"), { persisted: true })), turns("hidden")),
    back: (cached: boolean) => (cached && win.dispatchEvent(Object.assign(new Event("pageshow"), { persisted: true })), turns("visible")),
  };
}
const play = (store: Store<TinyShape>, n: number): void => {
  for (let i = 0; i < n; i++) expect(store.press(store.getSnapshot().legal[0]!.key)).toBeNull();
};

it.each([["the background", false], ["the back-forward cache", true]])("a page back from %s follows the run another tab has played on, and writes on from there", (_, cached) => {
  const storage = memoryStore(), p = page(storage);
  p.store.newRun("regular");
  play(p.store, 1);
  p.away(cached);
  const other = page(storage).store;
  other.continueRun();
  play(other, 2);
  p.back(cached);
  expect(p.store.obs()).toEqual(other.obs());
  play(p.store, 1);
  const last = page(storage).store;
  last.continueRun();
  expect(last.obs()).toEqual(p.store.obs());
});

it("a page back to the run as it left it changes nothing, a drawer that was open included", () => {
  const p = page(memoryStore());
  p.store.newRun("regular");
  play(p.store, 1);
  p.store.openDrawer("settings");
  const before = p.store.getSnapshot();
  p.away(false);
  p.back(false);
  expect(p.store.getSnapshot()).toBe(before);
});

it("a tab the browser threw away opens straight into its run; a page he opens anew opens on the title", () => {
  const storage = memoryStore(), first = page(storage).store;
  first.newRun("regular");
  play(first, 2);
  const back = page(storage, true).store;
  expect(back.getSnapshot().shell.screen).toBe("game");
  expect(back.obs()).toEqual(first.obs());
  expect(page(storage).store.getSnapshot().shell.screen).toBe("title");
});
