// The guard on a press's own click (ui/click.ts `swallowReleaseClick`): it takes that press's one click however late it
// comes, and ends on the events that say no click is coming (a new press, the pointer taken, a key), never on a clock.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { closes, isAgain, isGuarded, isGuarding, openedBy, shutsPlaces, swallowAgain, swallowReleaseClick } from "../src/ui/click.ts";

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

  // Regression (a player's run, 2026-12-23): the rules closed by their mark, the settings stood open: the mark lies over the menu's button.
  it("presses nothing of the page a close mark uncovers, by the mark's own handler, and a key's press guards nothing", () => {
    const on = new EventTarget();
    let closed = 0;
    const press = closes(() => void closed++, on);
    press({ detail: 1, clientX: 1698, clientY: 28, timeStamp: 5_000 });
    expect(closed).toBe(1);
    expect(clickAt(on, 1698, 28, 5_200), "the second press").toBe(true);
    press({ detail: 0, clientX: 0, clientY: 0, timeStamp: 9_000 });
    expect([closed, clickAt(on, 0, 0, 9_100)]).toEqual([2, false]);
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

  // Regression (2026-12-22): a machine burned one card of a hand and at once pressed the next, which had come to its place.
  // The press did nothing, and `pnpm yard playable` called Mothlight a game that refuses what it offers.
  it("is known while it lasts to what presses without waiting, and is over in time", () => {
    swallowAgain(FIRST, new EventTarget(), (then) => then(5_100));
    expect([5_180, 5_440, 5_460].map(isGuarding)).toEqual([true, true, false]);
  });

  // Regression (Ponderous, 2026-12-24): a drawer opened from a window of the game's own, where no press is heard, took its
  // first quick press for the second of one made minutes before, at the same place, and the button did nothing.
  it("is guarded only where the press that opened the page was just made", () => {
    expect(openedBy(FIRST, 5_300), "a drawer that took its time").toBe(FIRST);
    expect(openedBy(FIRST, 125_000), "a press from minutes ago opened something else").toBeNull();
    expect(openedBy(null, 5_300)).toBeNull();
  });

  // A game that shuts a place for longer than two quick presses last (2026-12-24) says so here, or a machine presses into it.
  it("is told as well where a game shuts a place by itself, there and only as long as it says", () => {
    shutsPlaces((at, spot) => at < 90_800 && (spot === null || spot.x < 200));
    expect([isGuarding(90_500), isGuarded({ x: 100, y: 0, at: 90_500 }), isGuarded({ x: 300, y: 0, at: 90_500 }), isGuarding(90_900)]).toEqual([true, true, false, false]);
    shutsPlaces(() => false);
  });

  it("is told by how soon and how near it comes: a press on another card, a later one and a key's all count", () => {
    for (const [why, x, y, at, detail] of [
      ["a card further off", 700, 300, 5_180, 1],
      ["the same place, later", 600, 300, 5_900, 1],
      ["a key's", 600, 300, 5_100, 0],
    ] as const) {
      const on = new EventTarget();
      swallowAgain(FIRST, on);
      expect(clickAt(on, x, y, at, detail), why).toBe(false);
    }
    expect(isAgain(FIRST, { x: 610, y: 310, at: 5_200 })).toBe(true);
  });
});
