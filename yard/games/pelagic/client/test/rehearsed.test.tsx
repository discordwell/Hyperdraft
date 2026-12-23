// The cards of her deck, drawn once where nobody sees them while the slope is at rest (rehearsed.tsx): the first card of a
// visit froze as it was taken up (2026-12-23). A browser keeps what it made for a card of that size and those letters, so
// they are drawn as the hand draws them.

import { createElement } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render, testStore } from "../../../../packages/shell/test/helpers.ts";
import { Water } from "../../test/helpers/water.ts";
import { Rehearsed, laysOut, unseen } from "../rehearsed.tsx";
import { NO_DRAFT } from "../turn.tsx";
import { layoutFor, slotsOf, wordsAt } from "../table.tsx";
import { DESK, modelOf } from "./told.ts";

const m = modelOf({ inner: new Water({ hunt: "a1-first-stragglers" }).state, draft: NO_DRAFT, spending: false });
const deck = m.obs!.run.deck;
afterEach(() => vi.unstubAllGlobals());

describe("the cards laid out unseen", () => {
  it("are one of each of her deck, as large as a hand's and in its letters", () => {
    const cards = unseen(deck);
    expect(cards.map((c) => c.card).sort()).toEqual([...new Set(deck.map((c) => c.card))].sort());
    const page = render(testStore().store, createElement(Rehearsed, { cards, box: DESK }));
    const spot = slotsOf(DESK, layoutFor(m, DESK)!, 5)[0]!;
    expect(page.split(`width:${spot.w}px;height:${spot.h}px`).length - 1).toBeGreaterThanOrEqual(2 * cards.length);
    expect(wordsAt(spot)).toBe(16);
  });

  it("come one at a time, stay until their pictures have come and been drawn, and are laid out once a visit", () => {
    let whole = false;
    vi.stubGlobal("document", { querySelectorAll: () => [{ get complete() { return whole; }, dataset: {} }] });
    vi.useFakeTimers();
    let laid: ReturnType<typeof unseen> = [];
    const cards = unseen(deck);
    const things = laysOut(deck, (to) => void (laid = to(laid)));
    const end = things.at(-1)!;
    const seen = things.slice(0, -1).map((lays) => (lays(), laid.length));
    expect([seen, laid]).toEqual([cards.map((_, i) => i + 1), cards]);
    vi.advanceTimersByTime(1000);
    expect([end(), laid.length]).toEqual([false, cards.length]);
    whole = true;
    expect(end()).toBe(false);
    vi.advanceTimersByTime(1000);
    end();
    vi.useRealTimers();
    expect([laid, laysOut(deck, () => {})]).toEqual([[], []]);
  });
});
