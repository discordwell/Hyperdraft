// The deck, the map, the wiki and the menu on every page of a run (corner.tsx): always the four, in that order, nothing
// between the last three, and the map opens over any of them and leaves it as it was (map-over.tsx). The pages are every
// kind the scripted frames come to, so a page added later is asked for them too. From yard/:
//   node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/corner.test.tsx

import { Fragment, createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext, useSnap } from "../../../../packages/shell/src/app/context.tsx";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { hasCorner } from "../../../../packages/shell/src/app/corner.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { Store, sendOf } from "../../../../packages/shell/src/app/store.ts";
import type { DesignBox, GameShape } from "../../../../packages/shell/src/game.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { escapes } from "../escape.ts";
import client from "../index.tsx";
import { route } from "../laid.tsx";
import { cornerSizes } from "../margins.ts";
import { storyFrom } from "../newcomer.ts";
import { firstPictures } from "../next.ts";
import { overPictures } from "../over.tsx";
import type { Model, Shape } from "../shape.tsx";
import { CONTROL, DRAWER, offerOf, pageObs } from "../shape.tsx";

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
type Drawn = { readonly page: string; readonly corner: string; readonly over: string; readonly drawer: string };
const within = (store: Store<Shape>, box: DesignBox, el: ReturnType<typeof createElement>) => createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: box }, el));
/** The corner as the shell lays it over the page she is on (app/App.tsx); null where it lays none. */
function cornerOn(store: Store<Shape>, box: DesignBox) {
  const snap = store.getSnapshot(), over = client.views.over(snap.model);
  return hasCorner(client.views, snap) ? within(store, box, createElement(CornerLayer, { box, panel: over === null ? null : over.bar === true ? "bar" : "covers", inert: false, fight: false })) : null;
}
function drawn(store: Store<Shape>, box: DesignBox): Drawn {
  const { shell, model } = store.getSnapshot(), over = client.views.over(model), corner = cornerOn(store, box);
  const html = (el: ReturnType<typeof createElement>) => renderToStaticMarkup(within(store, box, el));
  return { page: html(createElement(Page, { box })), corner: corner === null ? "" : renderToStaticMarkup(corner), over: over === null ? "" : html(createElement(over.view, { box, model, send: sendOf(store) })), drawer: shell.drawer === null ? "" : html(createElement(DrawerLayer, { box, name: shell.drawer })) };
}
const press = (key: string): KeyPress => ({ key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => {} }) as KeyPress;
const controls = (html: string): string[] => [...html.matchAll(/data-control="([^"]*)"/g)].map((m) => m[1]!);
/** The attributes of each stop drawn, by its name. */
const stops = (html: string): Map<string, string> => new Map([...html.matchAll(new RegExp(`<[a-z]+ [^>]*${ATTR.stop}="([^"]*)"[^>]*>`, "g"))].map((m) => [m[1]!, m[0]]));

