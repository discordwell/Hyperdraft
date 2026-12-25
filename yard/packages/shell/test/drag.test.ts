// A card dragged (ui/drag.ts), by mouse and by finger: where it lands, which presses are drags and which are clicks, what
// ends a drag with nothing dropped, and what is seen of the card in the air. The browser's own part is gfx/input/drag*.spec.ts.

import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CardFace } from "../src/game.ts";
import { DragLayer, ghostTop } from "../src/ui/DragLayer.tsx";
import { TIP_PRESS_MS, tips } from "../src/ui/Tip.tsx";
import { flat } from "../src/ui/card/flat.ts";
import { DragStore, FINGER_UP, carry, drags, heldAt, middleOf, pressFor, putDown, refit, startDrag } from "../src/ui/drag.ts";
import { sendHome } from "../src/ui/hand/undone.ts";
import { render, tagsWith, testStore } from "./helpers.ts";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Opts = Parameters<typeof startDrag>[0];
/** An element of the page: its box, and what it says of itself. */
class El extends EventTarget {
  readonly parentElement = null;
  readonly isConnected = true;
  readonly offsetWidth: number; readonly offsetHeight: number;
  readonly box: Box; readonly dataset: Record<string, string>;
  constructor(box: Box, dataset: Record<string, string> = {}) {
    super();
    [this.box, this.dataset, this.offsetWidth, this.offsetHeight] = [box, dataset, box.w, box.h];
  }
  getAttribute(): string | null { return this.dataset["zone"] ?? null; }
  closest(): El | null { return null; }
  getBoundingClientRect() { const { x, y, w, h } = this.box; return { left: x, top: y, right: x + w, bottom: y + h }; }
}
const place = (drop: string, x: number, y: number, w: number, h: number, more = {}) => new El({ x, y, w, h }, { drop, ...more });

const CARD: Box = { x: 400, y: 570, w: 120, h: 170 };
let win: EventTarget, doc: EventTarget & { visibilityState: string }, places: El[], hand: El | null, cards: El[];
beforeEach(() => {
  [places, hand, cards] = [[], null, []];
  win = Object.assign(new EventTarget(), { innerWidth: 1000, innerHeight: 760 });
  doc = Object.assign(new EventTarget(), {
    visibilityState: "visible",
    querySelector: (q: string) => (q.includes("hand") ? hand : null),
    querySelectorAll: (q: string) => (q === "[data-drop]" ? places : cards.filter((c) => (q.includes('zone="hand"') ? (c.getAttribute() === "hand") !== q.includes(":not(") : q === `[data-card-uid="${c.dataset["cardUid"]}"]`))),
  });
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("Element", El);
  vi.stubGlobal("MouseEvent", Event);
  vi.stubGlobal("getComputedStyle", () => ({ overflowX: "visible", overflowY: "visible" }));
});
afterEach(() => {
  vi.useRealTimers();
  tips.clear();
  vi.unstubAllGlobals();
});

function event(type: string, x: number, y: number, { at = 0, target = null, ...more }: { readonly at?: number; readonly target?: unknown; readonly [k: string]: unknown } = {}): PointerEvent {
  const e = Object.assign(new Event(type, { cancelable: true }), { pointerId: 1, isPrimary: true, pointerType: "touch", button: 0, buttons: 1, clientX: x, clientY: y, ...more });
  return Object.defineProperties(e, { timeStamp: { value: at }, target: { value: target } }) as unknown as PointerEvent;
}
const send = (...how: Parameters<typeof event>): Event => { const e = event(...how); win.dispatchEvent(e); return e; };
/** The browser's click after a release: whether it was kept from the page. */
const click = (): boolean => { const e = new Event("click", { cancelable: true }); win.dispatchEvent(e); return e.defaultPrevented; };

