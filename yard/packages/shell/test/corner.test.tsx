// The corner of a run's page (app/corner.ts, ui/Corner.tsx): deck, map, wiki, menu, the keys of the first two, and a map
// that takes the whole page it is opened over (ui/Drawer.tsx). The whole of it by hand, on a page that is drawn, is
// gfx/input/corner.spec.ts.

import type { ReactNode } from "react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import { hasCorner } from "../src/app/corner.ts";
import type { KeyPress } from "../src/app/keys.ts";
import { routeKey } from "../src/app/keys.ts";
import { later } from "../src/app/later.ts";
import type { Store } from "../src/app/store.ts";
import { SETTINGS_DRAWER } from "../src/app/store.ts";
import type { DesignBox, GameShape, Views } from "../src/game.ts";
import { keptDrawer } from "../src/kept/shelf.ts";
import { boxOf } from "../src/layout/screens.ts";
import { skinCss } from "../src/theme/css.ts";
import { Corner, CornerLayer } from "../src/ui/Corner.tsx";
import { drags } from "../src/ui/drag.ts";
import { Tips } from "../src/ui/Tip.tsx";
import { UndoButton } from "../src/ui/UndoButton.tsx";
import { Sign } from "../src/wiki/signs.tsx";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny, tinySkin } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";
import { cornerFaults } from "../gfx/corner-signs.ts";

type Tiny = typeof tiny;
type Says = Parameters<typeof Corner>[0];

const boxOn = (w: number, h: number): DesignBox => {
  const r = boxOf({ w, h }, ["desk", "phone"]);
  if (!r.ok) throw new Error(`no box at ${w} by ${h}`);
  return r.box;
};
const DESK = boxOn(1440, 900);
const PHONE = boxOn(844, 390);

const withCorner = (says: Says = { deck: { n: 11 } }, more: Partial<Views<TinyShape>> = {}): Tiny => ({
  ...tiny,
  words: { ...tiny.words, drawers: { deck: "Deck", map: "Map" }, terms: { terms: {} } as never },
  views: { ...tiny.views, drawers: { ...tiny.views.drawers, map: () => createElement("i", { "data-drawn": "map" }) }, full: ["map"], corner: () => createElement(Corner, says), ...more },
});
function inRun(game: Tiny): Store<TinyShape> {
  const { store } = testStore({ game });
  store.newRun("regular", { seed: 1, mode: "fixture" });
  return store;
}
const on = (store: Store<TinyShape>, box: DesignBox, node: ReactNode) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, node));
const layer = (store: Store<TinyShape>, box = DESK, panel: "covers" | "bar" | null = null) => on(store, box, createElement(CornerLayer, { box, fight: true, panel, inert: false }));
const drawer = (store: Store<TinyShape>): string | null => store.getSnapshot().shell.drawer;

