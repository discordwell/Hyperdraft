// The title's ways to begin (title.tsx, on the shell's app/Starts.tsx): which of them stand there and which is lit, what one
// press does, and what REGULAR and HARD ask while a run is saved. The page's look is a browser's to see.
// From yard/: node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts test/title.test.tsx

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { REGULAR_UNDO, START_CONTROL, SURE_MS } from "../../../../packages/shell/src/app/starts.ts";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Difficulty, GameShape } from "../../../../packages/shell/src/game.ts";
import { KEY, storageKey } from "../../../../packages/shell/src/game.ts";
import { NO_PAST, withRun } from "../../../../packages/shell/src/session/past.ts";
import { memoryStore, writeLast, writePast } from "../../../../packages/shell/src/session/save.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { mounted } from "../../../../packages/shell/test/mounted.ts";
import client from "../index.tsx";
import type { Shape } from "../shape.tsx";
import { TitleWords } from "../title.tsx";

type Kept = ReturnType<typeof memoryStore>;
function browser(storage: Kept = memoryStore()) {
  const clock = new ManualClock();
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock, replayer: fakeReplayer, storage });
  store.setSettings({ speed: "instant" });
  store.settleNow();
  const page = createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(TitleWords, { ride: (begin) => begin() }));
  /** The ways in their order, the lit one in brackets. */
  const ways = (): string[] => [...renderToStaticMarkup(page).matchAll(/<button[^>]*\sdata-control="([\w-]+)"[^>]*>/g)].flatMap(([tag, control]) => Object.entries(START_CONTROL).flatMap(([way, name]) => (name !== control ? [] : [tag.includes("data-lit") ? `[${way}]` : way])));
  return { store, clock, storage, page, ways, any: store as unknown as Store<GameShape> };
}
/** A browser in which a run on this difficulty was begun and left. */
function begun(difficulty: Difficulty, storage = memoryStore()): Kept {
  const { store } = browser(storage);
  store.newRun(difficulty, { seed: 3, intro: false });
  return storage;
}
/** The same once the run is over and nothing is saved any more. */
function over(difficulty: Difficulty, storage = memoryStore()): Kept {
  begun(difficulty, storage).removeItem(storageKey(client.ns, KEY.save));
  return storage;
}

describe("the ways to begin", () => {
  it("stand in one order, and the lit one is what comes next for whoever is here", () => {
    expect(browser().ways()).toEqual(["regular", "hard", "[tutorial]"]);
    expect(browser(over("regular")).ways()).toEqual(["[regular]", "hard", "tutorial"]);
    expect(browser(over("hard")).ways()).toEqual(["regular", "[hard]", "tutorial"]);
    expect(browser(begun("hard")).ways()).toEqual(["[continue]", "regular", "hard", "tutorial"]);
  });

  it("say where the saved run stands, and why a save of another build cannot be gone on with", () => {
    expect(renderToStaticMarkup(browser(begun("regular")).page)).toMatch(/CONTINUE<small data-region="goes-on">[^<]*Act 1/);
    const storage = begun("hard"), at = storageKey(client.ns, KEY.save);
    storage.setItem(at, JSON.stringify({ ...JSON.parse(storage.getItem(at)!), schema: -1 }));
    const old = browser(storage);
    expect(old.ways()).toEqual(["regular", "[hard]", "tutorial"]);
    expect(renderToStaticMarkup(old.page)).toContain('data-save-stale="true"');
  });

  it("begin the run at one press where nothing is saved", async () => {
    for (const difficulty of ["regular", "hard"] as const) {
      const { store, page } = browser();
      const title = await mounted(page);
      await title.point("data-control", START_CONTROL[difficulty]);
      await title.click();
      expect([store.getSnapshot().shell.screen, store.lastDifficulty]).toEqual(["game", difficulty]);
      expect(store.lesson()).toBeNull();
    }
  });

  it("lead to the boards first on Hard for whoever has some laid out, and to the run on Regular", async () => {
    const { store, page } = browser(over("hard"));
    store.openDeals(true);
    const title = await mounted(page);
    await title.point("data-control", START_CONTROL.hard);
    await title.click();
    expect(store.getSnapshot().shell.screen).toBe("newRun");
    await title.after(() => store.send({ kind: "title" }));
    await title.point("data-control", START_CONTROL.regular);
    await title.click();
    expect(store.getSnapshot().shell.screen).toBe("game");
  });
});

