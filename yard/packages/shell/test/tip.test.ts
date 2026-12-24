// The tooltip's hover (ui/Tip.tsx `tips`): one opens after the hover's wait, an anchor inside another opens its own, and
// leaving the inner one for the outer opens the outer's again. Regression (ask T7-tip-nested, the second game's slice,
// 2026-12-09): a card's tooltip was lost once its rarity corner had been hovered, until the pointer left the card and
// came back; on the stub, a plate's tooltip once its status chip had been. The browser's own order is gfx/input/tip.spec.ts.
// A hover waits on the mouse's move: the browser sends an enter when the page changes under a still mouse (ask
// T7-tip-on-open, 2026-12-10), and that opens nothing; gfx/input/tip-open.spec.ts holds it in the browser.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Hover, TipWords } from "../src/ui/Tip.tsx";
import { TIP_HOVER_MS, moreUnder, tips } from "../src/ui/Tip.tsx";

const el = () => ({ isConnected: true, getAttribute: () => null, matches: () => false }) as unknown as HTMLElement;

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

  // Regression (the kit's look at a train game, 2026-12-23): a hand card came up under the mouse with one of its words there,
  // and the word said nothing while the card's own words, which wait longer, were waited for.
  it("gives the wait under way to the innermost the mouse moves on, where the browser says no enter for it", () => {
    const card = { ...anchor("Pick"), rests: 3 * TIP_HOVER_MS };
    const word = anchor("Block");
    tips.hover(card);
    move();
    tips.movedOn(word);
    move();
    tips.movedOn(word);
    wait();
    expect(open()).toBe("Block");
    tips.unhover(word.id);
    move();
    wait();
    expect(open()).toBeNull();
    vi.advanceTimersByTime(2 * TIP_HOVER_MS);
    expect(open()).toBe("Pick");
  });

  it("opens only the inner's when the pointer enters both at once, and nothing when it leaves both at once", () => {
    const card = anchor("Pick");
    const corner = anchor("Uncommon");
    tips.hover(card);
    tips.hover(corner);
    move();
    wait();
    expect(open()).toBe("Uncommon");
    tips.unhover(corner.id);
    tips.unhover(card.id);
    move();
    wait();
    expect(open()).toBeNull();
  });

  it("moves from one inner anchor to its sibling without the outer's opening between", () => {
    const plate = anchor("You");
    const grit = anchor("Grit");
    const guard = anchor("Guard");
    tips.hover(plate);
    tips.hover(grit);
    move();
    wait();
    tips.unhover(grit.id);
    tips.hover(guard);
    move();
    wait();
    expect(open()).toBe("Guard");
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

  it("opens the outer anchor's again on the move after its inner one leaves, not on the leave alone", () => {
    const card = anchor("Pick");
    const corner = anchor("Uncommon");
    tips.hover(card);
    tips.hover(corner);
    move();
    wait();
    expect(open()).toBe("Uncommon");
    tips.unhover(corner.id);
    wait();
    expect(open()).toBeNull();
    move();
    wait();
    expect(open()).toBe("Pick");
  });

  it("starts no wait on a touch's or a pen's move", () => {
    const plate = anchor("Guard");
    tips.hover(plate);
    tips.moved({ pointerType: "touch", clientX: 500, clientY: 500 });
    tips.moved({ pointerType: "pen", clientX: 501, clientY: 500 });
    wait();
    expect(open()).toBeNull();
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

  // Regression (the kit, 2026-12-22): a click on a card that costs more energy than is left took away the words that say so.
  it("stays open on a press of a control that does nothing now, and opens at once where it had not yet", () => {
    const poor = anchor("Costs 2 energy");
    Object.assign(poor.el, { disabled: true });
    tips.hover(poor);
    move();
    press();
    expect(open(), "the press asked").toBe("Costs 2 energy");
    press();
    expect(open()).toBe("Costs 2 energy");
    tips.unhover(poor.id);
    expect(open()).toBeNull();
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

  it("opens nothing for a press on what says why where it is pressed, and leaves what is open", () => {
    const dear = anchor("Lantern");
    Object.assign(dear.el, { disabled: true, closest: (sel: string) => (sel === "[data-why-not]" ? dear.el : null) });
    tips.hover(dear);
    move();
    press();
    expect(open()).toBeNull();
    move();
    wait();
    expect(open()).toBe("Lantern");
    press();
    expect(open()).toBe("Lantern");
  });

  it("cancels a tooltip still waiting to open when the control is pressed", () => {
    const work = anchor("Work");
    tips.hover(work);
    move();
    press();
    wait();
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

  it("closes when the pointer's element is gone though the tooltip stands by another that stays", () => {
    const plate = el();
    const figure: Hover = { ...anchor("Rat Swarm"), anchor: () => plate };
    tips.hover(figure);
    move();
    wait();
    expect(open()).toBe("Rat Swarm");
    gone(figure);
    move();
    expect(open()).toBeNull();
  });

  it("opens none for an element taken away while its tooltip waited", () => {
    const card = anchor("Duck");
    tips.hover(card);
    move();
    gone(card);
    wait();
    expect(open()).toBeNull();
  });

  it("closes at once, and waits no longer, when its anchor's component unmounts", () => {
    const card = anchor("Hold the Door");
    tips.hover(card);
    move();
    wait();
    expect(open()).toBe("Hold the Door");
    tips.gone(card.id);
    expect(open()).toBeNull();
    const next = anchor("Lean on It");
    tips.hover(next);
    tips.gone(next.id);
    move();
    wait();
    expect(open()).toBeNull();
  });
});

// Regression (2026-12-23, a phone's first act by finger): a long foe's words ended at the window's foot on a whole line.
describe("a held explanation taller than its window", () => {
  it("has more under its foot until it is scrolled to its end, and none where all of it shows", () => {
    const at = (scrollTop: number, scrollHeight = 537) => moreUnder({ scrollHeight, scrollTop, clientHeight: 370 });
    expect([at(0), at(120), at(167), at(166.4), at(0, 370)]).toEqual([true, true, false, false, false]);
  });

  // Regression (2026-12-24, "6 of 8 carriages." held at 844 by 390): the room round a word for a finger stands 5 px past the
  // foot of an explanation whose last line has the word, and the fade lay over that line with nothing under it.
  it("has nothing more under a last line that has a word to press", () => {
    expect(moreUnder({ scrollHeight: 86, scrollTop: 0, clientHeight: 81 })).toBe(false);
  });
});
