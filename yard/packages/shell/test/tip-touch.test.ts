// A finger and the words of the page (ui/Tip.tsx `Tips`; the kit's touch rules, DESIGN 1.1): a tap opens the words of what only
// explains, a hold those of what acts, and the tap that closes them presses nothing. In real browsers: gfx/input/tip.touch.spec.ts.

import type { ReactNode } from "react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CardFace } from "../src/game.ts";
import type { Press } from "../src/ui/Tip.tsx";
import { LONG_TOUCH_MS, TAP_WHOLE, TIP_PRESS_MS, Tips, actsOf } from "../src/ui/Tip.tsx";
import { ActionButton, whyLine } from "../src/ui/Button.tsx";
import { setCardFace } from "../src/ui/card/faces.ts";
import { swallowAgain } from "../src/ui/click.ts";
import { BarItem, RulesButton, SettingsButton } from "../src/ui/RunBar.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const SPOT = { pointerId: 7, clientX: 100, clientY: 100 };

/** A page with its tooltips and one finger, every event stamped by the test's own clock. */
function page() {
  const [win, doc] = [new EventTarget(), new EventTarget()];
  const tips = new Tips({ win, doc });
  const send = (on: EventTarget, type: string, more: object = {}) => {
    const e = Object.assign(new Event(type, { cancelable: true }), { pointerType: "touch", button: 0, ...SPOT });
    for (const [k, value] of Object.entries({ timeStamp: performance.now(), ...more })) Object.defineProperty(e, k, { value });
    on.dispatchEvent(e);
    return e;
  };
  /** A thing with words; `acts`: a press does something. `presses`: the clicks that reached it. */
  const thing = (title: string, acts: boolean, more: object = {}) => {
    const said = { waits: false, presses: 0 };
    const el = { isConnected: true, matches: () => true, getAttribute: () => null, hasAttribute: () => false, closest: () => null, contains: (x: unknown) => x === el, ...more } as unknown as HTMLElement;
    const press: Press = { id: tips.id(), el, from: el, words: () => ({ title, line: `${title}'s line.` }), acts, took: () => void (said.waits = true), untook: () => void (said.waits = false) };
    /** The browser's click on it: the window's first, then its own. */
    const click = () => {
      if (send(win, "click").defaultPrevented) return;
      if (said.waits) said.waits = false;
      else said.presses++;
    };
    return { el, press, said, click };
  };
  const down = (t: ReturnType<typeof thing>, event?: object) => (send(win, "pointerdown"), tips.touchDown(t.press, { ...SPOT, timeStamp: performance.now() }, event));
  const up = () => send(win, "pointerup");
  const tap = (t: ReturnType<typeof thing>) => (down(t), up());
  const hold = (t: ReturnType<typeof thing>, ms = TIP_PRESS_MS + 50) => (down(t), vi.advanceTimersByTime(ms), up());
  return { win, doc, tips, send, thing, down, up, tap, hold, open: () => tips.get()?.words.title ?? null };
}

