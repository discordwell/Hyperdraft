// A finger's tap on a control during a replay the player did not start (app/store.ts `skipToEnd`, `goOn`; App.tsx): the
// replay jumps to its end and the still moment after it holds every control that commits, until the tap's own press is
// let through. The browser's order is gfx/input/replay-tap.touch.spec.ts.

import { describe, expect, it } from "vitest";
import { mouseGoesOn, pressInStill, pressedTwice, Presses } from "../src/app/App.tsx";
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

describe("a mouse's press during a replay the player did not start", () => {
  it("lifts a card, presses what the mouse came to, and only hurries the replay where the mouse still rests", () => {
    // Regression (a game's lead, 2026-12-22): it took three clicks to lift a card during the foes' turn.
    expect(mouseGoesOn("card:7", "end", false), "a card of the hand spends nothing").toBe(true);
    expect(mouseGoesOn("control:deck", "end", true)).toBe(true);
    expect(mouseGoesOn("key:leave", "buy:3", true), "LEAVE straight after a buy").toBe(true);
    expect(mouseGoesOn("key:end", "go:4", false), "what the new page put under a mouse that has not moved").toBe(false);
    expect(mouseGoesOn("key:end", "end", true), "END TURN ends no turn that has not begun").toBe(false);
  });
});

describe("two quick presses of what ends the turn", () => {
  const took = { x: 1500, y: 870, at: 1000 };

  it("hurry nothing on by the second", () => {
    for (const ms of [70, 250, 450]) expect(pressedTwice(took, { x: 1503, y: 868, at: 1000 + ms }), `${ms} ms`).toBe(true);
  });

  it("hurry it on once the turn is seen to play, and by a press anywhere else at once", () => {
    expect(pressedTwice(took, { ...took, at: 1600 })).toBe(false);
    expect(pressedTwice(took, { x: 900, y: 400, at: 1100 })).toBe(false);
    expect(pressedTwice(null, took)).toBe(false);
  });
});

// Regression (the shell's own check of a card game, 2026-12-23): END TURN took no press for 0.4 s after the foes' turn, so
// that one more click to hurry it would not end the next, and a first press as the turn came back was lost.
describe("a press once a replay the player did not start is over", () => {
  const end = { x: 1500, y: 870 };

  it("does nothing in the place of one that hurried it, within half a second of that", () => {
    const presses = new Presses();
    presses.again({ ...end, at: 0 }, false);
    expect(presses.again({ ...end, at: 1200 }, true)).toBe(false);
    presses.hurries({ ...end, at: 1200 });
    expect(presses.again({ x: 1503, y: 868, at: 1500 }, false)).toBe(true);
    expect(presses.again({ ...end, at: 1750 }, false), "half a second on it is meant").toBe(false);
  });

  it("acts at once when it is the first, or made elsewhere", () => {
    const first = new Presses();
    first.again({ ...end, at: 0 }, false);
    expect(first.first({ ...end, at: 1300 })).toBe(true);
    expect(first.again({ ...end, at: 1300 }, false)).toBe(false);
    const elsewhere = new Presses();
    elsewhere.again({ ...end, at: 0 }, false);
    elsewhere.hurries({ x: 900, y: 400, at: 1200 });
    expect(elsewhere.again({ ...end, at: 1300 }, false)).toBe(false);
  });
});

describe("a press just after a replay the player did not start", () => {
  // Regression (a stranger's run, 2026-12-23): the map was there after a win, and the first press on the next stop did nothing.
  it("counts on what he came to and when it is the first since the step, and is held where he hurried it", () => {
    const over = () => {
      const { store } = testStore({ speed: "normal" });
      store.newRun("regular", { seed: 1, mode: "fixture" });
      expect(store.press("end")).toBeNull();
      store.skipToEnd();
      return { store, next: store.getSnapshot().legal[0]!.key };
    };
    const came = over();
    pressInStill(came.store, `key:${came.next}`, true, false);
    expect(came.store.press(came.next)).toBeNull();
    const first = over();
    pressInStill(first.store, `key:${first.next}`, false, true);
    expect(first.store.press(first.next)).toBeNull();
    const hurries = over();
    pressInStill(hurries.store, `key:${hurries.next}`, false, false);
    expect(hurries.store.press(hurries.next)).toBe("inert");
  });
});
