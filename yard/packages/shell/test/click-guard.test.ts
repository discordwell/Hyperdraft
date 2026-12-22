// The guard on a press's own click (ui/click.ts `swallowReleaseClick`): it takes that press's one click however late it
// comes, and ends on the events that say no click is coming (a new press, the pointer taken, a key), never on a clock.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { swallowReleaseClick } from "../src/ui/click.ts";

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

  it("is no longer waited for once a new press, a lost pointer or a key comes first", () => {
    for (const ends of ["pointerdown", "pointercancel", "keydown"]) {
      const on = new EventTarget();
      swallowReleaseClick(on);
      on.dispatchEvent(new Event(ends));
      expect(click(on), `after ${ends}`).toBe(false);
    }
  });
});

describe("a press's own click let go on where it may land", () => {
  it("goes on where `pass` says, and the guard ends; it is taken where `pass` says no", () => {
    const on = new EventTarget();
    swallowReleaseClick(on, () => true);
    expect(click(on), "let go on").toBe(false);
    const off = new EventTarget();
    swallowReleaseClick(off, () => false);
    expect(click(off), "taken").toBe(true);
    expect(click(off), "only that one").toBe(false);
  });

  it("runs what `pass` answers in its place, once it is taken and the guard is gone", () => {
    const on = new EventTarget();
    let seen = 0;
    swallowReleaseClick(on, () => () => {
      seen++;
      expect(click(on), "a click made in its place is not taken").toBe(false);
    });
    expect(click(on), "taken").toBe(true);
    expect(seen).toBe(1);
  });
});
