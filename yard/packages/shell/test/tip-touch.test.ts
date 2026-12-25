// Tooltips by touch (ui/Tip.tsx `Tips`; the YARD kit's touch rules, DESIGN 1.1 rules 1, 2 and 4): a tap opens the
// words of an anchor that only explains, a hold opens a control's and its tap stays its own, the innermost anchor under
// the finger takes the press, a press that moves is neither, what a finger opens is pinned and the next tap elsewhere
// closes it and presses nothing, a hold reads during a replay the player did not start, and a peek may keep a card's
// own words beside it. The browser's own order is gfx/input/tip.touch.spec.ts; the mouse's rules are tip.test.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CardFace } from "../src/game.ts";
import { setCardFace } from "../src/ui/card/faces.ts";
import type { Press, TipWords, TouchAt } from "../src/ui/Tip.tsx";
import type { ReactNode } from "react";
import { createElement } from "react";
import { LONG_TOUCH_MS, TIP_PRESS_MS, Tips } from "../src/ui/Tip.tsx";
import { ActionButton, whyLine } from "../src/ui/Button.tsx";
import { swallowAgain } from "../src/ui/click.ts";
import { BarItem, RulesButton, SettingsButton } from "../src/ui/RunBar.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

/** A page's window and document, as the tooltips listen on them. `closest` stands for where a press lands. */
type FakeDoc = EventTarget & { closest: (sel: string) => unknown };

function page() {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null }) as FakeDoc;
  const tips = new Tips({ win, doc });
  return { win, doc, tips };
}

/** An anchor: its element, and how many of its release's clicks it took. */
function anchor(tips: Tips, title: string, acts: boolean) {
  const el = { isConnected: true } as HTMLElement;
  const took = { n: 0 };
  const words: TipWords = { title, line: `${title}'s line.` };
  const press: Press = { id: tips.id(), el, from: el, words: () => words, acts, took: () => void took.n++ };
  return { press, el, took };
}

const at = (x = 100, y = 100, pointerId = 7): TouchAt => ({ pointerId, clientX: x, clientY: y });
const open = (tips: Tips) => tips.get()?.words.title ?? null;

describe("a finger on a tooltip's anchor", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("opens the words of an anchor that only explains on a tap, pinned, and takes the tap's click", () => {
    const { tips } = page();
    const chip = anchor(tips, "Weak", false);
    tips.touchDown(chip.press, at());
    tips.touchUp(at());
    expect(open(tips)).toBe("Weak");
    expect(tips.get()?.pinned).toBe(true);
    expect(chip.took.n).toBe(1);
  });

  // Regression (the Beast's shop on a phone, 2026-12-22): BACK tapped twice shut the opened deck, and the second tap opened
  // the words of the count that stood under it; the next tap, on the offer that opens the deck, only closed them.
  it("opens no words with the second of two quick taps whose first put another page under it, and does with a later one", () => {
    const { tips } = page();
    const count = anchor(tips, "Your deck", false);
    const tap = (when: number) => (tips.touchDown(count.press, { ...at(), timeStamp: when }), tips.touchUp({ ...at(), timeStamp: when + 5 }));
    // Longer after the page began than this file ever runs: at 5 seconds it held off the last test's tap on a slow machine.
    const first = 5_000_000;
    swallowAgain({ x: 100, y: 100, at: first }, new EventTarget());
    tap(first + 70);
    expect(open(tips)).toBeNull();
    expect(count.took.n).toBe(0);
    tap(first + 600);
    expect(open(tips)).toBe("Your deck");
  });

  it("leaves a control's tap its own, and opens its words on a hold of 400 ms", () => {
    const { tips } = page();
    const end = anchor(tips, "End turn", true);
    tips.touchDown(end.press, at());
    tips.touchUp(at());
    expect(open(tips)).toBeNull();
    expect(end.took.n).toBe(0);
    tips.touchDown(end.press, at());
    vi.advanceTimersByTime(TIP_PRESS_MS - 10);
    expect(open(tips)).toBeNull();
    vi.advanceTimersByTime(20);
    expect(open(tips)).toBe("End turn");
    expect(tips.get()?.pinned).toBe(true);
    // The hold's release clicks nothing.
    expect(end.took.n).toBe(1);
  });

  // Regression (DESIGN 1.1 rule 2; Tip.tsx before the YARD kit): every anchor on a press's path started its own 400 ms
  // timer and the outermost fired last, so a hold on a status chip inside its plate opened the plate's words.
  it("gives the press to the innermost anchor under the finger, never an outer one", () => {
    const { tips } = page();
    const chip = anchor(tips, "Weak", false);
    const plate = anchor(tips, "Rat Swarm", true);
    const ev = {};
    // The press bubbles from the chip out to its plate: both hand the same event in.
    tips.touchDown(chip.press, at(), ev);
    tips.touchDown(plate.press, at(), ev);
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(open(tips)).toBe("Weak");
    expect(plate.took.n).toBe(0);
  });
});

