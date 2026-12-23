// A game's own hold (ui/hold.ts `holdPress`), read from the whole page: a drag takes the finger's moves and its lift from
// the control it came down on.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { holdPress } from "../src/ui/hold.ts";

/** What the window hears of finger `id` at (x, y), `after` ms from now by its own stamp. */
const pointer = (type: string, id: number, x: number, y: number, after = 0): Event => Object.defineProperty(Object.assign(new Event(type), { pointerId: id, clientX: x, clientY: y }), "timeStamp", { value: performance.now() + after });

describe("a hold read from the whole page", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("holds a press that stands still, and lets go of one that moves past the slop, lifts or is cancelled", () => {
    const page = new EventTarget(), held: string[] = [];
    const press = (what: string, then: () => void) => {
      holdPress(page, { pointerId: 7, clientX: 100, clientY: 300, timeStamp: performance.now() }, 10, 400, () => held.push(what));
      then();
      vi.advanceTimersByTime(1000);
    };
    press("still", () => page.dispatchEvent(pointer("pointermove", 7, 104, 306)));
    press("another finger moves", () => page.dispatchEvent(pointer("pointermove", 8, 300, 300)));
    press("dragged", () => page.dispatchEvent(pointer("pointermove", 7, 110, 360)));
    press("lifted", () => page.dispatchEvent(pointer("pointerup", 7, 100, 300)));
    press("cancelled", () => page.dispatchEvent(pointer("pointercancel", 7, 100, 300)));
    // Behind a busy page its lift may be heard before any timer runs.
    press("lifted late", () => page.dispatchEvent(pointer("pointerup", 7, 100, 300, 450)));
    expect(held).toEqual(["still", "another finger moves", "lifted late"]);
  });

  it("holds nothing once it is called off", () => {
    const page = new EventTarget(), held = vi.fn();
    holdPress(page, { pointerId: 7, clientX: 0, clientY: 0, timeStamp: performance.now() }, 10, 400, held)();
    page.dispatchEvent(pointer("pointerup", 7, 0, 0, 450));
    vi.advanceTimersByTime(1000);
    expect(held).not.toHaveBeenCalled();
  });
});