describe("a finger on a thing with words", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("opens them by a tap where it only explains, by a hold where it acts, and the hold presses nothing", () => {
    const p = page(), chip = p.thing("Weak", false), end = p.thing("End turn", true);
    p.tap(chip);
    expect(p.open()).toBe("Weak");
    p.tips.clear();
    p.tap(end);
    end.click();
    expect([p.open(), end.said.presses]).toEqual([null, 1]);
    p.hold(end);
    end.click();
    expect([p.open(), end.said.presses]).toEqual(["End turn", 1]);
  });

  // The Beast's shop by finger, 2026-12-22: a tap on a word of a card in the opened deck read the word, and the card was not picked.
  it("presses what stands round a word where that is pressed whole", () => {
    const on = (within: string) => ({ matches: () => false, getAttribute: () => null, closest: (sel: string) => (sel === `[${within}]` ? {} : null) }) as unknown as Element;
    expect([TAP_WHOLE, "data-card"].map((within) => actsOf(on(within)))).toEqual([true, false]);
  });

  // Until 2026-12-19 each thing on the finger's way kept its own time, and the outermost told last.
  it("opens those of the innermost thing under it", () => {
    const p = page(), chip = p.thing("Weak", false), plate = p.thing("Rat Swarm", true), event = {};
    p.down(chip, event);
    p.down(plate, event);
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(p.open()).toBe("Weak");
  });

  // The Beast's shop on a phone, 2026-12-22: BACK tapped twice opened the words of the count that stood under it.
  it("opens none with the second of two quick taps whose first put another page under it", () => {
    const p = page(), count = p.thing("Your deck", false);
    vi.advanceTimersByTime(5_000_000);
    swallowAgain({ x: 100, y: 100, at: performance.now() }, new EventTarget());
    vi.advanceTimersByTime(70);
    p.tap(count);
    expect(p.open()).toBeNull();
    vi.advanceTimersByTime(600);
    p.tap(count);
    expect(p.open()).toBe("Your deck");
  });

  // 2026-12-20: the lift of a hold clicked the popout that had opened under the finger, and the wiki opened at a word of it.
  it("clicks nothing as it lifts from a hold, wherever that click lands; the next tap is the player's", () => {
    const p = page();
    p.hold(p.thing("a card on offer", true));
    expect(p.send(p.win, "click").defaultPrevented).toBe(true);
    p.send(p.win, "pointerdown");
    expect(p.send(p.win, "click").defaultPrevented).toBe(false);
  });

  // Harrow by finger, 2026-12-24: some browsers send a long touch's click and some none, and a hold on a button pressed it.
  it("held on a control with no words presses nothing either", () => {
    const button = { closest: (sel: string) => (sel.includes("button") ? button : null) };
    const pressed = (ms: number) => {
      const p = page();
      p.send(p.win, "pointerdown", { target: button });
      vi.advanceTimersByTime(ms);
      p.send(p.win, "pointerup", { target: button });
      return !p.send(p.win, "click").defaultPrevented;
    };
    expect([pressed(120), pressed(LONG_TOUCH_MS)]).toEqual([true, false]);
  });

  // 2026-12-23: Chromium sends no click after a hold; the control waited for it and took the next mouse click for it.
  it("leaves the control to the next mouse click or key, where the browser sent no click for the hold", () => {
    for (const [type, more] of [["pointerdown", { pointerType: "mouse" }], ["keydown", { key: "Enter" }]] as const) {
      const p = page(), deck = p.thing("Deck", true);
      p.hold(deck);
      p.send(p.win, type, more);
      deck.click();
      expect(deck.said.presses, type).toBe(1);
    }
  });

  // 2026-12-23: a card put down on a place with a slow press was not put down: the place's name opened instead. 2026-12-24: a
  // card that lies in such a place was taken back by the hold that asked what it says.
  it("presses, once, a place with no more to say than its name, whether or not the browser sends its own click; one that holds a card is read", () => {
    vi.stubGlobal("MouseEvent", Event);
    vi.stubGlobal("window", undefined);
    for (const [sends, holds] of [[false, false], [true, false], [false, true]]) {
      const p = page();
      p.tips.setPutsDown((key) => key.startsWith("play:"));
      let presses = 0;
      const click = (e: Event = new Event("click", { cancelable: true })) => (p.win.dispatchEvent(e), !e.defaultPrevented && presses++, true);
      const block = p.thing("Block 2", true, { getAttribute: (n: string) => (n === "data-action-key" ? "play:1" : null), dispatchEvent: () => click(), querySelectorAll: () => [] });
      if (holds) setCardFace(block.el, { title: "Strike" } as CardFace);
      p.hold({ ...block, press: { ...block.press, words: () => ({ title: "Block 2", line: "" }) } });
      if (sends) click();
      vi.advanceTimersByTime(1);
      expect([p.open(), presses], `sends ${sends}, holds ${holds}`).toEqual(holds ? ["Block 2", 0] : [null, 1]);
    }
    vi.unstubAllGlobals();
  });

  it("reads by a hold while the foes' turn plays, and a tap that hurries it opens nothing", () => {
    const p = page(), chip = p.thing("Weak", false);
    p.tips.quiet(true);
    const finger = (ms: number) => {
      p.send(p.win, "pointerdown");
      p.tips.holdOnly();
      p.tips.touchDown(chip.press, { ...SPOT, timeStamp: performance.now() });
      vi.advanceTimersByTime(ms);
      p.up();
      return p.open();
    };
    expect([finger(50), finger(TIP_PRESS_MS + 50)]).toEqual([null, "Weak"]);
  });

  // 2026-12-24: a control that could not be used yet gave its reason alone, and what it does was a mouse's to read.
  it("reads on a control that is shut why it is, with what it does", () => {
    expect(whyLine("Pull: 1 energy", "No car is loaded. Your train runs once more.", "No car is loaded.")).toBe("No car is loaded. Your train runs once more.");
    expect(whyLine("Buy", "Buy it.", "12 short.")).toBe("12 short.");
  });
});

