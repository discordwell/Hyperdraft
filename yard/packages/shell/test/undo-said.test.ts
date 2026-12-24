// What an undo says (app/store.ts `undo`). Regression (ask T7-undo-said, the second game's slice, 2026-12-09): an Undo,
// by its button or Ctrl+Z, changed the page and the live region said nothing, so a player on a screen reader did not hear
// the lay or the lift taken back. It says what it took back, by the action's name as the game says it.

import { describe, expect, it } from "vitest";
import { testStore } from "./helpers.ts";

describe("an undo", () => {
  it("tells the live region which action it took back, by its name", () => {
    const { store } = testStore();
    store.newRun("regular", { seed: 1, mode: "fixture" });
    const play = store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!;
    const name = store.nameOf(play.key);
    expect(store.press(play.key)).toBeNull();
    // Regression (a player's look, 2026-12-22): the button named the step on the page after it, where its card had left the
    // hand: "Takes back your last play: card 24, Coal Car.".
    expect(store.undoName()).toBe(name);
    expect(store.send({ kind: "undo" })).toBeNull();
    expect(store.getSnapshot().shell.announce).toEqual([`Taken back: ${name}.`]);
    // With nothing to take back it says nothing new.
    while (store.undo());
    const said = store.getSnapshot().shell.announce;
    expect(store.send({ kind: "undo" })).toBe("nothing to undo");
    expect(store.getSnapshot().shell.announce).toBe(said);
  });
});
