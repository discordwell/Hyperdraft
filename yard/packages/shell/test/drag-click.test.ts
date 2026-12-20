// A press that lifted a card is a drag (ui/drag.ts): the browser's click after a small one presses nothing; and a hold
// that opened the card's words and then dragged it leaves the card taking no later click (ui/Tip.tsx `Tips.lifted`).
// The browser's own order is gfx/input/drag-click.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DragStore, startDrag } from "../src/ui/drag.ts";
import { TIP_PRESS_MS, tips } from "../src/ui/Tip.tsx";

let win: EventTarget;

beforeEach(() => {
  win = new EventTarget();
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] as never[] }));
});
afterEach(() => {
  vi.useRealTimers();
  tips.clear();
  vi.unstubAllGlobals();
});

const pointer = (type: string, at: { readonly x: number; readonly y: number }, pointerType = "touch") =>
  Object.assign(new Event(type), { pointerId: 1, isPrimary: true, pointerType, button: 0, clientX: at.x, clientY: at.y });

/** A click on the page, as the browser sends it after a release: whether something on the way took it. */
const click = (): boolean => {
  const e = new Event("click", { cancelable: true });
  win.dispatchEvent(e);
  return e.defaultPrevented;
};

describe("a card lifted a little and let go", () => {
  for (const kind of ["touch", "mouse"]) {
    // Regression (shell-touch verify, 2026-12-19): a finger lifted a card 7 px and let go; the card sprang back and the
    // browser's click reached it too, so a game whose tap picks a card up did both.
    it(`by ${kind}: springs back, and its click presses nothing`, () => {
      const store = new DragStore();
      const down = { x: 100, y: 600 };
      startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", down, kind) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: () => "none", store });
      win.dispatchEvent(pointer("pointermove", { x: 100, y: 593 }, kind));
      expect(store.get()).toMatchObject({ uid: 7 });
      win.dispatchEvent(pointer("pointerup", { x: 100, y: 593 }, kind));
      expect(store.getBack()).toMatchObject({ uid: 7 });
      expect(click(), "the release's click is taken").toBe(true);
      expect(click(), "and only that one").toBe(false);
    });
  }

  it("a press that never lifted its card keeps its click: a tap is a tap", () => {
    const store = new DragStore();
    startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", { x: 100, y: 600 }) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: () => "none", store });
    win.dispatchEvent(pointer("pointermove", { x: 102, y: 598 }));
    win.dispatchEvent(pointer("pointerup", { x: 102, y: 598 }));
    expect(click()).toBe(false);
  });
});

describe("a hold that opened a card's words, then dragged it", () => {
  // Regression (shell-touch verify, 2026-12-19): the card's flag that takes its release click stayed set after the
  // press became a drag (no click came to it), so on a device with a finger and a mouse its next mouse click or Enter
  // was swallowed once.
  it("leaves the card taking no later click once the drag has lifted it", () => {
    vi.useFakeTimers();
    const card = { isConnected: true } as HTMLElement;
    const flag = { took: false };
    const down = { x: 100, y: 600 };
    tips.touchDown({ id: tips.id(), el: card, from: card, words: () => ({ title: "Strike", line: "Deal 6." }), acts: true, took: () => void (flag.took = true), untook: () => void (flag.took = false) }, { pointerId: 1, clientX: down.x, clientY: down.y });
    const store = new DragStore();
    startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", down) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: () => "none", store });
    vi.advanceTimersByTime(TIP_PRESS_MS + 50);
    expect(tips.get()?.words.title, "the hold opened the card's words").toBe("Strike");
    expect(flag.took).toBe(true);
    win.dispatchEvent(pointer("pointermove", { x: 160, y: 500 }));
    expect(store.get()).toMatchObject({ uid: 7 });
    win.dispatchEvent(pointer("pointerup", { x: 160, y: 500 }));
    expect(flag.took, "the card waits for no click of that press").toBe(false);
  });
});
