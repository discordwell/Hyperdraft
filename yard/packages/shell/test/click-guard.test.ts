// The guard on a press's own click (ui/click.ts `swallowReleaseClick`): it takes that press's one click however late it
// comes, and ends on the events that say no click is coming (a new press, the pointer taken, a key), never on a clock.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { openedBy, swallowAgain, swallowReleaseClick } from "../src/ui/click.ts";

const click = (on: EventTarget): boolean => {
  const e = new Event("click", { cancelable: true });
  on.dispatchEvent(e);
  return e.defaultPrevented;
};

describe("a press's own click", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // Regression (shell-touch verify, 2026-12-19): the guard ended after 1000 ms on a clock, so on a page that stalled
  // over a second between the closing tap's press and its click, the click went through to END TURN under it.
  it("is swallowed however long the page stalls before it comes", () => {
    const on = new EventTarget();
    swallowReleaseClick(on);
    vi.advanceTimersByTime(1500);
    expect(click(on), "the late click is taken").toBe(true);
    expect(click(on), "only that one").toBe(false);
  });
});

describe("the second of two quick presses, once the first put another page under it", () => {
  const FIRST = { x: 600, y: 300, at: 5_000 };
  /** A click at a place and a time, as a browser says it (`detail` 0 is a key's). */
  const clickAt = (on: EventTarget, x: number, y: number, at: number, detail = 1): boolean => {
    const e = Object.defineProperties(new Event("click", { cancelable: true }), { clientX: { value: x }, clientY: { value: y }, timeStamp: { value: at }, detail: { value: detail } });
    on.dispatchEvent(e);
    return e.defaultPrevented;
  };

  // Regression (Delve!'s trader on a phone, 2026-12-22): a second quick tap where her removal was opened landed on a card
  // of the deck it had just opened, and took it out for good.
  it("presses nothing, and the next press is a press again", () => {
    const on = new EventTarget();
    swallowAgain(FIRST, on);
    expect(clickAt(on, 604, 297, 5_180), "the second tap").toBe(true);
    expect(clickAt(on, 604, 297, 5_300), "only that one").toBe(false);
  });

  // Regression (the bunk's deck in WebKit at an iPhone's size, 2026-12-22): the deck stood 360 ms after the tap that opened
  // it, and a second tap 440 ms after the first, for want of an answer, picked the card that had come to stand there.
  it("is counted from when what the first brought was drawn, on a page that took its time", () => {
    const on = new EventTarget();
    swallowAgain(FIRST, on, (then) => then(5_360));
    expect(clickAt(on, 604, 297, 5_440), "the second tap").toBe(true);
    const later = new EventTarget();
    swallowAgain(FIRST, later, (then) => then(5_360));
    expect(clickAt(later, 604, 297, 5_800), "one made with the new page in sight").toBe(false);
  });

  // Regression (Ponderous, 2026-12-24): a drawer opened from a window of the game's own, where no press is heard, took its
  // first quick press for the second of one made minutes before, at the same place, and the button did nothing.
  it("is guarded only where the press that opened the page was just made", () => {
    expect(openedBy(FIRST, 5_300), "a drawer that took its time").toBe(FIRST);
    expect(openedBy(FIRST, 125_000), "a press from minutes ago opened something else").toBeNull();
    expect(openedBy(null, 5_300)).toBeNull();
  });
});
