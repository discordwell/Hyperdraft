// The title from its first frame, on a page that has a stage, and what a press on each of its cars does: what the player
// sees begin, what the page asks first, and what becomes of the run he has. (page-at.tsx draws the other pages.)
// From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/title.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { PartsContext, StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import type { Size } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import { asksBack } from "../back.ts";
import client from "../index.tsx";
import type { Model, Shape } from "../shape.tsx";
import { READY } from "../title.tsx";
import { endOf } from "../tutorial.tsx";
import { endsOf, laysOf, playsOf, encounterOf } from "../table.tsx";
import { boxAt, drawnAt, redraw, tagsWith } from "./page-at.tsx";

describe("the title", () => {
  // Regression (2026-12-23, filmed on a slow line): as the script took the page over, the painted place and engine went
  // and flat bands and boxes stood there until the stage's own pictures had come.
  it("keeps its painted place and engine over a stage that has not drawn yet, on both forms", () => {
    for (const [form, size] of [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const) {
      const { store } = drawnAt("title", size, form);
      const box = boxAt(size, form);
      const page = createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }));
      const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(PartsContext.Provider, { value: { Stage: () => null } }, page)));
      const poster = /<div data-poster="stands"[\s\S]*?data-region="title-head"/.exec(markup)?.[0] ?? "";
      for (const key of ["land/1-sky", "land/1-floor", "page/moon", "char/engine/idle", "page/menu_car", "page/menu_car_hard", "page/menu_car_small"]) expect(poster, `${form}: ${key}`).toContain(key);
    }
  });

  // Regression (a look at the pages, 2026-12-23): Escape did nothing at the Slag Run's door.
  it("goes back on Escape from a page of its own, and never from under what is open over it", () => {
    const key = { key: "Escape", repeat: false, defaultPrevented: false };
    const open = { closest: () => null };
    const under = { closest: () => ({}) as Element } as unknown as Pick<Element, "closest">;
    expect(asksBack(key, open)).toBe(true);
    expect([asksBack({ ...key, key: "Enter" }, open), asksBack({ ...key, repeat: true }, open), asksBack({ ...key, defaultPrevented: true }, open), asksBack(key, under), asksBack(key, null)]).toEqual([false, false, false, false, false]);
  });
});

const FORMS: readonly (readonly [Form, Size])[] = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]];
const modelOf = (s: Store<Shape>): Model => s.getSnapshot().model as unknown as Model;

