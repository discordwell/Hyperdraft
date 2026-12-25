// A drag by touch (DESIGN 1.1 rule 3): a drag the browser or the page takes away (a turned phone, a hidden page, a
// press of another finger, Escape, the mouse's other button) springs the card back and drops nothing, and a card lifted closes what a hold opened.
// Regression (hermark-phone, 2026-12-19): a phone turned mid-drag left the card lifted and following no finger, and
// the next touch anywhere dropped it where that finger lifted.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { dragOf, pressCard, startPress } from "../../src/encounter/drag.ts";
import { mayShow } from "../../src/encounter/Lessons.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { tips } from "../../src/shared/ui/Tip.tsx";
import { cardWords } from "../../src/shared/ui/card/words.ts";
import { assets, enc, frameAt, render, s1, tagsWith, uidOf } from "./helpers.ts";

type Doc = EventTarget & { visibilityState: string; querySelector: () => null; querySelectorAll: () => readonly [] };
const g = globalThis as unknown as { window: EventTarget | undefined; document: Doc | undefined; requestAnimationFrame: ((f: () => void) => number) | undefined; cancelAnimationFrame: ((n: number) => void) | undefined };
const saved = { window: g.window, document: g.document, raf: g.requestAnimationFrame, caf: g.cancelAnimationFrame };

const pointer = (type: string, at: { x: number; y: number }, id = 7, primary = true): Event =>
  Object.assign(new Event(type), { pointerId: id, clientX: at.x, clientY: at.y, button: 0, isPrimary: primary, pointerType: "touch" });

let win: EventTarget;
let doc: Doc;
beforeEach(() => {
  win = new EventTarget();
  doc = Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] as const });
  g.window = win;
  g.document = doc;
  g.requestAnimationFrame = (f) => (setTimeout(f, 0) as unknown as number);
  g.cancelAnimationFrame = () => undefined;
});
afterEach(() => {
  g.window = saved.window;
  g.document = saved.document;
  g.requestAnimationFrame = saved.raf;
  g.cancelAnimationFrame = saved.caf;
  tips.clear();
});

function lift() {
  const { store } = s1();
  const model = () => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content);
  const m = model()!;
  const uid = uidOf(store, "Duck");
  const card = m.layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!;
  const from = { x: card.x + card.w / 2, y: card.y + card.h / 2 };
  startPress(store, model, uid, "hand", pointer("pointerdown", from) as PointerEvent, card);
  // Up onto the stage, past the drag's threshold.
  const stage = { x: m.layout.stage.x + 200, y: m.layout.stage.y + 40 };
  win.dispatchEvent(pointer("pointermove", stage));
  const drag = dragOf(store);
  expect(drag.get()?.zone).toBe("play");
  return { store, drag, stage, hand: enc(store).hand.length };
}

/** The part of a card a finger lies on: its band of symbols, or the rest of it. */
const part = (band: boolean) => {
  class El extends EventTarget {
    closest = (q: string) => (q === ".enc-band" && band ? this : null);
  }
  (globalThis as { Element?: unknown }).Element = El;
  return new El() as unknown as Element;
};

