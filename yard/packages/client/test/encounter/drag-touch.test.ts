// A drag by touch (DESIGN 1.1 rule 3): a drag the browser or the page takes away (a turned phone, a hidden page, a
// press of another finger) springs the card back and drops nothing, and a card lifted closes what a hold opened.
// Regression (hermark-phone, 2026-12-19): a phone turned mid-drag left the card lifted and following no finger, and
// the next touch anywhere dropped it where that finger lifted.

import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { dragOf, startPress } from "../../src/encounter/drag.ts";
import { encounterModel } from "../../src/encounter/model.ts";
import { tips } from "../../src/shared/ui/Tip.tsx";
import { cardWords } from "../../src/shared/ui/card/words.ts";
import { enc, frameAt, s1, uidOf } from "./helpers.ts";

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
