// The title: what a press on each of its buttons begins, what becomes of the run that waits, and what the game keeps of her runs.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { newRun, seed } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { IntroPanel } from "../../../../packages/shell/src/app/Intro.tsx";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { routeKey } from "../../../../packages/shell/src/app/keys.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import ownerWords from "../../bible/owner-words.json" with { type: "json" };
import { game } from "../../content/index.ts";
import { client } from "../index.tsx";
import { INTRO } from "../intro.ts";
import { openKey } from "../shape.tsx";
import type { Shape } from "../shape.tsx";
import { boxAt, redraw, redrawOver, tagsWith } from "./page-at.tsx";

const FORMS = [["desk", { w: 1728, h: 934 }], ["phone", { w: 844, h: 390 }]] as const;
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
afterEach(() => (hears.clear(), void vi.restoreAllMocks()));

/** A browser at the title. `saved`: with a run on Hard left in its first fight; `runs`: how his last ones on Hard went, W or L. */
function browser(saved: boolean, runs = "") {
  const storage = memoryStore(), clock = new ManualClock();
  writePast(storage, client.ns, [...runs].reduce((p, x) => withRun(p, { won: x === "W", difficulty: "hard", at: null, where: null, by: null }).past, NO_PAST));
  const store = new Store<Shape>({ randomSeed: () => 3, strict: true, game: client, clock, storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  if (saved) {
    store.newRun("hard", { seed: 3, intro: false });
    press(store, String(store.getSnapshot().legal[0]!.key));
    store.toTitle();
  }
  return { store, clock, kept: () => storage.getItem(storageKey(client.ns, KEY.save)) };
}
function press(store: Store<Shape>, key: string): void {
  expect(store.press(key), key).toBeNull();
  store.settleNow();
}
const began = (store: Store<Shape>): string | null => (store.getSnapshot().shell.screen === "title" ? null : store.getSnapshot().model.obs!.inner.run.difficulty);

/** The title on a page that takes presses: the button of that name, so long after the press before. */
async function standing(store: Store<Shape>, [form, size]: (typeof FORMS)[number]) {
  const box = boxAt(size, form), page = await mounted(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, createElement(Page, { box }))));
  return { says: page.says, presses: async (control: string, after = 1_000) => ((now += after), await page.point("data-control", control), await page.click()) };
}

// The owner, 5.147: REGULAR and HARD begin at once; over a run that waits they say what is given up and ask again.
describe("REGULAR and HARD", () => {
  it("begin a run at once where none waits, and over one that waits by a second press, not the second of a double click", async () => {
    for (const on of FORMS)
      for (const how of ["regular", "hard"] as const) {
        const none = browser(false);
        await (await standing(none.store, on)).presses(`new-${how}`);
        expect(began(none.store)).toBe(how);

        const { store, kept } = browser(true), was = kept(), page = await standing(store, on);
        for (const after of [1_000, 120]) {
          await page.presses(`new-${how}`, after);
          expect([began(store), kept()], `${how}, ${on[0]}, ${after}`).toEqual([null, was]);
        }
        expect(page.says()).toMatch(/You have a run .*on Hard\. Press again to give it up/);
        await page.presses(`new-${how}`);
        expect([began(store), kept() === was]).toEqual([how, false]);
      }
  });
});

describe("the tutorial and the Slag Run", () => {
  it("leave the run that waits and her last runs as they were, the tutorial at whatever step it is left", () => {
    const { store, kept } = browser(true), was = [kept(), store.past];
    for (const steps of [0, 1, 3, 6, 11]) {
      expect(store.openTutorial()).toBe(true);
      store.settleNow();
      for (let i = 0; i < steps && !store.guidedOver(); i++) press(store, String((store.getSnapshot().legal.find((l) => /^(lay|play):/.test(l.key)) ?? store.getSnapshot().legal.find((l) => l.key.startsWith("endTurn:")))!.key));
      expect(store.inTutorial()).toBe("guided");
      routeKey(store as never, { key: "Escape", repeat: false, metaKey: false, altKey: false, ctrlKey: false, shiftKey: false, target: null, preventDefault: () => undefined });
      expect([store.inTutorial(), store.getSnapshot().shell.screen, kept(), store.past], `after ${steps} steps`).toEqual([null, "title", ...was]);
    }
    store.send({ kind: "start", name: "slag" });
    press(store, openKey("slag"));
    for (let i = 0; i < 60 && store.getSnapshot().model.obs?.start?.at === "fight"; i++) press(store, String(store.getSnapshot().legal.find((l) => l.key.startsWith("endTurn:"))!.key));
    expect([store.getSnapshot().model.obs?.start?.at, store.past]).toEqual(["lost", was[1]]);
    for (const [form, size] of FORMS) for (const c of ["again", "continue"]) expect(tagsWith(redraw(store, size, form).markup, { "data-control": c }).length, `${c}, ${form}`).toBeGreaterThan(0);
    store.send({ kind: "continue" });
    expect([kept(), began(store)]).toEqual([was[0], "hard"]);
  });
});

