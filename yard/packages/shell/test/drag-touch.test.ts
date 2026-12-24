// A drag the browser takes away (ui/drag.ts; the YARD kit's touch rules, DESIGN 1.1): a card lifted by a finger is
// never left stuck to the page. A cancelled pointer (the browser took the touch for a gesture), the page hidden, the
// phone turned, the window losing focus, or a new press after this one's release was lost each end the drag, and the card
// springs back from where it was; nothing is dropped and nothing more is heard from the pointer. So it is as the page it
// was lifted on goes. The browser's own touch is gfx/input/drag.touch.spec.ts and page-change.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DragStore, FINGER_UP, drags, putDown, startDrag } from "../src/ui/drag.ts";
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
  expect(store.get()).toMatchObject({ uid: 7, at: { x: 180, y: 420 } });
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

  // Regression (a player, 2026-12-23): a card held as the last foe fell was still in the air over the reward, and its release
  // was the new page's.
  it("is put down as its page goes, and its release presses nothing on the page that came", () => {
    const drops: (string | null)[] = [];
    startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", { x: 100, y: 600 }) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: (_, target) => (drops.push(target), "taken") });
    win.dispatchEvent(pointer("pointermove", { x: 180, y: 420 }));
    expect(drags.get()).toMatchObject({ uid: 7 });
    putDown();
    sprungBack(drags, drops);
    const lands = (): boolean => win.dispatchEvent(new Event("click", { cancelable: true }));
    expect(lands(), "the release's own click").toBe(false);
    win.dispatchEvent(pointer("pointerdown", { x: 300, y: 300 }));
    expect(lands(), "the next press's").toBe(true);
  });

  it("swallows no click where nothing was held as the page changed", () => {
    putDown();
    expect(win.dispatchEvent(new Event("click", { cancelable: true }))).toBe(true);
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
  // Regression (2026-12-24): it waited for the finger's next move, and one that made none was let go with nothing held.
  it("is in the air as a finger that read the hand leaves the row, and lands where that one move took it", () => {
    const store = new DragStore(), drops: (string | null)[] = [];
    const to = pointer("pointermove", { x: 300, y: 200 }) as unknown as PointerEvent;
    startDrag({
      uid: 7,
      from: "hand",
      event: pointer("pointerdown", { x: 100, y: 600 }) as unknown as PointerEvent,
      card: { x: 80, y: 560, w: 120, h: 170 },
      blocked: () => false,
      over: (x, y) => (x > 250 && y < 300 ? "foe" : null),
      onDrop: (_, target) => (drops.push(target), "taken"),
      now: to,
      store,
    });
    expect(store.get()).toMatchObject({ uid: 7, at: { x: 300, y: 200 }, over: "foe" });
    win.dispatchEvent(pointer("pointerup", { x: 300, y: 200 }));
    expect(drops).toEqual(["foe"]);
  });

  it("holds nothing once the press has lifted its card: the card's words never open over it", () => {
    vi.useFakeTimers();
    const card = { isConnected: true } as HTMLElement;
    const down = { x: 100, y: 600 };
    // The card is a tooltip's anchor too: the same press claims it (Tip.tsx `useTip` onPointerDown).
    tips.touchDown({ id: tips.id(), el: card, from: card, words: () => ({ title: "Strike", line: "Deal 6." }), acts: true, took: () => undefined }, { pointerId: 1, clientX: down.x, clientY: down.y });
    const store = new DragStore();
    const press = pointer("pointerdown", down);
    startDrag({ uid: 7, from: "hand", event: press as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: () => "none", store });
    const lift = { x: down.x, y: down.y - 8 };
    expect(Math.hypot(lift.x - down.x, lift.y - down.y)).toBeLessThan(TIP_SLOP);
    tips.touchMove({ pointerId: 1, clientX: lift.x, clientY: lift.y });
    win.dispatchEvent(pointer("pointermove", lift));
    expect(store.get()).toMatchObject({ uid: 7 });
    vi.advanceTimersByTime(TIP_PRESS_MS + 100);
    expect(tips.get(), "the card's words over the lifted card").toBeNull();
    // Let go off any target: the card springs back, and nothing is left open to take the next tap.
    win.dispatchEvent(Object.defineProperty(pointer("pointerup", lift), "timeStamp", { value: press.timeStamp + TIP_PRESS_MS + 100 }));
    expect(store.getBack()).toMatchObject({ uid: 7 });
    vi.advanceTimersByTime(TIP_PRESS_MS + 100);
    expect(tips.get()).toBeNull();
  });
});

