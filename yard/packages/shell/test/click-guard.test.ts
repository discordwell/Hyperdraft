// The guard on a press's own click (ui/click.ts `swallowReleaseClick`): it takes that press's one click however late it
// comes, and ends on the events that say no click is coming (a new press, the pointer taken, a key), never on a clock.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { keptClick, openedBy, pageCame, swallowAgain, swallowReleaseClick } from "../src/ui/click.ts";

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

// The rule of every game: a click never spends or chooses anything by accident. HOLD FAST, 2026-12-27: whoever pressed once more where the first press had opened a choice of
// parts had chosen the one that came to lie there, half a second later and with nothing said.
describe("a press meant for the page before", () => {
  const press = (on: EventTarget, x: number, y: number, at: number, control: string | null, detail = 1): boolean => {
    const e = Object.defineProperties(new Event("click", { cancelable: true }), { clientX: { value: x }, clientY: { value: y }, timeStamp: { value: at }, detail: { value: detail }, control: { value: control } });
    on.dispatchEvent(e);
    return e.defaultPrevented;
  };
  const on = (e: Event): string | null => (e as unknown as { readonly control: string | null }).control;
  /** The page came by a press on "further" at 600, 300, and was drawn 200 ms after it. */
  const came = (): EventTarget => { const to = new EventTarget(); pageCame({ x: 600, y: 300, at: 5_000 }, "further", to, (then) => then(5_200), on); return to; };

  it("does nothing on the one that has just come, however often it is made", () => {
    const to = came();
    expect([press(to, 604, 297, 5_620, "pick:c1"), press(to, 604, 297, 5_800, null)]).toEqual([true, true]);
    expect(press(to, 604, 297, 5_950, "pick:c1"), "the page has stood there long enough to be seen").toBe(false);
  });
  it("is one of this page anywhere else, on the same control drawn anew, and by a key", () => {
    expect(press(came(), 700, 300, 5_300, "pick:c2")).toBe(false);
    expect(press(came(), 604, 297, 5_600, "further")).toBe(false);
    expect(press(came(), 604, 297, 5_300, "pick:c1", 0)).toBe(false);
  });
});

// 2026-12-27, every game: the press kept for the page that comes (ui/kept-press.ts) is the last one made before it, and was swallowed there as its own second. In a browser: gfx/input/turn.touch.spec.ts.
it("a press kept for the page that comes is that page's, whichever guard stands there", () => {
  const PRESS = { x: 600, y: 300, at: 5_000 };
  for (const guard of [(on: EventTarget) => pageCame(PRESS, null, on, (then) => then(5_020), () => "start"), (on: EventTarget) => swallowAgain(PRESS, on, (then) => then(5_020), true)]) {
    for (const isKept of [true, false]) {
      const on = new EventTarget(), e = Object.defineProperties(new Event("click", { cancelable: true }), { clientX: { value: 600 }, clientY: { value: 300 }, timeStamp: { value: 5_040 } });
      guard(on);
      if (isKept) keptClick(e);
      on.dispatchEvent(e);
      expect(e.defaultPrevented).toBe(!isKept);
    }
  }
});