describe("a finger's pinned tooltip and the next tap", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const tap = (doc: FakeDoc, lands: (sel: string) => unknown) => {
    doc.closest = lands;
    const e = new Event("pointerdown", { cancelable: true });
    doc.dispatchEvent(e);
    return e;
  };

  // Regression (DESIGN 1.1 rule 1; Tip.tsx before the YARD kit): the tap that closed a pinned tooltip went through, so
  // closing a chip's words pressed END TURN beneath them.
  it("closes on a tap elsewhere, and that tap presses nothing: not its press, not its click", () => {
    const { win, doc, tips } = page();
    const chip = anchor(tips, "Weak", false);
    tips.touchDown(chip.press, at());
    tips.touchUp(at());
    expect(open(tips)).toBe("Weak");
    const endTurn = { closest: (sel: string) => (sel === "[data-tip]" ? null : null) };
    const e = tap(doc, endTurn.closest);
    expect(open(tips)).toBeNull();
    expect(e.defaultPrevented).toBe(true);
    expect(e.cancelBubble).toBe(true);
    const click = new Event("click", { cancelable: true });
    win.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    // The tap after it is the player's again.
    win.dispatchEvent(new Event("pointerdown"));
    const next = new Event("click", { cancelable: true });
    win.dispatchEvent(next);
    expect(next.defaultPrevented).toBe(false);
  });

  /** A finger comes down on `on`, as the browser tells it: over the anchor, then on the window, then on the page. */
  const lands = ({ doc, tips }: ReturnType<typeof page>, on: ReturnType<typeof anchor>, sel: (sel: string) => unknown) => {
    Object.assign(on.el, { matches: () => true, getAttribute: () => null, hasAttribute: () => false, closest: () => null, contains: (x: unknown) => x === on.el, disabled: false });
    tips.fingerOver(on.press, at().pointerId);
    tips.pressed({ ...at(), pointerType: "touch", target: on.el });
    return tap(doc, sel);
  };

  // Regression (by finger, 2026-12-24): with one sign's words open, the hold on another control only shut them.
  it("reads what the finger is held on as it shuts them, and a tap there only shuts them", () => {
    for (const holds of [true, false]) {
      const p = page(), { tips } = p, chip = anchor(tips, "Weak", false), lever = anchor(tips, "End turn", true);
      tips.touchDown(chip.press, at());
      tips.touchUp(at());
      expect(lands(p, lever, (sel) => (sel === "[data-tip]" ? lever.el : null)).defaultPrevented).toBe(true);
      expect(open(tips)).toBeNull();
      if (holds) vi.advanceTimersByTime(TIP_PRESS_MS + 1);
      tips.touchUp(at());
      expect(open(tips)).toBe(holds ? "End turn" : null);
    }
  });
});

// Regression (a player's look, 2026-12-22): with one card's explanation held open, a drag of another card did nothing at all.
describe("a mouse's press on a card of the hand with an explanation held open", () => {
  it("goes on to lift the card, and its click picks up nothing; elsewhere it presses nothing", () => {
    const { win, doc, tips } = page();
    const chip = anchor(tips, "Weak", false);
    const press = (on: string, button = 0) => {
      tips.show(chip.press.id, chip.press.words(), chip.el, true);
      const e = Object.assign(new Event("pointerdown", { cancelable: true }), { pointerType: "mouse", button });
      Object.defineProperty(e, "target", { value: { closest: (sel: string) => (sel === on ? {} : null) } });
      doc.dispatchEvent(e);
      const click = new Event("click", { cancelable: true });
      win.dispatchEvent(click);
      return { open: open(tips), press: e.defaultPrevented, click: click.defaultPrevented };
    };
    expect(press("[data-tip-through]")).toEqual({ open: null, press: false, click: true });
    expect(press("[data-tip-through]", 2)).toEqual({ open: null, press: false, click: false });
    expect(press("button")).toEqual({ open: null, press: true, click: true });
  });
});

