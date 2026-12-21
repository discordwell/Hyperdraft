// A finger's press that opens words presses nothing as it lifts, wherever its click lands (release.ts), on the shell's
// own tooltips (ui/Tip.tsx `Tips`) with a page's window and document stood in by event targets.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/release.test.tsx

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Press, TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TIP_PRESS_MS, Tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { guardPressRelease } from "../release.ts";

function page(guarded: boolean) {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { closest: (): unknown => null });
  const tips = new Tips({ win, doc });
  if (guarded) guardPressRelease(win, () => tips.get());
  return { win, tips };
}

function anchor(tips: Tips, title: string, acts: boolean): Press {
  const el = { isConnected: true } as HTMLElement;
  const words: TipWords = { title, line: `${title}'s line.` };
  return { id: tips.id(), el, from: el, words: () => words, acts, took: () => undefined };
}

const pointer = (type: string, kind = "touch", id = 7): Event => Object.assign(new Event(type, { cancelable: true }), { pointerType: kind, pointerId: id, clientX: 100, clientY: 100 });

/** A click where the finger lifted: on the popout drawn under it, not on the anchor, so the anchor's own capture never hears it. */
function clickLands(win: EventTarget): boolean {
  const click = new Event("click", { cancelable: true });
  win.dispatchEvent(click);
  return !click.defaultPrevented;
}

/** A finger comes down on `press`'s anchor, is held `ms`, and lifts. */
function press(win: EventTarget, tips: Tips, p: Press, ms: number, kind = "touch"): void {
  win.dispatchEvent(pointer("pointerdown", kind));
  if (kind !== "mouse") tips.touchDown(p, { pointerId: 7, clientX: 100, clientY: 100 });
  vi.advanceTimersByTime(ms);
  win.dispatchEvent(pointer("pointerup", kind));
  if (kind !== "mouse") tips.touchUp({ pointerId: 7, clientX: 100, clientY: 100 });
}

describe("a finger's press that opens words", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // Regression (beast-wiki verify r1, 2026-12-20): a hold on a phone's offered card opened its popout under the finger,
  // and the lift's click opened the wiki at a word the popout listed.
  it("presses nothing where its lift's click lands, after a hold on a thing that acts", () => {
    const { win, tips } = page(true);
    press(win, tips, anchor(tips, "Lean In Hard", true), TIP_PRESS_MS + 50);
    expect(tips.get()?.pinned).toBe(true);
    expect(clickLands(win)).toBe(false);
    // Only that click: the next tap is the player's.
    win.dispatchEvent(pointer("pointerdown"));
    expect(clickLands(win)).toBe(true);
  });

  it("presses nothing where its lift's click lands, after a tap on a thing that only explains", () => {
    const { win, tips } = page(true);
    press(win, tips, anchor(tips, "Hall Moth", false), 50);
    expect(tips.get()?.pinned).toBe(true);
    expect(clickLands(win)).toBe(false);
  });

  it("was the bug: without the guard the lift's click lands", () => {
    const { win, tips } = page(false);
    press(win, tips, anchor(tips, "Lean In Hard", true), TIP_PRESS_MS + 50);
    expect(tips.get()?.pinned).toBe(true);
    expect(clickLands(win)).toBe(true);
  });

  it("leaves a control's tap its own, a press on words already open, and the mouse's click", () => {
    const { win, tips } = page(true);
    // A tap on a control opens nothing: its click is its own.
    press(win, tips, anchor(tips, "End turn", true), 50);
    expect(tips.get()).toBeNull();
    expect(clickLands(win)).toBe(true);
    // A press inside words already pinned (their close mark, a word in them) keeps its click.
    press(win, tips, anchor(tips, "Bars 4", false), 50);
    const opened = tips.get();
    win.dispatchEvent(pointer("pointerdown"));
    win.dispatchEvent(pointer("pointerup"));
    expect(tips.get()).toBe(opened);
    expect(clickLands(win)).toBe(true);
    // The mouse's click is never a finger's.
    tips.clear();
    win.dispatchEvent(pointer("pointerdown", "mouse"));
    win.dispatchEvent(pointer("pointerup", "mouse"));
    expect(clickLands(win)).toBe(true);
  });
});
