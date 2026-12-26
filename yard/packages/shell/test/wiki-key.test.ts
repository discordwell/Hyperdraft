// W, the wiki's key (src/wiki/glance.ts, src/wiki/key.ts): a tap opens the wiki, held down it is only a look.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { later } from "../src/app/later.ts";
import type { GameClient } from "../src/game.ts";
import { GLANCE_MS, isLooking, wikiTakes } from "../src/wiki/glance.ts";
import { wiki } from "../src/wiki/store.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const framed: GameClient<TinyShape> = { ...tiny, wiki: { ...tiny.wiki, frame: later(async () => ({})) } };
let page: EventTarget, clock = 0, frames: (() => void)[] = [];
/** W as the browser hands it on, with the time the keyboard gave it. */
const key = (type: "keydown" | "keyup", at = 0) => Object.defineProperty(Object.assign(new Event(type), { key: "w", code: "KeyW", repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false }), "timeStamp", { value: at }) as unknown as KeyboardEvent;

beforeEach(() => {
  [page, frames] = [new EventTarget(), []];
  vi.stubGlobal("document", { querySelectorAll: () => [], activeElement: null, body: null });
  vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
  vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
  vi.stubGlobal("requestAnimationFrame", (told: () => void) => frames.push(told));
  vi.spyOn(performance, "now").mockImplementation(() => clock);
});
afterEach(() => (wiki.asksFirst(null), wiki.close(), vi.unstubAllGlobals(), vi.restoreAllMocks()));

/** W down at 1000 and up `held` ms later, which the page hears at `heard`; the wiki is in sight from `seen` on, or not before. */
function press(held: number, { seen = 1016, heard = 1000 + held, store = testStore({ game: framed }).store }: { seen?: number | null; heard?: number; store?: ReturnType<typeof testStore>["store"] } = {}): boolean {
  clock = 1001;
  expect(wikiTakes(store, key("keydown", 1000))).toBe(true);
  if (seen !== null) for (const told of ((clock = seen), frames.splice(0))) told();
  clock = heard;
  page.dispatchEvent(key("keyup", 1000 + held));
  return wiki.isOpen();
}

describe("the wiki's key", () => {
  it("opens it at a tap, and held down is only a look", () => {
    expect(press(80)).toBe(true);
    wiki.close();
    expect(press(GLANCE_MS + 100)).toBe(false);
  });

  // Regression (2026-12-24, two games on a slow machine): drawing the wiki kept the page busy past the time a key counts as held, so a tap opened it and shut it again.
  it.each([["was drawn at once", 1016], ["was drawn as the key came up", 2090], ["is not drawn yet", null]])("leaves it open at a tap the page hears late, where it %s", (_, seen) => {
    expect(press(80, { seen, heard: 2100 })).toBe(true);
  });

  // Regression (2026-12-24): the wiki opened over the list of UNDO at how to play, for under the list nothing is lit.
  it("shuts the list of UNDO before the page is read", () => {
    const { store } = testStore({ game: framed });
    store.newRun("regular", { seed: 2 });
    store.press(store.getSnapshot().legal[0]!.key);
    store.settleNow();
    expect(store.openWay(null)).toBe(true);
    let list: unknown = "unread";
    wiki.asksFirst(() => ((list = store.wayList()), null));
    expect([press(80, { store }), list]).toEqual([true, null]);
  });

  // Regression (2026-12-24): W as the settings gave way to the page opened at how to play, for a page that is drawn and not yet on the glass is asked in vain what lies where.
  it.each([["let go meanwhile", true], ["held", false]])("waits for a page that is still coming, and opens over it once, %s", (_, lifted) => {
    const { store } = testStore({ game: framed }), heard = new Set<() => void>(), read: unknown[] = [];
    store.page = { ...store.page, follow: (told) => (heard.add(told), () => heard.delete(told)) };
    wiki.asksFirst(() => (read.push(store.turning), null));
    const turns = (to: typeof store.turning) => ((store.turning = to), [...heard].forEach((told) => told()));
    store.turning = "comes";
    expect([wikiTakes(store, key("keydown")), wikiTakes(store, key("keydown"))]).toEqual([true, true]);
    if (lifted) page.dispatchEvent(key("keyup"));
    turns("comes");
    expect([wiki.isOpen(), read]).toEqual([false, []]);
    turns("came");
    expect([wiki.isOpen(), read, isLooking()]).toEqual([true, ["came"], !lifted]);
    page.dispatchEvent(new Event("blur"));
  });
});
