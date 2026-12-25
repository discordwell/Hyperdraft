// The tooltip's hover (ui/Tip.tsx `tips`): one opens after the hover's wait, an anchor inside another opens its own, and
// leaving the inner one for the outer opens the outer's again. Regression (ask T7-tip-nested, the second game's slice,
// 2026-12-09): a card's tooltip was lost once its rarity corner had been hovered, until the pointer left the card and
// came back; on the stub, a plate's tooltip once its status chip had been. The browser's own order is gfx/input/tip.spec.ts.
// A hover waits on the mouse's move: the browser sends an enter when the page changes under a still mouse (ask
// T7-tip-on-open, 2026-12-10), and that opens nothing; gfx/input/tip-open.spec.ts holds it in the browser.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Hover, TipWords } from "../src/ui/Tip.tsx";
import { TIP_HOVER_MS, tips } from "../src/ui/Tip.tsx";

const el = () => ({ isConnected: true, getAttribute: () => null, matches: () => false, contains: () => false }) as unknown as HTMLElement;

function anchor(title: string): Hover {
  const e = el();
  const words: TipWords = { title, line: `${title}'s line.` };
  return { id: tips.id(), el: e, words: () => words, anchor: () => e, reduced: false };
}

const open = () => tips.get()?.words.title ?? null;
const wait = () => vi.advanceTimersByTime(TIP_HOVER_MS + 10);
let x = 0;
/** The mouse moves a pixel, as it does after every enter a player's move makes. */
const move = () => tips.moved({ pointerType: "mouse", clientX: ++x, clientY: 10 });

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
    move();
    wait();
    expect(open()).toBe("Pick");
    tips.hover(corner);
    move();
    wait();
    expect(open()).toBe("Uncommon");
    tips.unhover(corner.id);
    move();
    expect(open()).toBeNull();
    wait();
    expect(open()).toBe("Pick");
    tips.unhover(card.id);
    expect(open()).toBeNull();
  });
});

describe("a tooltip and a page that changes under a still mouse", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    tips.clear();
  });
  afterEach(() => {
    tips.clear();
    vi.useRealTimers();
  });

  it("opens nothing on an enter with no move after it, and opens once the mouse moves", () => {
    const plate = anchor("Block 5");
    move();
    tips.hover(plate);
    wait();
    wait();
    expect(open()).toBeNull();
    // A move to where the mouse already is (a scroll's or a layout's) is not the player's.
    tips.moved({ pointerType: "mouse", clientX: x, clientY: 10 });
    wait();
    expect(open()).toBeNull();
    move();
    expect(open()).toBeNull();
    wait();
    expect(open()).toBe("Block 5");
    // Moving on inside it does not open it again once a press closed it.
    tips.clear();
    move();
    wait();
    expect(open()).toBeNull();
  });

  // Regression (2026-12-23): the pointer went to the place of a card that stood aside, the card came up under it, and its
  // words stayed shut until the mouse moved again.
  it("opens what comes up under the mouse in answer to its move, after the hover's wait and with no further move", () => {
    const [aside, card] = [anchor("Set a Prop"), anchor("Cave-In")];
    tips.hover(aside);
    move();
    tips.unhover(aside.id);
    tips.hover(card);
    tips.cameUp();
    expect(open()).toBeNull();
    wait();
    expect(open()).toBe("Cave-In");
    // With nothing newly entered there is nothing to open.
    tips.clear();
    tips.cameUp();
    wait();
    expect(open()).toBeNull();
  });

  describe("an anchor left with no leave heard", () => {
    /** An element that holds `inner`, as the page's do. */
    const holding = (...inner: readonly unknown[]): HTMLElement => {
      const e = el() as HTMLElement & { contains: (x: unknown) => boolean };
      return Object.assign(e, { closest: () => null, contains: (x: unknown) => x === e || inner.some((i) => i === x || (i as Partial<Node>).contains?.(x as Node) === true) });
    };
    const at = (title: string, e: HTMLElement, by: HTMLElement = e): Hover => ({ ...anchor(title), el: e, anchor: () => by });
    const moveOn = (target: HTMLElement) => tips.moved({ pointerType: "mouse", clientX: ++x, clientY: 10, target });

    // Regression (a lead's look at a hand, 2026-12-23): the picture of a card was drawn anew under the mouse, the mouse went
    // straight off the card, and the browser said no leave; the card's words opened later, as the mouse left another thing.
    it("counts as pointed at no more: its words close, and never open again as the mouse leaves another", () => {
      const table = holding();
      const [card, foe] = [at("Pick", holding()), at("Mole", holding())];
      tips.hover(card);
      moveOn(card.el);
      wait();
      expect(open()).toBe("Pick");
      moveOn(table);
      expect(open()).toBeNull();
      tips.hover(foe);
      moveOn(foe.el);
      wait();
      expect(open()).toBe("Mole");
      tips.unhover(foe.id);
      moveOn(table);
      wait();
      expect(open()).toBeNull();
    });
  });
});