/** A press on the card, by a spot of it, and what came of it. */
function press(opts: Partial<Opts> = {}, kind = "touch", by: readonly [number, number] = [60, 85], target: unknown = null) {
  const card = opts.card ?? CARD, store = opts.store ?? new DragStore(), drops: (string | null)[] = [];
  startDrag({ uid: 7, from: "hand", event: event("pointerdown", card.x + by[0], card.y + by[1], { pointerType: kind, target }), card, blocked: () => false, onDrop: (_, to) => (drops.push(to), "taken"), store, ...opts });
  return {
    store, drops,
    to: (x: number, y: number) => (void send("pointermove", x, y, { pointerType: kind }), store.get()),
    up: (x: number, y: number, at = 1000) => void send("pointerup", x, y, { pointerType: kind, buttons: 0, at }),
  };
}
/** The card taken `by` a spot of it, brought to where its middle is at `x`, `y` and let go there: what it was over, and what it was dropped on. */
function brought(by: readonly [number, number], x: number, y: number, kind = "mouse", opts: Partial<Opts> = {}) {
  const p = press(opts, kind, by), at = [x - CARD.w / 2 + by[0], y - CARD.h / 2 + by[1]] as const;
  const over = p.to(...at)?.over ?? null;
  p.up(...at);
  return [over, ...p.drops];
}

/** Where a card is taken: near each of its corners, and by its middle. */
const TAKEN = [[4, 4], [116, 4], [4, 166], [116, 166], [60, 85]] as const;
const KINDS = ["mouse", "touch"];

// The owner, 2026-12-24, for every game in which something is carried: "The thing's own middle decides the place, never the
// spot at which it was taken. It can be taken by any part of it that is drawn."
describe("a card lands", () => {
  beforeEach(() => {
    hand = new El({ x: 0, y: 560, w: 1000, h: 200 });
    places = [place("left", 100, 100, 150, 200), place("right", 250, 100, 150, 200), place("small", 600, 100, 60, 60, { dropBy: "pointer" })];
  });

  it.each(KINDS)("where its middle is, wherever on it it was taken, by %s", (kind) => {
    for (const by of TAKEN) {
      // A little to either side of the line between two places: the pointer is over the other one for some of these.
      expect(brought(by, 240, 200, kind), `${by}`).toEqual(["left", "left"]);
      expect(brought(by, 260, 200, kind), `${by}`).toEqual(["right", "right"]);
    }
  });

  it("where the mouse is, once a click took it up: it comes to the mouse by its middle", () => {
    for (const by of TAKEN) {
      const store = new DragStore(), stop = carry({ uid: 7, from: "hand", card: CARD, at: { clientX: CARD.x + by[0], clientY: CARD.y + by[1] }, onLost: () => undefined, store });
      expect(heldAt(store.get()!), "it goes from where it lay").toEqual(CARD);
      for (const [x, over] of [[240, "left"], [260, "right"]] as const) {
        send("pointermove", x, 200, { pointerType: "mouse" });
        expect([store.get()!.over, middleOf(heldAt(store.get()!))]).toEqual([over, { x, y: 200 }]);
      }
      stop(false);
    }
  });

  // 2026-12-24: a card carried out of the window by its corner was played on what stood near the edge.
  it.each(KINDS)("nowhere from outside the window, by %s, and goes home", (kind) => {
    expect(brought([4, 4], 57, 200, kind), "a pixel inside").toEqual(["left", "left"]);
    for (const away of [false, true]) expect(brought([4, 4], 54, 200, kind, { away })).toEqual([null]);
  });

  it("not on a place that would refuse it, but on the next one that takes it", () => {
    const takes = (t: string) => t === "left";
    expect(brought([4, 4], 260, 200, "mouse", { takes })).toEqual(["left", "left"]);
    expect(brought([4, 4], 330, 200, "mouse", { takes })).toEqual([null]);
  });

  // Last Train, 2026-12-24: the mouse was on a lit carriage and the card, gripped near its corner, was played on the ground.
  it("on the open ground only where neither its middle nor the pointer is on a place that takes it", () => {
    const ground = place("stage", 0, 0, 1000, 540), all = { takes: () => true }, on = places;
    for (const page of [[ground, ...on], [...on, ground]]) {
      places = page;
      expect(brought([4, 100], 430, 200, "mouse", all)).toEqual(["right", "right"]);
      expect(brought([60, 166], 325, 60, "touch", all)).toEqual(["right", "right"]);
      expect(brought([4, 100], 240, 200, "mouse", all), "between two places its own middle").toEqual(["left", "left"]);
      expect(brought([116, 100], 430, 200, "mouse", all)).toEqual(["stage", "stage"]);
      expect(brought([4, 100], 430, 200, "mouse", { takes: (t) => t !== "right" })).toEqual(["stage", "stage"]);
    }
  });

  // A hand of names on a phone: the card hangs 8 px over the finger that has it.
  it("where the finger is, where it hangs clear of the finger and its own middle is on nothing", () => {
    const hung = (x: number, y: number) => press({ card: { x: 400, y: 422, w: 120, h: 170 } }, "touch", [60, 178]).to(x, y)?.over;
    expect(hung(240, 340)).toBe("left");
    places.push(place("low", 700, 320, 150, 60));
    expect(hung(760, 350)).toBe("low");
    places.push(place("high", 700, 200, 150, 100));
    expect(hung(760, 350)).toBe("high");
  });

  // A player's look by finger, 2026-12-24: with the finger on a foe's head the card was laid on the carriage behind him, and
  // brought back to the hand it struck the foe whose plate stands over it.
  it("on what the finger is on, where a finger aims it, else on what the arrow's point is on; and nowhere back over the hand", () => {
    const at: Record<string, Box> = { car: { x: 100, y: 160, w: 200, h: 100 }, foe: { x: 100, y: 300, w: 200, h: 270 } };
    const on = (x: number, y: number) => Object.keys(at).find((k) => x >= at[k]!.x && x <= at[k]!.x + at[k]!.w && y >= at[k]!.y && y <= at[k]!.y + at[k]!.h) ?? null;
    const p = press({ aims: true, away: true, over: on, stands: (k) => at[k]! });
    for (let y = 110; y < 560; y += 5) {
      const now = p.to(200, y)!;
      if (on(200, y) !== null) expect([y, now.over]).toEqual([y, on(200, y)]);
      expect([y, now.over === null ? now.y : on(now.x, now.y)]).toEqual([y, now.over ?? y - FINGER_UP]);
    }
    expect(p.to(200, 280)!.over, "between the two").toBe("car");
    p.up(200, 565);
    expect(p.drops).toEqual([null]);
  });
});

