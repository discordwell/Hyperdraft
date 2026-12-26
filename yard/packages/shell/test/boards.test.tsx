// The lesson (game.ts `GameClient.boards`; app/store.ts `openBoards`, app/Boards.tsx): what it leaves of the run it opens over,
// and the ways out of it. The fixture's game with two boards of its own.

import { describe, expect, it } from "vitest";
import { boardsAt } from "../src/app/Boards.tsx";
import type { LessonBoard } from "../src/game.ts";
import { KEY, storageKey } from "../src/game.ts";
import { memoryStore } from "../src/session/save.ts";
import { newRun } from "./fixture/engine.ts";
import type { TinyShape } from "./fixture/engine.ts";
import { tiny } from "./fixture/game.tsx";
import { testStore } from "./helpers.ts";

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

describe("the lesson's course", () => {
  it("keeps the run it opened over as it was, whatever is done in it", () => {
    const storage = memoryStore();
    const { store } = testStore({ game: taught, storage });
    store.newRun("regular");
    store.openTutorial();
    const kept = storage.getItem(storageKey(taught.ns, KEY.save));
    expect(kept).not.toBeNull();
    store.press("end");
    store.press("end");
    expect(store.getSnapshot().shell).toMatchObject({ boards: null, mode: "run" });
    expect(storage.getItem(storageKey(taught.ns, KEY.save))).toBe(kept);
  });

  it("opens the board again after a wrong try and counts it, and the next one after a right one", () => {
    const { store } = testStore({ game: taught, storage: memoryStore() });
    store.openTutorial();
    store.press("draw");
    expect(nowOf(store)).toEqual({ at: 0, of: 2, wrong: 1 });
    expect(store.getSnapshot().shell.revision).toBe(0);
    store.press("end");
    expect(nowOf(store)).toEqual({ at: 1, of: 2, wrong: 0 });
  });

  // Regression (Delve played by mouse, 2026-12-24): a board stood on till all of its try was played, and no mark was full past the last.
  it("fills a step's mark where the game says it is seen done, and goes on from there, or at once on a press", () => {
    const quick = { ...taught, boards: steps.map((s) => ({ ...s, done: () => 100 })) }, open = (speed: "normal" | "fast") => {
      const { store, clock } = testStore({ game: quick, storage: memoryStore(), speed });
      store.openTutorial();
      store.press("end");
      clock.advance(1);
      return { store, clock };
    };
    for (const [speed, k] of [["normal", 1], ["fast", 0.5]] as const) {
      const { store, clock } = open(speed);
      expect(nowOf(store)).toEqual({ at: 0, of: 2, wrong: 0 });
      clock.advance(110 * k);
      expect(nowOf(store)).toEqual({ at: 0, of: 2, wrong: 0, done: true });
      clock.advance(430 * k);
      expect(nowOf(store)).toEqual({ at: 1, of: 2, wrong: 0 });
    }
    const { store, clock } = open("normal");
    clock.advance(110);
    store.press("end");
    expect(nowOf(store)).toEqual({ at: 1, of: 2, wrong: 0 });
  });
});

// Regression (its first play on a phone, 2026-12-23): the lesson's box covered what the foe would strike for.
it("the lesson's box stands beside what is in its row, never over it", () => {
  const stands = [{ x: 70, y: 80, w: 85, h: 120 }, { x: 440, y: 70, w: 60, h: 30 }, { x: 560, y: 70, w: 60, h: 30 }], x = boardsAt({ w: 250, h: 60 }, 52, 844, stands);
  expect(x).toBeGreaterThanOrEqual(155);
  expect(x + 250).toBeLessThanOrEqual(440);
});