// Regression (a run played by finger, 2026-12-23): with a mark's words open, the first tap on the deck, the rules or the
// settings only closed them. What only opens something takes the tap at once; what acts does not.
describe("the bar's buttons with an explanation open", () => {
  it("let a finger's tap through where they only open something, and nowhere else", () => {
    const { store } = testStore();
    store.newRun("regular");
    const through = (node: ReactNode) => tagsWith(render(store, node), { "data-tip-through": "" }).length;
    const words: TipWords = { title: "Your deck", line: "Every card you own." };
    const item = { glyph: "deck", valueOf: undefined, label: "Deck", tip: words };
    expect(through(createElement(BarItem, { ...item, onClick: () => {} }))).toBe(1);
    expect(through(createElement(SettingsButton, {}))).toBe(1);
    expect(through(createElement(RulesButton, {}))).toBe(1);
    expect(through(createElement(BarItem, item))).toBe(0);
    expect(through(createElement(BarItem, { ...item, onClick: () => {}, here: true }))).toBe(0);
    expect(through(createElement(ActionButton, { actionKey: "end", children: "END TURN" }))).toBe(0);
  });
});

// Regression (a run played by finger, 2026-12-23): a card put down on a place with a slow press was not put down: the
// place's name opened instead, and the next tap only closed that.
describe("a hold on a control whose words are its name alone", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("MouseEvent", class extends Event {});
    vi.stubGlobal("window", undefined);
  });
  afterEach(() => (vi.unstubAllGlobals(), vi.useRealTimers()));

  /** A page where `line` stands under the name of the control that takes `key`, held by a finger and let go; `sends`: the browser's own click after it, at once or late. */
  const held = (key: string, line = "", sends: "none" | "now" | "late" = "none", card: CardFace | null = null) => {
    const { win, tips } = page();
    tips.setPutsDown((k) => k.startsWith("play:"));
    let clicks = 0;
    // A click on the control goes by the window first, as every one does.
    const click = (e = new Event("click", { cancelable: true })) => (win.dispatchEvent(e), !e.defaultPrevented && clicks++, true);
    const el = { isConnected: true, getAttribute: (n: string) => (n === "data-action-key" ? key : null), dispatchEvent: (e: Event) => click(new Event(e.type, { cancelable: true })) } as unknown as HTMLElement;
    if (card !== null) setCardFace(Object.assign(el, { querySelectorAll: () => [] }), card);
    const took = { n: 0 };
    tips.touchDown({ id: tips.id(), el, from: el, words: () => ({ title: "Block 2", line }), acts: true, took: () => void took.n++ }, at());
    vi.advanceTimersByTime(TIP_PRESS_MS + 200);
    const read = open(tips);
    tips.touchUp(at());
    if (sends === "now") click();
    vi.advanceTimersByTime(1);
    if (sends === "late") click();
    return { read, clicks, took: took.n, after: open(tips) };
  };

  it("opens nothing, and its lift presses the control once, whether or not the browser sends a click of its own", () => {
    for (const sends of ["none", "now", "late"] as const) expect(held("play:1", "", sends), sends).toEqual({ read: null, clicks: 1, took: 0, after: null });
  });
});

// Regression (Harrow by finger, 2026-12-24): a finger held on a button to ask what it does pressed it as it lifted, where
// the button has no words: some browsers send a long touch's click and some none.
describe("a finger held on a control with no words", () => {
  /** What becomes of the click a browser sends after a finger stood `ms` on what `on` matches, `px` from where it landed. */
  const click = (on: readonly string[], ms: number, px = 0): boolean => {
    const { win } = page();
    const target = { closest: (sel: string) => (on.some((x) => sel.includes(x)) ? target : null) };
    const send = (type: string, x: number, timeStamp: number) => {
      const e = Object.assign(new Event(type, { cancelable: true }), { pointerType: "touch", pointerId: 7, clientX: x, clientY: 100 });
      for (const [k, value] of Object.entries({ target, timeStamp })) Object.defineProperty(e, k, { value });
      win.dispatchEvent(e);
    };
    send("pointerdown", 100, 1000);
    if (px > 0) send("pointermove", 100 + px, 1010);
    send("pointerup", 100 + px, 1000 + ms);
    const sent = new Event("click", { cancelable: true });
    win.dispatchEvent(sent);
    return !sent.defaultPrevented;
  };

  it("presses nothing as it lifts, and a tap is a tap", () => {
    expect([click(["button"], 120), click(["button"], LONG_TOUCH_MS - 20), click(["button"], LONG_TOUCH_MS), click(["button"], 3000)]).toEqual([true, true, false, false]);
  });
});

