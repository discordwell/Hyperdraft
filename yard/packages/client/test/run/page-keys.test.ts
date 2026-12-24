// What a key does over the pages of a run (shared/app/page-keys.ts), as somebody who opened the map over every one of
// them found it, 2026-12-24: M in the opening turned its pictures on unread; Escape with a lead's card turned up on the
// map shut the map and left the card's reader nowhere; and the calendar held large was put away by looking at the map.

import { createElement } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { pageKey } from "../../src/shared/app/page-keys.ts";
import { BETWEEN, FIGHT } from "../../src/shared/app/parts.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import { MapOver } from "../../src/run/hub/MapOver.tsx";
import { RESTS_MS, titleComes } from "../../src/run/title-key.ts";
import { mounted } from "../../../shell/test/mounted.ts";
import { assets, enc, frameAt, s1 } from "../encounter/helpers.ts";
import { frameSessions } from "../shared/frames.ts";
import { testStore } from "../shared/store-runs.ts";

beforeAll(async () => {
  await assets();
  await BETWEEN.load();
});

const NOTHING = (): void => undefined;
const press = (store: Store, key: string): void => pageKey({ key, repeat: false, altKey: false, ctrlKey: false, metaKey: false, target: null, preventDefault: NOTHING } as unknown as KeyboardEvent, store);

describe("a key over a page", () => {
  afterEach(() => void vi.unstubAllGlobals());
  beforeAll(() => {
    for (const name of ["HTMLInputElement", "HTMLTextAreaElement", "HTMLButtonElement"]) if (!(name in globalThis)) (globalThis as unknown as Record<string, unknown>)[name] = class {};
  });

  it("does nothing in the opening where it is a sign's, and goes on where it is any other", () => {
    let coming = false;
    vi.stubGlobal("document", { querySelector: () => (coming ? {} : null) });
    const { store } = testStore();
    store.newRun("regular", { seed: 1 });
    const first = store.getSnapshot().prologue;
    expect(first).not.toBeNull();
    for (const key of ["m", "M", "d", "k"]) press(store, key);
    expect(store.getSnapshot().prologue).toBe(first);
    expect(store.getSnapshot().drawer).toBeNull();
    coming = true;
    press(store, "j");
    expect(store.getSnapshot().prologue, "a picture still on its way is not gone past unseen").toBe(first);
    coming = false;
    press(store, "j");
    expect(store.getSnapshot().prologue).not.toBe(first);
  });

  // Regression (2026-12-24): E ended the turn, and K opened his deck, with a card still held over a man.
  it("does nothing under a card in the air, and all it does once that is let go", async () => {
    await FIGHT.load();
    const { store } = s1();
    const uid = enc(store).hand[0]!.uid, at = { x: 0, y: 0, w: 1, h: 1 }, drag = FIGHT.got()!.dragOf(store);
    const before = store.getSnapshot();
    drag.set({ uid, from: "hand", x: 0, y: 0, took: at, home: at, zone: null, target: null });
    for (const key of ["e", "k", "m", "1", "p"]) press(store, key);
    const now = store.getSnapshot();
    expect([now.drawer, now.selected, enc(store).turn]).toEqual([null, null, before.view!.encounter!.turn]);
    drag.set(null);
    press(store, "k");
    expect(store.getSnapshot().drawer).toBe("deck");
  });

  // Regression (somebody who plays him, 2026-12-24): with the deck open Z did nothing.
  it("shuts what lies open by Z, and takes the step back by the next", async () => {
    await FIGHT.load();
    const { store } = s1();
    const { legal } = store.getSnapshot().obs!;
    expect(store.press(legal.find((l) => l.action.t === "endTurn")!.key)).toBeNull();
    const { turn } = enc(store);
    store.openDrawer("deck");
    press(store, "z");
    expect([store.getSnapshot().drawer, enc(store).turn]).toEqual([null, turn]);
    press(store, "z");
    expect(enc(store).turn).toBe(turn - 1);
  });

  it("puts a lead's card on the map back first, and then the map", { timeout: 60_000 }, async () => {
    const { store } = testStore();
    const at = [...frameSessions((o) => o.screen.view === "reward" && o.run.day > 1)].find(({ session }) => (session.city(false)?.obs.screen as { leads?: readonly unknown[] }).leads?.length)!;
    store.load(at.session);
    store.toggleMap();
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frameAt(1728, 934) }, createElement(MapOver))));
    await page.clicked("data-pin", {});
    const cards = () => page.of("div").filter((d) => d["data-region"] === "lead-pop").length;
    expect(cards()).toBe(1);
    await page.key("Escape", (e) => pageKey(e, store));
    expect([cards(), store.getSnapshot().drawer]).toEqual([0, "map"]);
    await page.key("Escape", (e) => pageKey(e, store));
    expect(store.getSnapshot().drawer).toBeNull();
  });

  it("opens the map over the calendar held large, and goes back to it", () => {
    const { store } = testStore();
    store.load([...frameSessions((o) => o.screen.view === "board" && o.screen.caller === undefined)][0]!.session);
    store.goHub({ at: "office", calendar: true });
    press(store, "m");
    expect(store.getSnapshot().hub).toEqual({ at: "map" });
    press(store, "m");
    expect(store.getSnapshot().hub).toEqual({ at: "office", calendar: true });
  });
});

describe("Enter on the title", () => {
  afterEach(() => void vi.unstubAllGlobals());
  /** How often the lit choice was taken, with `focused` under the keyboard. */
  const taken = (focused: unknown = null) => {
    const click = vi.fn();
    const body = {};
    vi.stubGlobal("document", { body, activeElement: focused ?? body, querySelector: (q: string) => (q.includes("[data-lit]") ? { click } : null) });
    press(testStore().store, "Enter");
    return click.mock.calls.length;
  };

  it("takes the lit choice where nothing is focused, and leaves a focused button its own", () => {
    titleComes(false);
    expect([taken(), taken({})]).toEqual([1, 0]);
  });

  it("takes nothing in the first second after a run or the tutorial", () => {
    const now = vi.spyOn(performance, "now").mockReturnValue(5000);
    titleComes(true);
    now.mockReturnValue(5000 + RESTS_MS - 1);
    expect(taken()).toBe(0);
    now.mockReturnValue(5000 + RESTS_MS);
    expect(taken()).toBe(1);
    now.mockRestore();
    titleComes(false);
  });
});
