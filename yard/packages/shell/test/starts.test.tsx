// Every title begins a run in one press (app/starts.ts, app/Starts.tsx; 2026-12-24, the owner: "every game should have a
// "Regular" and a "Hard" difficulty options, as well as a tutorial that you can click on"): the four ways, which is lit,
// and the question a press asks first where it would give a saved run up.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { StoreContext } from "../src/app/context.tsx";
import { BoxContext } from "../src/app/box.ts";
import { StartButton, useStarts } from "../src/app/Starts.tsx";
import { REGULAR_UNDO, SURE_MS, givesUpQuestion, pressOn, tutorialTip, underIt } from "../src/app/starts.ts";
import type { Store } from "../src/app/store.ts";
import { Title } from "../src/app/Title.tsx";
import type { GameClient, GameShape, LessonBoard } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { boxAt, choose, rand, testStore } from "./helpers.ts";
import { mounted } from "./mounted.ts";

const KEEPS = storageKey(tiny.ns, KEY.save);
/** A game with a Tutorial, told apart by its one board. */
const taught: GameClient<TinyShape> = { ...tiny, boards: [{} as LessonBoard<TinyShape>] };

async function title(storage = memoryStore(), game: GameClient<TinyShape> = taught) {
  const { store } = testStore({ storage, game });
  const page = await mounted(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: boxAt(1440, 900) }, createElement(Title))));
  let now = 1000;
  return {
    store, page, storage,
    /** A press on a control, `after` ms after the last one. */
    press: async (control: string, after = 2000) => {
      now += after;
      await page.point("data-control", control);
      await page.click({ timeStamp: now });
    },
    ways: () => page.of("button").map((b) => b["data-control"]!).filter((c) => !["settings", "rules", "credits"].includes(c)),
    lit: () => page.of("button").filter((b) => b["data-lit"] !== undefined).map((b) => b["data-control"]),
    asking: () => page.of("button").filter((b) => b["data-asking"] !== undefined).map((b) => b["data-control"]),
    screen: () => store.getSnapshot().shell.screen,
  };
}
/** A browser with a run saved, left at its start. */
function left(difficulty: "regular" | "hard" = "regular") {
  const storage = memoryStore();
  testStore({ storage }).store.newRun(difficulty, { seed: 5 });
  return storage;
}

describe("a title", () => {
  it.each([["new-regular", "regular"], ["new-hard", "hard"]] as const)("begins a run by one press on %s", async (control, difficulty) => {
    const t = await title();
    await t.press(control);
    expect([t.screen(), t.store.currentSession()?.runKept()?.difficulty]).toEqual(["game", difficulty]);
  });

  it("has Regular, Hard and the Tutorial, and Continue first where a run is saved", async () => {
    expect((await title()).ways()).toEqual(["new-regular", "new-hard", "lesson"]);
    expect((await title(left())).ways()).toEqual(["continue", "new-regular", "new-hard", "lesson"]);
    expect((await title(memoryStore(), tiny)).ways()).toEqual(["new-regular", "new-hard"]);
  });

  it("lights the Tutorial for a browser nobody played in, else what he started last, and Continue where a run is saved", async () => {
    expect((await title()).lit()).toEqual(["lesson"]);
    const over = left("hard");
    over.removeItem(KEEPS);
    expect((await title(over)).lit()).toEqual(["new-hard"]);
    expect((await title(left("hard"))).lit()).toEqual(["continue"]);
    // A game with no Tutorial has Regular for him.
    expect((await title(memoryStore(), tiny)).lit()).toEqual(["new-regular"]);
  });

  it("keeps NEW RUN for a game that has a new-run page of its own", async () => {
    const t = await title(memoryStore(), { ...taught, views: { ...tiny.views, newRun: () => null } });
    expect(t.ways()).toEqual(["new-run", "lesson"]);
    await t.press("new-run");
    expect(t.screen()).toBe("newRun");
  });
});

