// What the Undo button's tooltip says when there is nothing to undo (ui/UndoButton.tsx `undoLine`, app/store.ts
// `nothingToUndo`). Regression (ask T7-undo-start, the second game's slice, 2026-12-09): at every fight's start it read
// "Nothing to take back: the last step showed something new.", where nothing had been played, and its reason was the
// engine's. Before any step on the page: "Nothing to undo yet."; after one that cannot be taken back, a plain reason.

import { describe, expect, it } from "vitest";
import { didOf } from "../src/session/did.ts";
import { undoLine } from "../src/ui/UndoButton.tsx";
import { testStore } from "./helpers.ts";

/** The tooltip's line now. */
const line = (store: ReturnType<typeof testStore>["store"]) => undoLine(store.undoLeads(), store.nothingToUndo());

describe("the Undo button's words", () => {
  it("says there is nothing to undo yet before any step on the page, and why after one that cannot be taken back", () => {
    const { store } = testStore();
    store.newRun("hard", { seed: 1, mode: "fixture" });
    expect(line(store)).toBe("Nothing to undo yet.");
    // A play can be taken back.
    const play = () => store.getSnapshot().legal.find((l) => l.key.startsWith("play:"))!.key;
    expect(store.press(play())).toBeNull();
    store.settleNow();
    expect(line(store)).toMatch(/^Back to .*before .+\.$/);
    // Each play undone: nothing of this page stands, so nothing yet.
    while (store.undo());
    expect(line(store)).toBe("Nothing to undo yet.");
    // Drawing from the hidden pile shows a card: it stays.
    expect(store.press("draw")).toBeNull();
    store.settleNow();
    expect(line(store)).toBe("You can't take back your last move, because it showed you something you hadn't seen.");
    // The foes' turn ends the turn on the same page: the same.
    expect(store.press("end")).toBeNull();
    store.settleNow();
    expect(store.getSnapshot().shell.undoDepth).toBe(0);
    expect(line(store)).toBe("You can't take back your last move, because it showed you something you hadn't seen.");
  });

  // Regression (2026-12-24, two games): "Back to the map: before Event: Something you'll come across. Each choice there costs you something, or is a gamble.."
  it("names the step it stands before, and not what the step costs and gives", () => {
    const said = (name: string) => undoLine({ to: { stop: "the map" }, before: `you ${didOf(name).did}` }, "yet");
    expect(said("Fight: 10 to 20 gold and a card")).toBe("Back to the map: before you fought.");
    expect(said("Event: Something you'll come across. Each choice there costs you something, or is a gamble.")).toBe('Back to the map: before you chose "Event".');
    expect(said("Take Surprise!")).toBe("Back to the map: before you took Surprise!");
  });

  it("names a bargain by what it gives, without the sentences of what is owed for it", () => {
    expect(undoLine({ to: { stop: "the rest" }, before: "More, for Land 4 flips in one line. Until then his Bailiff is in every fight." }, "yet")).toBe("Back to the rest: before More.");
  });

  it("starts each fight with nothing to undo yet, after the steps of the page before it", () => {
    const { store } = testStore();
    store.newRun("hard", { seed: 1, mode: "fixture" });
    // Win the first fight by its plays alone, take a card on the reward page, and stand in the second fight.
    for (let i = 0; i < 60 && store.getSnapshot().legal.some((l) => l.key.startsWith("play:") || l.key === "end"); i++) {
      const legal = store.getSnapshot().legal;
      const next = legal.find((l) => l.key.startsWith("play:")) ?? legal.find((l) => l.key === "draw") ?? legal.find((l) => l.key === "end")!;
      expect(store.press(next.key)).toBeNull();
      store.settleNow();
    }
    expect(store.getSnapshot().legal.some((l) => l.key.startsWith("take:"))).toBe(true);
    expect(store.press("take:hit")).toBeNull();
    store.settleNow();
    expect(store.getSnapshot().legal.some((l) => l.key === "end")).toBe(true);
    expect(store.getSnapshot().shell.undoDepth).toBe(0);
    expect(line(store)).toBe("Nothing to undo yet.");
  });
});
