// A finger's press that opens words presses nothing as it lifts, wherever its click lands (ui/Tip.tsx `Tips.released`),
// with a page's window and document stood in by event targets. A click lands on whatever is drawn under the finger as it
// lifts: on the popout the press itself opened, which the anchor's own capture never hears.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Press, TipWords } from "../src/ui/Tip.tsx";
import { TIP_PRESS_MS, Tips } from "../src/ui/Tip.tsx";

function page() {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { closest: (): unknown => null });
  return { win, tips: new Tips({ win, doc }) };
}

function anchor(tips: Tips, title: string, acts: boolean): Press {
  const el = { isConnected: true } as HTMLElement;
  const words: TipWords = { title, line: `${title}'s line.` };
  return { id: tips.id(), el, from: el, words: () => words, acts, took: () => undefined };
}

const pointer = (type: string, kind = "touch", id = 7): Event => Object.assign(new Event(type, { cancelable: true }), { pointerType: kind, pointerId: id, clientX: 100, clientY: 100 });

/** A click where the finger lifted: on the popout drawn under it, not on the anchor, so the anchor's own capture never hears it. */
function clickLands(win: EventTarget): boolean {
  const click = new Event("click", { cancelable: true });
  win.dispatchEvent(click);
  return !click.defaultPrevented;
}

/** A finger comes down on `press`'s anchor, is held `ms`, and lifts. */
function press(win: EventTarget, tips: Tips, p: Press, ms: number, kind = "touch"): void {
  win.dispatchEvent(pointer("pointerdown", kind));
  if (kind !== "mouse") tips.touchDown(p, { pointerId: 7, clientX: 100, clientY: 100 });
  vi.advanceTimersByTime(ms);
  win.dispatchEvent(pointer("pointerup", kind));
  if (kind !== "mouse") tips.touchUp({ pointerId: 7, clientX: 100, clientY: 100 });
}

describe("a finger's press that opens words", () => {
  // The timers alone are stood in: the events carry the real clock's time, and the tooltips measure a hold by it.
  beforeEach(() => vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] }));
  afterEach(() => vi.useRealTimers());

  // Regression (the YARD kit, 2026-12-20): a hold on a phone's offered card opened its popout under the finger, and the
  // lift's click opened the wiki at a word the popout listed.
  it("presses nothing where its lift's click lands, after a hold on a thing that acts", () => {
    const { win, tips } = page();
    press(win, tips, anchor(tips, "a card on offer", true), TIP_PRESS_MS + 50);
    expect(tips.get()?.pinned).toBe(true);
    expect(clickLands(win)).toBe(false);
    // Only that click: the next tap is the player's.
    win.dispatchEvent(pointer("pointerdown"));
    expect(clickLands(win)).toBe(true);
  });

  it("presses nothing where its lift's click lands, after a tap on a thing that only explains", () => {
    const { win, tips } = page();
    press(win, tips, anchor(tips, "a plate", false), 50);
    expect(tips.get()?.pinned).toBe(true);
    expect(clickLands(win)).toBe(false);
  });

  it("leaves a control's tap its own, a press on words already open, and the mouse's click", () => {
    const { win, tips } = page();
    // A tap on a control opens nothing: its click is its own.
    press(win, tips, anchor(tips, "a control", true), 50);
    expect(tips.get()).toBeNull();
    expect(clickLands(win)).toBe(true);
    // A press inside words already pinned (their close mark, a word in them) keeps its click.
    press(win, tips, anchor(tips, "a mark", false), 50);
    const opened = tips.get();
    win.dispatchEvent(pointer("pointerdown"));
    win.dispatchEvent(pointer("pointerup"));
    expect(tips.get()).toBe(opened);
    expect(clickLands(win)).toBe(true);
    // The mouse's click is never a finger's.
    tips.clear();
    win.dispatchEvent(pointer("pointerdown", "mouse"));
    win.dispatchEvent(pointer("pointerup", "mouse"));
    expect(clickLands(win)).toBe(true);
  });
});