// Regression (beast phone run in Chromium at 750 by 340, 2026-12-22): the tabs of a hand wider than its row let the browser
// pan the row, and a card drawn from the left of the hand to a foe on the right goes more along than up. The browser took
// the finger for its scroll (`pointercancel`), and the card sprang back however often it was tried.
describe("a hand wider than its row, under a finger", () => {
  /** The hand's row as `handRow` finds it: its box at 600 to 656, more cards than it shows, `at` its scroll. */
  class Box {
    parentElement: Box | null = null;
    scrollLeft = 0;
    scrollWidth = 800;
    clientWidth = 600;
    overflowX = "auto";
    closest(): Box {
      return this;
    }
    contains(): boolean {
      return true;
    }
    getBoundingClientRect() {
      return { left: 0, top: 600, right: 600, bottom: 656, width: 600, height: 56 };
    }
  }

  /** What a card is drawn with, an SVG's path: an element, and no `HTMLElement`. */
  class Drawn {
    scrollWidth = 0;
    clientWidth = 0;
    readonly parentElement: Box;
    constructor(row: Box) {
      this.parentElement = row;
    }
    closest(): Box {
      return this.parentElement;
    }
  }

  function pressed(at: number, more: Partial<Box> = {}, pointerType = "touch", on: (row: Box) => unknown = (row) => row) {
    vi.stubGlobal("Element", class { static [Symbol.hasInstance] = (x: unknown) => x instanceof Box || x instanceof Drawn; });
    vi.stubGlobal("HTMLElement", Box);
    vi.stubGlobal("getComputedStyle", (el: Box) => ({ overflowX: el.overflowX }));
    const row = Object.assign(new Box(), { scrollLeft: at }, more);
    const store = new DragStore();
    const drops: (string | null)[] = [];
    const down = Object.assign(pointer("pointerdown", { x: 100, y: 630 }), { pointerType });
    Object.defineProperty(down, "target", { value: on(row) });
    startDrag({ uid: 7, from: "hand", event: down as unknown as PointerEvent, card: { x: 80, y: 600, w: 90, h: 56 }, blocked: () => false, onDrop: (_, target) => (drops.push(target), "taken"), store });
    return { row, store, drops };
  }
  const to = (x: number, y: number) => win.dispatchEvent(pointer("pointermove", { x, y }));

  it("lifts the card drawn to the right from the row's start, where the row has no more to show that way", () => {
    const { row, store } = pressed(0);
    to(130, 620);
    expect(store.get()).toMatchObject({ uid: 7, at: { x: 130, y: 620 } });
    expect(row.scrollLeft).toBe(0);
  });

  it("slides the row under a finger that goes along it, and lifts the card once the finger leaves the row", () => {
    const { row, store } = pressed(0);
    to(70, 628);
    expect(store.get()).toBeNull();
    expect(row.scrollLeft).toBe(30);
    to(40, 604);
    expect(row.scrollLeft).toBe(60);
    to(200, 590);
    expect(store.get()).toMatchObject({ uid: 7, at: { x: 200, y: 590 } });
    expect(row.scrollLeft, "the row stays where the finger left it").toBe(60);
  });

  it("slides under a finger set down on a card's drawing", () => {
    const { row, store } = pressed(0, {}, "touch", (box) => new Drawn(box));
    to(70, 628);
    expect(store.get()).toBeNull();
    expect(row.scrollLeft).toBe(30);
  });

  it("lifts the card at once where the finger goes up, wherever the row stands", () => {
    const { row, store } = pressed(100);
    to(104, 618);
    expect(store.get()).toMatchObject({ uid: 7 });
    expect(row.scrollLeft).toBe(100);
  });

  it("presses nothing as the finger that slid the row lifts, and drops nothing", () => {
    const { store, drops } = pressed(0);
    to(60, 630);
    win.dispatchEvent(pointer("pointerup", { x: 60, y: 630 }));
    const click = new Event("click", { cancelable: true });
    win.dispatchEvent(click);
    expect(click.defaultPrevented, "the release's click").toBe(true);
    expect(store.getBack()).toBeNull();
    expect(drops).toEqual([]);
  });

  it("slides nothing for a mouse, nor for a hand that fits its row", () => {
    for (const press of [() => pressed(50, {}, "mouse"), () => pressed(0, { scrollWidth: 600 })]) {
      const { store, row } = press();
      const at = row.scrollLeft;
      to(60, 630);
      expect(store.get()).toMatchObject({ uid: 7 });
      expect(row.scrollLeft).toBe(at);
      win.dispatchEvent(pointer("pointercancel", { x: 60, y: 630 }));
    }
  });
});