describe("REGULAR and HARD while a run is saved", () => {
  /** The title, HARD pressed once, and what the page says then. `at`: when a press comes, ms by the page's own clock. */
  async function asked(way: Difficulty = "hard", run: Difficulty = "regular") {
    const it = browser(begun(run)), title = await mounted(it.page);
    const press = async (on: Difficulty, at: number) => (await title.point("data-control", START_CONTROL[on]), await title.click({ timeStamp: at }));
    await press(way, 1000);
    const asks = (): readonly unknown[] => title.of("button").filter((b) => "data-asking" in b).map((b) => b["data-control"]);
    return { ...it, title, press, asks, screen: (): string => it.store.getSnapshot().shell.screen };
  }

  it.each(["regular", "hard"] as const)("ask in the button's own place what is given up, and begin at the second press: %s", async (way) => {
    const p = await asked(way);
    expect([p.asks(), p.screen()]).toEqual([[START_CONTROL[way]], "title"]);
    expect(renderToStaticMarkup(p.page), "at rest the question is there for nobody").toContain('aria-hidden="true" style="visibility:hidden">You have a run in Act 1 on Regular. Press again to give it up<');
    await p.press(way, 1000 + SURE_MS);
    expect([p.screen(), p.store.lastDifficulty]).toEqual(["game", way]);
  });

  it("take the second click of a double click for no answer", async () => {
    const p = await asked();
    await p.press("hard", 1000 + SURE_MS / 2);
    expect([p.asks(), p.screen()]).toEqual([[START_CONTROL.hard], "title"]);
  });

  it.each(["Escape", "a press elsewhere", "a press on the other"])("are themselves again after %s", async (what) => {
    const p = await asked();
    if (what === "Escape") await p.title.tells("keydown", { key: "Escape", preventDefault() {}, stopPropagation() {} });
    else if (what === "a press elsewhere") await p.title.tells("pointerdown", { target: null });
    else await p.press("regular", 9000);
    expect(p.asks()).toEqual(what === "a press on the other" ? [START_CONTROL.regular] : []);
    // The next press asks anew.
    await p.press("hard", 9900);
    expect([p.asks(), p.screen()]).toEqual([[START_CONTROL.hard], "title"]);
  });

  it("ask nothing of somebody whose run is over", async () => {
    const storage = over("regular");
    writePast(storage, client.ns, withRun(NO_PAST, { won: false, difficulty: "regular", at: null, where: null, by: null }).past);
    writeLast(storage, client.ns, "regular");
    const { store, page } = browser(storage), title = await mounted(page);
    await title.point("data-control", START_CONTROL.regular);
    await title.click();
    expect(store.getSnapshot().shell.screen).toBe("game");
  });
});

describe("what the title says of its ways", () => {
  it("has no line under REGULAR, and how far UNDO goes in what pointing at it says", () => {
    const html = renderToStaticMarkup(browser().page);
    expect(html.replace(/<[^>]*>/g, "")).not.toContain(REGULAR_UNDO);
    expect(/<button[^>]*data-control="new-regular"/.exec(html)![0]).toContain(`data-tip-line="${client.words.regular}\n${REGULAR_UNDO}"`);
  });
});

describe("the tutorial", () => {
  it("is left by Skip and by Escape at any moment of it, for the title with REGULAR lit", () => {
    for (const leaves of ["skip", "escape"] as const) {
      const { store, any, ways } = browser();
      any.openTutorial();
      const said = store.lesson()!;
      expect(said.at).toBe(0);
      if (leaves === "skip") said.buttons.find((b) => b.is === "skip")!.go();
      else store.send({ kind: "cancel" });
      expect([store.lesson(), store.getSnapshot().shell.screen]).toEqual([null, "title"]);
      expect(ways()).toEqual(["[regular]", "hard", "tutorial"]);
    }
  });
});
