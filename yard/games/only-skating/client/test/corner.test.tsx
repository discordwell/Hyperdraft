// The deck, the map, the wiki, the sound and the menu on every page of a run (corner.tsx): always the five, in that order, and the map
// opens over any of them and leaves it as it was (map-over.tsx). The pages are every kind the scripted frames come to, so a
// page added later is asked for them too.

import { Fragment } from "react";
import { expect, it, vi } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";
import { DrawerLayer, Page } from "../../../../packages/shell/src/app/App.tsx";
import { hasCorner } from "../../../../packages/shell/src/app/corner.ts";
import type { KeyPress } from "../../../../packages/shell/src/app/keys.ts";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { SOUND_CONTROL } from "../../../../packages/shell/src/app/sound.ts";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { sendOf } from "../../../../packages/shell/src/app/store.ts";
import { ATTR } from "../../../../packages/shell/src/page.ts";
import { CornerLayer } from "../../../../packages/shell/src/ui/Corner.tsx";
import client from "../index.tsx";
import { route } from "../laid.tsx";
import { escapes } from "../escape.ts";
import { storyFrom } from "../newcomer.ts";
import { firstPictures } from "../next.ts";
import { overPictures } from "../over.tsx";
import type { Shape } from "../shape.tsx";
import { CONTROL, DRAWER, offerOf, pageObs } from "../shape.tsx";
import type { Form } from "./page.tsx";
import { FORMS, boxAt, frame, live, markup, scripted, storeAt } from "./page.tsx";

const FIVE = [CONTROL.deck, CONTROL.map, CONTROL.wiki, SOUND_CONTROL, CONTROL.settings];
type Model = ReturnType<Store<Shape>["getSnapshot"]>["model"];
/** Whether a scene's pictures stand over the page. */
const inScene = (m: Model): boolean => m.scene < overPictures(m).length;
/** Whether the page she is on is the map itself, the whole of it. */
const isMap = (m: Model, form: Form): boolean => route(m).view === "run" && !inScene(m) && !(form === "phone" && offerOf(pageObs(m)).length > 0);

/** The page, the corner as the shell lays it over that (app/App.tsx), and what is open over both. */
function drawn(store: Store<Shape>, form: Form) {
  const snap = store.getSnapshot(), box = boxAt(form), over = client.views.over(snap.model), html = (what: Parameters<typeof markup>[2]) => markup(store, box, what);
  return {
    page: html(<Page box={box} />) + (over === null ? "" : html(<over.view box={box} model={snap.model} send={sendOf(store)} />)),
    corner: hasCorner(client.views, snap) ? html(<CornerLayer box={box} panel={over === null ? null : over.bar === true ? "bar" : "covers"} inert={false} fight={false} />) : "",
    drawer: snap.shell.drawer === null ? "" : html(<DrawerLayer box={box} name={snap.shell.drawer} />),
  };
}
const sign = (corner: string, name: string): string | undefined => new RegExp(`<button[^>]*data-control="${name}"[^>]*>`).exec(corner)?.[0];
/** One key as the page hears it: D and M press the sign that stands live there (the shell's app/corner.ts). */
function hit(store: Store<Shape>, key: string, more: Partial<KeyPress> = {}): void {
  const { corner } = drawn(store, "desk");
  vi.stubGlobal("document", { querySelector: (what: string) => {
    const name = /data-control="(\w+)"/.exec(what)![1]!, on = sign(corner, name);
    return on === undefined ? null : { closest: () => null, click: () => void (on.includes("aria-pressed") || store.send({ kind: "drawer", open: name })) };
  } });
  routeKey(store, { key, repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => {}, ...more } as KeyPress);
  vi.unstubAllGlobals();
}

/** Every kind of page a run has: its view, what lies over it and what is chosen on it. */
const PAGES = [...new Map(scripted().flatMap((f) => {
  if (f.save === null || f.tags.includes("intro")) return [];
  const { model: m, obs } = storeAt(f.save as GameState).getSnapshot(), r = route(m), s = obs!.screen as { readonly view: string; readonly choice?: { readonly choice?: string } };
  return s.view === "over" ? [] : [[[r.view, "service" in r ? r.service : "", s.choice?.choice ?? "", inScene(m) ? "scene" : (client.views.over(m)?.name ?? "")].join(" ").trim(), f.save as GameState] as const];
}).reverse())];

