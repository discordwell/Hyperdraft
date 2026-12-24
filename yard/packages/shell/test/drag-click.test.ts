// A press that lifted a card is a drag (ui/drag.ts): the browser's click after a small one presses nothing; and a hold
// that opened the card's words and then dragged it leaves the card taking no later click (ui/Tip.tsx `Tips.lifted`).
// The browser's own order is gfx/input/drag-click.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DragStore, cancelDrags, carry, pressFor, startDrag } from "../src/ui/drag.ts";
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
/** The same, so many ms into the test. */
const pointerAt = (ms: number, ...how: Parameters<typeof pointer>) => Object.defineProperty(pointer(...how), "timeStamp", { value: ms });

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
      startDrag({ uid: 7, from: "hand", event: pointerAt(0, "pointerdown", down, kind) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: () => "none", store });
      win.dispatchEvent(pointer("pointermove", { x: 100, y: 593 }, kind));
      expect(store.get()).toMatchObject({ uid: 7 });
      win.dispatchEvent(pointerAt(200, "pointerup", { x: 100, y: 593 }, kind));
      expect(store.getBack()).toMatchObject({ uid: 7 });
      expect(click(), "the release's click is taken").toBe(true);
      expect(click(), "and only that one").toBe(false);
    });

    // Regression (Only Skating, 2026-12-23): of eight clicks made by a mouse still going, 8 px on as its button came up,
    // none picked its card up.
    it(`by ${kind}: is the click it was meant as where the press was a quick one, made once and on the card`, async () => {
      vi.stubGlobal("MouseEvent", Event);
      const store = new DragStore(), onDrop = vi.fn(() => "none" as const), clicked = vi.fn();
      const card = Object.assign(new EventTarget(), { isConnected: true });
      card.addEventListener("click", clicked);
      const down = Object.defineProperty(pointerAt(0, "pointerdown", { x: 100, y: 600 }, kind), "target", { value: card });
      startDrag({ uid: 7, from: "hand", event: down as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, away: true, onDrop, store });
      for (const y of [593, 578]) win.dispatchEvent(pointer("pointermove", { x: 100, y }, kind));
      win.dispatchEvent(pointerAt(190, "pointerup", { x: 100, y: 578 }, kind));
      await Promise.resolve();
      expect([store.get(), store.getBack(), onDrop.mock.calls.length, clicked.mock.calls.length]).toEqual([null, null, 0, 1]);
      expect(click(), "the browser's own click, wherever the mouse had got to").toBe(true);
    });
  }

  // Regression (2026-12-24): a press on a face that lay over another card's place was the click of the card under it, or none.
  it("is the click of the card it is for, where the press came down on another's face", async () => {
    vi.stubGlobal("MouseEvent", Event);
    const store = new DragStore(), clicked = vi.fn();
    const card = Object.assign(new EventTarget(), { isConnected: true, getAttribute: () => "hand", closest: () => null });
    card.addEventListener("click", clicked);
    vi.stubGlobal("document", Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: (what: string) => (what === '[data-card-uid="7"]' ? [card] : []) }));
    startDrag({ uid: 7, from: "hand", event: pressFor(pointerAt(0, "pointerdown", { x: 100, y: 600 }, "mouse") as unknown as PointerEvent), card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: () => "none", store });
    win.dispatchEvent(pointerAt(90, "pointerup", { x: 100, y: 600 }, "mouse"));
    await Promise.resolve();
    expect([store.get(), clicked.mock.calls.length, click(), click()]).toEqual([null, 1, true, false]);
  });

  // Regression (2026-12-23): a card raised over its row stands over the table, and one pressed there and moved 8 px was played.
  it("was taken nowhere, whatever lies under it, until it is well away from where it was pressed", () => {
    for (const [y, over] of [[580, null], [570, "stage"]] as const) {
      const store = new DragStore(), dropped: (string | null)[] = [];
      startDrag({ uid: 7, from: "hand", event: pointerAt(0, "pointerdown", { x: 100, y: 600 }, "mouse") as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, away: true, over: () => "stage", onDrop: (_, to) => (dropped.push(to), "none"), store });
      win.dispatchEvent(Object.assign(pointer("pointermove", { x: 100, y }, "mouse"), { buttons: 1 }));
      expect(store.get()?.over).toBe(over);
      win.dispatchEvent(pointerAt(600, "pointerup", { x: 100, y }, "mouse"));
      expect(dropped).toEqual([over]);
    }
  });

  // The owner, 2026-12-24 (brief 5.148): held by its foot a card lay over the table and was over nothing, and by its head it was over it at once.
  it("is over what its own middle is over, wherever it was taken hold of", () => {
    for (const by of [570, 720]) for (const [up, over] of [[150, null], [170, "stage"]] as const) {
      const store = new DragStore(), dropped: (string | null)[] = [];
      startDrag({ uid: 7, from: "hand", event: pointerAt(0, "pointerdown", { x: 100, y: by }, "mouse") as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, away: true, over: (_, y) => (y < 480 ? "stage" : null), onDrop: (_, to) => (dropped.push(to), "none"), store });
      win.dispatchEvent(Object.assign(pointer("pointermove", { x: 100, y: by - up }, "mouse"), { buttons: 1 }));
      expect(store.get()?.over, `held at ${by}, ${up} up`).toBe(over);
      win.dispatchEvent(pointerAt(600, "pointerup", { x: 100, y: by - up }, "mouse"));
      expect(dropped).toEqual([over]);
    }
  });

  it("where it was let go is known while its drop is answered, and to nothing after it", () => {
    const store = new DragStore();
    let at: unknown = null;
    const down = { x: 100, y: 600 };
    startDrag({ uid: 7, from: "bench", event: pointer("pointerdown", down) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, away: true, onDrop: (uid) => ((at = [store.letGo(uid), store.letGo(8)]), "taken"), store });
    win.dispatchEvent(pointer("pointermove", { x: 400, y: 300 }));
    win.dispatchEvent(pointer("pointerup", { x: 420, y: 310 }));
    expect(at).toEqual([{ x: 400, y: 270, w: 120, h: 170 }, null]);
    expect(store.letGo(7)).toBeNull();
  });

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

