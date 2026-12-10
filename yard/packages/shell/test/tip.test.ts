// The tooltip's hover (ui/Tip.tsx `tips`): one opens after the hover's wait, an anchor inside another opens its own, and
// leaving the inner one for the outer opens the outer's again. Regression (ask T7-tip-nested, the second game's slice,
// 2026-12-09): a card's tooltip was lost once its rarity corner had been hovered, until the pointer left the card and
// came back; on the stub, a plate's tooltip once its status chip had been. The browser's own order is gfx/input/tip.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Hover, TipWords } from "../src/ui/Tip.tsx";
import { TIP_HOVER_MS, tips } from "../src/ui/Tip.tsx";

const el = () => ({ isConnected: true }) as HTMLElement;

function anchor(title: string): Hover {
  const e = el();
  const words: TipWords = { title, line: `${title}'s line.` };
  return { id: tips.id(), el: e, words: () => words, anchor: () => e, reduced: false };
}

const open = () => tips.get()?.words.title ?? null;
const wait = () => vi.advanceTimersByTime(TIP_HOVER_MS + 10);

describe("a tooltip inside another's anchor", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    tips.clear();
  });
  afterEach(() => {
    tips.clear();
    vi.useRealTimers();
  });

  it("opens the outer's tooltip again when the pointer leaves the inner for the outer", () => {
    const card = anchor("Pick");
    const corner = anchor("Uncommon");
    tips.hover(card);
    wait();
    expect(open()).toBe("Pick");
    tips.hover(corner);
    wait();
    expect(open()).toBe("Uncommon");
    tips.unhover(corner.id);
    expect(open()).toBeNull();
    wait();
    expect(open()).toBe("Pick");
    tips.unhover(card.id);
    expect(open()).toBeNull();
  });

  it("opens only the inner's when the pointer enters both at once, and nothing when it leaves both at once", () => {
    const card = anchor("Pick");
    const corner = anchor("Uncommon");
    tips.hover(card);
    tips.hover(corner);
    wait();
    expect(open()).toBe("Uncommon");
    tips.unhover(corner.id);
    tips.unhover(card.id);
    wait();
    expect(open()).toBeNull();
  });

  it("moves from one inner anchor to its sibling without the outer's opening between", () => {
    const plate = anchor("You");
    const grit = anchor("Grit");
    const guard = anchor("Guard");
    tips.hover(plate);
    tips.hover(grit);
    wait();
    tips.unhover(grit.id);
    tips.hover(guard);
    wait();
    expect(open()).toBe("Guard");
  });
});
