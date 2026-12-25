// Tooltips by touch (shared/ui/Tip.tsx `Tips`; the YARD kit's touch rules, DESIGN 1.1 rules 1, 2 and 4, ported from
// the shell's ui/Tip.tsx): a tap opens the words of an anchor that only explains, a hold opens a control's and its tap
// stays its own, the innermost anchor under the finger takes the press, a press that moves is neither, what a finger
// opens is pinned and the next tap elsewhere closes it and presses nothing, and a popout a finger opened has a close
// mark and its way to the wiki, 44 px or more.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { Press, TipWords, TouchAt } from "../../src/shared/ui/Tip.tsx";
import { TIP_PRESS_MS, TIP_SLOP, Tips, actsOf, tips as pageTips } from "../../src/shared/ui/Tip.tsx";
import { TipLayer } from "../../src/shared/ui/TipLayer.tsx";
import { nearestOf } from "../../src/shared/ui/TapPad.tsx";

type FakeDoc = EventTarget & { closest: (sel: string) => unknown };

function page() {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null }) as FakeDoc;
  return { win, doc, tips: new Tips({ win, doc }) };
}

function anchor(tips: Tips, title: string, acts: boolean) {
  const el = { isConnected: true } as HTMLElement;
  const took = { n: 0 };
  const words: TipWords = { title, line: `${title}'s line.` };
  const press: Press = { id: tips.id(), el, from: el, words: () => words, acts, took: () => void took.n++ };
  return { press, el, took };
}

const at = (x = 100, y = 100, pointerId = 7): TouchAt => ({ pointerId, clientX: x, clientY: y });
const open = (tips: Tips) => tips.get()?.words.title ?? null;

// Regression (a reader of every sign, 2026-12-24): two small things on a lead's card stood 21 px apart with pads of 44, and
// the uppermost took the whole of the other.
describe("a finger between two small things", () => {
  const box = (left: number, top: number, w = 17, h = 17) => ({ left, top, right: left + w, bottom: top + h });
  it("means the one it is on, else the one it is nearest to", () => {
    const row = [box(0, 0), box(21, 0), box(0, 24, 60)];
    expect([nearestOf(row, 8, 8), nearestOf(row, 29, 8), nearestOf(row, 18, 8), nearestOf(row, 20, 8), nearestOf(row, 50, 19), nearestOf(row, 8, 30)]).toEqual([0, 1, 0, 1, 2, 2]);
  });
  it("means the smaller of two it is on, by its middle", () => {
    expect(nearestOf([box(0, 0, 100, 40), box(70, 10)], 76, 18)).toBe(1);
  });
});

describe("a finger on a tooltip's anchor", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("opens the words of an anchor that only explains on a tap, pinned, and takes the tap's click", () => {
    const { tips } = page();
    const chip = anchor(tips, "Exposed", false);
    tips.touchDown(chip.press, at());
    tips.touchUp(at());
    expect(open(tips)).toBe("Exposed");
    expect(tips.get()?.pinned).toBe(true);
    expect(chip.took.n).toBe(1);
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
    expect(end.took.n).toBe(1);
  });

  // Regression (DESIGN 1.1 rule 2; Tip.tsx before the YARD kit): every anchor on a press's path started its own 400 ms
  // timer and the outermost fired last, so a hold on a status chip inside its plate opened the plate's words.
  it("gives the press to the innermost anchor under the finger, never an outer one", () => {
    const { tips } = page();
    const chip = anchor(tips, "Exposed", false);
    const plate = anchor(tips, "Big Sal", true);
    const ev = {};
    tips.touchDown(chip.press, at(), ev);
    tips.touchDown(plate.press, at(), ev);
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(open(tips)).toBe("Exposed");
    expect(plate.took.n).toBe(0);
  });

  it("holds nothing and taps nothing once the finger moves past the slop, or the browser takes the press", () => {
    const { tips } = page();
    const card = anchor(tips, "Snoop", true);
    tips.touchDown(card.press, at(100, 100));
    tips.touchMove(at(100, 100 + TIP_SLOP + 2));
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(open(tips)).toBeNull();
    const chip = anchor(tips, "Exposed", false);
    tips.touchDown(chip.press, at(100, 100));
    tips.touchUp(at(100 + TIP_SLOP + 2, 100));
    expect(open(tips)).toBeNull();
    tips.touchDown(card.press, at());
    tips.touchCancel(at());
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(open(tips)).toBeNull();
  });

  it("drops the hold of a press that lifted a card, and closes what was open", () => {
    const { tips } = page();
    const card = anchor(tips, "Snoop", true);
    tips.touchDown(card.press, at());
    tips.lifted(7);
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(open(tips)).toBeNull();
  });
});

