// The lesson (game.ts `Coached`; app/store.ts `openCoached`, wiki/Coached.tsx): a browser's first run opens on it as the
// introduction closes, the run waits as it stood, and nothing of the lesson reaches its save. From yard/:
//   node_modules/.bin/vitest run --config packages/shell/vitest.config.ts packages/shell/test/coached.test.ts

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameClient, Coached } from "../src/game.ts";
import { LESSON_TRIES, storageKey } from "../src/game.ts";
import type { Store } from "../src/app/store.ts";
import { memoryStore } from "../src/session/save.ts";
import { Settings } from "../src/ui/Settings.tsx";
import { CoachedLayer } from "../src/wiki/Coached.tsx";
import { TutorialLayer } from "../src/wiki/Tutorial.tsx";
import { readTaught, writeGuide } from "../src/wiki/taught.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { newRun } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const stand = () => newRun({ seed: 5, difficulty: "regular", variant: null });
const coached: Coached<TinyShape> = {
  steps: [
    { id: "one", says: () => "Do the first thing.", at: "[data-one]", begins: stand, done: () => false, missed: () => false, teaches: ["a"] },
    { id: "two", says: () => "Do the second.", at: "[data-two]", begins: stand, serves: () => true, puzzle: true, done: () => false, missed: () => false, teaches: ["b"] },
  ],
};
const guide = ["a", "b", "c"].map((id) => ({ id, says: () => `The guide's ${id}.`, at: "[data-one]", done: () => false }));
const game: GameClient<TinyShape> = { ...tiny, words: { ...tiny.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying a letter" } }, coached, tutorial: guide };

const at = (store: Store<TinyShape>) => store.getSnapshot().shell.coached?.at ?? null;
/** A new run by a player's hand, its introduction pressed past. */
const begun = (opts: Parameters<typeof testStore>[0] = {}) => {
  const storage = opts.storage ?? memoryStore();
  const { store } = testStore({ game, ...opts, storage });
  store.newRun("regular");
  store.closeIntro();
  return { store, storage };
};

describe("the lesson", () => {
  it("opens as the first run's introduction closes, and never again by itself on that device", () => {
    const { store, storage } = begun();
    expect(at(store)).toBe(0);
    store.endCoached();
    expect(at(store)).toBeNull();
    store.newRun("regular");
    store.closeIntro();
    expect(at(store)).toBeNull();
    const again = testStore({ game, storage }).store;
    expect(again.continueRun()).toBe(true);
    expect(at(again)).toBeNull();
  });

  // Regression (2026-12-23): the guide under the introduction's pictures wrote its flag, and no browser met the lesson.
  it("is still due after the introduction was drawn over the first fight, whose guide waits", () => {
    const storage = memoryStore();
    const { store } = testStore({ game, storage });
    store.newRun("regular");
    render(store, createElement(TutorialLayer, { page: "fight", covered: true }));
    store.closeIntro();
    expect(at(store)).toBe(0);
  });

  it("is not opened for one who has had the guide, on a page under test hooks, for a fixture, or where nothing is kept", () => {
    const met = memoryStore();
    writeGuide(met, game.ns, "done");
    expect(at(begun({ storage: met }).store)).toBeNull();
    expect(at(begun({ uncounted: true }).store)).toBeNull();
    const { store } = testStore({ game, storage: null });
    store.newRun("regular");
    store.closeIntro();
    expect(at(store)).toBeNull();
    store.newRun("regular", { mode: "fixture" });
    expect(at(store)).toBeNull();
  });

  it("gives the run back as it stood, and nothing played in it reaches the save", () => {
    const { store, storage } = begun();
    const kept = storage.getItem(storageKey(game.ns, "save"));
    expect(kept).not.toBeNull();
    for (let i = 0; i < 3; i++) store.send({ kind: "act", key: store.getSnapshot().model!.legal[0]!.key });
    expect(storage.getItem(storageKey(game.ns, "save"))).toBe(kept);
    store.endCoached();
    expect(storage.getItem(storageKey(game.ns, "save"))).toBe(kept);
    expect(store.sessionMode()).toBe("run");
    const { store: fresh } = testStore({ game, storage });
    fresh.continueRun();
    expect(store.getSnapshot().obs).toEqual(fresh.getSnapshot().obs);
  });

  it("goes back to where a step began after a wrong try, and counts it", () => {
    const { store } = begun();
    const from = store.coachedFrom();
    store.send({ kind: "act", key: store.getSnapshot().model!.legal[0]!.key });
    expect(store.getSnapshot().obs).not.toEqual(from);
    store.coachedBack();
    expect(store.getSnapshot().obs).toEqual(from);
    expect(store.getSnapshot().shell.coached).toEqual({ at: 0, wrong: 1 });
  });

  it("goes on from where he stands when that serves the next step, else from the step's own position, and after the last to his run", () => {
    const { store } = begun();
    store.send({ kind: "act", key: store.getSnapshot().model!.legal[0]!.key });
    const stood = store.getSnapshot().obs;
    store.coachedNext(true);
    expect(store.getSnapshot().obs).toEqual(stood);
    expect(store.coachedFrom()).toEqual(stood);
    store.coachedNext(true);
    expect(at(store)).toBeNull();
    expect(store.sessionMode()).toBe("run");
    const other = begun().store;
    other.send({ kind: "act", key: other.getSnapshot().model!.legal[0]!.key });
    other.coachedNext(false);
    expect(other.getSnapshot().shell.coached).toEqual({ at: 1, wrong: 0 });
    expect(other.getSnapshot().obs).not.toEqual(stood);
  });

  it("leaves the first fight's guide only what it has not taught; SKIP, all of it", () => {
    const { store, storage } = begun();
    expect(readTaught(storage, game.ns)).toEqual([]);
    store.coachedNext(true);
    expect(readTaught(storage, game.ns)).toEqual(["a"]);
    const reloaded = testStore({ game, storage }).store;
    reloaded.continueRun();
    writeGuide(storage, game.ns, 0);
    expect(render(reloaded, createElement(TutorialLayer, { page: "fight", covered: false }))).toContain("The guide&#x27;s b.");
    store.endCoached();
    expect(readTaught(storage, game.ns)).toEqual(["a", "b"]);
  });

  it("says its step's sentence with SKIP, and rings a puzzle's move only after its wrong tries", () => {
    const { store } = begun();
    const drawn = () => render(store, createElement(CoachedLayer, { page: "fight", covered: false, frame: null, box: { w: 1440, h: 900 } }));
    expect(drawn()).toContain("Do the first thing.");
    expect(tagsWith(drawn(), { "data-control": "lesson-skip" })).toHaveLength(1);
    store.coachedNext(true);
    const pointers = () => tagsWith(drawn(), { "aria-hidden": "true" }).length;
    for (let i = 0; i < LESSON_TRIES; i++) {
      expect(pointers(), `after ${i} wrong tries`).toBe(0);
      store.coachedBack();
    }
    expect(pointers()).toBe(1);
  });

  it("ends on its own page when it has one: no key acts under it, and a press, SKIP or Escape goes on to his run", () => {
    const end = { says: "Two at once.", ms: 1000, picture: "panel/none", View: () => createElement("b", {}, "THE END") };
    const { store } = begun({ game: { ...game, coached: { ...coached, end } } });
    store.coachedNext(true);
    expect(store.coachedOver()).toBe(false);
    store.coachedNext(true);
    expect(store.coachedOver()).toBe(true);
    const drawn = render(store, createElement(CoachedLayer, { page: "reward", covered: false, frame: null, box: { w: 1440, h: 900 } }));
    expect(drawn).toContain("THE END");
    expect(drawn).toContain("Two at once.");
    expect(tagsWith(drawn, { "data-control": "lesson-skip" })).toHaveLength(1);
    const stood = store.getSnapshot().obs;
    store.send({ kind: "act", key: store.getSnapshot().model!.legal[0]!.key });
    store.undo();
    expect(store.getSnapshot().obs).toEqual(stood);
    store.cancel();
    expect(at(store)).toBeNull();
    expect(store.sessionMode()).toBe("run");
  });

  it("is asked for in Settings, from the title and in a run, and goes back to where it was asked", () => {
    const { store } = testStore({ game, storage: memoryStore() });
    const asks = () => tagsWith(render(store, createElement(Settings)), { "data-control": "lesson" }).length;
    store.openDrawer("settings");
    expect(asks()).toBe(1);
    store.openCoached();
    expect(at(store)).toBe(0);
    store.openDrawer("settings");
    expect(asks(), "not from inside it").toBe(0);
    store.endCoached();
    expect(store.getSnapshot().shell.screen).toBe("title");
    store.newRun("regular", { intro: false });
    store.send({ kind: "act", key: store.getSnapshot().model!.legal[0]!.key });
    const stood = store.getSnapshot().obs;
    store.openCoached();
    store.endCoached();
    expect(store.getSnapshot().obs).toEqual(stood);
  });
});