describe("a press that would give a saved run up", () => {
  it("asks in the button's own place, and the second one begins", async () => {
    const t = await title(left("hard")), before = t.storage.getItem(KEEPS);
    await t.press("new-regular");
    expect([t.asking(), t.screen(), t.storage.getItem(KEEPS)]).toEqual([["new-regular"], "title", before]);
    await t.press("new-regular");
    expect([t.screen(), t.store.currentSession()?.runKept()?.difficulty]).toEqual(["game", "regular"]);
  });

  it("is not answered by a double click, however long it is held on", async () => {
    const t = await title(left()), before = t.storage.getItem(KEEPS);
    await t.press("new-hard");
    for (let i = 0; i < 20; i++) await t.press("new-hard", 120);
    expect([t.asking(), t.screen(), t.storage.getItem(KEEPS)]).toEqual([["new-hard"], "title", before]);
    // It alone is lit while it asks.
    expect(t.lit()).toEqual(["new-hard"]);
    await t.press("new-hard", SURE_MS);
    expect(t.screen()).toBe("game");
  });

  // Regression (a game's lead, 2026-12-24): Enter held on Regular asked, and half a second later its own repeat gave the run up.
  it("is not answered by a key held down, and is not asked again by it once it is taken back", async () => {
    const t = await title(left("hard")), before = t.storage.getItem(KEEPS);
    const down = (key: string, repeat: boolean) => t.page.tells("keydown", { key, repeat, preventDefault() {}, stopPropagation() {} });
    await down("Enter", false);
    await t.press("new-regular");
    for (let i = 0; i < 8; i++) {
      await down("Enter", true);
      await t.press("new-regular", SURE_MS + 100);
    }
    expect([t.asking(), t.screen(), t.storage.getItem(KEEPS)]).toEqual([["new-regular"], "title", before]);
    await t.page.tells("pointerdown", { target: { closest: () => null } });
    await down("Enter", true);
    await t.press("new-regular");
    expect(t.asking()).toEqual([]);
    // A Space held long is one press, made as it is let go: it asks, and no such press is the answer.
    for (const _ of [1, 2]) {
      await down(" ", true);
      await t.press("new-regular");
      expect([t.asking(), t.screen()]).toEqual([["new-regular"], "title"]);
    }
    await down("Enter", false);
    await t.press("new-regular");
    expect(t.screen()).toBe("game");
  });

  it("begins nothing by the repeat of a key that was pressed on another page", async () => {
    const t = await title();
    await t.page.tells("keydown", { key: "Enter", repeat: true });
    await t.press("new-regular");
    expect(t.screen()).toBe("title");
  });

  it("is taken back by Escape, by a press elsewhere and by a press on another way, and the saved run is there", async () => {
    const t = await title(left()), before = t.storage.getItem(KEEPS);
    await t.press("new-regular");
    await t.press("new-hard");
    expect(t.asking()).toEqual(["new-hard"]);
    await t.page.tells("pointerdown", { target: { closest: () => ({}) } });
    expect(t.asking()).toEqual(["new-hard"]);
    await t.page.tells("pointerdown", { target: { closest: () => null } });
    expect(t.asking()).toEqual([]);
    await t.press("new-hard");
    expect(t.asking()).toEqual(["new-hard"]);
    await t.page.tells("keydown", { key: "Escape", preventDefault() {}, stopPropagation() {} });
    expect(t.asking()).toEqual([]);
    expect(t.storage.getItem(KEEPS)).toBe(before);
    t.store.send({ kind: "title" });
    t.store.send({ kind: "continue" });
    expect(t.screen()).toBe("game");
  });

  it("asks nothing over a run that is over", async () => {
    const storage = left();
    const { store, clock } = testStore({ storage });
    store.continueRun();
    const r = rand(3);
    for (let i = 0; i < 400 && !store.currentSession()!.over(); i++) (store.press(choose("greedy", store.getSnapshot().legal, r)), clock.advance(1000));
    expect(store.currentSession()!.over()).toBe(true);
    const t = await title(storage);
    await t.press("new-regular");
    expect(t.screen()).toBe("game");
  });
});