// Regression (somebody new on a phone, 2026-12-24): held to ask what they are, FOLLOW, a choice of Rosa's and the office's folder
// said nothing, and were pressed as the finger lifted: a case began, and $60 were gone. Over every button of every kind
// of page, with a real finger: gfx/input/hold.touch.spec.ts.
describe("a finger held long enough to ask", () => {
  const press = (win: EventTarget, ms: number, kind = "touch"): boolean => {
    const event = (type: string, timeStamp: number) => Object.defineProperties(new Event(type), { pointerType: { value: kind }, pointerId: { value: 7 }, clientX: { value: 100 }, clientY: { value: 100 }, timeStamp: { value: timeStamp } });
    win.dispatchEvent(event("pointerdown", 1000));
    win.dispatchEvent(event("pointerup", 1000 + ms));
    const click = new Event("click", { cancelable: true });
    win.dispatchEvent(click);
    return !click.defaultPrevented;
  };
  it("presses nothing as it lifts, though what is under it had no words", () => {
    const { win, tips } = page();
    expect(press(win, TIP_PRESS_MS + 100)).toBe(false);
    expect(open(tips)).toBeNull();
    expect(press(win, TIP_PRESS_MS - 100), "the next tap is a press again").toBe(true);
    expect(press(win, 3000, "mouse"), "a mouse asks by pointing, and presses however long it is held").toBe(true);
  });
});

describe("a finger's pinned tooltip and the next tap", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const tap = (doc: FakeDoc, lands: (sel: string) => unknown) => {
    const target = { closest: lands };
    const e = new Event("pointerdown", { cancelable: true });
    Object.defineProperty(e, "target", { value: target });
    doc.dispatchEvent(e);
    return e;
  };

  // Regression (DESIGN 1.1 rule 1; Tip.tsx before the YARD kit): the tap that closed a pinned tooltip went through, so
  // closing a chip's words pressed END TURN beneath them.
  it("closes on a tap elsewhere, and that tap presses nothing: not its press, not its click", () => {
    const { win, doc, tips } = page();
    const chip = anchor(tips, "Exposed", false);
    tips.touchDown(chip.press, at());
    tips.touchUp(at());
    const e = tap(doc, () => null);
    expect(open(tips)).toBeNull();
    expect(e.defaultPrevented).toBe(true);
    const click = new Event("click", { cancelable: true });
    win.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    win.dispatchEvent(new Event("pointerdown"));
    const next = new Event("click", { cancelable: true });
    win.dispatchEvent(next);
    expect(next.defaultPrevented).toBe(false);
  });

  // Regression (somebody new on a phone, 2026-12-24): thirteen holds in a row on other things said nothing, for the first
  // one's words were open and took each press for the one that closes them.
  it("closes on a finger held on something else, which then says what it is; a tap there, or one that moves, asks nothing", () => {
    const { win, doc, tips } = page();
    vi.stubGlobal("MouseEvent", class extends Event {});
    const chip = anchor(tips, "Exposed", false), end = anchor(tips, "End turn", true);
    const button = Object.assign(new EventTarget(), { isConnected: true, matches: () => true, getAttribute: () => null, hasAttribute: () => false });
    Object.assign(button, { closest: (sel: string) => (sel === "[data-tip]" ? button : null) });
    // As `useTip`'s right click does.
    button.addEventListener("contextmenu", () => { if (tips.asking) tips.hold({ id: end.press.id, words: end.press.words(), el: end.el, from: end.el }, "touch"); });
    const finger = (type: string, x = 300) => {
      const e = Object.defineProperties(new Event(type, { cancelable: true }), { pointerType: { value: "touch" }, pointerId: { value: 9 }, clientX: { value: x }, clientY: { value: 100 }, button: { value: 0 }, target: { value: button }, timeStamp: { value: performance.now() } });
      win.dispatchEvent(e);
      if (type === "pointerdown") doc.dispatchEvent(e);
    };
    const reads = (): void => { tips.touchDown(chip.press, at()); tips.touchUp(at()); expect(open(tips)).toBe("Exposed"); };
    reads();
    finger("pointerdown");
    expect(open(tips)).toBeNull();
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(open(tips)).toBe("End turn");
    finger("pointerup");
    const click = new Event("click", { cancelable: true });
    win.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    expect(open(tips), "it stays as he lifts").toBe("End turn");
    for (const how of ["pointerup", "pointermove"]) {
      reads();
      finger("pointerdown");
      finger(how, 340);
      vi.advanceTimersByTime(TIP_PRESS_MS + 10);
      expect(open(tips), how).toBeNull();
      finger("pointerup");
    }
    vi.unstubAllGlobals();
  });

  it("keeps open for a tap on itself, and lets a tap on another explaining anchor through", () => {
    const { doc, tips } = page();
    const chip = anchor(tips, "Exposed", false);
    tips.touchDown(chip.press, at());
    tips.touchUp(at());
    expect(tap(doc, (sel) => (sel === "[data-explain]" ? {} : null)).defaultPrevented).toBe(false);
    expect(open(tips)).toBe("Exposed");
    const other = { matches: () => false, getAttribute: () => null } as unknown as Element;
    const e = tap(doc, (sel) => (sel === "[data-tip]" ? other : null));
    expect(open(tips)).toBeNull();
    expect(e.defaultPrevented).toBe(false);
  });

  // Regression (2026-12-24): four bare faces on a phone's title, and a tap on one began his run before anything had said who
  // he is. The first tap tells now, and the next, on him or on another of them, is not lost on closing the words.
  it("lets a tap through on a control whose first tap tells what it does, and holds back one on any other control", () => {
    for (const tells of [true, false]) {
      const { doc, tips } = page();
      const face = anchor(tips, "Dot Pruitt", true);
      tips.hold({ id: face.press.id, words: face.press.words(), el: face.el, from: face.el }, "touch");
      const other = { matches: () => true, getAttribute: () => null, hasAttribute: (a: string) => tells && a === "data-tip-tells" } as unknown as Element;
      expect(tap(doc, (sel) => (sel === "[data-tip]" ? other : null)).defaultPrevented).toBe(!tells);
      expect(open(tips)).toBeNull();
    }
  });
});

