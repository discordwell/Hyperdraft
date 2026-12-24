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
  getAttribute(of: string): string | null { return of === "data-control" && this.name !== "" ? this.name : null; }
}

/** A marked word in a control: what it stands in is the control, and the word is what lies under the finger. */
class Word extends Thing {
  readonly inside: () => Thing;
  constructor(name: string, inside: () => Thing) {
    super(name);
    this.inside = inside;
  }
  override closest(): Thing { return this.inside(); }
  override getAttribute(): string | null { return null; }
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

const CARD = 100, BLOCK = 300, WORK = 500, WORD = 700;

/** A page with a card at 100, a block at 300 and a button at 500, which holds a marked word at 700. `block`: what stands on the block, once the card is picked up. */
function page() {
  const win = new EventTarget(), after: (() => void)[] = [], over: (() => void)[] = [], heard: string[] = [], by: unknown[] = [];
  const card = new Thing("card"), bare = new Thing(""), lay = new Thing("lay");
  let work = new Thing("work");
  const word = new Word("word", () => work);
  let picked = false, now = 1000;
  const under = (x: number) => (x < 200 ? card : x < 400 ? (picked ? lay : bare) : x < 600 ? work : word);
  const hears = (t: Thing) => t.addEventListener("click", () => heard.push(t.name || "ground"));
  card.addEventListener("click", () => void (picked = true));
  for (const t of [card, bare, lay, work, word]) hears(t);
  let quiet = 0;
  tapEach(() => void quiet++, win as unknown as Window, { under: (x) => under(x) as unknown as Element, next: (then) => void after.push(then), over: (then) => void over.push(then), soon: (then) => then() });
  win.addEventListener("click", (e) => by.push((e as PointerEvent).pointerType));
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
    /** What each click said had pressed, to all but the first who heard it. */
    by,
    /** How often a press was said to be a control's, that had come down where none was. */
    quiet: () => quiet,
    down: (id: number, x: number, ms = 40, more: object = {}, stop = false) => void tell("pointerdown", id, x, ms, more, stop),
    move: (id: number, x: number, ms = 10) => void tell("pointermove", id, x, ms),
    up: (id: number, x: number, ms = 40, more: object = {}) => void tell("pointerup", id, x, ms, more),
    lost: (id: number, x: number) => void tell("pointercancel", id, x, 10),
    rest: () => after.splice(0).forEach((then) => then()),
    /** The page has had nothing to do for as long as a browser takes to make a tap's click. */
    idle: () => {
      after.splice(0).forEach((then) => then());
      over.splice(0).forEach((then) => then());
    },
    /** The button is drawn anew, as another or as itself. */
    draw: (name: string) => {
      work.isConnected = false;
      hears((work = new Thing(name)));
    },
    /** The browser's own click of a finger's tap; whether the page hears it. `more`: what it says of its pointer. */
    click: (id: number | undefined, x: number, more: object = {}): boolean => {
      const e = tell("click", id as number, x, 5, id === undefined ? { pointerId: undefined, pointerType: undefined } : more);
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

  // Regression (read in the code by a game's lead, 2026-12-24): with a finger resting on the glass the click of a tap on a
  // marked word was made for the button it stands in, so the tap bought the ware whose word he asked about.
  it("is on the very word under it, as the browser's own click is, and on what it came down on where that has moved off", () => {
    const p = page();
    p.down(1, BLOCK);
    p.down(2, WORD, 900);
    p.up(2, WORD);
    p.rest();
    expect(p.heard).toEqual(["word"]);
    const q = page();
    q.down(1, BLOCK);
    q.down(2, WORK, 900);
    q.up(2, CARD);
    q.rest();
    expect(q.heard, "never on what lies there instead").not.toContain("card");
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

  it("in a browser whose clicks name no finger is told by its place", () => {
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

// Regression (a game by finger in WebKit, 2026-12-24): the lever that ends the turn was tapped, which ended the fight and the
// run. Ten seconds later a tap on a button of the ending pressed another one too, which stood where the lever had been: a new
// run began. So did every tap: it was pressed again at the next touch elsewhere.
describe("a tap that has been answered, or never will be", () => {
  const AS_WEBKIT = { pointerId: 1, pointerType: "mouse" };

  it("is over with its click on an iPhone, where that calls itself a mouse's, and the second of two quick ones names the mouse", () => {
    const p = page(), first = -1381032644, second = first + 1;
    p.down(first, WORK);
    p.up(first, WORK);
    // Its place may be moved into the button a finger came down beside.
    expect(p.click(first, WORK - 40, { pointerType: "mouse" })).toBe(true);
    p.down(second, WORK);
    p.up(second, WORK);
    expect(p.click(1, WORK, AS_WEBKIT)).toBe(true);
    p.down(second + 1, CARD, 900);
    expect(p.heard).toEqual(["work", "work"]);
  });

  it("is over with its click, whatever pointer that names", () => {
    const p = page();
    p.down(2, WORK);
    p.up(2, WORK);
    expect(p.click(2, WORK, AS_WEBKIT)).toBe(true);
    p.draw("another");
    p.down(3, CARD, 10_000);
    p.up(3, CARD);
    expect(p.click(3, CARD, AS_WEBKIT)).toBe(true);
    expect(p.heard).toEqual(["work", "card"]);
  });

  it("given its click before another finger's press, is not pressed again by the browser's own, whatever pointer that names", () => {
    const p = page();
    p.down(2, CARD);
    p.up(2, CARD);
    p.down(2, WORK);
    expect(p.click(1, CARD + 2, AS_WEBKIT)).toBe(false);
    p.up(2, WORK);
    expect(p.click(1, WORK, AS_WEBKIT)).toBe(true);
    expect(p.heard).toEqual(["card", "work"]);
  });

  // Regression (three games in WebKit, 2026-12-24): a card tapped in the hand was taken up as a mouse takes one up, and hung
  // over the field at the finger's place.
  it("says that a finger pressed, where the browser calls its click a mouse's; a mouse's and a key's say what they did", () => {
    const p = page();
    p.down(2, CARD);
    p.up(2, CARD);
    p.click(2, CARD, { ...AS_WEBKIT, detail: 1 });
    p.click(1, WORK, { ...AS_WEBKIT, detail: 0 });
    p.down(1, WORK, 900, { pointerType: "mouse" });
    p.up(1, WORK, 40, { pointerType: "mouse" });
    p.click(1, WORK, { ...AS_WEBKIT, detail: 1 });
    expect(p.by).toEqual(["touch", "mouse", "mouse"]);
  });

  it("is over once the browser has had its time to make its click, and made none", () => {
    const p = page();
    p.down(1, CARD);
    p.up(1, CARD);
    p.idle();
    p.down(2, WORK, 10_000);
    expect(p.heard).toEqual([]);
    const q = page();
    q.down(1, CARD);
    q.up(1, CARD);
    q.down(2, WORK);
    expect(q.heard, "given it").toEqual(["card"]);
    q.idle();
    expect(q.click(undefined, CARD), "Enter on it later is a press of its own").toBe(true);
  });

  it("presses what it came down on and nothing that has come there since, but for the same drawn anew", () => {
    const p = page();
    p.down(1, WORK);
    p.up(1, WORK);
    p.draw("another");
    p.down(2, CARD);
    expect(p.heard).toEqual([]);
    expect(p.click(1, WORK), "the browser's own is not kept from what stands there").toBe(true);
    const q = page();
    q.down(1, WORK);
    q.up(1, WORK);
    q.draw("work");
    q.down(2, CARD);
    expect(q.heard).toEqual(["work"]);
  });

  it("takes no later tap's click, where a browser gives a finger the number of one that has left the glass", () => {
    const p = page();
    p.down(1, CARD);
    p.down(2, WORK);
    p.up(1, CARD);
    p.up(2, WORK);
    p.rest();
    expect(p.heard).toEqual(["card", "work"]);
    p.down(1, WORK, 900);
    p.up(1, WORK);
    expect(p.click(1, WORK)).toBe(true);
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