describe("a press on a card", () => {
  // A finger or a mouse, 2026-12-19, 23: a card lifted 7 px sprang back and was picked up by the browser's click as well; and
  // of eight clicks made by a mouse still going, none picked its card up.
  it.each(KINDS)("by %s that slips is a click where it was quick, made once and on the card, and a drag where it was slow", async (kind) => {
    for (const quick of [true, false]) {
      const card = new El(CARD), clicked = vi.fn();
      card.addEventListener("click", clicked);
      const p = press({ away: quick }, kind, [60, 85], card);
      p.to(460, 648);
      p.up(460, 633, quick ? 190 : 200);
      await Promise.resolve();
      expect([p.store.get(), p.store.getBack()?.uid, p.drops, clicked.mock.calls.length]).toEqual([null, quick ? undefined : 7, [], quick ? 1 : 0]);
      expect([click(), click()], "the browser's own click, and the next").toEqual([true, false]);
    }
  });

  // 2026-12-24: a press on a face that lay over another card's place was the click of the card under it, or none.
  it("is the click of the card it is for, where it came down on another's face", async () => {
    const card = new El(CARD, { cardUid: "7", zone: "hand" }), clicked = vi.fn();
    card.addEventListener("click", clicked);
    cards = [card];
    press({ event: pressFor(event("pointerdown", 460, 655, { pointerType: "mouse" })) }, "mouse").up(460, 655, 90);
    await Promise.resolve();
    expect([clicked.mock.calls.length, click(), click()]).toEqual([1, true, false]);
  });

  // 2026-12-23: a card raised over its row stands over the table, and one pressed there and moved 8 px was played.
  it("takes it nowhere, whatever lies under it, until it is well away from where it was pressed", () => {
    for (const [y, over] of [[635, null], [625, "stage"]] as const) {
      const p = press({ away: true, over: () => "stage" }, "mouse");
      expect(p.to(460, y)!.over).toBe(over);
      p.up(460, y);
      expect(p.drops).toEqual([over]);
    }
  });

  // 2026-12-19: the words of a card opened over it in the air and took the next tap; and a card whose words a hold had opened
  // before the drag took no click after it.
  it("that lifted it opens no words of it, and leaves it to the next click where a hold had opened them", () => {
    vi.useFakeTimers();
    for (const before of [0, TIP_PRESS_MS + 50]) {
      const card = new El(CARD) as unknown as HTMLElement;
      let took = false;
      tips.touchDown({ id: tips.id(), el: card, from: card, words: () => ({ title: "Strike", line: "Deal 6." }), acts: true, took: () => void (took = true), untook: () => void (took = false) }, { pointerId: 1, clientX: 460, clientY: 655 });
      const p = press();
      vi.advanceTimersByTime(before);
      expect(tips.get()?.words.title).toBe(before === 0 ? undefined : "Strike");
      tips.touchMove({ pointerId: 1, clientX: 460, clientY: 647 });
      expect(p.to(460, 647)).toMatchObject({ uid: 7 });
      vi.advanceTimersByTime(TIP_PRESS_MS + 100);
      p.up(460, 647);
      expect([before === 0 ? tips.get() : null, took]).toEqual([null, false]);
      tips.clear();
    }
  });

  // A player's look, 2026-12-22: a card there was no energy for, dragged at a foe, did nothing and said nothing.
  it.each(KINDS)("by %s that would drag one that can go nowhere lifts nothing and asks why, once", (kind) => {
    const refuse = vi.fn(), p = press({ away: true, refuse }, kind);
    for (const y of [652, 635, 555]) expect(p.to(470, y)).toBeNull();
    p.up(470, 555);
    expect([refuse.mock.calls, click(), p.drops]).toEqual([[[{ x: 470, y: 652 }]], true, []]);
  });
});