describe("a press with words open", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  // Until 2026-12-19 the tap that closed a sign's words pressed END TURN beneath them.
  it("elsewhere closes them and presses nothing; the one after it is the player's again", () => {
    const p = page();
    p.tap(p.thing("Weak", false));
    const e = p.send(p.doc, "pointerdown", { target: { closest: () => null } });
    expect([p.open(), e.defaultPrevented, p.send(p.win, "click").defaultPrevented]).toEqual([null, true, true]);
    p.send(p.win, "pointerdown");
    expect(p.send(p.win, "click").defaultPrevented).toBe(false);
  });

  // By finger, 2026-12-24: with one sign's words open, a hold on another control only shut them.
  it("held on another thing goes on to read that", () => {
    for (const holds of [true, false]) {
      const p = page(), lever = p.thing("End turn", true);
      p.tap(p.thing("Weak", false));
      p.tips.fingerOver(lever.press, SPOT.pointerId);
      p.tips.pressed({ ...SPOT, pointerType: "touch", target: lever.el });
      p.send(p.doc, "pointerdown", { target: { closest: (sel: string) => (sel === "[data-tip]" ? lever.el : null) } });
      if (holds) vi.advanceTimersByTime(TIP_PRESS_MS + 1);
      p.up();
      expect(p.open()).toBe(holds ? "End turn" : null);
    }
  });

  // By finger, 2026-12-24: UNDO held with other words open only shut them, and its own list did not come.
  it("on UNDO shuts them and goes on to it, whose hold is its own", () => {
    const p = page(), undo = p.thing("Undo", true);
    p.tap(p.thing("Weak", false));
    const e = p.send(p.doc, "pointerdown", { target: { closest: (sel: string) => (sel === "[data-tip]" || sel === '[data-control="undo"]' ? undo.el : null) } });
    expect([e.defaultPrevented, p.open(), p.send(p.win, "click").defaultPrevented]).toEqual([false, null, true]);
  });

  // Only Skating by finger, 2026-12-24: LAND held to read it, a tap beside its words, and the page went on showing that landing.
  it("elsewhere leaves the control they were of", () => {
    const p = page(), focused = { blur: vi.fn() }, land = p.thing("Land", true, { closest: () => ({ contains: (x: unknown) => x === focused }) });
    Object.assign(p.doc, { activeElement: focused });
    p.hold(land);
    expect(focused.blur).not.toHaveBeenCalled();
    p.send(p.doc, "pointerdown", { target: { closest: () => null } });
    expect(focused.blur).toHaveBeenCalledOnce();
  });

  // 2026-12-22: with one card's explanation held open, a drag of another card did nothing at all.
  it("by the mouse on a card of the hand goes on to lift it", () => {
    const p = page(), chip = p.thing("Weak", false);
    const presses = (on: string) => {
      p.tips.show(chip.press.id, chip.press.words(), chip.el, true);
      return !p.send(p.doc, "pointerdown", { pointerType: "mouse", target: { closest: (sel: string) => (sel === on ? {} : null) } }).defaultPrevented;
    };
    expect([presses("[data-tip-through]"), presses("button")]).toEqual([true, false]);
  });

  // A run by finger, 2026-12-23: the first tap on the deck, the rules or the settings only closed the words.
  it("goes through to what only opens something, and not to what acts", () => {
    const { store } = testStore();
    store.newRun("regular");
    const through = (node: ReactNode) => tagsWith(render(store, node), { "data-tip-through": "" }).length === 1;
    const deck = createElement(BarItem, { glyph: "deck", valueOf: undefined, label: "Deck", tip: { title: "Your deck", line: "" }, onClick: () => {} });
    expect([deck, createElement(SettingsButton, {}), createElement(RulesButton, {}), createElement(ActionButton, { actionKey: "end", children: "END TURN" })].map(through)).toEqual([true, true, true, false]);
  });
});

// A finger is timed by its own events, not by when a busy page hears them.
describe("a finger on a busy page", () => {
  let now = 0;
  beforeEach(() => {
    now = 0;
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    vi.spyOn(performance, "now").mockImplementation(() => now);
  });
  afterEach(() => void (vi.useRealTimers(), vi.restoreAllMocks()));
  /** The finger lands and lifts `ms` later by its own clock, on a page busy for 600 ms; `heard`: how long after that the page hears the lift. */
  const finger = (ms: number, heard = 0, ends = "pointerup") => {
    const p = page(), end = p.thing("End turn", true);
    now = 0;
    p.down(end);
    now = 600;
    vi.advanceTimersByTime(TIP_PRESS_MS);
    now += heard;
    vi.advanceTimersByTime(heard);
    p.send(p.win, ends, { timeStamp: ms });
    if (ends === "pointerup") end.click();
    return [p.open(), end.said.presses];
  };

  // Two players by finger, 2026-12-20 and 22, and a film, 2026-12-23: a tap opened END TURN's words, a hold ended the turn.
  it("that tapped has tapped, however late its lift is heard", () => {
    expect([finger(60), finger(60, 100)]).toEqual([[null, 1], [null, 1]]);
  });

  // A new player on a phone, twice, 2026-12-27: a swipe over the cards to choose from opened the words of the one it began on.
  it("that set off to scroll has not held, however late the page hears that the browser took it", () => {
    expect([finger(60, 0, "pointercancel"), finger(60, 100, "pointercancel")]).toEqual([[null, 0], [null, 0]]);
  });

  it("that held has held", () => {
    expect([finger(TIP_PRESS_MS + 50), finger(TIP_PRESS_MS + 50, 100)]).toEqual([["End turn", 0], ["End turn", 0]]);
  });
});