describe("which anchors act", () => {
  it("a control acts, a disabled one does not, words alone do not, and an anchor may say", () => {
    const el = (matches: boolean, attrs: Record<string, string> = {}, disabled = false) => ({ matches: () => matches, getAttribute: (k: string) => attrs[k] ?? null, disabled }) as unknown as Element;
    expect(actsOf(el(true))).toBe(true);
    expect(actsOf(el(true, {}, true))).toBe(false);
    expect(actsOf(el(false))).toBe(false);
    expect(actsOf(el(false, { "data-tip-acts": "true" }))).toBe(true);
    expect(actsOf(el(false), true)).toBe(true);
  });

  // A tap on a hand card or a scried card that lands on a symbol of its face is the card's (touch rule 2).
  it("an anchor that only explains, inside a card or a control, leaves it the tap; inside a disabled one it does not", () => {
    const part = (matches: boolean, attrs: Record<string, string> = {}, disabled = false) => ({ matches: () => matches, getAttribute: (k: string) => attrs[k] ?? null, disabled }) as unknown as Element;
    const inside = (p: Element | null) => ({ matches: () => false, getAttribute: () => null, parentElement: { closest: () => p } }) as unknown as Element;
    expect(actsOf(inside(part(true)))).toBe(true);
    expect(actsOf(inside(part(false, { "data-tip-acts": "true" })))).toBe(true);
    expect(actsOf(inside(part(true, {}, true)))).toBe(false);
    expect(actsOf(inside(null))).toBe(false);
    // An anchor that says keeps its word wherever it lies.
    expect(actsOf(inside(part(true)), false)).toBe(false);
  });
});

describe("the popout a finger opened", () => {
  it("draws a close mark and its way to the wiki, 44 px or more, and is touchable", () => {
    const el = { isConnected: true } as HTMLElement;
    const layer = () => renderToStaticMarkup(createElement(TipLayer, { height: 900 }));
    pageTips.show(pageTips.id(), { title: "Exposed", line: "Takes more." }, el, true);
    const html = layer();
    pageTips.clear();
    expect(html).toContain('data-pinned="true"');
    expect(html).toMatch(/<button[^>]*data-tip-close=""[^>]*min-width:44px;min-height:44px/);
    expect(html).toMatch(/<button[^>]*data-tip-wiki="t:exposed"[^>]*min-height:44px/);
    expect(html).toContain("pointer-events:auto");
    // A mouse's words only shown: no close mark, no way on, untouchable.
    pageTips.show(pageTips.id(), { title: "Exposed", line: "Takes more." }, el, false);
    const mouse = layer();
    pageTips.clear();
    expect(mouse).not.toContain("data-tip-close");
    expect(mouse).not.toContain("data-tip-wiki");
    expect(mouse).toContain("pointer-events:none");
  });
});
