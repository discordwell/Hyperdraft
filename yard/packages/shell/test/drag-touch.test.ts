// A drag the browser takes away (ui/drag.ts; the YARD kit's touch rules, DESIGN 1.1): a card lifted by a finger is
// never left stuck to the page. A cancelled pointer (the browser took the touch for a gesture), the page hidden, the
// phone turned, the window losing focus, or a new press after this one's release was lost each end the drag, and the card
// springs back from where it was; nothing is dropped and nothing more is heard from the pointer. The browser's own touch
// is gfx/input/drag.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DragStore, startDrag } from "../src/ui/drag.ts";
import { TIP_PRESS_MS, TIP_SLOP, tips } from "../src/ui/Tip.tsx";

type Win = EventTarget;
type Doc = EventTarget & { visibilityState: string; querySelector: () => null; querySelectorAll: () => never[] };

let win: Win;
let doc: Doc;

beforeEach(() => {
  win = new EventTarget();
  doc = Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] as never[] });
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
});
afterEach(() => {
  vi.useRealTimers();
  tips.clear();
  vi.unstubAllGlobals();
});

const pointer = (type: string, at: { readonly x: number; readonly y: number }, more: { readonly pointerId?: number; readonly isPrimary?: boolean } = {}) =>
  Object.assign(new Event(type), { pointerId: more.pointerId ?? 1, isPrimary: more.isPrimary ?? true, pointerType: "touch", button: 0, clientX: at.x, clientY: at.y });

/** A finger's press on a hand card, lifted past the threshold: the drag under way, and what was dropped. */
function lifted() {
  const store = new DragStore();
  const drops: (string | null)[] = [];
  startDrag({
    uid: 7,
    from: "hand",
    event: pointer("pointerdown", { x: 100, y: 600 }) as unknown as PointerEvent,
    card: { x: 80, y: 560, w: 120, h: 170 },
    blocked: () => false,
    onDrop: (_, target) => (drops.push(target), "taken"),
    store,
  });
  win.dispatchEvent(pointer("pointermove", { x: 180, y: 420 }));
  expect(store.get()).toMatchObject({ uid: 7, x: 180, y: 420 });
  return { store, drops };
}

/** After the drag is taken away: the card springs back from where it was, and its pointer's release drops nothing. */
function sprungBack(store: DragStore, drops: readonly (string | null)[]): void {
  expect(store.get()).toBeNull();
  expect(store.getBack()).toMatchObject({ uid: 7, from: "hand" });
  win.dispatchEvent(pointer("pointermove", { x: 300, y: 300 }));
  win.dispatchEvent(pointer("pointerup", { x: 300, y: 300 }));
  expect(store.get()).toBeNull();
  expect(drops).toEqual([]);
}

describe("a drag the browser takes away", () => {
  it("springs back on a cancelled pointer, and not on another pointer's cancel", () => {
    const { store, drops } = lifted();
    win.dispatchEvent(pointer("pointercancel", { x: 0, y: 0 }, { pointerId: 2, isPrimary: false }));
    expect(store.get()).not.toBeNull();
    win.dispatchEvent(pointer("pointercancel", { x: 0, y: 0 }));
    sprungBack(store, drops);
  });

  it("springs back when the page is hidden", () => {
    const { store, drops } = lifted();
    doc.visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    sprungBack(store, drops);
  });

  it("springs back when the phone is turned, or the window loses focus", () => {
    const turned = lifted();
    win.dispatchEvent(new Event("orientationchange"));
    sprungBack(turned.store, turned.drops);
    const blurred = lifted();
    win.dispatchEvent(new Event("blur"));
    sprungBack(blurred.store, blurred.drops);
  });

  it("springs back at a new press after this one's release was lost, and not at a second finger beside it", () => {
    const { store, drops } = lifted();
    win.dispatchEvent(pointer("pointerdown", { x: 50, y: 50 }, { pointerId: 2, isPrimary: false }));
    expect(store.get()).not.toBeNull();
    win.dispatchEvent(pointer("pointerdown", { x: 50, y: 50 }, { pointerId: 3, isPrimary: true }));
    sprungBack(store, drops);
  });

  it("drops where the finger lets go, as before", () => {
    const { store, drops } = lifted();
    win.dispatchEvent(pointer("pointerup", { x: 180, y: 420 }));
    expect(store.get()).toBeNull();
    // No target on this page: nothing takes it, and it springs back from where it was let go.
    expect(drops).toEqual([]);
    expect(store.getBack()).toMatchObject({ uid: 7 });
  });

  // Regression (the YARD kit's touch rules, DESIGN 1.1 rule 2; shell-touch verify r1, 2026-12-19): a finger that lifted
  // a card past the drag's 6 px, still inside the tooltips' 10 px slop, and rested there 400 ms opened the card's words
  // over the lifted card, pinned; once the card sprang back the words stayed, and the next tap (on END TURN) only closed
  // them. A press that has lifted its card is a drag: it holds nothing.
  it("holds nothing once the press has lifted its card: the card's words never open over it", () => {
    vi.useFakeTimers();
    const card = { isConnected: true } as HTMLElement;
    const down = { x: 100, y: 600 };
    // The card is a tooltip's anchor too: the same press claims it (Tip.tsx `useTip` onPointerDown).
    tips.touchDown({ id: tips.id(), el: card, from: card, words: () => ({ title: "Strike", line: "Deal 6." }), acts: true, took: () => undefined }, { pointerId: 1, clientX: down.x, clientY: down.y });
    const store = new DragStore();
    startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", down) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: () => "none", store });
    const lift = { x: down.x, y: down.y - 8 };
    expect(Math.hypot(lift.x - down.x, lift.y - down.y)).toBeLessThan(TIP_SLOP);
    tips.touchMove({ pointerId: 1, clientX: lift.x, clientY: lift.y });
    win.dispatchEvent(pointer("pointermove", lift));
    expect(store.get()).toMatchObject({ uid: 7 });
    vi.advanceTimersByTime(TIP_PRESS_MS + 100);
    expect(tips.get(), "the card's words over the lifted card").toBeNull();
    // Let go off any target: the card springs back, and nothing is left open to take the next tap.
    win.dispatchEvent(pointer("pointerup", lift));
    expect(store.getBack()).toMatchObject({ uid: 7 });
    vi.advanceTimersByTime(TIP_PRESS_MS + 100);
    expect(tips.get()).toBeNull();
  });
});
