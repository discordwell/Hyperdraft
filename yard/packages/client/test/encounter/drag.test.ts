// A card pressed, lifted, carried and let go by hand or by finger. Where it may go and what it does there: places.test.ts.

import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { CardUid } from "@yard/core";
import { UP, dragOf, hitTest, pressCard, startPress, under } from "../../src/encounter/drag.ts";
import { mayShow } from "../../src/encounter/Lessons.tsx";
import { encounterModel } from "../../src/encounter/model.ts";
import { placesOf } from "../../src/encounter/places.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { tips } from "../../src/shared/ui/Tip.tsx";
import { cardWords } from "../../src/shared/ui/card/words.ts";
import { assets, enc, frameAt, render, s1, tagsWith, uidOf } from "./helpers.ts";

beforeAll(assets);

/** A pointer's event on the page, `ms` after the press. */
const pointer = (type: string, at: { x: number; y: number }, o: { readonly id?: number; readonly by?: string; readonly ms?: number; readonly buttons?: number } = {}) =>
  Object.defineProperty(Object.assign(new Event(type), { pointerId: o.id ?? 7, clientX: at.x, clientY: at.y, button: 0, buttons: o.buttons ?? 1, isPrimary: true, pointerType: o.by ?? "touch" }), "timeStamp", { value: 1000 + (o.ms ?? 0) }) as PointerEvent;

let win: EventTarget, doc: EventTarget & { visibilityState: string };
beforeEach(() => {
  win = Object.assign(new EventTarget(), { innerWidth: 1728, innerHeight: 934 });
  doc = Object.assign(new EventTarget(), { visibilityState: "visible", querySelector: () => null, querySelectorAll: () => [] });
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", doc);
  vi.stubGlobal("Element", Part);
  vi.stubGlobal("requestAnimationFrame", (f: () => void) => setTimeout(f, 0));
  vi.stubGlobal("cancelAnimationFrame", () => undefined);
});
afterEach(() => {
  vi.unstubAllGlobals();
  tips.clear();
});

/** The part of a card a finger lies on: its band of symbols, or the rest of it. */
class Part extends EventTarget {
  band = false;
  closest = (q: string) => (q === ".enc-band" && this.band ? this : null);
}
const on = (band: boolean) => Object.assign(new Part(), { band }) as unknown as Element;

const model = (store: Store) => encounterModel(store.getSnapshot(), frameAt(1440, 900), store.game.content)!;
/** Duck of the first fight's hand, where it lies, and the stage over it. */
function duck() {
  const { store, clock } = s1(), m = model(store), uid = uidOf(store, "Duck");
  const card = m.layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!;
  const press = (at: { x: number; y: number }, o?: Parameters<typeof pointer>[2]) => startPress(store, () => model(store), uid, "hand", pointer("pointerdown", at, o), card);
  const holds = () => { store.timeline.finish(); return enc(store).hand.some((h) => h.uid === uid) && store.getSnapshot().staging.spend.length === 0; };
  return { store, clock, uid, card, press, holds, drag: dragOf(store), middle: { x: card.x + card.w / 2, y: card.y + card.h / 2 }, stage: { x: m.layout.stage.x + 200, y: m.layout.stage.y + 40 } };
}
const lifted = () => {
  const d = duck();
  d.press(d.middle);
  win.dispatchEvent(pointer("pointermove", d.stage));
  expect(d.drag.get()?.zone).toBe("play");
  return d;
};

