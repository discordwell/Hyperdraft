// W, the wiki's key (wiki/glance.ts): pressed it opens the wiki, held it is a look.

import { afterEach, describe, expect, it, vi } from "vitest";
import type { GameClient } from "../src/game.ts";
import { later } from "../src/app/later.ts";
import { GLANCE_MS, wikiTakes } from "../src/wiki/glance.ts";
import { wiki } from "../src/wiki/store.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const framed: GameClient<TinyShape> = { ...tiny, wiki: { ...tiny.wiki, frame: later(async () => ({})) } };

/** W down at 1000 ms and up `held` ms later, which the page, busy for a second, hears at 2100; the wiki is drawn at `drawnAt`. */
function pressed(held: number, { store = testStore({ game: framed }).store, drawnAt = 1016 } = {}): void {
  const heard = new Map<string, (e: unknown) => void>();
  vi.stubGlobal("document", { querySelectorAll: () => [], activeElement: null });
  vi.stubGlobal("addEventListener", (type: string, told: (e: unknown) => void) => heard.set(type, told));
  vi.stubGlobal("removeEventListener", (type: string) => heard.delete(type));
  const frames: (() => void)[] = [];
  vi.stubGlobal("requestAnimationFrame", (told: () => void) => frames.push(told));
  const now = vi.spyOn(performance, "now").mockReturnValue(1000);
  const key = { key: "w", code: "KeyW", repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => {} };
  expect(wikiTakes(store, { ...key, timeStamp: 1000 })).toBe(true);
  now.mockReturnValue(drawnAt);
  for (const told of frames) told();
  now.mockReturnValue(2100);
  heard.get("keyup")!({ ...key, timeStamp: 1000 + held });
}

describe("the wiki's key", () => {
  afterEach(() => {
    wiki.close();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  // Regression (2026-12-24, both games on a slow machine): the first W opened the wiki and shut it at once, for the page
  // heard the key go up only when the wiki was drawn, and took it for one held down.
  it("opens it by a short press, however long the page takes to draw it", () => {
    pressed(80, { drawnAt: 2090 });
    expect(wiki.isOpen()).toBe(true);
  });

  // Regression (Delve!, 2026-12-24): the wiki opened over the list of UNDO at how to play, for under the list nothing is lit.
  it("shuts the list of UNDO before the page is read", () => {
    const { store } = testStore({ game: framed });
    store.newRun("regular", { seed: 2 });
    store.press(store.getSnapshot().legal[0]!.key);
    store.settleNow();
    expect(store.openWay(null)).toBe(true);
    let list: unknown = "unread";
    wiki.asksFirst(() => ((list = store.wayList()), null));
    pressed(80, { store });
    wiki.asksFirst(null);
    expect([wiki.isOpen(), list]).toEqual([true, null]);
  });

  it("is a look while it is held", () => {
    pressed(GLANCE_MS + 20);
    expect(wiki.isOpen()).toBe(false);
  });
});
