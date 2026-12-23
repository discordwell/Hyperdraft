// The lesson on the page (client/lesson.ts; packages/shell/src/app/Lesson.tsx): each step played through the store as a
// player plays it, on to the run it opened over. Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/lesson.test.tsx

import { describe, expect, it } from "vitest";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { LessonSeen } from "../../../../packages/shell/src/game.ts";
import { LESSON_WORDS } from "../../../../packages/shell/src/game.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { ManualClock } from "../../../../packages/shell/test/fixture/replayer.ts";
import { LESSON_ROWS, LESSON_STEPS } from "../../content/lesson.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import client from "../index.tsx";
import { lesson } from "../lesson.ts";
import type { Shape } from "../shape.tsx";
import { KEY } from "../shape.tsx";

function fresh(storage = memoryStore()): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  return store;
}

const uidOf = (store: Store<Shape>, card: string): number => store.obs()!.inner.run.deck.find((d) => d.card === card)!.uid as unknown as number;
const press = (store: Store<Shape>, key: string): void => {
  expect(store.press(key), key).toBeNull();
  store.settleNow();
};
const work = (store: Store<Shape>, row: readonly (readonly [string, number])[]): void => {
  for (const [card, at] of row) press(store, KEY.lay(uidOf(store, kindId(card as never)), at));
  press(store, KEY.work);
};
const ringed = (store: Store<Shape>, shown = false): readonly string[] => {
  const snap = store.getSnapshot();
  return lesson[snap.shell.lesson!.at]!.at({ model: snap.model, obs: snap.obs, input: "mouse", shown } as LessonSeen<Shape>);
};

describe("Delve's lesson", () => {
  it("says at most eight words a step, to a mouse and to a finger", () => {
    for (const s of lesson) for (const input of ["mouse", "touch", "keys"] as const) expect(s.says(input).split(/\s+/).length, s.says(input)).toBeLessThanOrEqual(LESSON_WORDS);
  });

  it("goes board by board as each is solved, and into the run it opened over", () => {
    const store = fresh();
    store.newRun("hard");
    const seen: number[] = [];
    for (const step of LESSON_STEPS) {
      const { shell } = store.getSnapshot();
      expect(shell.mode).toBe("fixture");
      seen.push(shell.lesson!.at);
      work(store, LESSON_ROWS[step]);
    }
    expect(seen).toEqual([0, 1, 2, 3, 4, 5]);
    const { shell, obs } = store.getSnapshot();
    expect(shell.lesson).toBeNull();
    expect(shell.mode).toBe("run");
    expect(obs!.inner.run.deck.length).toBeGreaterThan(3);
    // What it taught, the first fight does not say again.
    expect((store.getSnapshot().model as { readonly hintsDone?: readonly string[] }).hintsDone).toEqual(["lay", "work", "dig"]);
  });

  it("opens the same board again after a wrong try, and rings the move after two", () => {
    const store = fresh();
    store.openLesson(1);
    const pick: readonly (readonly [string, number])[] = [["pick", 0]];
    work(store, pick);
    expect(store.getSnapshot().shell.lesson).toEqual({ at: 1, of: 6, wrong: 1 });
    expect(ringed(store)).toEqual([]);
    work(store, pick);
    expect(store.getSnapshot().shell.lesson).toEqual({ at: 1, of: 6, wrong: 2 });
    expect(ringed(store, true)).toEqual([`[data-hand-card="${uidOf(store, kindId("swing"))}"]`, '[data-block="0"]']);
    press(store, KEY.lay(uidOf(store, kindId("swing")), 0));
    expect(ringed(store, true)[1]).toBe('[data-block="1"]');
    press(store, KEY.lay(uidOf(store, kindId("pick")), 1));
    expect(ringed(store, true)).toEqual(['[data-control="work"]']);
    press(store, KEY.work);
    expect(store.getSnapshot().shell.lesson).toEqual({ at: 2, of: 6, wrong: 0 });
  });

  it("rings the Pick first, then Work once it lies", () => {
    const store = fresh();
    store.openLesson();
    const pick = uidOf(store, kindId("pick"));
    expect(ringed(store)).toEqual([`[data-hand-card="${pick}"]`]);
    press(store, KEY.lay(pick, 2));
    expect(ringed(store)).toEqual(['[data-control="work"]']);
  });
});
