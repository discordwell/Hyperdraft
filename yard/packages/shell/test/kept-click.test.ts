// A finger's tap on a card of the hand is that card's, though the row slides under the finger before it lifts
// (src/ui/kept-click.ts), on a window and cards stood in by event targets. A mouse's presses, and the browser's own touches
// and clicks, are gfx/input/kept-click.touch.spec.ts.

import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { keepClicks } from "../src/ui/kept-click.ts";

/** A card of the hand by its uid, or what is no card by "". */
class Thing extends EventTarget {
  isConnected = true;
  readonly uid: string;
  constructor(uid: string) {
    super();
    this.uid = uid;
  }
  getAttribute(): string { return this.uid; }
  contains(other: unknown): boolean { return other === this; }
  closest(sel: string): Thing | null { return this.uid !== "" && sel.includes("[data-card-uid]") ? this : null; }
}
/** A card's own large picture, which is no card of the row. */
class Picture extends Thing {
  override closest(sel: string): Thing | null { return sel === "[data-raised]" ? this : null; }
}

beforeEach(() => {
  vi.stubGlobal("Element", Thing);
  vi.stubGlobal("window", undefined);
  vi.stubGlobal("MouseEvent", class extends Event {});
});
afterEach(() => void vi.unstubAllGlobals());

/** A finger comes down on `on` and lifts `ms` later, `moved` px on, where `then` stands by then. Which things were clicked. */
function tap(on: Thing, then: Thing, { ms = 80, moved = 0, kept = false, kind = "touch", up = on } = {}): string[] {
  const win = new EventTarget(), clicked: string[] = [];
  for (const t of new Set([on, then])) t.addEventListener("click", () => clicked.push(t.uid || "page"));
  keepClicks(win as unknown as Window, { last: () => null, next: () => {} });
  let now = 1000;
  const tell = (type: string, target: Thing, x: number, after: number) => {
    const e = Object.assign(new Event(type, { cancelable: true }), { pointerId: 7, pointerType: kind, button: 0, clientX: x, clientY: 50, composedPath: () => [target] });
    Object.defineProperty(e, "timeStamp", { value: (now += after) });
    Object.defineProperty(e, "target", { value: target });
    if (kept && type === "pointerdown") e.preventDefault();
    win.dispatchEvent(e);
    return e;
  };
  tell("pointerdown", on, 100, 0);
  // A finger's lift is told to what it came down on.
  tell("pointerup", up, 100 + moved, ms);
  if (!tell("click", then, 100 + moved, 5).defaultPrevented) then.dispatchEvent(new Event("click"));
  return clicked;
}

// Regression (the Beast by finger, 2026-12-24): a card had just come back by UNDO and the row made room for it; the finger
// came down on one card and lifted 75 ms later over its neighbour, which was picked up, and then played.
it("a tap on a card of the hand is that card's, though another stands there as the finger lifts", () => {
  expect(tap(new Thing("2"), new Thing("4"))).toEqual(["2"]);
  expect(tap(new Thing("2"), new Thing("")), "or none does").toEqual(["2"]);
  const card = new Thing("2");
  expect(tap(card, card), "once, where it stands still").toEqual(["2"]);
  expect(tap(card, new Thing("2")), "or is drawn anew").toEqual(["2"]);
  const gone = new Thing("2");
  gone.isConnected = false;
  expect(tap(gone, new Thing("4")), "and never its neighbour's, where it has gone meanwhile").toEqual([]);
});

// Regression (Mothlight at 1024 by 768, 2026-12-24): a press that came with the pointer went down on a card of a full hand and up on
// that card's large picture, and the browser gave its click to the page round both.
it("a mouse's press is the card's whose large picture has come up under it", () => {
  const card = new Thing("2"), page = new Thing("");
  expect(tap(card, page, { kind: "mouse", up: new Picture("2") })).toEqual(["2"]);
  expect(tap(card, page, { kind: "mouse", up: new Picture("2"), ms: 900 }), "however long it is held").toEqual(["2"]);
  expect(tap(card, page, { kind: "mouse", up: new Picture("3") }), "another card's is not").toEqual(["page"]);
  expect(tap(card, page, { kind: "mouse", up: new Picture("2"), moved: 40 }), "nor a drag").toEqual(["page"]);
});

it("is the browser's where the finger moved or held, the page kept the press, or it was on no card", () => {
  expect(tap(new Thing("2"), new Thing("4"), { moved: 20 })).toEqual(["4"]);
  expect(tap(new Thing("2"), new Thing(""), { ms: 600 }), "what its hold has opened is under it").toEqual(["page"]);
  expect(tap(new Thing("2"), new Thing("4"), { kept: true })).toEqual(["4"]);
  expect(tap(new Thing(""), new Thing("4"))).toEqual(["4"]);
  expect(tap(new Thing("2"), new Thing("4"), { kind: "mouse" }), "a mouse's").toEqual(["4"]);
});