// Regression (a player's look, 2026-12-22): a card there was no energy for, dragged at a foe, did nothing and said nothing.
describe("a card that can go nowhere", () => {
  it("is not lifted by a drag, which asks once why, and whose click picks nothing up", () => {
    for (const kind of ["mouse", "touch"]) {
      const store = new DragStore();
      const [refuse, onDrop] = [vi.fn(), vi.fn(() => "none" as const)];
      startDrag({ uid: 7, from: "hand", event: pointer("pointerdown", { x: 100, y: 600 }, kind) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop, away: true, refuse, store });
      for (const y of [597, 580, 500]) win.dispatchEvent(Object.assign(pointer("pointermove", { x: 110, y }, kind), { buttons: 1 }));
      expect(store.get()).toBeNull();
      expect(refuse.mock.calls).toEqual([[{ x: 110, y: 597 }]]);
      win.dispatchEvent(pointer("pointerup", { x: 110, y: 500 }, kind));
      expect(click()).toBe(true);
      expect(onDrop).not.toHaveBeenCalled();
    }
  });
});

// The owner, 2026-12-22: a card laid on a game's board is moved by hand, and held off the board it goes back to the hand.
describe("a card lifted off a board", () => {
  const board = (type: string, at: { readonly x: number; readonly y: number }, buttons: number) => Object.assign(pointer(type, at, "mouse"), { buttons });
  function lifted(away: boolean) {
    const store = new DragStore();
    const dropped: (string | null)[] = [];
    startDrag({ uid: 7, from: "block:1", event: board("pointerdown", { x: 100, y: 600 }, 1) as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: (_, target) => (dropped.push(target), "taken"), away, store });
    win.dispatchEvent(board("pointermove", { x: 300, y: 200 }, 1));
    expect(store.get()).toMatchObject({ uid: 7, over: null });
    return { store, dropped };
  }

  it("let go on no target asks the page, where the page says so, and springs back where it does not", () => {
    const off = lifted(true);
    win.dispatchEvent(board("pointerup", { x: 300, y: 200 }, 0));
    expect(off.dropped).toEqual([null]);
    expect(off.store.getBack()).toBeNull();
    const stays = lifted(false);
    win.dispatchEvent(board("pointerup", { x: 300, y: 200 }, 0));
    expect(stays.dropped).toEqual([]);
    expect(stays.store.getBack()).toMatchObject({ uid: 7 });
  });

  it("springs back on Escape, which closes nothing else, and the release after it drops nothing", () => {
    const { store, dropped } = lifted(true);
    const page = vi.fn();
    win.addEventListener("keydown", page);
    win.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: "Escape" }));
    expect(store.get()).toBeNull();
    expect(store.getBack()).toMatchObject({ uid: 7 });
    expect(page).not.toHaveBeenCalled();
    win.dispatchEvent(board("pointerup", { x: 300, y: 200 }, 0));
    expect(click(), "the release's click presses nothing").toBe(true);
    expect(dropped).toEqual([]);
    win.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: "Escape" }));
    expect(page, "with nothing held, Escape is the page's").toHaveBeenCalledTimes(1);
  });

  // Regression (a player's look, 2026-12-22): the other button, pressed to put a held card back, opened the words of what
  // lay under it, and the release played the card there.
  it("springs back when the mouse's other button is pressed, which opens nothing, and the release drops nothing", () => {
    const { store, dropped } = lifted(true);
    const page = vi.fn();
    win.dispatchEvent(board("pointermove", { x: 300, y: 200 }, 3));
    win.addEventListener("contextmenu", page);
    expect(store.get()).toBeNull();
    expect(store.getBack()).toMatchObject({ uid: 7 });
    const menu = new Event("contextmenu", { cancelable: true });
    win.dispatchEvent(menu);
    expect(menu.defaultPrevented).toBe(true);
    expect(page).not.toHaveBeenCalled();
    win.dispatchEvent(board("pointerup", { x: 300, y: 200 }, 0));
    expect(click(), "the release's click presses nothing").toBe(true);
    expect(dropped).toEqual([]);
    // The next press's own menu opens as ever.
    win.dispatchEvent(board("pointerdown", { x: 300, y: 200 }, 2));
    win.dispatchEvent(new Event("contextmenu", { cancelable: true }));
    expect(page).toHaveBeenCalledTimes(1);
  });

  it("springs back when the mouse comes back over the window with its button up", () => {
    const { store, dropped } = lifted(true);
    win.dispatchEvent(board("pointermove", { x: 320, y: 220 }, 0));
    expect(store.get()).toBeNull();
    expect(store.getBack()).toMatchObject({ uid: 7 });
    expect(dropped).toEqual([]);
  });
});