/** Whether a scene's pictures stand over the page. */
const inScene = (m: ReturnType<Store<Shape>["getSnapshot"]>["model"]): boolean => m.scene < overPictures(m).length;
const DESK = boxAt(SIZES[0]);
/** Whether the page she is on is the map itself, the whole of it. */
const isMap = (store: Store<Shape>, box = DESK): boolean => { const { model: m } = store.getSnapshot(); return route(m).view === "run" && !inScene(m) && !(box.form === "phone" && offerOf(pageObs(m)).length > 0); };
/** One key as the page hears it: D and M press the sign that stands live there (the shell's app/corner.ts). */
function hit(store: Store<Shape>, key: string, more: Partial<KeyPress> = {}): void {
  const { corner } = drawn(store, DESK);
  vi.stubGlobal("document", {
    querySelector: (what: string) => {
      const name = /data-control="(\w+)"/.exec(what)![1]!, sign = new RegExp(`<button[^>]*data-control="${name}"[^>]*>`).exec(corner)?.[0];
      if (sign === undefined || /<div data-region="corner"[^>]*\binert/.test(corner)) return null;
      return { closest: () => null, click: () => void (sign.includes("aria-pressed") || store.send({ kind: "drawer", open: name })) };
    },
  });
  try {
    routeKey(store, { ...press(key), ...more });
  } finally {
    vi.unstubAllGlobals();
  }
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

  it.each(PAGES)("%s (%s) has the four in their order, in one place, live, and none of them twice", (_kind, _id, save) => {
    const { page, corner, over } = drawn(opened(save), box), at = cornerSizes(box.size.w, box.form === "phone");
    expect(controls(corner)).toEqual(FOUR);
    for (const name of FOUR) expect(controls(page + over), name).not.toContain(name);
    expect(corner).toMatch(/<div data-region="corner"(?![^>]*\binert)[^>]*top:0(px)?;right:0(px)?;/);
    // The row ends on the page's margin, so with the size it is it begins where the page's own things end.
    expect(corner).toMatch(new RegExp(`padding:${at.y}px ${at.edge}px 0 0`));
    expect(at.x + at.w + at.edge).toBeCloseTo(box.size.w);
  });

  it.each(PAGES)("%s (%s) has the map over it, whole, and stands as it was after", (_kind, _id, save) => {
    const store = opened(save), send = sendOf(store), before = drawn(store, box), { obs, legal, model } = store.getSnapshot(), now = () => store.getSnapshot().shell.drawer;
    const sign = (html: string): string => new RegExp(`<button[^>]*data-control="${CONTROL.map}"[^>]*>`).exec(html)![0];
    if (isMap(store, box)) {
      // This page is the map: its sign stands there pressed, and neither lays another over it.
      expect(sign(before.corner)).toContain('aria-pressed="true"');
      hit(store, "m");
      return expect(now()).toBeNull();
    }
    expect(sign(before.corner)).toContain('aria-expanded="false"');
    const map = pageObs(model)!.run.map!;
    const by = (key: string) => () => hit(store, key), bySign = () => void send({ kind: "drawer", open: DRAWER.map });
    // Its key, its sign, Escape, and a press beside it (ui/Drawer.tsx).
    const ways: readonly (readonly [open: () => void, shut: () => void])[] = [[by("m"), by("M")], [bySign, bySign], [bySign, by("Escape")], [by("m"), () => store.openDrawer(null)]];
    for (const [open, shut] of ways) {
      open();
      expect(now()).toBe(DRAWER.map);
      const { drawer, corner } = drawn(store, box), seen = stops(drawer);
      expect(sign(corner), "its sign is lit, and live over it").toContain('aria-expanded="true"');
      expect(corner).not.toMatch(/<div data-region="corner"[^>]*\binert/);
      expect(drawer, "the whole page").toMatch(new RegExp(`data-region="drawer-map"[^>]*left:0(px)?;top:0(px)?;width:${box.size.w}px`));
      expect([...seen.keys()].sort()).toEqual(map.stops.map((s) => s.id as string).sort());
      if (map.at != null) expect(seen.get(map.at)).toContain('aria-current="location"');
      // Regression (2026-12-24): from a Rest, where she chooses to heal or to fix, and from its Fix, the map lit no way on.
      const ways = map.after ?? map.next;
      expect(ways, "where she goes from here").not.toHaveLength(0);
      expect([...seen].filter(([, a]) => a.includes('data-stop-been="next"')).map(([id]) => id).sort()).toEqual([...ways].sort());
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

it("the deck's key on the map's page opens the deck, and the map's gives that page again", async () => {
  const store = opened(PAGES.find(([, , save]) => isMap(opened(save)))![2]), now = () => store.getSnapshot().shell.drawer;
  hit(store, "d");
  expect(now()).toBe(DRAWER.deck);
  hit(store, "m");
  const { model } = store.getSnapshot(), Up = client.views.drawers[DRAWER.map]!;
  await mounted(within(store, DESK, createElement(Up, { box: DESK, model, send: sendOf(store) })));
  expect(now()).toBeNull();
});

// Regression (2026-12-24, walked at both sizes): with a gift of the gods up large on the map's own page, its sign stood lit
// over a map gone dark, and it and M did nothing; and on a phone, the offer beside the map cut the act's end off.
describe.each([SIZES[0], SIZES[2]])("the gods' offer on the map's page, at %i by %i", (w, h) => {
  const box = boxAt([w, h]), save = client.frames.scripted().find((f) => f.id === "run-offer")!.save;
  async function page() {
    for (const listens of ["addEventListener", "removeEventListener"]) vi.stubGlobal(listens, () => undefined);
    vi.stubGlobal("CSS", { escape: (s: string) => s });
    const store = opened(save), send = sendOf(store);
    function Whole() {
      const { shell, model } = useSnap(), Up = shell.drawer === null ? undefined : client.views.drawers[shell.drawer];
      return createElement(Fragment, null, createElement(Page, { box }), Up === undefined ? null : createElement("div", { "data-region": `drawer-${shell.drawer}` }, createElement(Up, { box, model: model as Model, send })), createElement(CornerLayer, { box, panel: null, inert: false, fight: false }));
    }
    const on = await mounted(within(store, box, createElement(Whole)));
    Object.assign(document.body, { matches: () => false });
    const regions = () => on.of("div").map((x) => x["data-region"]);
    const press = async (name: string) => (await on.point("data-control", name), await on.click());
    return { on, press, up: () => regions().includes("closer"), map: () => regions().includes("drawer-map"), lit: () => on.of("button").find((x) => x["data-control"] === CONTROL.map)!["aria-pressed"] !== undefined };
  }

  it("the map comes up over a gift brought up large, which lies there as it was after", async () => {
    const p = await page(), gift = p.on.of("button").map((x) => x["data-control"]!).find((c) => c?.startsWith("closer:"))!;
    await p.press(gift);
    expect([p.up(), p.lit(), p.map()]).toEqual([true, false, false]);
    await p.press(CONTROL.map);
    expect([p.up(), p.map()]).toEqual([true, true]);
    await p.press(CONTROL.map);
    expect([p.up(), p.map()]).toEqual([true, false]);
  });

  it(box.form === "phone" ? "the map comes up whole over the offer beside it" : "the map stands whole over the offer: its sign is lit, and lays none over it", async () => {
    const p = await page(), beside = box.form === "phone";
    expect(p.lit()).toBe(!beside);
    await p.press(CONTROL.map);
    expect(p.map()).toBe(beside);
  });
});

it("a press on a sign opens what it says, and the same press shuts it", async () => {
  const store = opened(byKind.get("fight")!.save), page = await mounted(cornerOn(store, DESK)), now = () => store.getSnapshot().shell.drawer;
  for (const name of [DRAWER.deck, DRAWER.map]) {
    await page.point("data-control", name);
    await page.click();
    expect(now()).toBe(name);
    await page.click();
    expect(now()).toBeNull();
  }
});

it("the first lesson's page has none, and its keys open nothing", () => {
  const store = opened(byKind.get("fight")!.save);
  vi.spyOn(store, "lesson").mockReturnValue({} as ReturnType<typeof store.lesson>);
  expect(controls(drawn(store, DESK).corner)).toEqual([]);
  hit(store, "m");
  expect(store.getSnapshot().shell.drawer).toBeNull();
});

it("the keys do nothing held down, or with Ctrl", () => {
  const store = opened(byKind.get("fight")!.save);
  for (const more of [{ repeat: true }, { ctrlKey: true }, { metaKey: true }]) {
    hit(store, "m", more);
    expect(store.getSnapshot().shell.drawer).toBeNull();
  }
});

// Regression (seen on the slow line, 2026-12-25): SKIP pressed before the script was here still had the story's last picture fetched before her first fight.
it("a run whose story was skipped on the page before the script is brought nothing more of the story", () => {
  storyFrom(null);
  drawn(opened(byKind.get("fight")!.save), DESK);
  expect(firstPictures().story).toEqual([]);
});
