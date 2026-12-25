// Whatever he opens over a page of the run, the page stands still under it and goes on from there once it is shut. Bug
// (somebody who opened the map over every page, 2026-12-24): the map's and the deck's signs ran the foes' turn to its end,
// and under the wiki it played on; either way the blows and the health they took were never seen.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { PageStands } from "../src/app/App.tsx";
import { StoreContext } from "../src/app/context.tsx";
import { SETTINGS_DRAWER, Store } from "../src/app/store.ts";
import type { GameShape } from "../src/game.ts";
import { BrowserClock } from "../src/stage/clock.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { mounted } from "./mounted.ts";

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("requestAnimationFrame", (frame: (at: number) => void) => setTimeout(() => frame(performance.now()), 16));
});
afterEach(() => void vi.useRealTimers());

it.each(["map", SETTINGS_DRAWER, "the wiki"])("the foes' turn waits under %s, and goes on where it stood", async (what) => {
  const store = new Store<TinyShape>({ game: tiny, clock: new BrowserClock(), storage: null, strict: true, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ speed: "normal" });
  store.newRun("regular", { seed: 1, mode: "fixture" });
  vi.advanceTimersByTime(5000);
  const under = (wiki: boolean) => <StoreContext.Provider value={store as unknown as Store<GameShape>}><PageStands wiki={wiki} /></StoreContext.Provider>;
  const page = await mounted(under(false)), passes = (ms: number) => page.after(() => vi.advanceTimersByTime(ms));
  Object.assign(document, { getAnimations: () => [] });
  const open = (on: boolean) => page.after(() => (what === "the wiki" ? page.draw(under(on)) : store.openDrawer(on ? what : null)));
  let told = 0;
  await page.after(() => store.press("end"));
  await passes(60);
  store.replayer.subscribe(() => void told++);
  await open(true);
  await passes(20_000);
  expect([told, store.getSnapshot().shell.busy]).toEqual([0, true]);
  await open(false);
  await passes(20_000);
  expect(told).toBeGreaterThan(0);
  expect(store.getSnapshot().shell.busy).toBe(false);
});