describe("a card taken up by a click", () => {
  const taken = (store: DragStore, onLost: () => void = () => undefined) => carry({ uid: 7, from: "hand", card: { x: 80, y: 560, w: 120, h: 170 }, at: { clientX: 100, clientY: 600 }, onLost, store });

  it("goes with the mouse with no button held, from where it was clicked, until it is laid down", () => {
    const store = new DragStore();
    const stop = taken(store);
    expect(store.get()).toMatchObject({ uid: 7, x: 100, y: 600, grab: { x: 20, y: 40 }, carried: true });
    win.dispatchEvent(pointer("pointermove", { x: 400, y: 300 }, "mouse"));
    expect(store.letGo(7), "what it is played from").toEqual({ x: 340, y: 215, w: 120, h: 170 });
    stop(false);
    expect([store.get(), store.getBack()]).toEqual([null, null]);
    win.dispatchEvent(pointer("pointermove", { x: 500, y: 300 }, "mouse"));
    expect(store.get()).toBeNull();
  });

  it("is aimed where it goes to one of several: over what the game says, and nothing of it flies back", () => {
    const store = new DragStore();
    const stop = carry({ uid: 7, from: "hand", card: { x: 80, y: 560, w: 120, h: 170 }, at: { clientX: 100, clientY: 600 }, aims: true, over: (x) => (x > 300 ? "foe" : null), onLost: () => undefined, store });
    expect(store.get()).toMatchObject({ carried: true, aims: true, over: null });
    win.dispatchEvent(pointer("pointermove", { x: 400, y: 300 }, "mouse"));
    expect(store.get()).toMatchObject({ x: 400, y: 300, grab: { x: 20, y: 40 }, over: "foe" });
    stop(true);
    expect([store.get(), store.getBack()]).toEqual([null, null]);
  });

  it("goes back to its place when it is put down, or when something opens over the page", () => {
    const store = new DragStore();
    taken(store)(true);
    expect([store.get(), store.getBack()?.uid]).toEqual([null, 7]);
    const lost = vi.fn();
    const other = new DragStore();
    taken(other, lost);
    cancelDrags();
    expect([other.get(), other.getBack()?.uid, lost.mock.calls.length]).toEqual([null, 7, 1]);
  });

  for (const [what, take] of [
    ["the mouse's other button", () => win.dispatchEvent(Object.assign(pointer("pointerdown", { x: 400, y: 300 }, "mouse"), { button: 2 }))],
    ["a window that lost the focus", () => win.dispatchEvent(new Event("blur"))],
    ["a hidden page", () => (Object.assign(document, { visibilityState: "hidden" }), document.dispatchEvent(new Event("visibilitychange")))],
  ] as const)
    it(`goes back to its place by ${what}, once, as one a button holds does`, () => {
      const store = new DragStore(), lost = vi.fn();
      taken(store, lost);
      win.dispatchEvent(pointer("pointermove", { x: 400, y: 300 }, "mouse"));
      take();
      expect([store.get(), store.getBack()?.uid, lost.mock.calls.length]).toEqual([null, 7, 1]);
      cancelDrags();
      expect(lost).toHaveBeenCalledTimes(1);
      // The menu that button asks for opens nothing.
      const menu = new Event("contextmenu", { cancelable: true });
      win.dispatchEvent(menu);
      expect(menu.defaultPrevented).toBe(what === "the mouse's other button");
    });

  // Regression (2026-12-24): the release of the press that lays it down took it out of the air, and it was home at once.
  it("is still in the air through a press on a card that lifts nothing, until the page answers its click", () => {
    const store = new DragStore();
    const stop = taken(store);
    startDrag({ uid: 7, from: "hand", event: pointerAt(0, "pointerdown", { x: 100, y: 600 }, "mouse") as unknown as PointerEvent, card: { x: 80, y: 560, w: 120, h: 170 }, blocked: () => false, onDrop: () => "none", store });
    win.dispatchEvent(pointerAt(80, "pointerup", { x: 100, y: 600 }, "mouse"));
    expect(store.get()).toMatchObject({ uid: 7, carried: true });
    stop(true);
    expect(store.getBack()).toMatchObject({ uid: 7 });
  });
});
