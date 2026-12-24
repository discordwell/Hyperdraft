// W, the wiki's key (wiki/glance.ts): a tap opens the wiki, held down it is only a look.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GLANCE_MS, wikiTakes } from "../src/wiki/glance.ts";
import { wiki } from "../src/wiki/store.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

const { store } = testStore({ game: { ...tiny, wiki: { ...tiny.wiki, frame: {} as never } } as never });
let clock = 0;
let page: EventTarget;
/** What waits for the page to be drawn again. */
let frame: (() => void)[] = [];

/** W as the browser hands it on: pressed at `timeStamp` by the keyboard's clock, whenever the page gets to it. */
const key = (type: "keydown" | "keyup", timeStamp: number) => Object.assign(new Event(type), { key: "w", code: "KeyW", repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, stamp: timeStamp });
const stamped = (e: ReturnType<typeof key>) => Object.defineProperty(e, "timeStamp", { value: e.stamp }) as unknown as KeyboardEvent;
/** Down and up again, each at the keyboard's time and at the time the page came to it; `drawn`: when the wiki came into sight between. */
function press(down: { at: number; read: number }, up: { at: number; read: number }, drawn: number | null): void {
  clock = down.read;
  expect(wikiTakes(store, stamped(key("keydown", down.at)))).toBe(true);
  if (drawn !== null) {
    clock = drawn;
    for (const f of frame.splice(0)) f();
  }
  clock = up.read;
  page.dispatchEvent(stamped(key("keyup", up.at)));
}

describe("the wiki's key", () => {
  beforeEach(() => {
    page = new EventTarget();
    frame = [];
    vi.stubGlobal("requestAnimationFrame", (f: () => void) => frame.push(f));
    vi.spyOn(performance, "now").mockImplementation(() => clock);
    vi.stubGlobal("document", { activeElement: null, body: null, querySelectorAll: () => [] });
    vi.stubGlobal("addEventListener", page.addEventListener.bind(page));
    vi.stubGlobal("removeEventListener", page.removeEventListener.bind(page));
  });
  afterEach(() => {
    wiki.close();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("opens the wiki at a tap, and shuts it again when it is let go after being held", () => {
    press({ at: 100, read: 101 }, { at: 180, read: 181 }, 117);
    expect(wiki.isOpen()).toBe(true);
    wiki.close();
    press({ at: 1000, read: 1001 }, { at: 1100 + GLANCE_MS, read: 1101 + GLANCE_MS }, 1017);
    expect(wiki.isOpen()).toBe(false);
  });

  // Regression (2026-12-24, Last Train): drawing the wiki for the first time kept the page busy past the time a key counts
  // as held, so a tap opened it and shut it again before it was seen.
  it("leaves it open at a tap on a page that took long to draw it", () => {
    const late = 101 + 2 * GLANCE_MS;
    press({ at: 100, read: 101 }, { at: 180, read: late }, null);
    expect(wiki.isOpen()).toBe(true);
    wiki.close();
    press({ at: 100, read: 101 }, { at: 180, read: late }, 117);
    expect(wiki.isOpen()).toBe(true);
  });

  it("leaves it open at a key held only until the wiki came into sight", () => {
    press({ at: 100, read: 101 }, { at: 140 + 2 * GLANCE_MS, read: 141 + 2 * GLANCE_MS }, 100 + 2 * GLANCE_MS);
    expect(wiki.isOpen()).toBe(true);
  });
});
