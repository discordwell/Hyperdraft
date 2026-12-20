// A card's sheet on a phone and the words a hold opened beside it (phone/sheet.tsx `closeShutsWords`; peek.tsx keeps the
// hold's words pinned with the sheet): one tap on the sheet's close shuts both. The browser's order is the window's
// capture, then the document's, where the shell's pinned words take a tap for themselves (Tip.tsx `tapWhilePinned`).
// Run from yard/:
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/sheet-close.test.tsx

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { Tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { closeShutsWords } from "../phone/sheet.tsx";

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
  const words: TipWords = { title: "Raise a Course", line: "Buy it for 75 gold." };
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
