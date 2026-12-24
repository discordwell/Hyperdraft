// The corner of a run's page (ui/RunBar.tsx `Corner`): the deck, the map, the rules and the menu, the keys of the first two,
// and the map spread over the page it is opened from (ui/Drawer.tsx `SpreadDrawer`).

import type { ReactNode } from "react";
import { createElement, useRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { DrawerLayer } from "../src/app/App.tsx";
import { StoreContext } from "../src/app/context.tsx";
import type { KeyPress } from "../src/app/keys.ts";
import { routeKey } from "../src/app/keys.ts";
import type { Store } from "../src/app/store.ts";
import { SETTINGS_DRAWER } from "../src/app/store.ts";
import type { CornerSays, GameShape, Views } from "../src/game.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { useEscape } from "../src/ui/escape.ts";
import { RunBar } from "../src/ui/RunBar.tsx";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { boxAt, render, tagsWith, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const SAYS: CornerSays = { deck: { n: 11, tip: { title: "Your deck", line: "" } }, map: { tip: { title: "Map", line: "" } } };
type Tiny = typeof tiny;
type TinyViews = Views<TinyShape>;

const withCorner = (corner: () => CornerSays | null = () => SAYS, more: Partial<TinyViews> = {}): Tiny => ({
  ...tiny,
  words: { ...tiny.words, drawers: { deck: "Deck", map: "Map" }, terms: { terms: {} } as never },
  views: { ...tiny.views, drawers: { ...tiny.views.drawers, map: () => createElement("i", { "data-drawn": "map" }) }, spread: { map: () => ({ at: { x: 40, y: 60, w: 900, h: 500 }, bar: 36 }) }, corner, ...more },
});
function inRun(game: Tiny) {
  const t = testStore({ game });
  t.store.newRun("regular", { seed: 1, mode: "fixture" });
  return t.store;
}
const press = (key: string, o: Partial<KeyPress> = {}): KeyPress => ({ key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => undefined, ...o });
const signs = (markup: string): string[] => [...markup.slice(markup.indexOf('data-region="corner"')).matchAll(/data-control="([^"]+)"/g)].map((m) => m[1]!);
const drawer = (store: Store<TinyShape>): string | null => store.getSnapshot().shell.drawer;
const on = (store: Store<TinyShape>, node: ReactNode) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, node);

describe("the corner", () => {
  it("is the deck, the map, the rules and the menu, in that order, after all else on the bar", () => {
    const store = inRun(withCorner());
    const bar = (says: CornerSays) => render(store, createElement(RunBar, { corner: says, right: createElement("b", null, "A FITTING") }));
    expect(signs(bar(SAYS))).toEqual(["deck", "map", "rules", "settings"]);
    expect(bar(SAYS).indexOf("A FITTING")).toBeLessThan(bar(SAYS).indexOf('data-region="corner"'));
    expect(signs(bar({ ...SAYS, map: null }))).toEqual(["deck", "rules", "settings"]);
  });

  it("draws the map's sign pressed on the map's own page", () => {
    const store = inRun(withCorner());
    const sign = (here: boolean) => tagsWith(render(store, createElement(RunBar, { corner: { ...SAYS, map: { ...SAYS.map!, here } } })), { "data-control": "map" })[0]!;
    expect(sign(true)).toContain('aria-pressed="true"');
    expect(sign(false)).not.toContain("aria-pressed");
  });
});

describe("the corner's keys", () => {
  it("open and shut the deck and the map, and go from one to the other", () => {
    const store = inRun(withCorner());
    const seen = ["m", "m", "d", "M", "Escape", "D", "d"].map((k) => (routeKey(store, press(k)), drawer(store)));
    expect(seen).toEqual(["map", null, "deck", "map", null, "deck", null]);
  });

  it("are nobody's in a game without the corner, in a field, with another key held, and off a run", () => {
    const plain = inRun(tiny);
    expect(routeKey(plain, press("m"))).toBe(false);
    const store = inRun(withCorner());
    vi.stubGlobal("HTMLInputElement", class { type = "search"; });
    for (const e of [press("m", { target: new HTMLInputElement() }), press("m", { ctrlKey: true }), press("d", { metaKey: true }), press("m", { altKey: true }), press("m", { repeat: true })]) routeKey(store, e);
    expect(drawer(store)).toBeNull();
    store.toTitle();
    routeKey(store, press("m"));
    expect(drawer(store)).toBeNull();
  });

  it("open nothing where their sign would not: on the map's page, on no map, over the menu, over a scene with the page to itself", () => {
    const keyed = (game: Tiny, key: string, first?: (s: Store<TinyShape>) => void): string | null => {
      const store = inRun(game);
      first?.(store);
      routeKey(store, press(key));
      return drawer(store);
    };
    expect(keyed(withCorner(() => ({ ...SAYS, map: { ...SAYS.map!, here: true } })), "m")).toBeNull();
    expect(keyed(withCorner(() => ({ ...SAYS, map: null })), "m")).toBeNull();
    expect(keyed(withCorner(() => null), "d")).toBeNull();
    expect(keyed(withCorner(), "m", (s) => s.openDrawer(SETTINGS_DRAWER))).toBe(SETTINGS_DRAWER);
    const scene = (bar: { readonly bar?: true }) => withCorner(() => SAYS, { over: () => ({ name: "scene", view: () => null, ...bar }) });
    expect(keyed(scene({}), "m")).toBeNull();
    expect(keyed(scene({ bar: true }), "m")).toBe("map");
  });

  it("end a replay the player did not start, as a press on the sign does", () => {
    const { store, clock } = testStore({ game: withCorner(), speed: "normal", replayer: createReplayer });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    while (store.getSnapshot().shell.busy) clock.advance(10);
    clock.advance(1000);
    expect(store.press("end")).toBeNull();
    expect(store.interceptsInput()).toBe(true);
    routeKey(store, press("m"));
    expect(drawer(store)).toBe("map");
    expect(store.interceptsInput()).toBe(false);
    expect(store.getSnapshot().shell.inert).toBe(false);
  });
});

describe("the map over a page", () => {
  const layer = (store: Store<TinyShape>) => on(store, createElement(DrawerLayer, { box: boxAt(1440, 900), name: "map" }));

  it("stands where the game says, under the live corner, with no head of its own", () => {
    const store = inRun(withCorner());
    store.openDrawer("map");
    const markup = render(store, layer(store));
    expect(tagsWith(markup, { "data-region": "drawer-map" })[0]).toMatch(/left:40px;top:60px;width:900px;height:500px/);
    expect(markup).toContain('data-drawn="map"');
    expect(markup).not.toContain('data-control="drawer-close"');
    expect(signs(markup)).toEqual(["deck", "map", "rules", "settings"]);
    expect(tagsWith(markup, { "data-control": "map" })[0]).toContain('aria-pressed="true"');
  });

  it.each([["the sign it was opened by", "data-control", "map"], ["the page beside it", "data-region", "drawer-beside"]])("goes at a press on %s", async (_, attr, value) => {
    const store = inRun(withCorner());
    store.openDrawer("map");
    const page = await mounted(layer(store));
    await page.point(attr, value);
    await page.click();
    expect(drawer(store)).toBeNull();
  });
});

// Regression (2026-12-24): with the deck's drawer open over a deck a card is picked from, one Escape shut the drawer and
// put the picked card back.
describe("Escape on a page that shuts something by it", () => {
  it("is the drawer's while one is open over the page, and the page's with the next", () => {
    const heard: ((e: object) => void)[] = [];
    vi.stubGlobal("addEventListener", (_: string, fn: (e: object) => void, how?: { capture?: boolean }) => void (how?.capture === true ? heard.unshift(fn) : heard.push(fn)));
    vi.stubGlobal("removeEventListener", () => undefined);
    let under = true;
    let shut = 0;
    return mounted(createElement(() => {
      const at = useRef({ closest: () => (under ? {} : null) } as unknown as Element);
      useEscape(at, () => void shut++);
      return null;
    })).then(() => {
      // The shell's own Escape has shut the drawer by the time the page hears the key.
      const escape = () => heard.forEach((fn, i) => (fn({ key: "Escape", defaultPrevented: false, preventDefault: () => undefined }), i === 0 && (under = false)));
      escape();
      expect(shut).toBe(0);
      escape();
      expect(shut).toBe(1);
    });
  });
});
