// The corner of a run's page (app/corner.ts, ui/Corner.tsx): deck, map, wiki, menu, the keys of the first two, and a map
// that takes the whole page it is opened over (ui/Drawer.tsx). The whole of it by hand, on a page that is drawn, is
// gfx/input/corner.spec.ts.

import type { ReactNode } from "react";
import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DrawerLayer } from "../src/app/App.tsx";
import { BoxContext } from "../src/app/box.ts";
import { StoreContext } from "../src/app/context.tsx";
import { hasCorner, onTheMap } from "../src/app/corner.ts";
import type { KeyPress } from "../src/app/keys.ts";
import { routeKey } from "../src/app/keys.ts";
import { later } from "../src/app/later.ts";
import type { Store } from "../src/app/store.ts";
import { SETTINGS_DRAWER } from "../src/app/store.ts";
import type { DesignBox, GameShape, Views } from "../src/game.ts";
import { keptDrawer } from "../src/kept/shelf.ts";
import { boxOf } from "../src/layout/screens.ts";
import { createReplayer } from "../src/stage/timeline.ts";
import { skinCss } from "../src/theme/css.ts";
import { Corner, CornerLayer } from "../src/ui/Corner.tsx";
import { fullDrawer } from "../src/ui/Drawer.tsx";
import { drags } from "../src/ui/drag.ts";
import { RunBar } from "../src/ui/RunBar.tsx";
import { Tips } from "../src/ui/Tip.tsx";
import { UndoButton } from "../src/ui/UndoButton.tsx";
import { FRAME_SIGNS } from "../src/wiki/signs.tsx";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny, tinySkin } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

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
const signs = (markup: string): string[] => [...markup.matchAll(/data-control="([^"]+)"/g)].map((m) => m[1]!);
const drawer = (store: Store<TinyShape>): string | null => store.getSnapshot().shell.drawer;