describe("a card in the air", () => {
  // The other button, 2026-12-22: it opened the words of what lay under the card, and the release played the card there.
  it.each<[string, string, (page: () => void) => unknown]>([
    ["the browser takes the finger", "touch", () => send("pointercancel", 0, 0)],
    ["the page is hidden", "touch", () => { doc.visibilityState = "hidden"; doc.dispatchEvent(new Event("visibilitychange")); }],
    ["the window loses the focus", "mouse", () => win.dispatchEvent(new Event("blur"))],
    ["another press comes, its own release lost", "touch", () => send("pointerdown", 50, 50, { pointerId: 3 })],
    ["Escape is pressed", "mouse", () => send("keydown", 0, 0, { key: "Escape" })],
    ["the mouse's other button is pressed", "mouse", (page) => { send("pointermove", 300, 200, { pointerType: "mouse", buttons: 3 }); win.addEventListener("contextmenu", page); send("contextmenu", 300, 200); }],
  ])("goes home when %s, and nothing is dropped or opened", (_, kind, ends) => {
    const p = press({ away: true }, kind), page = vi.fn();
    win.addEventListener("keydown", page);
    p.to(300, 200);
    send("pointerdown", 50, 50, { pointerId: 2, isPrimary: false });
    send("pointercancel", 50, 50, { pointerId: 2, isPrimary: false });
    expect(p.store.get(), "a second finger beside it ends nothing").not.toBeNull();
    ends(page);
    win.addEventListener("contextmenu", page);
    expect([p.store.get(), p.store.getBack()?.uid]).toEqual([null, 7]);
    p.up(300, 200);
    expect([p.drops, page.mock.calls.length]).toEqual([[], 0]);
    // With nothing held they are the page's again.
    send("pointerdown", 300, 200, { pointerType: "mouse", buttons: 2 });
    for (const type of ["keydown", "contextmenu"]) send(type, 300, 200, { key: "Escape" });
    expect(page).toHaveBeenCalledTimes(2);
  });

  // A player, 2026-12-23: a card held as the last foe fell was still in the air over the reward, and its release was the new page's.
  it("is put down as its page goes, and its release presses nothing on the page that came", () => {
    const p = press({ store: drags });
    p.to(300, 200);
    putDown();
    p.up(300, 200);
    expect([drags.get(), p.drops, click()]).toEqual([null, [], true]);
    send("pointerdown", 300, 300);
    expect(click(), "the next press's").toBe(false);
  });

  // The owner, 2026-12-22: a card laid on a game's board is moved by hand, and held off the board it goes back to the hand.
  it("let go on no place asks the page, where the page says so, and goes home where it does not", () => {
    for (const away of [true, false]) {
      const p = press({ from: "block:1", away }, "mouse");
      p.to(300, 200);
      p.up(300, 200);
      expect([p.drops, p.store.getBack()?.uid]).toEqual(away ? [[null], undefined] : [[], 7]);
    }
  });

  // 2026-12-24: one that a finger drew out of the hand in a single move, and let go, was dropped nowhere.
  it("is there from the very move by which a finger that read the hand left the row", () => {
    const p = press({ over: (x, y) => (x > 250 && y < 300 ? "foe" : null), now: event("pointermove", 300, 200) });
    expect(p.store.get()).toMatchObject({ at: { x: 300, y: 200 }, over: "foe" });
    p.up(300, 200);
    expect(p.drops).toEqual(["foe"]);
  });
});

