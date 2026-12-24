// Two fingers, each with a tap of its own (src/ui/each-finger.ts): whose click comes and when, on a window and things stood
// in by event targets. The browser's own touches and clicks are gfx/input/each-finger.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tapEach } from "../src/ui/each-finger.ts";

/** A control by its name, or bare ground by "". */
class Thing extends EventTarget {
  isConnected = true;
  readonly name: string;
  constructor(name: string) {
    super();
    this.name = name;
  }
  closest(): Thing | null { return this.name === "" ? null : this; }
}

beforeEach(() => {
  vi.stubGlobal("Element", Thing);
  vi.stubGlobal("window", undefined);
  vi.stubGlobal("MouseEvent", class extends Event {
    readonly detail: number;
    readonly clientX: number;
    readonly clientY: number;
    constructor(type: string, init: MouseEventInit) {
      super(type, init);
      [this.detail, this.clientX, this.clientY] = [init.detail ?? 0, init.clientX ?? 0, init.clientY ?? 0];
    }
  });
});
afterEach(() => void vi.unstubAllGlobals());

const CARD = 100, BLOCK = 300, WORK = 500;

/** A page with a card at 100, a block at 300 and a button at 500. `block`: what stands on the block, once the card is picked up. */
function page() {
  const win = new EventTarget(), after: (() => void)[] = [], heard: string[] = [];
  const card = new Thing("card"), bare = new Thing(""), lay = new Thing("lay"), work = new Thing("work");
  let picked = false, now = 1000;
  const under = (x: number) => (x < 200 ? card : x < 400 ? (picked ? lay : bare) : work);
  card.addEventListener("click", () => void (picked = true));
  for (const t of [card, bare, lay, work]) t.addEventListener("click", () => heard.push(t.name || "ground"));
  let quiet = 0;
  tapEach(win as unknown as Window, { under: (x) => under(x) as unknown as Element, next: (then) => void after.push(then), soon: (then) => then(), acts: () => void quiet++ });
  const tell = (type: string, id: number, x: number, ms: number, more: object = {}, stop = false): Event => {
    const e = Object.assign(new Event(type, { cancelable: true }), { clientX: x, clientY: 50, pointerId: id, pointerType: "touch", button: 0, ...more });
    Object.defineProperty(e, "timeStamp", { value: (now += ms) });
    Object.defineProperty(e, "target", { value: under(x) });
    if (stop) e.preventDefault();
    win.dispatchEvent(e);
    return e;
  };
  return {
    heard,
    /** How often a press was said to be a control's, that had come down where none was. */
    quiet: () => quiet,
    down: (id: number, x: number, ms = 40, more: object = {}, stop = false) => void tell("pointerdown", id, x, ms, more, stop),
    move: (id: number, x: number, ms = 10) => void tell("pointermove", id, x, ms),
    up: (id: number, x: number, ms = 40, more: object = {}) => void tell("pointerup", id, x, ms, more),
    lost: (id: number, x: number) => void tell("pointercancel", id, x, 10),
    rest: () => after.splice(0).forEach((then) => then()),
    /** The browser's own click of a finger's tap; whether the page hears it. */
    click: (id: number | undefined, x: number): boolean => {
      const e = tell("click", id as number, x, 5, id === undefined ? { pointerId: undefined } : {});
      if (!e.defaultPrevented) under(x).dispatchEvent(new Event("click"));
      return !e.defaultPrevented;
    },
  };
}

describe("two fingers' taps", () => {
  // Regression (Delve and the Beast by finger, 2026-12-24): a second finger that came down before the first had lifted took
  // both taps with it. The browser makes no click of either.
  it("each is a click of its own, as each lifts, where the second comes down before the first has lifted", () => {
    const p = page();
    p.down(1, CARD);
    p.down(2, BLOCK);
    p.up(1, CARD);
    p.rest();
    expect(p.heard).toEqual(["card"]);
    p.up(2, BLOCK);
    p.rest();
    expect(p.heard, "on what the first has brought there").toEqual(["card", "lay"]);
  });

  it("the second is no press to read, where the first has brought a control under it", () => {
    const p = page();
    p.down(1, CARD);
    p.down(2, BLOCK);
    p.up(1, CARD);
    p.rest();
    expect(p.quiet()).toBe(1);
    const q = page();
    q.down(1, CARD);
    q.down(2, WORK);
    q.up(1, CARD);
    q.rest();
    expect(q.quiet(), "one on a control of its own is as it was").toBe(0);
  });

  it("one that rests on the glass takes no other's tap, and is none itself", () => {
    const p = page();
    p.down(1, WORK);
    p.down(2, CARD, 900);
    p.up(2, CARD);
    p.rest();
    p.up(1, WORK);
    p.rest();
    expect(p.heard).toEqual(["card"]);
  });

  it("one that moves, that the browser takes, or that the page has kept from what it lay on is none", () => {
    const p = page();
    p.down(1, CARD);
    p.down(2, WORK);
    p.move(1, CARD + 40);
    p.move(1, CARD);
    p.up(1, CARD);
    p.lost(2, WORK);
    p.rest();
    p.down(3, CARD, 40, {}, true);
    p.down(4, WORK);
    p.up(3, CARD);
    p.up(4, WORK);
    p.rest();
    expect(p.heard).toEqual(["work"]);
  });
});

describe("a tap whose click is late", () => {
  // Regression (Delve by finger on a slow machine, 2026-12-24): a card was tapped and a block 95 ms after it; the block's
  // press came before the card's click, so no card was up yet and the block's own words opened.
  it("is given it before another finger's press, and the browser's own presses nothing more", () => {
    const p = page();
    p.down(1, CARD);
    p.up(1, CARD);
    p.down(2, BLOCK);
    expect(p.heard).toEqual(["card"]);
    expect(p.quiet()).toBe(1);
    expect(p.click(1, CARD)).toBe(false);
    p.up(2, BLOCK);
    p.rest();
    expect(p.click(2, BLOCK)).toBe(true);
    expect(p.heard).toEqual(["card", "lay"]);
  });

  it("is the browser's where nothing else is pressed, and where the same place is", () => {
    const p = page();
    p.down(1, CARD);
    p.up(1, CARD);
    p.rest();
    expect(p.heard).toEqual([]);
    expect(p.click(1, CARD)).toBe(true);
    p.down(2, WORK);
    p.up(2, WORK);
    p.down(3, WORK + 5);
    p.up(3, WORK + 5);
    p.rest();
    expect(p.heard).toEqual(["card"]);
    expect([p.click(2, WORK), p.click(3, WORK + 5)]).toEqual([true, true]);
  });

  it("in a browser whose clicks name no finger is told by its place, until the next press", () => {
    const p = page();
    p.down(1, CARD);
    p.up(1, CARD);
    p.down(2, WORK);
    expect(p.click(undefined, CARD)).toBe(false);
    p.up(2, WORK);
    expect(p.click(undefined, WORK)).toBe(true);
    p.down(3, CARD);
    p.up(3, CARD);
    expect(p.click(undefined, CARD)).toBe(true);
  });
});

describe("a mouse", () => {
  it("is left to the browser", () => {
    const p = page();
    p.down(1, CARD, 40, { pointerType: "mouse" });
    p.up(1, CARD, 40, { pointerType: "mouse" });
    p.down(1, WORK, 40, { pointerType: "mouse" });
    p.up(1, WORK, 40, { pointerType: "mouse" });
    p.rest();
    expect(p.heard).toEqual([]);
  });
});
