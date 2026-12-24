// Whatever he opens over a page of the run, the page stands still under it and goes on from there once it is shut: the foes'
// turn and his own blow (app/App.tsx `PageStands`, app/held.ts). Regression (somebody who opened the map over every page,
// 2026-12-24): the map's and the deck's signs ran the foes' turn to its end, and under the wiki it played on; either way the
// blows and the health they took were never seen. The press on a drawn page is gfx/input/corner.spec.ts.

import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PageStands } from "../src/app/App.tsx";
import { StoreContext } from "../src/app/context.tsx";
import { LIES_OVER } from "../src/app/held.ts";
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

/** A fight in the middle of the foe's turn, on a page whose clock is the browser's own. */
async function foesTurn(game: typeof tiny = tiny) {
  const clock = new BrowserClock();
  const store = new Store<TinyShape>({ game, clock, storage: null, strict: true, randomSeed: () => 1, replayer: createReplayer });
  store.setSettings({ speed: "normal" });
  store.newRun("regular", { seed: 1, mode: "fixture" });
  vi.advanceTimersByTime(5000);
  const under = (wiki: boolean) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PageStands, { wiki }));
  const page = await mounted(under(false));
  Object.assign(document, { getAnimations: () => [] });
  const passes = (ms: number) => page.after(() => vi.advanceTimersByTime(ms));
  await page.after(() => expect(store.press("end")).toBeNull());
  await passes(60);
  expect(store.interceptsInput()).toBe(true);
  const told: string[] = [];
  store.replayer.subscribe((d) => void told.push(d.cue.t));
  return { store, clock, page, passes, told, wiki: (open: boolean) => page.after(() => page.draw(under(open))) };
}

describe("the foes' turn under what lies over the page", () => {
  for (const name of ["map", "deck", SETTINGS_DRAWER])
    it(`waits under the drawer "${name}", and goes on where it stood`, async () => {
      const { store, clock, page, passes, told } = await foesTurn();
      const at = clock.now(), view = store.replayer.view();
      await page.after(() => store.openDrawer(name));
      await passes(20_000);
      expect([clock.now() - at, told, store.getSnapshot().shell.busy]).toEqual([0, [], true]);
      expect(store.replayer.view()).toBe(view);
      await page.after(() => store.openDrawer(null));
      await passes(16);
      expect(clock.now() - at).toBeLessThanOrEqual(32);
      await passes(20_000);
      expect(told.length).toBeGreaterThan(0);
      expect(store.getSnapshot().shell.busy).toBe(false);
    });

  it("waits under the wiki", async () => {
    const { store, passes, told, wiki } = await foesTurn();
    await wiki(true);
    await passes(20_000);
    expect([told, store.getSnapshot().shell.busy]).toEqual([[], true]);
    await wiki(false);
    await passes(20_000);
    expect(store.getSnapshot().shell.busy).toBe(false);
  });

  it("waits under a page of settings of the game's own, which holds a page at rest as it likes", async () => {
    const { store, clock, page, passes, told } = await foesTurn({ ...tiny, views: { ...tiny.views, settings: () => null } });
    await page.after(() => store.openDrawer(SETTINGS_DRAWER));
    await passes(20_000);
    expect(told).toEqual([]);
    await page.after(() => store.openDrawer(null));
    await passes(20_000);
    await page.after(() => store.openDrawer(SETTINGS_DRAWER));
    const at = clock.now();
    await passes(500);
    expect(clock.now() - at).toBe(500);
  });
});

it("lets what lies over the page move on, and nothing under it", () => {
  const on = (...marks: string[]) => LIES_OVER.contains({ closest: (all: string) => (marks.some((m) => all.includes(m)) ? {} : null) } as unknown as Element);
  expect([on('data-region^="drawer-"'), on("data-drawer-beside"), on('data-region="corner"'), on("data-tip-open")]).toEqual([true, true, true, true]);
  expect([on("data-region=foe"), LIES_OVER.contains(null)]).toEqual([false, false]);
});