describe("the corner", () => {
  it("stands on every page of a run and on no other", () => {
    const store = inRun(withCorner());
    const at = () => hasCorner(store.game.views, store.getSnapshot());
    expect(at()).toBe(true);
    expect(hasCorner(tiny.views, store.getSnapshot())).toBe(false);
    const ended: Views<TinyShape> = { ...store.game.views, route: () => ({ view: "ending" }) };
    expect(hasCorner(ended, store.getSnapshot())).toBe(true);
    store.toTitle();
    expect(at()).toBe(false);
  });

  it("is live over the page, over a panel that leaves it the bar and over an open drawer, and under any other panel", () => {
    const store = inRun(withCorner());
    const live = (panel: "covers" | "bar" | null = null) => !tagsWith(render(store, layer(store, DESK, panel)), { "data-region": "corner" })[0]!.includes("inert");
    expect([live(), live("bar"), live("covers")]).toEqual([true, true, false]);
    store.openDrawer("deck");
    expect(live()).toBe(true);
    store.openDrawer(SETTINGS_DRAWER);
    expect(live()).toBe(true);
    // A page of settings of the game's own has its own way out.
    const own = inRun(withCorner(undefined, { settings: () => null }));
    own.openDrawer(SETTINGS_DRAWER);
    expect(tagsWith(render(own, layer(own)), { "data-region": "corner" })[0]).toContain("inert");
    // So has the page of a run he kept, which an ending opens (2026-12-24: on a phone the four signs lay over its CLOSE and DELETE).
    store.openDrawer(keptDrawer("r-1"));
    expect(live()).toBe(false);
  });

  // Regression (2026-12-24, three times): the settings' sign, then the wiki's, did not say that what it opens was open, and
  // the wiki has no cross of its own under the corner: nothing said how to leave it.
  it("has the sign of what is open say so, the wiki's by a cross for its book, and shut it by the same press", async () => {
    const store = inRun({ ...withCorner(), wiki: { frame: later(async () => ({})) } as never }), page = await mounted(layer(store));
    const [, cross] = / d="([^"]+)"/.exec(render(store, createElement(Sign, { name: "x" })))!;
    const says = () => [...["deck", "rules", "settings"].filter((name) => page.of("button").find((b) => b["data-control"] === name)!["aria-expanded"] === "true"), ...(page.of("path").some((p) => p["d"] === cross) ? ["a cross"] : [])];
    for (const [name, open] of [["deck", ["deck"]], ["rules", ["rules", "a cross"]], ["settings", ["settings"]]] as const) {
      expect(says(), `before ${name}`).toEqual([]);
      await page.point("data-control", name);
      await page.click();
      expect(says(), name).toEqual(open);
      await page.click();
    }
    expect(says()).toEqual([]);
  });

  // Seen in a game, 2026-12-24: its own UNDO hung over the sign that shuts the open deck.
  it("shows no UNDO over an open drawer, not the game's own either", () => {
    const store = inRun(withCorner(undefined, { corner: () => createElement(UndoButton, {}) }));
    const [, covered] = /\[data-region="corner"\]\[([\w-]+)\] \[data-control="undo"\] \{ visibility: hidden; \}/.exec(skinCss(tinySkin))!;
    const shows = (open: string | null): boolean => (store.openDrawer(open), !tagsWith(render(store, layer(store)), { "data-region": "corner" })[0]!.includes(covered!));
    expect([null, "deck", null, SETTINGS_DRAWER].map(shows)).toEqual([true, false, true, false]);
  });

  // Regression (a player's report, 2026-12-24): the deck open over the map's own page, a press on the map's sign to get back did nothing.
  it("has the map's sign shut what lies over the map's own page, and stand pressed there again", async () => {
    const store = inRun(withCorner({ map: { here: true } }));
    const page = await mounted(layer(store)), map = () => page.of("button").find((b) => b["data-control"] === "map")!["aria-pressed"];
    expect(map()).toBe("true");
    await page.point("data-control", "deck");
    await page.click();
    expect([drawer(store), map()]).toEqual(["deck", "false"]);
    await page.point("data-control", "map");
    await page.click();
    expect([drawer(store), map()]).toEqual([null, "true"]);
    await page.click();
    expect(drawer(store)).toBeNull();
  });

  // Regression (2026-12-24, walked): a pile looked through in a fight was gone once the map opened over it was shut.
  it("gives back the pile it was opened over once it is shut, by the same press, Escape or a press beside it", () => {
    const store = inRun(withCorner());
    for (const shut of [() => store.openDrawer("map"), () => store.cancel(), () => store.openDrawer(null)]) {
      store.openDrawer("discard");
      store.openDrawer("deck");
      store.openDrawer("map");
      shut();
      expect(drawer(store)).toBe("discard");
      store.cancel();
      expect(drawer(store)).toBeNull();
    }
    store.openDrawer("discard");
    store.openDrawer(SETTINGS_DRAWER);
    store.toTitle();
    store.openDrawer(SETTINGS_DRAWER);
    store.cancel();
    expect(drawer(store), "the run is left").toBeNull();
  });

  // Regression (two players' looks at a phone, 2026-12-26): the deck, which that game calls otherwise, came back as the settings
  // were shut that had been opened last, and the press on the page's button fell on it.
  it("does not give back what another of its signs had opened, whatever the game calls that", async () => {
    const more = { drawers: { ...tiny.views.drawers, hers: () => null, map: () => null } } as Partial<Views<TinyShape>>;
    const store = inRun(withCorner({ deck: { opens: "hers" } }, more)), page = await mounted(layer(store)), press = async (name: string) => (await page.point("data-control", name), await page.click(), drawer(store));
    for (const last of ["map", "settings"]) {
      expect(await press("deck")).toBe("hers");
      if (last === "settings") expect(await press("map")).toBe("map");
      expect(await press(last)).toBe(last);
      expect(await press(last), `${last} shut`).toBeNull();
    }
    store.openDrawer("discard");
    expect([await press("deck"), await press("deck")], "a pile of the page's own").toEqual(["hers", "discard"]);
  });

  // Regression (a player's look at a phone, 2026-12-24): with a stop's words open on the map, the first press on the map's
  // sign shut the words alone, and the sign seemed dead.
  it("has a finger's press on the deck's and the map's sign do its own while an explanation is open, and shut that too", () => {
    const store = inRun(withCorner());
    store.openDrawer("map");
    const drawn = render(store, layer(store, PHONE));
    const pressed = (name: string) => {
      const [win, doc] = [new EventTarget(), new EventTarget()];
      const tips = new Tips({ win, doc });
      tips.show(tips.id(), { title: "Fight", line: "" }, { isConnected: true } as HTMLElement, true);
      const tag = tagsWith(drawn, { "data-control": name })[0]!;
      const sign = { matches: () => true, getAttribute: () => null, hasAttribute: () => false, closest: (what: string): unknown => (/^\[[\w-]+\]$/.test(what) && tag.includes(` ${what.slice(1, -1)}="`) ? sign : null) };
      const down = Object.assign(new Event("pointerdown", { cancelable: true }), { pointerType: "touch", button: 0 });
      Object.defineProperty(down, "target", { value: sign });
      doc.dispatchEvent(down);
      const click = new Event("click", { cancelable: true });
      win.dispatchEvent(click);
      return { words: tips.get(), lost: down.defaultPrevented || click.defaultPrevented };
    };
    for (const name of ["deck", "map"]) expect(pressed(name), name).toEqual({ words: null, lost: false });
  });
});

