// The words a mouse opens by resting on a thing (ui/Tip.tsx `tips`). The walk over a game's own page is gfx/input/explain.spec.ts's.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Hover } from "../src/ui/Tip.tsx";
import { TIP_HOVER_MS, tips } from "../src/ui/Tip.tsx";

/** An element that holds `inner`, as far as the tooltips ask one. */
const el = (more: object = {}): HTMLElement => {
  const e: object = { isConnected: true, getAttribute: () => null, matches: () => false, closest: () => null, contains: (x: unknown) => x === e, ...more };
  return e as HTMLElement;
};
const anchor = (title: string, more: object = {}): Hover => {
  const e = el(more);
  return { id: tips.id(), el: e, words: () => ({ title, line: `${title}'s line.` }), anchor: () => e, reduced: false };
};
const open = () => tips.get()?.words.title ?? null;
const wait = () => vi.advanceTimersByTime(TIP_HOVER_MS + 10);
let x = 0;
/** The mouse moves a pixel, as it does after every enter a player's move makes. */
const move = (target?: HTMLElement) => tips.moved({ pointerType: "mouse", clientX: ++x, clientY: 10, ...(target && { target }) });
const press = () => tips.pressed({ pointerType: "mouse", clientX: x, clientY: 10 });
/** The mouse comes to a thing and rests there: what is open then. */
const rest = (h: Hover) => (tips.hover(h), move(), wait(), open());

describe("the words a mouse rests for", () => {
  beforeEach(() => void (vi.useFakeTimers(), tips.quiet(false), tips.clear()));
  afterEach(() => void (tips.quiet(false), tips.clear(), vi.useRealTimers()));

  // T7-tip-nested, 2026-12-09: a card's words were lost once its rarity corner had been pointed at.
  it("open again on a thing as the mouse comes back to it from a part of it", () => {
    const [card, corner] = [anchor("Pick"), anchor("Uncommon")];
    expect(rest(card)).toBe("Pick");
    expect(rest(corner)).toBe("Uncommon");
    tips.unhover(corner.id);
    move();
    expect(open()).toBeNull();
    wait();
    expect(open()).toBe("Pick");
  });

  // T7-tip-on-open, 2026-12-10: a fight opened with a foe's words over it, for the mouse had been left there.
  it("open for no page that changes under a still mouse, and once it moves", () => {
    move();
    tips.hover(anchor("Block 5"));
    wait();
    // A move to where the mouse already is (a scroll's or a layout's) is not the player's.
    tips.moved({ pointerType: "mouse", clientX: x, clientY: 10 });
    wait();
    expect(open()).toBeNull();
    move();
    wait();
    expect(open()).toBe("Block 5");
  });

  // 2026-12-23: a card came up under the mouse as it went there, and its words stayed shut until the mouse moved again.
  it("open on what comes up under the mouse in answer to its move", () => {
    const [aside, card] = [anchor("Set a Prop"), anchor("Cave-In")];
    tips.hover(aside);
    move();
    tips.unhover(aside.id);
    tips.hover(card);
    tips.cameUp();
    wait();
    expect(open()).toBe("Cave-In");
  });

  // 2026-12-23: a card's picture was drawn anew under the mouse, no leave was said, and its words opened later from far away.
  it("close as the mouse goes off a thing with no leave said, and never open later", () => {
    const [card, foe, table] = [anchor("Pick"), anchor("Mole"), el()];
    tips.hover(card);
    move(card.el);
    wait();
    expect(open()).toBe("Pick");
    move(table);
    expect(open()).toBeNull();
    tips.hover(foe);
    move(foe.el);
    tips.unhover(foe.id);
    move(table);
    wait();
    expect(open()).toBeNull();
  });

  // T7-tip-orphan, 2026-12-12: a hand card's control was swapped as the hand was dealt, and its words stayed over the stage.
  it("close once their thing has gone from the page", () => {
    const card = anchor("Play Surprise!");
    rest(card);
    Object.assign(card.el, { isConnected: false });
    move();
    expect(open()).toBeNull();
  });

  // T7-tip-press, 2026-12-11: Work pressed with a still mouse left its words open through the whole replay.
  it("close at a press and while a replay plays, and open again only once the mouse moves", () => {
    const work = anchor("Work");
    expect(rest(work)).toBe("Work");
    press();
    wait();
    expect(open()).toBeNull();
    move();
    wait();
    expect(open()).toBe("Work");
    tips.quiet(true);
    move();
    wait();
    expect(open()).toBeNull();
    tips.quiet(false);
    wait();
    expect(open()).toBeNull();
    move();
    wait();
    expect(open()).toBe("Work");
  });

  // 2026-12-24: the words of a card dragged by the mouse opened over the panel on the way.
  it("stay shut over a card the mouse has lifted", () => {
    tips.hover(anchor("Ollie"));
    move();
    press();
    tips.lifted(1);
    move();
    wait();
    expect(open()).toBeNull();
    press();
    move();
    wait();
    expect(open()).toBe("Ollie");
  });

  // 2026-12-22 and 23: a press on a card that costs too much, or on a word of it, took away the words that say so.
  it("say why a card takes no press, where the press falls on a word of it too", () => {
    tips.hover(anchor("Costs 2 energy", { disabled: true }));
    expect(rest(anchor("Block"))).toBe("Block");
    press();
    expect(open()).toBe("Costs 2 energy");
  });
});