// The Beast's phone, 2026-12-22: the browser took the finger for its scroll of a hand wider than its row, and the card sprang
// back however often it was tried. A finger lands on whatever a card is drawn with, an SVG as often as not (2026-12-23).
describe("a hand wider than its row", () => {
  class Row extends El {
    readonly scrollWidth = 800; readonly clientWidth = 600;
    scrollLeft = 0;
    override closest(): El { return this; }
    contains(): boolean { return true; }
    override getBoundingClientRect() { return { ...super.getBoundingClientRect(), width: 600, height: 56 }; }
  }
  const pressed = () => {
    const row = new Row({ x: 0, y: 600, w: 600, h: 56 }), drawn = Object.assign(new El(CARD), { scrollWidth: 0, clientWidth: 0, parentElement: row, closest: () => row, setPointerCapture: () => undefined });
    vi.stubGlobal("getComputedStyle", (el: El) => ({ overflowX: el === row ? "auto" : "visible" }));
    return { row, p: press({ card: { x: 80, y: 600, w: 90, h: 56 } }, "touch", [20, 30], drawn) };
  };

  it("lifts the card drawn across from the row's start, where the row has no more to show that way", () => {
    const { row, p } = pressed();
    expect([p.to(130, 620)?.uid, row.scrollLeft]).toEqual([7, 0]);
  });

  it("slides under a finger that goes along it, lifts the card once the finger leaves the row, and else presses nothing", () => {
    const { row, p } = pressed();
    expect([p.to(70, 628), row.scrollLeft]).toEqual([null, 30]);
    expect([p.to(200, 590)?.uid, row.scrollLeft]).toEqual([7, 30]);
    p.up(200, 590);
    const other = pressed();
    other.p.to(60, 630);
    other.p.up(60, 630);
    expect([click(), other.p.store.getBack(), other.p.drops]).toEqual([true, null, []]);
  });
});