describe("the corner's keys", () => {
  afterEach(() => {
    drags.set(null);
    vi.unstubAllGlobals();
  });
  const press = (key: string, o: Partial<KeyPress> = {}): KeyPress => ({ key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => undefined, ...o });
  /** The page a key finds the signs on: the corner as the shell draws it now, each live sign's press its drawer's. */
  function shown(store: Store<TinyShape>, panel: "covers" | "bar" | null = null): Store<TinyShape> {
    vi.stubGlobal("document", {
      querySelector: (what: string) => {
        const name = /data-control="(\w+)"/.exec(what)![1]!;
        if (!hasCorner(store.game.views, store.getSnapshot())) return null;
        const drawn = render(store, layer(store, DESK, panel)), sign = tagsWith(drawn, { "data-control": name })[0];
        const here = sign?.includes('aria-pressed="true"') === true;
        return sign === undefined || tagsWith(drawn, { "data-region": "corner" })[0]!.includes("inert") ? null : { closest: () => null, click: () => void (here || store.send({ kind: "drawer", open: name })) };
      },
    });
    return store;
  }
  /** The drawer that key leaves open on that page. */
  const keyed = (store: Store<TinyShape>, e: KeyPress, panel?: "covers" | "bar" | null): string | null => (routeKey(shown(store, panel), e), drawer(store));

  it("open and shut the deck and the map, and go from the one to the other", () => {
    const store = inRun(withCorner());
    expect(["m", "m", "d", "M", "Escape", "D", "d"].map((k) => keyed(store, press(k)))).toEqual(["map", null, "deck", "map", null, "deck", null]);
  });

  it("open nothing where their sign would not: on the map's page, on no map, over the menu, under a panel, with a card held", () => {
    const over = inRun(withCorner());
    over.openDrawer(SETTINGS_DRAWER);
    // The shell's own settings are a drawer like another: the key goes from it to the map.
    expect(keyed(over, press("m"))).toBe("map");
    const own = inRun(withCorner(undefined, { settings: () => null }));
    own.openDrawer(SETTINGS_DRAWER);
    expect(keyed(own, press("m"))).toBe(SETTINGS_DRAWER);
    expect(keyed(inRun(withCorner({ map: { here: true } })), press("m"))).toBeNull();
    expect(keyed(inRun(withCorner({ map: null })), press("m"))).toBeNull();
    expect(keyed(inRun(withCorner()), press("m"), "covers")).toBeNull();
    expect(keyed(inRun(withCorner()), press("m"), "bar")).toBe("map");
    const held = { uid: 1, from: "hand", x: 0, y: 0, grab: { x: 0, y: 0 }, w: 10, h: 10, over: null } as const;
    drags.set(held);
    expect(keyed(inRun(withCorner()), press("m"))).toBeNull();
    // One a click took up goes with the pointer and is up as one the keys took up is.
    drags.set({ ...held, carried: true });
    expect(keyed(inRun(withCorner()), press("m"))).toBe("map");
  });
});

// 2026-12-25: four signs in a column whose left edges were not quite one under the other were said to stand in another order.
it("is read from the top down where its signs stand in a column, and from left to right in a row", () => {
  const page = { top: 0, right: 1440 }, column = (...names: string[]) => names.map((name, i) => ({ name, x: 1390 - (i % 2) * 6, y: 8 + i * 50, right: 1430 })), row = (...names: string[]) => names.map((name, i) => ({ name, x: 1386 - (names.length - 1 - i) * 50, y: 8, right: 1430 - (names.length - 1 - i) * 50 }));
  for (const stood of [column, row]) {
    expect(cornerFaults(stood("deck", "map", "rules", "settings"), page)).toEqual([]);
    expect(cornerFaults(stood("deck", "settings"), page), "a game with no map and no wiki").toEqual([]);
    expect(cornerFaults(stood("deck", "rules", "map", "settings"), page)).toEqual(["they stand deck, rules, map, settings"]);
    expect(cornerFaults(stood("deck", "map", "rules", "settings"), { top: 0, right: 1600 })).toEqual(["they stand 170 px from the right edge and 8 px from the top"]);
  }
});