/** A browser's title; `saved`: with a run on Hard left in its first fight. */
function browser(saved: boolean) {
  const storage = memoryStore();
  const store = new Store<Shape>({ randomSeed: () => 3, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (saved) {
    store.newRun("hard", { seed: 3, intro: false });
    store.press(store.getSnapshot().legal[0]!.key);
    store.settleNow();
    store.toTitle();
  }
  return { store, kept: () => storage.getItem(storageKey(client.ns, KEY.save)) };
}
/** The button lit on the title, by its name on the page. */
const lit = (store: Store<Shape>): (string | undefined)[] => FORMS.map(([form, size]) => tagsWith(redraw(store, size, form).markup, { "data-lettered": "lit" })).map((all) => (all.length === 1 ? /data-control="([^"]*)"/.exec(all[0]!)?.[1] : `${all.length} are lit`));
const both = (one: string): string[] => [one, one];

describe("what is lit on the title", () => {
  it("is the tutorial for a browser that never played, REGULAR once he has had it, and CONTINUE where a run waits", () => {
    const { store } = browser(false);
    expect(lit(store)).toEqual(both("lesson"));
    store.openTutorial();
    store.leaveTutorial();
    expect(lit(store)).toEqual(both("new-regular"));
    expect(lit(browser(true).store)).toEqual(both("continue"));
  });
});

describe("a press on REGULAR or HARD", () => {
  /** What listens on the window, as a browser calls it. */
  const hears = new Map<string, Set<(e: unknown) => void>>();
  let now = 10_000;
  beforeEach(() => {
    vi.stubGlobal("Element", class {});
    for (const name of ["requestAnimationFrame", "cancelAnimationFrame"]) vi.stubGlobal(name, () => 0);
    vi.stubGlobal("addEventListener", (kind: string, on: (e: unknown) => void) => void hears.set(kind, (hears.get(kind) ?? new Set()).add(on)));
    vi.stubGlobal("removeEventListener", (kind: string, on: (e: unknown) => void) => void hears.get(kind)?.delete(on));
    vi.spyOn(Date, "now").mockImplementation(() => now);
  });
  afterEach(() => (hears.clear(), vi.restoreAllMocks()));

  /** The title on a page that takes presses. `presses`: the button of that name, so long after the press before. */
  async function standing(store: Store<Shape>, form: Form, size: Size) {
    const box = boxAt(size, form);
    const page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
    const heard = (kind: string, e: object) => page.after(() => [...(hears.get(kind) ?? [])].forEach((on) => on(e)));
    return {
      presses: async (control: string, after = 1_000) => ((now += after), await page.point("data-control", control), await page.click()),
      asking: () => page.of("button").flatMap((b) => (b["data-asking"] === undefined ? [] : [b["data-control"]])),
      says: page.says,
      elsewhere: () => heard("pointerdown", { target: null }),
      escape: () => heard("keydown", { key: "Escape", defaultPrevented: false, preventDefault: () => undefined }),
    };
  }
  const difficulty = (store: Store<Shape>): string | null => (store.getSnapshot().shell.screen === "title" ? null : modelOf(store).obs!.inner.run.difficulty);

  it.each(FORMS)("begins a run of that difficulty at once where none waits, on a %s", async (form, size) => {
    for (const how of ["regular", "hard"] as const) {
      const { store } = browser(false);
      const page = await standing(store, form, size);
      await page.presses(`new-${how}`);
      expect(difficulty(store)).toBe(how);
    }
  });

  it.each(FORMS)("says what goes before it gives a run up, and the second begins, on a %s", async (form, size) => {
    const { store, kept } = browser(true);
    const was = kept();
    const page = await standing(store, form, size);
    await page.presses("new-regular");
    expect([difficulty(store), kept()]).toEqual([null, was]);
    expect(page.asking()).toEqual(["new-regular"]);
    expect(page.says()).toMatch(/You have a run .*on Hard\. Press again to give it up/);
    // The second click of a double click was meant for what stood there before.
    await page.presses("new-regular", 120);
    expect([difficulty(store), kept()]).toEqual([null, was]);
    await page.presses("new-regular");
    expect(difficulty(store)).toBe("regular");
    expect(kept()).not.toBe(was);
  });

  it.each(FORMS)("is taken back by a press anywhere else, by Escape and by the other of the two, on a %s", async (form, size) => {
    const { store, kept } = browser(true);
    const was = kept();
    const page = await standing(store, form, size);
    for (const back of [page.elsewhere, page.escape]) {
      await page.presses("new-hard");
      expect(page.asking()).toEqual(["new-hard"]);
      await back();
      expect(page.asking()).toEqual([]);
      expect(page.says()).not.toContain("Press again");
    }
    await page.presses("new-hard");
    await page.presses("new-regular");
    expect(page.asking()).toEqual(["new-regular"]);
    expect([difficulty(store), kept()]).toEqual([null, was]);
  });
});

/** One step of the tutorial's fight, as somebody plays who lays what he can and plays the rest at a foe; `badly`: who only ever ends his turn. */
function step(store: Store<Shape>, badly = false): void {
  const { legal, obs } = modelOf(store);
  const hand = encounterOf(obs)!.hand.map((c) => c.uid as unknown as number);
  const lay = hand.flatMap((u) => laysOf(legal, u)).find((l) => l.over !== true);
  const play = hand.flatMap((u) => playsOf(legal, u)).find((p) => p.target !== null);
  const refused = store.press((badly ? null : (lay ?? play)?.key) ?? endsOf(legal).endTurn!);
  if (refused !== null) throw new Error(refused);
  store.settleNow();
}

describe("the tutorial", () => {
  it("begins no run, can be left at every step, and leaves the run that waits as it was", () => {
    const { store, kept } = browser(true);
    const [was, past] = [kept(), store.past];
    for (let steps = 0; steps < 12; steps++) {
      expect(store.openTutorial()).toBe(true);
      store.settleNow();
      for (let i = 0; i < steps && !store.guidedOver(); i++) step(store);
      expect(store.inTutorial(), `after ${steps} steps`).toBe("guided");
      for (const [form, size] of FORMS) expect(tagsWith(redraw(store, size, form).markup, { "data-control": "lesson-skip" }), `${form}, after ${steps} steps`).toHaveLength(1);
      // Escape, as the page hears it.
      routeKey(store as never, { key: "Escape", repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => undefined });
      expect([store.inTutorial(), store.getSnapshot().shell.screen, kept(), store.past], `after ${steps} steps`).toEqual([null, "title", was, past]);
      expect(lit(store)).toEqual(both("continue"));
    }
  });

  it("is over once its fight is won or lost, and not before", () => {
    for (const badly of [false, true]) {
      const { store } = browser(false);
      store.openTutorial();
      store.settleNow();
      const end = () => endOf(modelOf(store), store.guidedOver());
      for (let i = 0; i < 80 && end() === null; i++) {
        expect(encounterOf(modelOf(store).obs)).not.toBeNull();
        step(store, badly);
      }
      expect(end()).toBe(badly ? "lost" : "won");
      expect(store.guidedOver()).toBe(true);
    }
  });

  // Regression (a stranger's look, 2026-12-24): it ended a second after Wide open was pulled, with the dog on his last 6
  // health: neither the second turn on fire nor the win it brings was ever seen.
  it("goes on past its last lesson: the train she set alight has its second turn, and the fight its end", () => {
    const { store } = browser(false);
    store.openTutorial();
    store.settleNow();
    const end = () => endOf(modelOf(store), store.guidedOver());
    const press = (key: string | null | undefined) => (expect(key == null ? "nothing to press" : store.press(key as never)).toBeNull(), store.settleNow());
    const held = (name: string) => encounterOf(modelOf(store).obs)!.hand.find((c) => c.name === name)!.uid as unknown as number;
    const lay = (name: string, on: number) => press(laysOf(modelOf(store).legal, held(name)).find((l) => l.flatcar === on)?.key);
    const butt = () => press(playsOf(modelOf(store).legal, held("Headbutt")).find((p) => p.target !== null)?.key);
    const lever = (to: "endTurn" | "highball" | "wide") => press(endsOf(modelOf(store).legal)[to]);
    (lay("Trip Hammer", 1), butt(), lay("Brace", 2), lever("endTurn"));
    (lay("Brace", 3), butt(), lever("highball"));
    expect(modelOf(store).lesson!.step).toBe("wide");
    lever("wide");
    expect([modelOf(store).lesson!.over, encounterOf(modelOf(store).obs)?.turn, end()]).toEqual([true, 4, null]);
    expect(modelOf(store).obs!.fight!.train.flatcars.some((f) => f.alight !== null)).toBe(true);
    lever("endTurn");
    expect(end()).toBe("won");
  });

  it("ends on the title, which says how that went and lights what comes next", () => {
    for (const [how, next] of [["won", "new-regular"], ["lost", "lesson"]] as const) {
      const { store } = browser(false);
      store.openTutorial();
      store.leaveTutorial();
      store.send({ kind: "local", msg: { t: "ready", how } });
      for (const [form, size] of FORMS) expect(redraw(store, size, form).markup.replaceAll("&#x27;", "'"), `${how}, ${form}`).toContain(READY[how]);
      expect(lit(store), how).toEqual(both(next));
    }
  });
});