it.each(PAGES.flatMap(([kind, save]) => FORMS.map((form) => [kind, form, save] as const)))("%s (%s) has the five in their order, and the map over it, whole, and stands as it was after", (_, form, save) => {
  const store = storeAt(save), send = sendOf(store), before = drawn(store, form), { obs, model } = store.getSnapshot(), open = () => store.getSnapshot().shell.drawer;
  expect([...before.corner.matchAll(/data-control="([^"]*)"/g)].map((m) => m[1])).toEqual(FIVE);
  expect(before.corner).not.toMatch(/<div data-region="corner"[^>]*\binert/);
  for (const name of FIVE) expect(before.page, name).not.toContain(`data-control="${name}"`);
  if (isMap(model, form)) {
    // This page is the map: its sign stands there pressed, and its key lays no other over it.
    expect(sign(before.corner, CONTROL.map)).toContain('aria-pressed="true"');
    hit(store, "m");
    return expect(open()).toBeNull();
  }
  const map = pageObs(model)!.run.map!, bySign = () => void send({ kind: "drawer", open: DRAWER.map });
  for (const [opens, shuts] of [[() => hit(store, "m"), () => hit(store, "Escape")], [bySign, bySign]] as const) {
    opens();
    expect(open()).toBe(DRAWER.map);
    const { drawer, corner } = drawn(store, form), stops = new Map([...drawer.matchAll(new RegExp(`<[a-z]+ [^>]*${ATTR.stop}="([^"]*)"[^>]*>`, "g"))].map((m) => [m[1]!, m[0]]));
    expect(sign(corner, CONTROL.map)).toContain('aria-expanded="true"');
    expect([...stops.keys()].sort()).toEqual(map.stops.map((s) => s.id as string).sort());
    // Regression (2026-12-24): from a Rest, where she chooses to heal or to fix, and from its Fix, the map lit no way on.
    expect([...stops].filter(([, a]) => a.includes('data-stop-been="next"')).map(([id]) => id).sort()).toEqual([...(map.after ?? map.next)].sort());
    expect(stops.get(map.stops.find((s) => s.kind === LAST_STOP)!.id), "who waits at the end").toMatch(/aria-label="[^"]+"/);
    expect(drawer, "nothing on it goes anywhere").not.toContain("data-action-key");
    shuts();
    expect([open(), drawn(store, form), store.getSnapshot().obs === obs]).toEqual([null, before, true]);
  }
});

it("the deck and the map open each from the other by their keys, and by no key held down or with Ctrl", () => {
  const store = storeAt(frame("fight"));
  for (const more of [{ repeat: true }, { ctrlKey: true }, { metaKey: true }]) hit(store, "m", more);
  expect(["d", "m", "d", "d"].map((key) => (hit(store, key), store.getSnapshot().shell.drawer))).toEqual([DRAWER.deck, DRAWER.map, DRAWER.deck, null]);
});

// Regression (2026-12-24): with a card brought up large over the shop, Escape out of the map put that down as well.
it("Escape shuts the map and leaves up the card it was opened for", () => {
  const store = storeAt(frame("shop"));
  let downs = 0;
  const key = escapes(store as never, () => downs++), esc = { key: "Escape", repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, defaultPrevented: false, preventDefault() {} } as unknown as KeyPress & KeyboardEvent;
  hit(store, "m");
  // The page hears it first, then the shell.
  key(esc);
  routeKey(store, esc);
  expect([store.getSnapshot().shell.drawer, downs]).toEqual([null, 0]);
  key(esc);
  expect(downs).toBe(1);
});

// Regression (2026-12-24, walked at both sizes): with a gift of the gods up large on the map's own page, its sign stood lit
// over a map gone dark, and it and M did nothing.
it.each(FORMS)("the map comes up over a gift brought up large beside it, which lies there as it was after (%s)", async (form) => {
  const store = storeAt(frame("run-offer")), box = boxAt(form);
  const Whole = () => <Fragment><Page box={box} /><CornerLayer box={box} panel={null} inert={false} fight={false} /></Fragment>;
  const on = await live(store, form, <Whole />);
  vi.stubGlobal("CSS", { escape: (s: string) => s });
  Object.assign(document.body, { matches: () => false });
  const press = async (name: string) => (await on.point("data-control", name), await on.click()), is = () => [on.of("div").some((x) => x["data-region"] === "closer"), store.getSnapshot().shell.drawer];
  await press(on.of("button").map((x) => x["data-control"]!).find((c) => c?.startsWith("closer:"))!);
  expect(is()).toEqual([true, null]);
  await press(CONTROL.map);
  expect(is()).toEqual([true, DRAWER.map]);
  await press(CONTROL.map);
  expect(is()).toEqual([true, null]);
});

// Regression (seen on the slow line, 2026-12-25): SKIP pressed before the script was here still had the story's last picture fetched before her first fight.
it("a run whose story was skipped on the page before the script is brought nothing more of the story", () => {
  storyFrom(null);
  drawn(storeAt(frame("fight")), "desk");
  expect(firstPictures().story).toEqual([]);
});
