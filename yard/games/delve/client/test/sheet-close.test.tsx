// A card's sheet on a phone and the words a hold opened beside it (phone/sheet.tsx `closeShutsWords`; peek.tsx keeps the
// hold's words pinned with the sheet): one tap on the sheet's close shuts both. The browser's order is the window's
// capture, then the document's, where the shell's pinned words take a tap for themselves (Tip.tsx `tapWhilePinned`).
// A laid card's sheet stands inside its anchor in React's tree (phone/course.tsx `PhoneLaid`), so the anchor's own click
// guard hears the sheet's taps first.
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/sheet-close.test.tsx

import type { MouseEvent, PointerEvent, ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TipProps, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TIP_PRESS_MS, Tips, tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { engine } from "../engine.tsx";
import { PhoneLaid } from "../phone/course.tsx";
import { closeShutsWords } from "../phone/sheet.tsx";
import type { DelveState } from "../shape.tsx";
import { script } from "./scripted.ts";

/** A page's window and document, as the tooltips listen on them. */
function page() {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null });
  const tips = new Tips({ win, doc });
  return { win, doc, tips };
}

/** The card's words a hold opened beside its sheet, pinned, as a finger's are. */
function heldWords(tips: Tips): void {
  const el = { isConnected: true } as HTMLElement;
  const words: TipWords = { title: "Build Higher", line: "Buy it for 75 gold." };
  tips.show(tips.id(), words, el, true);
}

/** A finger's press as the browser sends it: the window's capture listeners, then the document's. */
function press(win: EventTarget, doc: EventTarget): Event {
  const e = new Event("pointerdown", { cancelable: true });
  win.dispatchEvent(e);
  if (!e.cancelBubble) doc.dispatchEvent(e);
  return e;
}

describe("a card's sheet's close on a phone, after a hold", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("is a press the pinned words would take for themselves, without the sheet's hearing (the shell's rule)", () => {
    const { win, doc, tips } = page();
    heldWords(tips);
    const e = press(win, doc);
    expect(tips.get()).toBeNull();
    // Taken: the close under it presses nothing, and the sheet waits for a second tap.
    expect(e.defaultPrevented).toBe(true);
  });

  // Regression (delve-merge verify-r1): after a hold on a ware, a reward card, the opening's card or a laid card, the
  // first tap on the sheet's close shut only the words beside it, and the sheet stayed for a second tap.
  it("shuts the words and goes on to the close in one tap", () => {
    const { win, doc, tips } = page();
    heldWords(tips);
    const stop = closeShutsWords(win, () => true, tips);
    const e = press(win, doc);
    expect(tips.get()).toBeNull();
    expect(e.defaultPrevented).toBe(false);
    stop();
  });

  it("leaves a press anywhere else to the shell's rule, and hears nothing once stopped", () => {
    const { win, doc, tips } = page();
    heldWords(tips);
    const stop = closeShutsWords(win, () => false, tips);
    expect(press(win, doc).defaultPrevented).toBe(true);
    stop();
    heldWords(tips);
    const after = closeShutsWords(win, () => true, tips);
    after();
    expect(press(win, doc).defaultPrevented).toBe(true);
  });
});

/** A laid card's anchor as the shell makes it (its words and its click guard), read from a render. */
function laidAnchor(): TipProps {
  let tip: TipProps | null = null;
  function Grab() {
    tip = useTip({ title: "Drystone Wall", line: "Wall 10, +5 each turn. Press it to take it back to your hand." });
    return null;
  }
  renderToStaticMarkup(createElement(Grab));
  if (tip === null) throw new Error("no anchor");
  return tip;
}

/** An element of the page: `inside` the ones it stands in. */
function element(inside: readonly object[] = []): HTMLElement {
  const el = { isConnected: true, closest: () => null, matches: () => true, getAttribute: () => null, contains: (n: unknown): boolean => n === el || inside.includes(n as object) };
  return el as unknown as HTMLElement;
}

/** A click as React hands it to a capture handler: where it landed, the anchor hearing it, and what it stops. */
function click(target: HTMLElement, at: HTMLElement) {
  const e = { target, currentTarget: at, stopped: false, prevented: false, stopPropagation: () => void (e.stopped = true), preventDefault: () => void (e.prevented = true) };
  return e;
}

describe("a laid card's sheet's close on a phone, after a hold on the card", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", undefined);
  });
  afterEach(() => {
    tips.clear();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  // Regression (delve-merge verify-r2, with the trunk's Tip.tsx from the lane's a7de2b180): the shell's window takes the
  // click of the hold's release (Tips `released`), so the laid card's guard, set by the hold, was never spent, and took
  // the first tap on the sheet's close: the sheet stayed for a second tap, in both browsers.
  it("goes to the close in one tap: the card's guard keeps only its own clicks", () => {
    const s = script(null).frames.find((f) => f.id === "fell-row")!.save as DelveState;
    const o = engine.observe(s).inner;
    const card = o.run.deck[0]!;
    const anchor = laidAnchor();
    const laid = PhoneLaid({ r: { x: 0, y: 0, w: 44, h: 44 }, tile: { x: 0, y: 0, w: 44, h: 44 }, uid: card.uid as unknown as number, card, o: o as never, at: 0, tip: anchor, listed: [], reach: 0, style: {} }) as ReactElement<{ readonly tip: TipProps }>;
    const guard = laid.props.tip;
    // The hold on the card: its words open pinned, and the guard waits for the hold's release, which the window takes.
    const button = element();
    guard.onPointerDown({ pointerType: "touch", pointerId: 1, clientX: 10, clientY: 10, currentTarget: button, target: button, nativeEvent: {} } as unknown as PointerEvent<HTMLElement>);
    vi.advanceTimersByTime(TIP_PRESS_MS + 1);
    expect(tips.get()?.pinned).toBe(true);
    // The sheet's close stands in a portal, outside the card on the page.
    const close = element();
    const shut = click(close, button);
    guard.onClickCapture(shut as unknown as MouseEvent<HTMLElement>);
    expect(shut.stopped).toBe(false);
    expect(shut.prevented).toBe(false);
    // A click inside the card is still its own: the hold's release, had the window let it through, goes nowhere.
    const glyph = element();
    const own = click(glyph, element([glyph]));
    guard.onClickCapture(own as unknown as MouseEvent<HTMLElement>);
    expect(own.stopped).toBe(true);
  });
});