// Regressions (a player's look by finger, 2026-12-24): what the arrow's point was on, 56 px over the finger, was asked first.
// With the finger on a foe's head the card was laid on the carriage behind him, though a tap there struck him; and brought
// back to the hand it struck the foe whose plate stands over it.
describe("a card a finger aims", () => {
  const PLACES = { car: { x: 100, y: 160, w: 200, h: 100 }, foe: { x: 100, y: 300, w: 200, h: 120 } } as const, HAND = { x: 0, y: 440, w: 800, h: 160 };
  const holds = (r: { readonly x: number; readonly y: number; readonly w: number; readonly h: number }, x: number, y: number): boolean => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const aimed = () => {
    class Hand extends EventTarget {
      getBoundingClientRect = () => ({ left: HAND.x, top: HAND.y, right: HAND.x + HAND.w, bottom: HAND.y + HAND.h });
    }
    vi.stubGlobal("Element", Hand);
    Object.assign(doc, { querySelector: (what: string) => (what.includes("hand") ? new Hand() : null) });
    const store = new DragStore(), drops: (string | null)[] = [];
    const over = (x: number, y: number) => (Object.keys(PLACES) as (keyof typeof PLACES)[]).find((k) => holds(PLACES[k], x, y)) ?? null;
    startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", { x: 100, y: 540 }) as unknown as PointerEvent, card: { x: 80, y: 460, w: 120, h: 130 }, blocked: () => false, aims: true, away: true, over, stands: (k) => PLACES[k as keyof typeof PLACES], onDrop: (_, target) => (drops.push(target), "taken"), store });
    return { store, drops, to: (x: number, y: number) => (win.dispatchEvent(pointer("pointermove", { x, y })), store.get()!) };
  };

  it("is on what the finger is on, else on what the arrow's point over it is on, and the point is always on it", () => {
    const { to } = aimed();
    for (let y = 110; y < HAND.y; y += 5) {
      const now = to(200, y), under = holds(PLACES.foe, 200, y) ? "foe" : holds(PLACES.car, 200, y) ? "car" : null;
      if (under !== null) expect([y, now.over]).toEqual([y, under]);
      if (now.over !== null) expect([y, holds(PLACES[now.over as keyof typeof PLACES], now.x, now.y)]).toEqual([y, true]);
      else expect([y, now.y]).toEqual([y, y - FINGER_UP]);
      expect(y - now.y, `the point over a finger at ${y}`).toBeLessThanOrEqual(FINGER_UP);
    }
    // Under the foe, and between the two.
    expect(to(200, 435).over).toBe("foe");
    expect(to(200, 280).over).toBe("car");
  });

  it("is on nothing once the finger is back over the hand, whatever stands over that", () => {
    const { drops, to } = aimed();
    expect(to(200, 380).over).toBe("foe");
    expect(to(200, HAND.y + 5).over).toBeNull();
    win.dispatchEvent(pointer("pointerup", { x: 200, y: HAND.y + 5 }));
    expect(drops).toEqual([null]);
  });
});