// Regression (ask T7-tip-press, the second game's slice, 2026-12-11): pressing Work with a still mouse left its tooltip
// open through the whole replay, over the foes' statuses and the forecast, and one opened again before the next action.
describe("a tooltip and a press, and a replay", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    tips.quiet(false);
    tips.clear();
  });
  afterEach(() => {
    tips.quiet(false);
    tips.clear();
    vi.useRealTimers();
  });
  const press = () => tips.pressed({ pointerType: "mouse", clientX: x, clientY: 10 });

  // Regression (tried on the page, 2026-12-24): a card of a look at the draw pile (ui/Sort.tsx) dragged by the mouse had its words opened over the panel's line on the way.
  it("opens nothing over a card the mouse has lifted, and again once it is let go and the mouse moves", () => {
    tips.hover(anchor("Ollie"));
    move();
    press();
    move();
    tips.lifted(1);
    for (let n = 0; n < 3; n++) {
      move();
      wait();
      expect(open()).toBeNull();
    }
    press();
    move();
    wait();
    expect(open()).toBe("Ollie");
  });

  it("closes the open tooltip on a press and opens it again only once the mouse moves", () => {
    const work = anchor("Work");
    tips.hover(work);
    move();
    wait();
    expect(open()).toBe("Work");
    press();
    expect(open()).toBeNull();
    wait();
    expect(open()).toBeNull();
    move();
    wait();
    expect(open()).toBe("Work");
  });

  // Regression (a lead's look, 2026-12-23): where the press fell on an underlined word of such a card, it took the word's
  // explanation away and said nothing of the card.
  it("says why a card takes no press where the press falls on a word of it, in place of the word's own explanation", () => {
    const poor = anchor("Costs 2 energy"), word = anchor("Block");
    Object.assign(poor.el, { disabled: true });
    tips.hover(poor);
    tips.hover(word);
    move();
    wait();
    expect(open()).toBe("Block");
    press();
    expect(open()).toBe("Costs 2 energy");
    // A control that stands in it acts for itself.
    tips.unhover(word.id);
    const inside = anchor("Look closer");
    Object.assign(inside.el, { matches: (sel: string) => sel.includes("button") });
    tips.hover(inside);
    press();
    expect(open()).toBeNull();
  });

  it("opens none while a replay plays, however the mouse moves, and the one under it on the move after", () => {
    const work = anchor("Work");
    tips.hover(work);
    move();
    wait();
    expect(open()).toBe("Work");
    tips.quiet(true);
    expect(open()).toBeNull();
    move();
    wait();
    expect(open()).toBeNull();
    tips.show(work.id, { title: "Work", line: "" }, work.el, false);
    expect(open()).toBeNull();
    tips.quiet(false);
    wait();
    expect(open()).toBeNull();
    move();
    wait();
    expect(open()).toBe("Work");
  });
});

// Regression (ask beast T7-tip-orphan, 2026-12-12): a hand card's control was swapped under a still pointer as the hand
// was dealt, no leave came for the element taken away, and its tooltip stayed open over the stage.
describe("a tooltip whose anchor leaves the page", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    tips.clear();
  });
  afterEach(() => {
    tips.clear();
    vi.useRealTimers();
  });

  const gone = (h: Hover) => void ((h.el as { isConnected: boolean }).isConnected = false);

  it("closes on the mouse's next move once the element that took the pointer is gone, with no leave", () => {
    const card = anchor("Play Surprise!");
    tips.hover(card);
    move();
    wait();
    expect(open()).toBe("Play Surprise!");
    gone(card);
    expect(open()).toBe("Play Surprise!");
    move();
    expect(open()).toBeNull();
  });
});
