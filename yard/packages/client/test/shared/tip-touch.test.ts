// Tooltips by touch (shared/ui/Tip.tsx `Tips`; the YARD kit's touch rules, DESIGN 1.1 rules 1, 2 and 4, ported from
// the shell's ui/Tip.tsx): a tap opens the words of an anchor that only explains, a hold opens a control's and its tap
// stays its own, the innermost anchor under the finger takes the press, a press that moves is neither, what a finger
// opens is pinned and the next tap elsewhere closes it and presses nothing, and a popout a finger opened has a close
// mark and its way to the wiki, 44 px or more.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Press, TipWords, TouchAt } from "../../src/shared/ui/Tip.tsx";
import { TIP_PRESS_MS, Tips } from "../../src/shared/ui/Tip.tsx";

type FakeDoc = EventTarget & { closest: (sel: string) => unknown };

function page() {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null }) as FakeDoc;
  return { win, doc, tips: new Tips({ win, doc }) };
}

function anchor(tips: Tips, title: string, acts: boolean) {
  const el = { isConnected: true } as HTMLElement;
  const took = { n: 0 };
  const words: TipWords = { title, line: `${title}'s line.` };
  const press: Press = { id: tips.id(), el, from: el, words: () => words, acts, took: () => void took.n++ };
  return { press, el, took };
}

const at = (x = 100, y = 100, pointerId = 7): TouchAt => ({ pointerId, clientX: x, clientY: y });
const open = (tips: Tips) => tips.get()?.words.title ?? null;

describe("a finger on a tooltip's anchor", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("opens the words of an anchor that only explains on a tap, pinned, and takes the tap's click", () => {
    const { tips } = page();
    const chip = anchor(tips, "Exposed", false);
    tips.touchDown(chip.press, at());
    tips.touchUp(at());
    expect(open(tips)).toBe("Exposed");
    expect(tips.get()?.pinned).toBe(true);
    expect(chip.took.n).toBe(1);
  });

  it("leaves a control's tap its own, and opens its words on a hold of 400 ms", () => {
    const { tips } = page();
    const end = anchor(tips, "End turn", true);
    tips.touchDown(end.press, at());
    tips.touchUp(at());
    expect(open(tips)).toBeNull();
    expect(end.took.n).toBe(0);
    tips.touchDown(end.press, at());
    vi.advanceTimersByTime(TIP_PRESS_MS - 10);
    expect(open(tips)).toBeNull();
    vi.advanceTimersByTime(20);
    expect(open(tips)).toBe("End turn");
    expect(end.took.n).toBe(1);
  });
});

// Regression (somebody new on a phone, 2026-12-24): held to ask what they are, FOLLOW, a choice of Rosa's and the office's folder
// said nothing, and were pressed as the finger lifted: a case began, and $60 were gone. Over every button of every kind
// of page, with a real finger: gfx/input/hold.touch.spec.ts.
describe("a finger held long enough to ask", () => {
  const press = (win: EventTarget, ms: number, kind = "touch"): boolean => {
    const event = (type: string, timeStamp: number) => Object.defineProperties(new Event(type), { pointerType: { value: kind }, pointerId: { value: 7 }, clientX: { value: 100 }, clientY: { value: 100 }, timeStamp: { value: timeStamp } });
    win.dispatchEvent(event("pointerdown", 1000));
    win.dispatchEvent(event("pointerup", 1000 + ms));
    const click = new Event("click", { cancelable: true });
    win.dispatchEvent(click);
    return !click.defaultPrevented;
  };
  it("presses nothing as it lifts, though what is under it had no words", () => {
    const { win, tips } = page();
    expect(press(win, TIP_PRESS_MS + 100)).toBe(false);
    expect(open(tips)).toBeNull();
    expect(press(win, TIP_PRESS_MS - 100), "the next tap is a press again").toBe(true);
    expect(press(win, 3000, "mouse"), "a mouse asks by pointing, and presses however long it is held").toBe(true);
  });
});

describe("a finger's pinned tooltip and the next tap", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // Regression (somebody new on a phone, 2026-12-24): thirteen holds in a row on other things said nothing, for the first
  // one's words were open and took each press for the one that closes them.
  it("closes on a finger held on something else, which then says what it is; a tap there, or one that moves, asks nothing", () => {
    const { win, doc, tips } = page();
    vi.stubGlobal("MouseEvent", class extends Event {});
    const chip = anchor(tips, "Exposed", false), end = anchor(tips, "End turn", true);
    const button = Object.assign(new EventTarget(), { isConnected: true, matches: () => true, getAttribute: () => null, hasAttribute: () => false });
    Object.assign(button, { closest: (sel: string) => (sel === "[data-tip]" ? button : null) });
    // As `useTip`'s right click does.
    button.addEventListener("contextmenu", () => { if (tips.asking) tips.hold({ id: end.press.id, words: end.press.words(), el: end.el, from: end.el }, "touch"); });
    const finger = (type: string, x = 300) => {
      const e = Object.defineProperties(new Event(type, { cancelable: true }), { pointerType: { value: "touch" }, pointerId: { value: 9 }, clientX: { value: x }, clientY: { value: 100 }, button: { value: 0 }, target: { value: button }, timeStamp: { value: performance.now() } });
      win.dispatchEvent(e);
      if (type === "pointerdown") doc.dispatchEvent(e);
    };
    const reads = (): void => { tips.touchDown(chip.press, at()); tips.touchUp(at()); expect(open(tips)).toBe("Exposed"); };
    reads();
    finger("pointerdown");
    expect(open(tips)).toBeNull();
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(open(tips)).toBe("End turn");
    finger("pointerup");
    const click = new Event("click", { cancelable: true });
    win.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(open(tips), "it stays as he lifts").toBe("End turn");
    for (const how of ["pointerup", "pointermove"]) {
      reads();
      finger("pointerdown");
      finger(how, 340);
      vi.advanceTimersByTime(TIP_PRESS_MS + 10);
      expect(open(tips), how).toBeNull();
      finger("pointerup");
    }
    vi.unstubAllGlobals();
  });
});