describe("a card carried", () => {
  it("is played where a finger lifts it on the stage", () => {
    const { drag, stage, holds } = lifted();
    win.dispatchEvent(pointer("pointerup", stage));
    expect([drag.get(), holds()]).toEqual([null, false]);
  });

  // Regressions (2026-12-19): a phone turned mid-drag left the card lifted and following no finger, and the next touch dropped
  // it where that finger lifted; (2026-12-24): one carried by the mouse stayed in the air at Escape and at the other button.
  it.each<[string, (at: { x: number; y: number }) => void]>([
    ["the phone turned", () => win.dispatchEvent(new Event("orientationchange"))],
    ["the page hidden", () => { doc.visibilityState = "hidden"; doc.dispatchEvent(new Event("visibilitychange")); }],
    ["another finger", (at) => win.dispatchEvent(pointer("pointerdown", at, { id: 9 }))],
    ["Escape", () => win.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: "Escape" }))],
    ["the mouse's other button", (at) => win.dispatchEvent(pointer("pointermove", at, { by: "mouse", buttons: 3 }))],
    ["the focus lost", () => win.dispatchEvent(new Event("blur"))],
  ])("springs back at %s, and its release plays nothing", (_, happens) => {
    const { drag, stage, holds } = lifted();
    happens(stage);
    expect([drag.get(), drag.getBack() !== null]).toEqual([null, true]);
    for (const type of ["pointermove", "pointerup"]) win.dispatchEvent(pointer(type, stage));
    expect(holds()).toBe(true);
  });

  // Regression (2026-12-24): a Shot of Rye let go over the edge of the window was drunk, and one a little above the room's frame went nowhere over a man's head.
  it("goes home from outside the window, and to the room over a man's head as beside him", () => {
    const { store } = s1(), m = encounterModel(store.getSnapshot(), frameAt(1728, 934), store.game.content)!;
    const places = placesOf(store, m, uidOf(store, "Duck")), { stage, enemySlots, backdrop } = m.layout;
    Object.assign(win, { innerWidth: backdrop.w, innerHeight: backdrop.h });
    expect([1, -1, backdrop.w - 1, backdrop.w + 1].map((x) => under(m, places, { x, y: stage.y + stage.h / 2 }).zone)).toEqual(["play", null, "play", null]);
    const he = { ...enemySlots[0]!, y: stage.y - 60, h: 200 }, tall = { ...m, layout: { ...m.layout, enemySlots: [he, ...enemySlots.slice(1)] } };
    expect([he.x - 80, he.x + he.w / 2].map((x) => hitTest(tall, places, x, stage.y - 10).zone)).toEqual(["play", "play"]);
    for (const card of m.layout.handCards) expect(hitTest(m, places, card.x, card.y - UP).zone).toBeNull();
  });

  // Regressions (played by finger, 2026-12-23): words a hold opened stayed over the hand, and an opened card stood on the page twice, with two PLAYs.
  it("closes what a hold opened, however late it came, and is down as an opened card", () => {
    for (const late of [false, true]) {
      const { store, uid, card, press, drag } = duck(), at = { x: card.x + 10, y: card.y + 10 };
      const opens = () => tips.show(late ? tips.id() : 1, cardWords(model(store).faceOf(uid)!), { isConnected: true } as HTMLElement, true);
      store.select(uid);
      if (!late) opens();
      press(at);
      if (late) opens();
      win.dispatchEvent(pointer("pointermove", { ...at, y: card.y - 80 }));
      expect([tips.get(), drag.holds(uid), store.getSnapshot().selected]).toEqual([null, true, null]);
      win.dispatchEvent(pointer("pointercancel", at));
    }
  });
});