describe("a drag by touch", () => {
  it("springs back and drops nothing when the phone turns", () => {
    const { store, drag, stage, hand } = lift();
    win.dispatchEvent(new Event("orientationchange"));
    expect(drag.get()).toBeNull();
    expect(drag.getBack()).not.toBeNull();
    // The release that comes after plays nothing.
    win.dispatchEvent(pointer("pointerup", stage));
    store.timeline.finish();
    expect(enc(store).hand.length).toBe(hand);
  });

  it("springs back when the page is hidden, and when another finger presses", () => {
    const a = lift();
    doc.visibilityState = "hidden";
    doc.dispatchEvent(new Event("visibilitychange"));
    expect(a.drag.get()).toBeNull();
    expect(a.drag.getBack()).not.toBeNull();
    doc.visibilityState = "visible";
    const b = lift();
    win.dispatchEvent(pointer("pointerdown", b.stage, 9));
    expect(b.drag.get()).toBeNull();
    win.dispatchEvent(pointer("pointerup", b.stage));
    b.store.timeline.finish();
    expect(enc(b.store).hand.length).toBe(b.hand);
  });

  // Regression (2026-12-24): a card carried by the mouse stayed in the air at Escape and at the other button, and was played as it was let go.
  it.each([
    ["Escape", () => Object.assign(new Event("keydown", { cancelable: true }), { key: "Escape" })],
    ["the mouse's other button", (at: { x: number; y: number }) => Object.assign(pointer("pointermove", at), { pointerType: "mouse", buttons: 3 })],
    ["the focus lost", () => new Event("blur")],
  ] as const)("springs back at %s, and its release plays nothing", (_, happens) => {
    const { store, drag, stage, hand } = lift();
    win.dispatchEvent(happens(stage));
    expect(drag.get()).toBeNull();
    expect(drag.getBack()).not.toBeNull();
    win.dispatchEvent(pointer("pointermove", stage));
    win.dispatchEvent(pointer("pointerup", stage));
    store.timeline.finish();
    expect(enc(store).hand.length).toBe(hand);
  });

  it("still plays the card a finger lifts on the stage", () => {
    const { store, drag, stage, hand } = lift();
    win.dispatchEvent(pointer("pointerup", stage));
    store.timeline.finish();
    expect(drag.get()).toBeNull();
    expect(enc(store).hand.length).toBe(hand - 1);
  });

  it("closes words a hold opened once the card is lifted", () => {
    const { store } = s1();
    const model = () => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content);
    const m = model()!;
    const uid = uidOf(store, "Duck");
    const card = m.layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!;
    tips.show(1, { title: "Duck", line: "" }, {} as HTMLElement, true);
    expect(tips.get()).not.toBeNull();
    startPress(store, model, uid, "hand", pointer("pointerdown", { x: card.x + 10, y: card.y + 10 }) as PointerEvent, card);
    win.dispatchEvent(pointer("pointermove", { x: card.x + 10, y: card.y - 80 }));
    expect(tips.get()).toBeNull();
  });

  // Regression (played by finger, 2026-12-23): a card opened and then dragged stood on the page twice, with two PLAYs.
  it("puts an opened card down once it is lifted", () => {
    const { store } = s1();
    const model = () => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content);
    const m = model()!;
    const uid = uidOf(store, "Duck");
    const card = m.layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!;
    store.select(uid);
    startPress(store, model, uid, "hand", pointer("pointerdown", { x: card.x + 10, y: card.y + 10 }) as PointerEvent, card);
    expect(store.getSnapshot().selected).toBe(uid);
    win.dispatchEvent(pointer("pointermove", { x: card.x + 10, y: card.y - 80 }));
    expect(dragOf(store).holds(uid)).toBe(true);
    expect(store.getSnapshot().selected).toBeNull();
  });

  // Regression (unit hermark-phone, verify r2): on a busy phone the hold's timer ran before the finger's first move came
  // in, so the card's words opened, the card was then carried and played, and they stayed over the hand.
  it("closes the held explanation once the card is lifted", () => {
    const { store } = s1();
    const model = () => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content);
    const m = model()!;
    const uid = uidOf(store, "Duck");
    const card = m.layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!;
    startPress(store, model, uid, "hand", pointer("pointerdown", { x: card.x + 10, y: card.y + 10 }) as PointerEvent, card);
    // The hold's timer, late: the words open while the finger is still on the card.
    tips.show(tips.id(), cardWords(m.faceOf(uid)!), { isConnected: true } as HTMLElement, true);
    win.dispatchEvent(pointer("pointermove", { x: card.x + 10, y: card.y - 80 }));
    expect(tips.get()).toBeNull();
    win.dispatchEvent(pointer("pointercancel", { x: card.x + 10, y: card.y - 80 }));
  });
});

// Regression (measured with a mouse and by finger, 2026-12-23): a hand still going as it pressed a card lost the click.
// Eight pixels on it was a drag, and the card sprang back; from the card's head it was let go on the stage, and played.
describe("a press on a card of the hand that moves a little", () => {
  /** Duck pressed, moved by `by` and let go `ms` later. */
  const pressed = (pointerType: string, by: { x: number; y: number }, ms: number, up = false) => {
    const { store } = s1();
    const model = () => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content);
    const uid = uidOf(store, "Duck");
    const card = model()!.layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!;
    if (up) store.select(uid);
    const from = { x: card.x + card.w / 2, y: card.y + 4 };
    const event = (type: string, at: { x: number; y: number }, when: number) => Object.defineProperty(Object.assign(pointer(type, at), { pointerType }), "timeStamp", { value: 1000 + when }) as PointerEvent;
    const to = { x: from.x + by.x, y: from.y + by.y };
    startPress(store, model, uid, "hand", event("pointerdown", from, 0), card);
    win.dispatchEvent(event("pointermove", to, ms / 2));
    win.dispatchEvent(event("pointerup", to, ms));
    // The browser's own click comes next, and is nobody's.
    expect(dragOf(store).meant(uid)).toBe(false);
    store.timeline.finish();
    return { lifted: store.getSnapshot().selected === uid, sprang: dragOf(store).getBack() !== null, spent: !enc(store).hand.some((h) => h.uid === uid) || store.getSnapshot().staging.spend.length > 0 };
  };

  it.each(["mouse", "touch"])("is a click by %s when it is short and near: the card is lifted, not spent, and does not spring", (type) => {
    for (const by of [{ x: 8, y: 0 }, { x: -20, y: 10 }, { x: 6, y: -22 }]) {
      expect(pressed(type, by, 90)).toEqual({ lifted: true, sprang: false, spent: false });
      expect(pressed(type, by, 90, true)).toEqual({ lifted: false, sprang: false, spent: false });
    }
  });

  it("is a drag when it is slow or goes far: let go over the hand the card springs back", () => {
    expect(pressed("mouse", { x: 8, y: 0 }, 400)).toEqual({ lifted: false, sprang: true, spent: false });
    expect(pressed("mouse", { x: 60, y: 0 }, 90)).toEqual({ lifted: false, sprang: true, spent: false });
  });

  it("still plays a card thrown quickly onto the stage", () => {
    expect(pressed("mouse", { x: 0, y: -200 }, 120)).toEqual({ lifted: false, sprang: false, spent: true });
  });
});

