// The deck, the map, the wiki and the menu on every page of a run (corner.tsx): always the four, in that order, nothing
// between the last three, and the map opens over any of them and leaves it as it was (map-over.tsx). The pages are every
// kind the scripted frames come to, so a page added later is asked for them too. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/corner.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { cornerKeys } from "../corner.tsx";
import { escapes } from "../escape.ts";
import client from "../index.tsx";
import { route } from "../laid.tsx";
import { cornerSizes } from "../margins.ts";
import { overPictures } from "../over.tsx";
import type { Shape } from "../shape.tsx";
import { CONTROL, DRAWER, pageObs } from "../shape.tsx";

const SIZES = [[1728, 934], [1024, 768], [844, 390], [712, 300]] as const;
const FOUR = [CONTROL.deck, CONTROL.map, CONTROL.wiki, CONTROL.settings];

const boxAt = ([w, h]: readonly [number, number]): DesignBox => {
  const b = boxFor({ w, h }, h < 500 ? "phone" : "desk");
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};
function opened(save: unknown): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(save as Shape["state"]);
  store.settleNow();
  return store;
}
function drawn(store: Store<Shape>, box: DesignBox): { readonly page: string; readonly over: string; readonly drawer: string } {
  const { shell, model } = store.getSnapshot(), over = client.views.over(model);
  const html = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, el)));
  return { page: html(createElement(Page, { box })), over: over === null ? "" : html(createElement(over.view, { box, model, send: sendOf(store) })), drawer: shell.drawer === null ? "" : html(createElement(DrawerLayer, { box, name: shell.drawer })) };
}
const press = (key: string): KeyPress => ({ key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => {} }) as KeyPress;
const controls = (html: string): string[] => [...html.matchAll(/data-control="([^"]*)"/g)].map((m) => m[1]!);
/** The attributes of each stop drawn, by its name. */
const stops = (html: string): Map<string, string> => new Map([...html.matchAll(new RegExp(`<[a-z]+ [^>]*${ATTR.stop}="([^"]*)"[^>]*>`, "g"))].map((m) => [m[1]!, m[0]]));

/** Whether a scene's pictures stand over the page. */
const inScene = (m: ReturnType<Store<Shape>["getSnapshot"]>["model"]): boolean => m.scene < overPictures(m).length;
/** Whether the page she is on is the map itself. */
const isMap = (store: Store<Shape>): boolean => { const { model: m } = store.getSnapshot(); return route(m).view === "run" && !inScene(m); };
/** One key as the page hears it: the signs first, then the shell. */
function hit(store: Store<Shape>, key: string): void {
  let heard = false;
  cornerKeys(store, isMap(store))({ ...press(key), stopImmediatePropagation: () => (heard = true) });
  if (!heard) routeKey(store, press(key));
}

/** What a page of a run is: its view, what lies over it and what is chosen on it. */
const kindOf = (store: Store<Shape>): string => {
  const { model: m, obs } = store.getSnapshot(), r = route(m), s = obs!.screen as { readonly choice?: { readonly choice?: string } };
  return [r.view, "service" in r ? r.service : "", s.choice?.choice ?? "", inScene(m) ? "scene" : (client.views.over(m)?.name ?? ""), m.seam == null ? "" : "seam"].filter((x) => x !== "").join(" ");
};
const byKind = new Map<string, { readonly id: string; readonly save: unknown }>();
for (const f of client.frames.scripted()) {
  if (f.save === null || f.tags.includes("intro")) continue;
  const store = opened(f.save), o = pageObs(store.getSnapshot().model);
  if (o === null || o.screen.view === "over") continue;
  const kind = kindOf(store);
  if (!byKind.has(kind)) byKind.set(kind, { id: f.id, save: f.save });
}
const PAGES = [...byKind].map(([kind, f]) => [kind, f.id, f.save] as const);

it("the pages looked at are every kind there is", () => {
  const kinds = PAGES.map(([kind]) => kind);
  for (const one of ["fight", "run", "rest", "service fence", "service study"]) expect(kinds, one).toContain(one);
  for (const one of ["reward", "scene"]) expect(kinds.filter((k) => k.includes(one)), one).not.toHaveLength(0);
});