describe("a press on a card of the hand", () => {
  // Regression (measured with a mouse and by finger, 2026-12-23): a hand still going as it pressed lost the click; eight pixels on, the card sprang back or was played.
  it.each(["mouse", "touch"])("by %s is a click when it is short and near, a drag when it is slow or goes far, and a throw plays it", (by) => {
    const pressed = (dx: number, dy: number, ms: number, up = false) => {
      const { store, uid, card, press, holds, drag } = duck(), from = { x: card.x + card.w / 2, y: card.y + 4 }, to = { x: from.x + dx, y: from.y + dy };
      if (up) store.select(uid);
      press(from, { by });
      win.dispatchEvent(pointer("pointermove", to, { by, ms: ms / 2 }));
      win.dispatchEvent(pointer("pointerup", to, { by, ms }));
      // The browser's own click comes next, and is nobody's.
      expect(drag.meant(uid)).toBe(false);
      return [store.getSnapshot().selected === uid && "lifted", drag.getBack() !== null && "sprang back", !holds() && "played"].filter(Boolean).join();
    };
    for (const [dx, dy] of [[8, 0], [-20, 10], [6, -22]] as const) expect([pressed(dx, dy, 90), pressed(dx, dy, 90, true)]).toEqual(["lifted", ""]);
    expect([pressed(8, 0, 400), pressed(60, 0, 90), pressed(0, -200, 120)]).toEqual(["sprang back", "sprang back", "played"]);
  });

  // Regression (played through on a loaded machine, 2026-12-23: "Rye for Low Blow"): the hand closed up between the press and the release, and the card beside was played.
  it("is that card's or nobody's, however the hand moves until it is let go", () => {
    const { store } = s1(), drag = dragOf(store), [a, b] = enc(store).hand.map((h) => h.uid) as [CardUid, CardUid];
    const meant = () => [drag.meant(a), drag.meant(b)];
    drag.press(a, true);
    expect(meant()).toEqual([true, false]);
    drag.released();
    // One still on its way to its place takes no press for its neighbour, nor does that one.
    drag.press(b, false);
    expect(meant()).toEqual([false, false]);
    drag.released();
    // A key's press on a card has no pointer.
    expect(drag.meant(b)).toBe(true);
  });

  // Regression (somebody who plays him, 2026-12-24): of five cards to put on top of the pile, one pressed twice took the one beside it too.
  it("chooses one card for an open choice by a double click, and the next by the next press there", () => {
    const { store } = s1(), drag = dragOf(store), [a, b, c] = enc(store).hand.map((h) => h.uid) as [CardUid, CardUid, CardUid];
    const click = (uid: CardUid, clientX: number, timeStamp: number, detail = 1, still = true) => {
      if (detail > 0) drag.press(uid, still);
      const goes = drag.chooses(uid, { clientX, clientY: 700, timeStamp, detail });
      drag.released();
      return goes;
    };
    expect([click(a, 400, 1000), click(b, 402, 1160), click(b, 402, 1300)]).toEqual([true, false, true]);
    // Another card, as fast as he can go there; a key's press; and one that still slides to its place.
    expect([click(c, 520, 1400), click(a, 0, 1401, 0), click(a, 700, 3000, 1, false)]).toEqual([true, true, false]);
  });

  // Regression (the hand played with a mouse, 2026-12-24): one press on the symbols at a card's foot spent the card.
  it("lifts it wherever on it it is, its symbols too, and lights the next slot, which spends it", () => {
    const { store } = s1();
    const lit = () => tagsWith(render(store), { "data-lit": "true" }).flatMap((tag) => /data-slot="(\d)"/.exec(tag)?.[1] ?? []).join();
    const said = (["Duck", "Case File", "Shot of Rye"] as const).map((name, i) => {
      const uid = uidOf(store, name), card = model(store).layout.handCards[enc(store).hand.findIndex((h) => h.uid === uid)]!, at = { x: card.x + 20, y: card.y + card.h - 10 };
      const was = lit();
      expect(pressCard(store, uid, on(i < 2), false)).toBe(true);
      startPress(store, () => model(store), uid, "hand", pointer("pointerdown", at), card);
      for (const [type, ms] of [["pointermove", 30], ["pointerup", 60]] as const) win.dispatchEvent(pointer(type, { ...at, x: at.x + 10 }, { ms }));
      expect([store.getSnapshot().selected, store.getSnapshot().staging.spend.includes(uid)]).toEqual([uid, false]);
      const now = lit();
      if (i === 0) store.stage(uid);
      return [was, now];
    });
    expect(said).toEqual([["", "0"], ["", "1"], ["1", "1"]]);
  });
});

// Regression (a stranger with a phone, 2026-12-24): he drew a card sideways along his hand, and the showing of what the
// window is came up under his finger, over his health, his piles and his first cards.
it("a showing waits while a card is pressed, carried or raised", async () => {
  const { store, clock, uid, press, middle } = duck();
  while (store.getSnapshot().prologue !== null) store.advancePrologue(true);
  clock.advance(4000);
  store.timeline.finish();
  const may = () => mayShow(store, store.getSnapshot(), model(store)), along = { x: middle.x + 160, y: middle.y };
  const said = [may()];
  expect(pressCard(store, uid, on(true), false)).toBe(true);
  press(middle);
  said.push(may());
  win.dispatchEvent(pointer("pointermove", along));
  said.push(may());
  win.dispatchEvent(pointer("pointerup", along));
  store.select(uid);
  said.push(may());
  store.select(null);
  // The press is over once its click is.
  await new Promise((r) => setTimeout(r, 5));
  expect([...said, may()]).toEqual([true, false, false, false, true]);
});
