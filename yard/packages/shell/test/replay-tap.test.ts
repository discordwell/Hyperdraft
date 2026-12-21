// A finger's tap on a control during a replay the player did not start (app/store.ts `skipToEnd`, `goOn`; App.tsx): the
// replay jumps to its end and the still moment after it holds every control that commits, until the tap's own press is
// let through. The browser's order is gfx/input/replay-tap.touch.spec.ts.

import { describe, expect, it } from "vitest";
import { testStore } from "./helpers.ts";

describe("a tap that ends a replay the player did not start", () => {
  it("ends it at once; the still moment holds until the tap goes on to its control", () => {
    const { store } = testStore({ speed: "normal" });
    store.newRun("regular", { seed: 1, mode: "fixture" });
    expect(store.press("end")).toBeNull();
    expect(store.getSnapshot().shell.busy).toBe(true);
    store.skipToEnd();
    expect(store.getSnapshot().shell.busy, "one tap ends the replay").toBe(false);
    const next = store.getSnapshot().legal[0]!.key;
    expect(store.press(next), "a press of anything else is held still").toBe("inert");
    store.goOn();
    expect(store.press(next), "the tap's own press goes on").toBeNull();
  });
});