describe.each(SIZES)("at %i by %i", (w, h) => {
  const box = boxAt([w, h]);

  it.each(PAGES)("%s (%s) has the four in their order, in one place, and none of them twice", (_kind, _id, save) => {
    const { page, over } = drawn(opened(save), box), corner = /<div data-region="corner"[^>]*>/.exec(page)?.[0] ?? "", at = cornerSizes(box.size.w, box.form === "phone");
    expect(controls(page.slice(page.indexOf(corner)))).toEqual(FOUR);
    for (const name of FOUR) expect(controls(page + over).filter((c) => c === name), name).toHaveLength(1);
    expect(corner).toMatch(new RegExp(`left:${at.x}px;top:${at.y}(px)?;`));
    expect(at.x + at.w).toBeLessThanOrEqual(box.size.w);
  });

  it.each(PAGES)("%s (%s) has the map over it, whole, and stands as it was after", (_kind, _id, save) => {
    const store = opened(save), send = sendOf(store), before = drawn(store, box), { obs, legal, model } = store.getSnapshot(), now = () => store.getSnapshot().shell.drawer;
    const sign = (html: string): string => new RegExp(`<button[^>]*data-control="${CONTROL.map}"[^>]*>`).exec(html)![0];
    if (isMap(store)) {
      // This page is the map: its sign stands there pressed, and neither lays another over it. Out of the deck its key is back on it.
      expect(sign(before.page)).toContain('aria-pressed="true"');
      hit(store, "m");
      expect(now()).toBeNull();
      hit(store, "d");
      expect(now()).toBe(DRAWER.deck);
      hit(store, "m");
      return expect(now()).toBeNull();
    }
    expect(sign(before.page)).toContain('aria-pressed="false"');
    const map = pageObs(model)!.run.map!;
    const by = (key: string) => () => hit(store, key), bySign = () => void send({ kind: "drawer", open: DRAWER.map });
    // Its key, its sign, Escape, and a press beside it (ui/Drawer.tsx).
    const ways: readonly (readonly [open: () => void, shut: () => void])[] = [[by("m"), by("M")], [bySign, bySign], [bySign, by("Escape")], [by("m"), () => store.openDrawer(null)]];
    for (const [open, shut] of ways) {
      open();
      expect(now()).toBe(DRAWER.map);
      const { drawer, page } = drawn(store, box), seen = stops(drawer);
      expect(sign(page), "its sign is lit, and live over it").toContain('aria-pressed="true"');
      expect([...seen.keys()].sort()).toEqual(map.stops.map((s) => s.id as string).sort());
      if (map.at != null) expect(seen.get(map.at)).toContain('aria-current="location"');
      for (const id of map.next) expect(seen.get(id), "a way still open").toContain('data-stop-been="next"');
      expect(seen.get(map.stops.find((s) => s.kind === LAST_STOP)!.id), "who waits at the end").toMatch(/aria-label="[^"]+"/);
      expect(drawer, "nothing on it goes anywhere").not.toContain("data-action-key");
      shut();
      expect(now()).toBeNull();
      expect(drawn(store, box)).toEqual(before);
    }
    // The deck and the map, each from the other's drawer.
    const went = ["d", "m", "d", "d"].map((key) => (hit(store, key), now()));
    expect(went).toEqual([DRAWER.deck, DRAWER.map, DRAWER.deck, null]);
    expect(drawn(store, box)).toEqual(before);
    expect(store.getSnapshot().obs).toBe(obs);
    expect(store.getSnapshot().legal).toBe(legal);
  });
});

it("a card lifted in a fight stays lifted under the map", () => {
  const store = opened(byKind.get("fight")!.save), box = boxAt([1728, 934]);
  const card = (store.getSnapshot().model.legal.find((l) => l.action.t === "play")!.action as unknown as { readonly card: number }).card;
  store.send({ kind: "local", msg: { t: "aim", card } });
  const before = drawn(store, box);
  for (const shut of ["m", "Escape"]) {
    hit(store, "m");
    hit(store, shut);
    expect(store.getSnapshot().model.aim).toBe(card);
    expect(drawn(store, box)).toEqual(before);
  }
});

// Regression (2026-12-24): with a card brought up large over the shop, Escape out of the map put that down as well.
it("Escape shuts the map and leaves up the card it was opened for", () => {
  const store = opened(byKind.get("service fence")!.save);
  let downs = 0;
  const key = escapes(store as unknown as Store<GameShape>, () => downs++), esc = { ...press("Escape"), defaultPrevented: false };
  hit(store, "m");
  // The page hears it first, then the shell.
  key(esc);
  routeKey(store, press("Escape"));
  expect([store.getSnapshot().shell.drawer, downs]).toEqual([null, 0]);
  key(esc);
  expect(downs).toBe(1);
});

it("the keys do nothing under the settings, held down, or with Ctrl", () => {
  const store = opened(byKind.get("fight")!.save), key = cornerKeys(store, false);
  for (const more of [{ repeat: true }, { ctrlKey: true }, { metaKey: true }]) {
    key({ ...press("m"), stopImmediatePropagation: () => {}, ...more });
    expect(store.getSnapshot().shell.drawer).toBeNull();
  }
  store.openDrawer("settings");
  hit(store, "m");
  expect(store.getSnapshot().shell.drawer).toBe("settings");
});
