// UNDO while a replay plays (ui/UndoButton.tsx, app/store.ts `send`; SPEC §6.10). During the player's own play its
// controls stay live, and a new action first jumps the replay to its end: UNDO is live there, as Ctrl+Z is. During a
// replay the player did not start, a press on it is that replay's skip, as a press anywhere is.
// Regression (shell-mend verify, round 1; three games' touch players: "UNDO straight after a play ... need a second
// tap", in WebKit a third): UNDO was disabled while any replay played, so a tap on it straight after a play found it
// disabled at the press and live at the release, and the browser gave it no click.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { UndoButton, undoStands } from "../src/ui/UndoButton.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

/** UNDO's opening tag as drawn now. */
const undoTag = (store: ReturnType<typeof testStore>["store"]): string => {
  const tags = tagsWith(render(store, createElement(UndoButton)), { "data-control": "undo" });
  expect(tags).toHaveLength(1);
  return tags[0]!;
};
const live = (tag: string): boolean => !/\sdisabled=""/.test(tag);
const play = (store: ReturnType<typeof testStore>["store"]) => store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key;

describe("UNDO while a replay plays", () => {
  it("is live during the player's own play, and one press takes the play back", () => {
    const { store } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(live(undoTag(store)), "nothing to take back yet").toBe(false);
    expect(undoTag(store), "a right click does nothing of its own yet").not.toContain("data-right-click");
    expect(store.press(play(store))).toBeNull();
    const before = store.getSnapshot().shell;
    expect(before.busy, "the play's replay plays").toBe(true);
    expect(before.replayKind).toBe("own");
    expect(before.undoDepth).toBe(1);
    expect(live(undoTag(store)), "UNDO is live while the play's replay plays").toBe(true);
    // A right click opens the way back, so UNDO's words do not say that one keeps them open.
    expect(undoTag(store)).toContain('data-right-click="taken"');
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(store.getSnapshot().shell.undoDepth, "taken back by one press").toBe(0);
    expect(store.getSnapshot().shell.busy).toBe(false);
  });

  it("during a replay the player did not start, a press on it takes back what can be taken back, and else skips that replay", () => {
    // A play the engine counts as not the player's own: a thing bought. The foe's turn on Hard cannot be taken back.
    for (const undoable of [true, false]) {
      const { store } = testStore({ speed: "normal", game: { ...tiny, engine: { ...tiny.engine, own: () => false, undoable: () => undoable } } });
      store.newRun("hard", { seed: 1, mode: "fixture" });
      expect(store.press(play(store))).toBeNull();
      expect(store.getSnapshot().shell.replayKind).toBe("other");
      expect(live(undoTag(store)), "drawn live where it takes something back").toBe(undoable);
      expect(store.send({ kind: "undo" })).toBe(undoable ? null : "skipped");
      expect(store.getSnapshot().shell.undoDepth).toBe(0);
    }
  });

  it("the page it leaves is drawn by whoever takes the card home, where there is one", () => {
    const depths: number[] = [];
    const { store } = testStore({
      undone: (draw) => {
        depths.push(store.getSnapshot().shell.undoDepth);
        draw();
        depths.push(store.getSnapshot().shell.undoDepth);
      },
    });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(store.press(play(store))).toBeNull();
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(depths).toEqual([1, 0]);
  });
});

// Regression (2026-12-24, both of the first games): on Hard, where UNDO stands only while something goes back, it came up on
// a page as one left it, for as long as the card taken there flew. A page that goes keeps the controls it had.
describe("UNDO on Hard, on a page a step leaves", () => {
  /** Whether it stands before the step, while the page it was taken on stands still, and after. */
  const stands = (leaves: boolean): readonly boolean[] => {
    const { store } = testStore({ speed: "normal", game: { ...tiny, views: { ...tiny.views, route: (m) => ({ view: "reward", ...(leaves ? { part: `${(m.shown ?? m.obs)?.hand.length}` } : {}) }) } } });
    store.newRun("hard", { seed: 3, mode: "fixture" });
    const now = (): boolean => undoStands(store.getSnapshot()), was = now();
    expect(store.press(play(store))).toBeNull();
    expect(store.getSnapshot().shell.busy).toBe(true);
    const meanwhile = now();
    store.settleNow();
    return [was, meanwhile, now()];
  };

  it("comes with the next page, and at once on a page that stays", () => {
    expect(stands(true)).toEqual([false, false, true]);
    expect(stands(false)).toEqual([false, true, true]);
  });
});

// Regression (2026-12-24, a game's lead): with all of a stop taken back on Hard the button went, and its list with it, the
// one way a pointer or a finger has forward again.
describe("UNDO on Hard, with everything taken back", () => {
  it("stands and opens its list while something lies ahead, and goes once a step leads elsewhere", () => {
    const { store } = testStore({ game: { ...tiny, engine: { ...tiny.engine, undoable: () => true } } });
    store.newRun("hard", { seed: 1, mode: "fixture" });
    const [first, other] = store.getSnapshot().legal.filter((l) => l.key.startsWith("play:"));
    expect(store.press(first!.key)).toBeNull();
    store.settleNow();
    expect(store.send({ kind: "undo" })).toBeNull();
    const { undoDepth, aheadDepth } = store.getSnapshot().shell;
    expect([undoDepth, aheadDepth]).toEqual([0, 1]);
    expect(undoStands(store.getSnapshot())).toBe(true);
    expect(live(undoTag(store)), "a press on it opens the list").toBe(true);
    expect(store.openWay(null)).toBe(true);
    store.closeWay();
    // Another card in its place: nothing lies ahead any more, and one step lies behind.
    expect(store.press(other!.key)).toBeNull();
    store.settleNow();
    expect(store.getSnapshot().shell.aheadDepth).toBe(0);
    expect(undoStands(store.getSnapshot())).toBe(true);
  });
});
