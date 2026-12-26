// Explanations by touch (shared/ui/Tip.tsx `Tips`): a tap opens the words of a thing that only explains, a hold those of a control,
// whose tap stays its own; and a hold presses nothing. Over every button of every kind of page, with a real finger:
// gfx/input/hold.touch.spec.ts.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { Press, TouchAt } from "../../src/shared/ui/Tip.tsx";
import { TIP_PRESS_MS, Tips } from "../../src/shared/ui/Tip.tsx";

function page() {
  const win = new EventTarget(), doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null }), tips = new Tips({ win, doc });
  const thing = (title: string, acts: boolean): Press & { taken: number } => {
    const el = { isConnected: true } as HTMLElement, press = { id: tips.id(), el, from: el, words: () => ({ title, line: `${title}'s line.` }), acts, taken: 0, took: () => void press.taken++ };
    return press;
  };
  const tap = (p: Press) => { tips.touchDown(p, at); tips.touchUp(at); };
  return { win, doc, tips, tap, sign: thing("Exposed", false), button: thing("End turn", true), says: () => tips.get()?.words.title ?? null };
}
const at: TouchAt = { pointerId: 7, clientX: 100, clientY: 100 };
const event = (type: string, more: object) => Object.defineProperties(new Event(type, { cancelable: true }), Object.fromEntries(Object.entries({ pointerType: "touch", pointerId: 9, clientX: 100, clientY: 100, button: 0, ...more }).map(([k, value]) => [k, { value }])));

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("a tap opens what only explains, pinned, and takes the tap; a control's tap is its own, and a hold of it opens its words", () => {
  const { tips, tap, sign, button, says } = page();
  tap(sign);
  expect([says(), tips.get()?.pinned, sign.taken]).toEqual(["Exposed", true, 1]);
  tips.clear();
  tap(button);
  expect([says(), button.taken]).toEqual([null, 0]);
  tips.touchDown(button, at);
  vi.advanceTimersByTime(TIP_PRESS_MS - 10);
  expect(says()).toBeNull();
  vi.advanceTimersByTime(20);
  expect([says(), button.taken]).toEqual(["End turn", 1]);
});

// Regression (somebody new on a phone, 2026-12-24): held to ask what they are, FOLLOW, a choice of Rosa's and the office's folder
// said nothing, and were pressed as the finger lifted: a case began, and $60 were gone.
it("a finger held long enough to ask presses nothing as it lifts, though what is under it had no words", () => {
  const { win, says } = page();
  const presses = (ms: number, pointerType = "touch"): boolean => {
    win.dispatchEvent(event("pointerdown", { pointerType, timeStamp: 1000 }));
    win.dispatchEvent(event("pointerup", { pointerType, timeStamp: 1000 + ms }));
    return win.dispatchEvent(new Event("click", { cancelable: true }));
  };
  // The next tap is a press again, and a mouse asks by pointing: it presses however long it is held.
  expect([presses(TIP_PRESS_MS + 100), says(), presses(TIP_PRESS_MS - 100), presses(3000, "mouse")]).toEqual([false, null, true, true]);
});

// Regression (somebody new on a phone, 2026-12-24): thirteen holds in a row on other things said nothing, for the first
// one's words were open and took each press for the one that closes them.
it("open words close on a finger held on something else, which then says what it is; a tap there, or one that moves, asks nothing", () => {
  const { win, doc, tips, tap, sign, button, says } = page();
  vi.stubGlobal("MouseEvent", class extends Event {});
  const target: EventTarget = Object.assign(new EventTarget(), { isConnected: true, matches: () => true, getAttribute: () => null, hasAttribute: () => false, closest: (sel: string) => (sel === "[data-tip]" ? target : null) });
  // As `useTip`'s right click does.
  target.addEventListener("contextmenu", () => { if (tips.asking) tips.hold({ id: button.id, words: button.words(), el: button.el, from: button.el }, "touch"); });
  const finger = (type: string, clientX = 300) => {
    const e = event(type, { clientX, target, timeStamp: performance.now() });
    win.dispatchEvent(e);
    if (type === "pointerdown") doc.dispatchEvent(e);
  };
  const reads = (): void => { tap(sign); expect(says()).toBe("Exposed"); finger("pointerdown"); expect(says()).toBeNull(); };
  reads();
  vi.advanceTimersByTime(TIP_PRESS_MS + 10);
  expect(says()).toBe("End turn");
  finger("pointerup");
  expect([win.dispatchEvent(new Event("click", { cancelable: true })), says()], "it stays as he lifts").toEqual([false, "End turn"]);
  for (const how of ["pointerup", "pointermove"]) {
    reads();
    finger(how, 340);
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(says(), how).toBeNull();
    finger("pointerup");
  }
});