describe("what is seen of a card in the air", () => {
  const face: CardFace = { uid: 5, title: "Wide", text: "", kind: "block", rarity: "common", art: null, glyph: null, cost: null, upgraded: false };
  const drawn = (store: DragStore, of: "ghost" | "back") => {
    const markup = render(testStore().store, createElement(DragLayer, { faceOf: () => face, store })), [tag] = tagsWith(markup, { [`data-drag-${of}`]: "5" });
    return { markup, tag: tag! };
  };
  const held = (w: number, h: number) => ({ uid: 5, from: "hand", x: 500, y: 400, grab: { x: 10, y: 10 }, w, h, over: null });

  // The Beast's hand looked at frame by frame, 2026-12-23: a card nothing took vanished under the pointer and stood in the hand at once.
  it("flies to its own place where nothing took it, and lands there at its size", () => {
    // Turned a little in the hand's fan, its box is wider and higher than it is.
    cards = [Object.assign(new El({ x: 90, y: 690, w: 120, h: 160 }, { cardUid: "5", zone: "hand" }), { offsetWidth: 100, offsetHeight: 140 })];
    const d = new DragStore();
    d.springBack({ uid: 5, from: "hand", x: 420, y: 330, grab: { x: 20, y: 30 }, w: 200, h: 280, over: null });
    vi.unstubAllGlobals();
    const { tag } = drawn(d, "back");
    expect(tag).not.toMatch(/opacity:0/);
    // From the middle of where it was let go (500, 440) to the middle of its place (150, 770), at half the size.
    expect(tag).toContain("--home-x:-350px;--home-y:330px;--home-size:0.5");
  });

  // As asked, 2026-12-23: UNDO had a card back in the hand in one frame, and nothing was heard.
  it("goes home from where it lay after UNDO, out of the discard pile where it lay nowhere; two at once stand there as they come", () => {
    vi.useFakeTimers();
    const d = new DragStore(), at = (uid: number, zone: string, x: number, y: number, w = 60, h = 80) => new El({ x, y, w, h }, { cardUid: `${uid}`, zone });
    let pile: El | null = null;
    Object.assign(doc, { querySelector: (q: string) => (q === '[data-zone="discard"]' ? pile : null) });
    const undo = (...page: El[]) => { sendHome(() => void (cards = page), 20, d); const back = d.getBack(); vi.advanceTimersByTime(20); return back; };
    cards = [at(5, "block:0", 100, 400), at(6, "block:1", 180, 400)];
    const five = cards[0]!, home = (uid: number) => at(uid, "hand", 500, 700, 120, 160);
    // Half as large as in the hand, its middle where the middle of the laid card was.
    expect(undo(five, home(6))).toMatchObject({ uid: 6, x: 150, y: 360, begins: 0.5, home: { x: 500, y: 700, w: 120, h: 160 } });
    expect(undo(five, home(6))).toBeNull();
    pile = at(0, "", 900, 700);
    expect(undo(five, home(6), home(7), home(8))).toBeNull();
    expect(undo(...cards, home(9))).toMatchObject({ uid: 9, x: 870, y: 660, begins: 0.5 });
    pile = null;
    expect(undo(...cards, home(10))).toBeNull();
  });

  // 2026-12-08: a card two slots wide was drawn at a hand card's size.
  it("is as large as the card lifted", () => {
    const d = new DragStore();
    d.set(held(250, 170));
    expect(drawn(d, "ghost").markup).toMatch(/data-card-uid="5"[^>]*style="[^"]*width:250px;height:170px/);
  });

  // The live build of block world, 2026-12-24: a turned line reaches past its box, so a face with a long line fitted at no
  // size: a white sheet, no picture, its words at 9 px.
  it("is measured as it lies flat, though it is drawn a little turned", () => {
    const d = new DragStore();
    d.set(held(112, 146));
    const { tag } = drawn(d, "ghost");
    expect(tag).toMatch(/data-turned/);
    expect(tag).toContain("rotate(-3deg)");
    const turned = { style: { transform: "rotate(-3deg)" } }, words = { closest: (q: string) => (q === "[data-turned]" ? turned : null) } as unknown as HTMLElement;
    expect([flat(words, () => turned.style.transform), turned.style.transform]).toEqual(["none", "rotate(-3deg)"]);
  });

  // The Beast on a phone, 2026-12-22: a card held by its foot near the top of the window went out of it by its name.
  it("keeps its name inside the window", () => {
    expect(ghostTop({ grab: { x: 40, y: 150 }, w: 120, h: 170, y: 60 })).toBeGreaterThan(0);
  });

  // 2026-12-09: held while the window was resized, it kept its old size and stood 220 px from the pointer.
  it("keeps the pointer at the same share of it as the window changes size", () => {
    expect(refit({ w: 120, h: 170, taken: { x: 36, y: 68 } }, { w: 96, h: 136 })).toEqual({ w: 96, h: 136, taken: { x: expect.closeTo(28.8), y: expect.closeTo(54.4) } });
  });
});
