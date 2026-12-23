// The lesson (game.ts `GameClient.boards`; app/store.ts `openBoards`, app/Boards.tsx): who meets it, what it leaves of the
// run it opens over, and the ways out of it. The fixture's game with two boards of its own.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { BoardsLayer, boardsAt } from "../src/app/Boards.tsx";
import { TURN_MS, standing, turnOf } from "../src/app/turn.ts";
import type { LessonBoard } from "../src/game.ts";
import { KEY, lessonOf, storageKey } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import { Settings } from "../src/ui/Settings.tsx";
import { guideKey } from "../src/wiki/taught.ts";
import { newRun } from "./fixture/engine.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const board = (seed: number) => newRun({ seed, difficulty: "regular", variant: null });
/** Two boards: to end the turn solves each, and to draw is a wrong try. */
const steps: readonly LessonBoard<TinyShape>[] = ["one", "two"].map((start) => ({
  start,
  says: () => `End turn ${start}.`,
  at: () => [],
  came: (c) => (c.key === "end" ? true : c.key === "draw" ? false : null),
}));
const taught = { ...tiny, engine: { ...tiny.engine, starts: { one: board, two: board } }, boards: steps };
const nowOf = (store: ReturnType<typeof testStore>["store"]) => store.getSnapshot().shell.boards ?? null;

describe("who meets the lesson", () => {
  it("somebody new, over the first run they start, once", () => {
    const storage = memoryStore();
    const { store } = testStore({ game: taught, storage });
    expect(nowOf(store)).toBeNull();
    store.newRun("hard");
    expect(nowOf(store)).toEqual({ at: 0, of: 2, wrong: 0 });
    store.send({ kind: "boards", open: false });
    expect(store.getSnapshot().shell).toMatchObject({ boards: null, mode: "run" });
    store.newRun("regular");
    expect(nowOf(store)).toBeNull();
    const next = testStore({ game: taught, storage });
    next.store.newRun("regular");
    expect(nowOf(next.store)).toBeNull();
  });

  it.each([KEY.last, KEY.save, KEY.past, KEY.device])("nobody whose browser holds %s of an earlier run", (key) => {
    const storage = memoryStore();
    storage.setItem(storageKey(taught.ns, key), "{}");
    const { store } = testStore({ game: taught, storage });
    store.newRun("regular");
    expect(nowOf(store)).toBeNull();
  });

  it("nobody who has met the first fight's guide, no page under test, no fixture, and no game with none", () => {
    const met = memoryStore();
    met.setItem(guideKey(taught.ns), "done");
    for (const opts of [{ game: taught, storage: met }, { game: taught, storage: memoryStore(), uncounted: true }, { storage: memoryStore() }]) {
      const { store } = testStore(opts);
      store.newRun("regular");
      expect(nowOf(store)).toBeNull();
    }
    const { store } = testStore({ game: taught, storage: memoryStore() });
    store.newRun("regular", { mode: "fixture" });
    expect(nowOf(store)).toBeNull();
  });

  it("after the run's introduction, where the game has one", () => {
    const { store } = testStore({ game: { ...taught, words: { ...taught.words, intro: { lines: ["You are the courier."], who: "the courier", doing: "carrying" } } }, storage: memoryStore() });
    store.newRun("regular");
    expect(store.getSnapshot().shell.intro).toBe(true);
    expect(nowOf(store)).toBeNull();
    store.closeIntro();
    expect(nowOf(store)).toEqual({ at: 0, of: 2, wrong: 0 });
  });
});