describe("a title that a game draws itself", () => {
  /** Two buttons of its own, whose way out of the picture is over when `through` is called. */
  function own(under?: false) {
    const { store } = testStore({ storage: left(), game: taught }), out: (() => void)[] = [];
    const Own = () => ((s) => createElement("div", null, createElement(StartButton, { way: s.regular }), createElement(StartButton, { way: s.hard })))(useStarts({ goes: (begin) => void out.push(begin), ...(under === undefined ? {} : { under }) }));
    return { store, out, page: createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Own)) };
  }

  it("may have a way out of its own, once the question is answered: the run begins when that is over", async () => {
    const t = own(), page = await mounted(t.page), screen = () => t.store.getSnapshot().shell.screen;
    await page.point("data-control", "new-hard");
    await page.click({ timeStamp: 1000 });
    expect([t.out.length, screen()]).toEqual([0, "title"]);
    await page.click({ timeStamp: 1000 + SURE_MS });
    expect([t.out.length, screen()]).toEqual([1, "title"]);
    await page.after(() => t.out[0]!());
    expect([screen(), t.store.currentSession()?.runKept()?.difficulty]).toEqual(["game", "hard"]);
  });

  it("says how far UNDO goes under Regular, or, with no room there, as one points at it", () => {
    const html = (under?: false) => /<button[^>]*new-regular"[^>]*>.*?<\/button>/s.exec(renderToStaticMarkup(own(under).page))![0], shown = (s: string) => s.replace(/<[^>]*>/gs, "");
    expect(shown(html())).toContain(REGULAR_UNDO);
    expect(html().split(REGULAR_UNDO), "said once").toHaveLength(2);
    expect(shown(html(false))).not.toContain(REGULAR_UNDO);
    expect(html(false)).toContain(`${REGULAR_UNDO}" data-control="new-regular"`);
  });
});

describe("its words", () => {
  // 2026-12-24, the owner: "You have a run in act 2 on Hard. Press again to give it up", and under Regular "undo as far back as the last boss".
  it("are the owner's", () => {
    expect(givesUpQuestion({ where: "in act 2", difficulty: "hard", ends: 0 })).toBe("You have a run in act 2 on Hard. Press again to give it up");
    expect(givesUpQuestion({ where: null, difficulty: "regular", ends: 3 })).toBe("You have a run on Regular. Press again to give it up, and your 3 in a row");
    expect([underIt({}, "regular"), underIt({}, "hard"), underIt({ starts: { regular: "Three acts.", hard: "Four acts." } }, "regular")]).toEqual(["Undo as far back as the last boss.", null, "Three acts. Undo as far back as the last boss."]);
  });

  it("say that a run waits for the Tutorial only where there is one", async () => {
    const [none, saved] = [(await title()).store, (await title(left())).store] as const;
    expect(tutorialTip(none).line).toBe("How the game is played, by playing it.");
    expect(tutorialTip(saved).line).toBe("How the game is played, by playing it. A run you are in waits where it is.");
    none.newRun("regular");
    expect(tutorialTip(none).line).toContain("A run you are in waits");
  });

  it("moves the moment on with every press that is too soon", () => {
    const first = pressOn(null, "hard", 0, true);
    if (first === "begin") throw new Error("it began");
    const second = pressOn(first, "hard", 400, true);
    expect(second).toEqual({ on: "hard", at: 400 });
    expect(pressOn(second as typeof first, "hard", 800, true)).toEqual({ on: "hard", at: 800 });
    expect(pressOn(second as typeof first, "hard", 900, true)).toBe("begin");
    expect(pressOn(null, "hard", 0, false)).toBe("begin");
  });
});
