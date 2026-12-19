// A drag the browser takes away (ui/drag.ts; the YARD kit's touch rules, DESIGN 1.1): a card lifted by a finger is
// never left stuck to the page. A cancelled pointer (the browser took the touch for a gesture), the page hidden, the
// phone turned, the window losing focus, or a new press after this one's release was lost each end the drag, and the card
// springs back from where it was; nothing is dropped and nothing more is heard from the pointer. The browser's own touch
// is gfx/input/drag.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DragStore, startDrag } from "../src/ui/drag.ts";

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
});