// Regression (played by finger and mouse, 2026-12-23): Chromium sends no click after a long touch, and the control went on
// waiting for it: the next mouse click on it did nothing, nor did the next Enter or Space.
describe("a control held by a finger for its words, then pressed", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  /** A control as `useTip` draws one: it takes the click it was told to wait for, and every other presses it. */
  const control = () => {
    const { win, tips } = page();
    const said = { presses: 0, waits: false };
    const el = { isConnected: true } as HTMLElement;
    const press: Press = { id: tips.id(), el, from: el, words: () => ({ title: "Deck", line: "Every card you own." }), acts: true, took: () => void (said.waits = true), untook: () => void (said.waits = false) };
    // Every event is stamped by the test's own clock, on which the finger stays down.
    const send = (type: string, more: object = {}) => void win.dispatchEvent(Object.defineProperty(Object.assign(new Event(type, { cancelable: true }), more), "timeStamp", { value: performance.now() }));
    const click = () => {
      const e = new Event("click", { cancelable: true });
      win.dispatchEvent(e);
      if (e.defaultPrevented) return;
      if (said.waits) said.waits = false;
      else said.presses++;
    };
    const hold = (ends: "pointerup" | "pointercancel") => {
      send("pointerdown", { pointerType: "touch", ...at() });
      tips.touchDown(press, { ...at(), timeStamp: performance.now() });
      vi.advanceTimersByTime(TIP_PRESS_MS + 300);
      send(ends, { pointerType: "touch", ...at() });
      // Its words stay for it to read: the lift was a hold's, not a tap's.
      expect(open(tips)).toBe("Deck");
    };
    return { said, send, click, hold };
  };

  it("does what the next mouse click, Enter or Space says, where the browser sent no click for the hold", () => {
    for (const ends of ["pointerup", "pointercancel"] as const)
      for (const next of ["mouse", "key"]) {
        const c = control();
        c.hold(ends);
        c.send(next === "mouse" ? "pointerdown" : "keydown", next === "mouse" ? { pointerType: "mouse", clientX: 100, clientY: 100, button: 0 } : { key: "Enter" });
        c.click();
        expect(c.said.presses, `${ends}, then ${next}`).toBe(1);
      }
  });
});

describe("a finger during a replay, and a peek", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("reads by a hold while a replay plays, where no hover opens, and a tap opens nothing when it skips the replay", () => {
    const { tips } = page();
    tips.quiet(true);
    const chip = anchor(tips, "Weak", false);
    tips.show(chip.press.id, chip.press.words(), chip.el, false);
    expect(open(tips)).toBeNull();
    // A replay the player did not start: the tap skips it (App.tsx), and opens no words.
    tips.pressed({ pointerType: "touch", clientX: 0, clientY: 0 });
    tips.holdOnly();
    tips.touchDown(chip.press, at());
    tips.touchUp(at());
    expect(open(tips)).toBeNull();
    tips.pressed({ pointerType: "touch", clientX: 0, clientY: 0 });
    tips.holdOnly();
    tips.touchDown(chip.press, at());
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(open(tips)).toBe("Weak");
    tips.quiet(false);
    tips.clear();
    // The next press's tap opens again.
    tips.pressed({ pointerType: "touch", clientX: 0, clientY: 0 });
    tips.touchDown(chip.press, at());
    tips.touchUp(at());
    expect(open(tips)).toBe("Weak");
  });
});

describe("a disabled control's reason", () => {
  // Regression (by finger, 2026-12-24): a fight's control held before it could be used gave its reason alone, and what it does
  // was a mouse's to read.
  it("is the reason with what the control does, where the control's own line gives both", () => {
    expect(whyLine("Pull: 1 energy", "No car is loaded. Your train runs once more.", "No car is loaded.")).toBe("No car is loaded. Your train runs once more.");
    expect(whyLine("Buy", "Buy it.", "12 short.")).toBe("12 short.");
    expect(whyLine("12 short.", "", "12 short.")).toBe("");
  });
});