describe("the lesson's course", () => {
  it("keeps the run it opened over as it was, whatever is done in it", () => {
    const storage = memoryStore();
    const { store } = testStore({ game: taught, storage });
    store.newRun("regular");
    const kept = storage.getItem(storageKey(taught.ns, KEY.save));
    expect(kept).not.toBeNull();
    store.press("end");
    store.press("end");
    expect(store.getSnapshot().shell).toMatchObject({ boards: null, mode: "run" });
    expect(storage.getItem(storageKey(taught.ns, KEY.save))).toBe(kept);
  });

  it("opens the board again after a wrong try and counts it, and the next one after a right one", () => {
    const { store } = testStore({ game: taught, storage: memoryStore() });
    store.newRun("regular");
    store.press("draw");
    expect(nowOf(store)).toEqual({ at: 0, of: 2, wrong: 1 });
    expect(store.getSnapshot().shell.revision).toBe(0);
    store.press("end");
    expect(nowOf(store)).toEqual({ at: 1, of: 2, wrong: 0 });
  });

  // The page turns to each page it is told of (app/turn.ts).
  it("tells the page of no page between: not the run's first before it, nor the title after it", () => {
    const { store } = testStore({ game: taught, storage: memoryStore() });
    const told: string[] = [];
    store.subscribe(() => {
      const { screen, mode, boards } = store.getSnapshot().shell;
      told.push(`${screen} ${mode} ${boards?.at ?? "-"}`);
    });
    store.newRun("regular");
    expect(told).toEqual(["game fixture 0"]);
    store.press("end");
    store.press("end");
    expect(told.at(-1)).toBe("game run -");
    expect(new Set(told)).toEqual(new Set(["game fixture 0", "game fixture 1", "game run -"]));
  });

  // The foe just felled stood up again as the next board's, in one frame.
  it("turns each board into the next, and into itself again after a wrong try, as a page into a page", () => {
    const { store } = testStore({ game: taught, storage: memoryStore() });
    const stands = () => standing(taught.views, store.getSnapshot());
    store.newRun("regular");
    const seen = [stands()];
    for (const key of ["draw", "draw", "end", "end"]) {
      store.press(key);
      seen.push(stands());
    }
    const turns = seen.slice(1).map((to, i) => turnOf({}, seen[i]!, to, "normal"));
    expect(turns.map((t) => t?.ms)).toEqual([TURN_MS.page, TURN_MS.page, TURN_MS.page, TURN_MS.page]);
    expect(stands().page).not.toContain("lesson");
  });

  it("asked for on the title it goes back there, and in a run back to the run", () => {
    const { store } = testStore({ game: taught, storage: memoryStore(), uncounted: true });
    store.send({ kind: "boards", open: true });
    expect(nowOf(store)).not.toBeNull();
    store.send({ kind: "boards", open: false });
    expect(store.getSnapshot().shell.screen).toBe("title");
    store.newRun("regular");
    store.send({ kind: "boards", open: true });
    expect(store.getSnapshot().shell.mode).toBe("fixture");
    store.send({ kind: "boards", open: false });
    expect(store.getSnapshot().shell).toMatchObject({ boards: null, mode: "run" });
  });

  it("a step's board opens by its name, as the page's address asks for it", () => {
    const { store } = testStore({ game: taught, storage: memoryStore() });
    expect(store.openStart("two")).toBe(true);
    expect(nowOf(store)).toEqual({ at: 1, of: 2, wrong: 0 });
  });
});

// Three kinds of first lesson came to the shell in a day, each by its own hand (2026-12-23): `lesson`, `boards`, `coached`.
describe("a game's one first lesson", () => {
  const coached = { steps: [{ id: "a", says: () => "", at: "", begins: () => board(1), done: () => false, missed: () => false }] };
  const kit = { steps: () => [], run: () => board(1), at: () => null, order: () => null };

  it("is of one kind: a store with two of them does not start", () => {
    expect([lessonOf(tiny), lessonOf(taught), lessonOf({ ...tiny, coached }), lessonOf({ ...tiny, lesson: kit })]).toEqual([null, "boards", "coached", "lesson"]);
    expect(() => testStore({ game: { ...taught, coached } })).toThrow(/one first lesson.*boards and coached/);
    expect(() => testStore({ game: { ...taught, lesson: kit } })).toThrow(/one first lesson/);
  });

  it("has one row in Settings, whichever kind it is", () => {
    for (const game of [taught, { ...tiny, coached }, { ...tiny, lesson: kit }]) {
      const { store } = testStore({ game });
      expect(render(store, createElement(Settings)).match(/data-control="lesson"/g)).toHaveLength(1);
    }
  });
});

describe("where the lesson's box stands", () => {
  const box = { w: 250, h: 60 };
  it("in the middle where nothing stands in its row", () => {
    expect(boardsAt(box, 52, 844, [{ x: 400, y: 200, w: 100, h: 90 }])).toBe(297);
  });
  // Regression (its first play on a phone, 2026-12-23): it covered what the foe would strike for.
  it("beside what stands in it, never over it, nearest the middle", () => {
    const stands = [{ x: 70, y: 80, w: 85, h: 120 }, { x: 440, y: 70, w: 60, h: 30 }, { x: 560, y: 70, w: 60, h: 30 }];
    const x = boardsAt(box, 52, 844, stands);
    expect(x).toBeGreaterThanOrEqual(155);
    expect(x + box.w).toBeLessThanOrEqual(440);
    for (const s of stands) expect(x + box.w <= s.x || s.x + s.w <= x).toBe(true);
  });
  it("in the widest stretch where none holds it", () => {
    expect(boardsAt(box, 0, 400, [{ x: 150, y: 0, w: 40, h: 20 }])).toBe(198);
  });
});

describe("the lesson on the page", () => {
  it("says its step with SKIP beside it, says it was tried, and draws nothing outside it or under a cover", () => {
    const { store } = testStore({ game: taught, storage: memoryStore() });
    const drawn = (covered = false) => render(store, createElement(BoardsLayer, { covered }));
    expect(drawn()).toBe("");
    store.openBoards();
    expect(drawn()).toContain("End turn one.");
    expect(drawn()).toContain('data-control="lesson-skip"');
    expect(drawn()).not.toContain("Again.");
    expect(drawn(true)).toBe("");
    store.press("draw");
    expect(drawn()).toContain("Again.");
  });

  it("Settings opens it, in place of the first fight's guide", () => {
    const { store } = testStore({ game: { ...taught, tutorial: [{ id: "a", says: () => "", at: "", done: () => false }] } });
    const markup = render(store, createElement(Settings));
    expect(markup).toContain('data-control="lesson"');
    expect(markup).not.toContain('data-control="guide-again"');
  });
});