describe("the corner", () => {
  it("is the deck, the map, the wiki and the menu, in that order", () => {
    const store = inRun(withCorner());
    expect(signs(render(store, layer(store)))).toEqual(["deck", "map", "rules", "settings"]);
    const mapless = inRun(withCorner({ deck: { n: 11 }, map: null }));
    expect(signs(render(mapless, layer(mapless)))).toEqual(["deck", "rules", "settings"]);
  });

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

  it("has the map's sign pressed on the map's own page, where a press does nothing", async () => {
    const page = (route: Views<TinyShape>["route"]) => inRun(withCorner(undefined, { route }));
    const sign = (store: Store<TinyShape>) => tagsWith(render(store, layer(store)), { "data-control": "map" })[0]!;
    const map = page(() => ({ view: "run" }));
    expect(sign(map)).toContain('aria-pressed="true"');
    expect(sign(page(() => ({ view: "reward" })))).not.toContain("aria-pressed");
    // A stop of a run drawn on the run's own view is no map.
    const stop = page(() => ({ view: "run", part: "stop" }));
    expect(onTheMap(stop.game.views, stop.getSnapshot())).toBe(false);
    const drawn = await mounted(layer(map));
    await drawn.point("data-control", "map");
    await drawn.click();
    expect(drawer(map)).toBeNull();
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

  it("opens a drawer of the game's own name, and shuts it by the same press", async () => {
    const store = inRun(withCorner({ deck: { n: 3, opens: "gang" } }, { drawers: { gang: () => null, map: () => null } }));
    const page = await mounted(layer(store));
    const open = () => page.of("button").map((b) => [b["data-control"], b["aria-expanded"]]).slice(0, 2);
    await page.point("data-control", "deck");
    await page.click();
    expect([drawer(store), open()]).toEqual(["gang", [["deck", "true"], ["map", "false"]]]);
    await page.click();
    expect([drawer(store), open()]).toEqual([null, [["deck", "false"], ["map", "false"]]]);
  });

  // Regression (a player's look at a phone, 2026-12-24): the book stayed as it was while the wiki was open, and the wiki has
  // no cross of its own under the corner: nothing said how to leave it.
  it("has the wiki's sign stand pressed as the deck's does while the wiki is open, a cross for its book", async () => {
    const store = inRun({ ...withCorner(), wiki: { frame: later(async () => ({})) } as never }), page = await mounted(layer(store));
    const CROSS = FRAME_SIGNS.x.props.d;
    const stands = () => {
      const [deck, , rules] = page.styles("data-control").map((s) => s["background"]);
      return { open: page.of("button").find((b) => b["data-control"] === "rules")!["aria-expanded"], cross: page.of("path").some((p) => p["d"] === CROSS), pressed: { deck, rules } };
    };
    const shut = { open: "false", cross: false, pressed: { deck: undefined, rules: undefined } };
    expect(stands()).toEqual(shut);
    await page.point("data-control", "rules");
    await page.click();
    expect(stands()).toEqual({ open: "true", cross: true, pressed: { deck: undefined, rules: "var(--ground)" } });
    await page.click();
    expect(stands()).toEqual({ ...shut, pressed: { deck: undefined, rules: "" } });
    await page.point("data-control", "deck");
    await page.click();
    expect(stands().pressed.deck).toBe("var(--ground)");
  });

  // Regression (a game's lead, 2026-12-24): the settings' sign alone did not show, nor say, that what it opens was open.
  it("has the settings' sign lit while they are open, as the others are, and shut them by the same press", async () => {
    const store = inRun(withCorner());
    const page = await mounted(layer(store)), menu = () => page.of("button").find((b) => b["data-control"] === "settings")!["aria-expanded"];
    const lit = () => tagsWith(render(store, layer(store)), { "data-control": "settings" })[0]!.includes("inset 0 0 0 2px");
    expect([menu(), lit()]).toEqual(["false", false]);
    await page.point("data-control", "settings");
    await page.click();
    expect([drawer(store), menu(), lit()]).toEqual([SETTINGS_DRAWER, "true", true]);
    await page.click();
    expect([drawer(store), menu(), lit()]).toEqual([null, "false", false]);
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

  // Regression (a player's look at a phone, 2026-12-24): with a stop's words open on the map, the first press on the map's
  // sign shut the words alone, and the sign seemed dead.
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

  // Seen in a game, 2026-12-24: its own UNDO hung over the sign that shuts the open deck.
  it("shows no UNDO over an open drawer, not the game's own either, and shows it again once that is shut", () => {
    const own = createElement(UndoButton, {}), store = inRun(withCorner(undefined, { corner: () => own }));
    const [, covered] = /\[data-region="corner"\]\[([\w-]+)\] \[data-control="undo"\] \{ visibility: hidden; \}/.exec(skinCss(tinySkin))!;
    const shows = (): boolean => {
      const drawn = render(store, layer(store));
      expect(signs(drawn)).toEqual(["undo"]);
      return !tagsWith(drawn, { "data-region": "corner" })[0]!.includes(covered!);
    };
    const at = [shows()];
    for (const open of ["deck", null, SETTINGS_DRAWER, null]) at.push((store.openDrawer(open), shows()));
    expect(at).toEqual([true, false, true, false, true]);
  });

  it("has its place kept free at the bar's end, where a bar without one has the wiki and the menu", () => {
    const bar = (game: Tiny) => {
      const store = inRun(game);
      return render(store, createElement(RunBar, { right: createElement("b", null, "A FITTING") }));
    };
    expect(bar(withCorner())).toContain("data-corner-room");
    expect(signs(bar(withCorner()))).toEqual([]);
    const { corner: _, ...views } = withCorner().views;
    expect(signs(bar({ ...withCorner(), views }))).toEqual(["rules", "settings"]);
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

  it("are nobody's in a game without the corner, in a field, with another key held, once the game has taken them, and off a run", () => {
    expect(routeKey(shown(inRun(tiny)), press("m"))).toBe(false);
    vi.stubGlobal("HTMLInputElement", class { type = "search"; });
    const others = [press("m", { target: new HTMLInputElement() }), press("m", { ctrlKey: true }), press("d", { metaKey: true }), press("m", { altKey: true }), press("m", { repeat: true }), press("d", { defaultPrevented: true })];
    expect(others.map((e) => keyed(inRun(withCorner()), e))).toEqual(others.map(() => null));
    const store = inRun(withCorner());
    store.toTitle();
    expect(keyed(store, press("m"))).toBeNull();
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

  it("leave a replay the player did not start where it is, as a press on the sign does", () => {
    const { store, clock } = testStore({ game: withCorner(), speed: "normal", replayer: createReplayer });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    while (store.getSnapshot().shell.busy) clock.advance(10);
    clock.advance(1000);
    expect(store.press("end")).toBeNull();
    expect(store.interceptsInput()).toBe(true);
    expect(keyed(store, press("m"))).toBe("map");
    // A press on the map is the map's, and Space hurries nothing under it.
    expect([store.interceptsInput(), store.getSnapshot().shell.busy]).toEqual([false, true]);
    routeKey(store, press(" "));
    expect(store.getSnapshot().shell.busy).toBe(true);
    expect(keyed(store, press("m"))).toBeNull();
    expect(store.interceptsInput()).toBe(true);
  });
});

describe("a drawer that takes the page", () => {
  const opened = (game: Tiny): Store<TinyShape> => {
    const store = inRun(game);
    store.openDrawer("map");
    return store;
  };
  const drawn = (store: Store<TinyShape>, box: DesignBox) => render(store, on(store, box, createElement(DrawerLayer, { box, name: "map" })));

  it("stands whole over the page under the corner, with no head on a desk and its title in the corner's row on a phone", () => {
    const desk = drawn(opened(withCorner()), DESK), phone = drawn(opened(withCorner()), PHONE);
    expect(tagsWith(desk, { "data-region": "drawer-map" })[0]).toMatch(/top:64px;right:28px;bottom:28px;left:28px/);
    expect(desk).toContain('data-drawn="map"');
    expect(desk).not.toContain("<h2");
    expect(tagsWith(phone, { "data-region": "drawer-map" })[0]).toContain("inset:0");
    expect(phone).toContain("MAP</h2>");
    // What its view lays itself out in is what the frame leaves it.
    expect(fullDrawer(DESK.size, false)).toEqual({ w: DESK.size.w - 2 * 28 - 2 * 12 - 8, h: DESK.size.h - 64 - 28 - 2 * 12 - 8 });
  });

  it("stands alone where the game says", () => {
    const at = { x: 40, y: 60, w: 900, h: 500 };
    const markup = drawn(opened(withCorner(undefined, { full: { map: () => at } })), DESK);
    expect(tagsWith(markup, { "data-region": "drawer-map" })[0]).toMatch(/left:40px;top:60px;width:900px;height:500px/);
    expect(markup).not.toMatch(/class="ink"|<h2|drawer-close/);
  });

  it("is a drawer like the others where the game says null, as on a desk for a map that takes a phone's page", () => {
    const at = { x: 0, y: 0, w: PHONE.size.w, h: PHONE.size.h };
    const store = opened(withCorner(undefined, { full: { map: (box) => (box.form === "phone" ? at : null) } }));
    const [desk, phone] = [drawn(store, DESK), drawn(store, PHONE)];
    expect(desk).toBe(drawn(opened(withCorner(undefined, { full: [] })), DESK));
    expect(desk).not.toContain("data-spread");
    expect(desk).toContain("MAP</h2>");
    expect(tagsWith(phone, { "data-region": "drawer-map" })[0]).toMatch(/data-spread=""[^>]*left:0;top:0;width:844px/);
  });

  it("has a way out of its own in a game without the corner", () => {
    const { corner: _, ...views } = withCorner().views;
    expect(drawn(opened({ ...withCorner(), views }), DESK)).toContain('data-control="drawer-close"');
  });

  it("goes at a press beside it", async () => {
    const store = opened(withCorner());
    const page = await mounted(on(store, DESK, createElement(DrawerLayer, { box: DESK, name: "map" })));
    await page.point("data-drawer-beside");
    await page.click();
    expect(drawer(store)).toBeNull();
  });
});