// The owner, 11 and 22 December, 5.99: his wins in a row are kept and told, and a loss ends them with what beat her.
it("a run lost says what beat her and what it did to his wins in a row, and AGAIN is on its difficulty", async () => {
  const { store, clock } = browser(false, "WWWLWW");
  store.newRun("hard", { seed: 1, intro: false });
  for (let i = 0; i < 400 && store.getSnapshot().legal.length > 0 && store.past.last.length === 6; i++) {
    const { legal } = store.getSnapshot();
    store.press((legal.find((l) => l.key.startsWith("endTurn:")) ?? legal[0]!).key);
    clock.advance(1_000);
  }
  const run = store.past.last[0]!;
  expect([run.won, run.difficulty, run.by === null]).toEqual([false, "hard", false]);
  for (const [form, size] of FORMS) {
    const m = redraw(store, size, form).markup;
    expect(m).toContain("Your 2 in a row ends here. Best 3.");
    expect(m).toContain(`aria-label="${run.by} beat you"`);
    expect(/<button[^>]*data-control="again"[^>]*>(.*?)<\/button>/s.exec(m)?.[1]?.replace(/<[^>]*>/g, "")).toMatch(/on Hard$/);
  }
  await (await standing(store, FORMS[0])).presses("again");
  expect(began(store)).toBe("hard");
});

// 27 December, found at a build: the pages that stand before the script are drawn once, with nothing to count there, and every
// speech of the opening was hidden on them. On a slow line the Devil sat at his desk and said nothing.
it("the opening says all its lines without the script, each a while after the one before", () => {
  const { store } = browser(false), box = boxAt(FORMS[0][1], "desk");
  store.setSettings({ speed: "normal" });
  const doc = Object.getOwnPropertyDescriptor(globalThis, "document");
  Reflect.deleteProperty(globalThis, "document");
  try {
    for (const [at, screen] of INTRO.screens!.entries()) {
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, createElement(IntroPanel, { intro: client.words.intro!, at, box, level: "lively", frame: null, onGo: () => undefined, onSkip: () => undefined })))).split('data-region="intro-picture"')[1]!; // the page before it is on its way out beside it
      const waits = [...html.matchAll(/animation:lt-said [^"]*?\) (\d+)ms both/g)].map((m) => Number(m[1]));
      expect(html, screen.picture ?? "").not.toContain("visibility:hidden");
      expect(waits).toHaveLength(screen.lines.filter((l) => typeof l !== "string").length);
      expect(waits).toEqual([...new Set(waits)].sort((a, b) => a - b));
    }
  } finally {
    if (doc !== undefined) Object.defineProperty(globalThis, "document", doc);
  }
});

// The owner, 5.119: his words stand exactly so. 22 December: the story held a line of his and no page said it.
it("the title, the introduction and the cab after it say every line the owner worded", () => {
  const { store } = browser(false), box = boxAt(FORMS[0][1], "desk"), read = (html: string): string => html.replace(/<style>[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "").replaceAll("&#x27;", "'").replace(/\s+/g, " ");
  let said = read(redraw(store, FORMS[0][1], "desk").markup);
  for (const at of INTRO.screens!.keys()) said += read(renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as never }, createElement(BoxContext.Provider, { value: box }, createElement(IntroPanel, { intro: client.words.intro!, at, box, level: "off", frame: null, onGo: () => undefined, onSkip: () => undefined })))));
  store.loadFixture({ inner: newRun(game, { seed: seed(1), difficulty: "regular" }), seam: [] });
  store.settleNow();
  said += read(redrawOver(store, FORMS[0][1], "desk"));
  expect(ownerWords.map((w) => w.text).filter((t) => !said.includes(t))).toEqual([]);
});