// Regression (the hand played with a mouse, 2026-12-24): one press on the symbols at a card's foot spent the card.
describe("a press on a card's symbols", () => {
  /** An element of the page that is, or is not, in a card's band of symbols. */
  const was = (globalThis as { Element?: unknown }).Element;
  afterEach(() => void ((globalThis as { Element?: unknown }).Element = was));

  it("lifts it as a press anywhere on it does, and lights the next slot, which spends it", async () => {
    await assets();
    const { store } = s1();
    const model = () => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content);
    const lit = () => tagsWith(render(store), { "data-lit": "true" }).flatMap((tag) => /data-slot="(\d)"/.exec(tag)?.[1] ?? []);
    const press = (name: string, band: boolean) => {
      const uid = uidOf(store, name);
      const card = model()!.layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!;
      const at = (type: string, x: number, when: number) => Object.defineProperty(pointer(type, { x, y: card.y + card.h - 10 }), "timeStamp", { value: when }) as PointerEvent;
      const on = part(band);
      expect(pressCard(store, uid, on, false)).toBe(true);
      startPress(store, model, uid, "hand", at("pointerdown", card.x + 20, 0), card);
      win.dispatchEvent(at("pointermove", card.x + 30, 30));
      win.dispatchEvent(at("pointerup", card.x + 30, 60));
      expect(store.getSnapshot().selected, `${name} is lifted`).toBe(uid);
      expect(store.getSnapshot().staging.spend).not.toContain(uid);
      return uid;
    };
    expect(lit()).toEqual([]);
    const duck = press("Duck", true);
    expect(lit()).toEqual(["0"]);
    store.stage(duck);
    expect(lit()).toEqual([]);
    press("Case File", true);
    expect(lit()).toEqual(["1"]);
    // So does a press on its picture or its words: whatever part of it he took, the slot takes the card.
    press("Shot of Rye", false);
    expect(lit()).toEqual(["1"]);
  });

  it("finds no control there: nothing on a card that lies in the hand is a button", async () => {
    await assets();
    const { store } = s1();
    const markup = render(store);
    const cards = markup.split("data-hand-uid=").slice(1);
    expect(cards.length).toBe(enc(store).hand.length);
    for (const card of cards.slice(0, -1)) expect(card).not.toContain("<button");
    expect(markup).not.toContain("data-spend=");
  });
});

// Regression (a stranger with a phone, 2026-12-24): he drew a card sideways along his hand, and the showing of what the
// window is came up under his finger, over his health, his piles and his first cards.
describe("a showing", () => {
  it("waits while a card is pressed, carried or raised", async () => {
    await assets();
    const { store, clock } = s1();
    while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
    clock.advance(4000);
    store.timeline.finish();
    const model = () => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content);
    const may = () => mayShow(store, store.getSnapshot(), model()!);
    const uid = uidOf(store, "Duck");
    const card = model()!.layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!;
    const from = { x: card.x + card.w / 2, y: card.y + card.h / 2 };
    expect(may()).toBe(true);
    expect(pressCard(store, uid, part(true), false)).toBe(true);
    startPress(store, model, uid, "hand", pointer("pointerdown", from) as PointerEvent, card);
    expect(may(), "pressed").toBe(false);
    // Sideways along the hand: it is being sorted.
    win.dispatchEvent(pointer("pointermove", { x: from.x + 160, y: from.y }));
    expect(may(), "carried").toBe(false);
    win.dispatchEvent(pointer("pointerup", { x: from.x + 160, y: from.y }));
    store.select(uid);
    expect(may(), "raised").toBe(false);
    store.select(null);
    // The press is over once its click is.
    await new Promise((r) => setTimeout(r, 5));
    expect(may()).toBe(true);
  });
});
