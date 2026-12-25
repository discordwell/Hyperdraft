// The explanations' grammar in this client (shared/ui/Tip.tsx `Tips`; the kit's GRAMMAR.md): a right click holds one and
// it stays as the pointer moves; words inside open their own beside it, one sibling at a time and never past three; a
// click inside opens the wiki; a press outside closes the whole chain and presses nothing (off an office paper it goes on), and Escape does; a word on a
// card leaves the right click and the hold to the card; and where each explanation stands.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { EXPLAIN_DEPTH, IN_GRACE_MS, IN_HOVER_MS } from "../../../shell/src/ui/explain.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Held, Press, TipOpts, TipProps, TipWords } from "../../src/shared/ui/Tip.tsx";
import { TIP_LATER_MS, TIP_PRESS_MS, Tips, pageOf, tips as pageTips, useTip } from "../../src/shared/ui/Tip.tsx";
import type { Row } from "../../src/shared/ui/TipLayer.tsx";
import { TipLayer, placeBeside, placeByOffers, placeByRow, placeInRoom, placeTip, placeUnderBars } from "../../src/shared/ui/TipLayer.tsx";
import { cardWords } from "../../src/shared/ui/card/words.ts";
import { noir } from "@yard/content-noir";
import { cardTerms, wordRead } from "../../src/shared/wiki/terms.ts";
import { newOn, printedCard } from "../../src/shared/wiki/pages.ts";
import { assets, s1 } from "../encounter/helpers.ts";

type FakeDoc = EventTarget & { closest: (sel: string) => unknown };

function page() {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null }) as FakeDoc;
  const tips = new Tips({ win, doc });
  const opened: string[] = [];
  tips.setWiki((p) => void opened.push(p));
  return { win, doc, tips, opened };
}

function el(attrs: Readonly<Record<string, string>> = {}): HTMLElement {
  const e = { isConnected: true, parentElement: null, getAttribute: (n: string) => attrs[n] ?? null, hasAttribute: (n: string) => n in attrs, closest: () => null, matches: () => false, querySelectorAll: () => [] };
  return e as unknown as HTMLElement;
}

function held(tips: Tips, title: string, attrs: Readonly<Record<string, string>> = {}): Held {
  const e = el(attrs);
  return { id: tips.id(), words: { title, line: `${title}'s line.` }, el: e, from: e };
}

const titles = (tips: Tips) => tips.chain().map((o) => o.words.title);

function press(doc: FakeDoc, lands: (sel: string) => unknown, pointerType: string, button = 0): Event {
  doc.closest = lands;
  const e = Object.assign(new Event("pointerdown", { cancelable: true }), { pointerType, button });
  doc.dispatchEvent(e);
  return e;
}

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("a word on a card that stands up under the mouse", () => {
  const mouse = (clientX: number, clientY: number) => ({ pointerType: "mouse", clientX, clientY });
  const pointed = () => {
    const { tips } = page();
    const over = (title: string, word: boolean) => {
      const h = held(tips, title);
      return { id: h.id, el: h.el, words: () => h.words, anchor: () => h.el, reduced: false, word };
    };
    return { tips, card: over("Shot of Rye", false), word: over("Drink", true), next: over("Energy", true) };
  };

  // Regression: a hand's card stood up as it was pointed at and took the word away from under the mouse, whose tip never came.
  it("says what it is at the first try, though the card took it away from under the mouse", () => {
    const { tips, card, word, next } = pointed();
    tips.hover(card);
    tips.hover(word);
    tips.moved({ pointerType: "mouse", clientX: 50, clientY: 50 });
    tips.unhover(word.id, mouse(50, 50));
    tips.hover(next);
    tips.moved(mouse(52, 51));
    vi.advanceTimersByTime(TIP_LATER_MS);
    expect(titles(tips)).toEqual(["Drink"]);
    tips.moved(mouse(80, 50));
    expect(titles(tips)).toEqual([]);
    vi.advanceTimersByTime(TIP_LATER_MS);
    expect(titles(tips)).toEqual(["Energy"]);
  });

  it("is left as any other when the mouse moves on", () => {
    const { tips, card, word } = pointed();
    tips.hover(card);
    tips.hover(word);
    tips.moved({ pointerType: "mouse", clientX: 50, clientY: 50 });
    tips.unhover(word.id, mouse(50, 70));
    vi.advanceTimersByTime(TIP_LATER_MS);
    expect(titles(tips)).toEqual([]);
  });
});

describe("a held explanation", () => {
  it("stays as the pointer moves: a hover or a focus elsewhere opens nothing in its place", () => {
    const { tips } = page();
    const sal = held(tips, "Big Sal");
    tips.hold(sal, "mouse");
    const other = el();
    tips.unhover(sal.id);
    tips.hover({ id: tips.id(), el: other, words: () => ({ title: "Gold", line: "" }), anchor: () => other, reduced: true });
    tips.moved({ pointerType: "mouse", clientX: 5, clientY: 5 });
    vi.advanceTimersByTime(1000);
    tips.show(tips.id(), { title: "Deck", line: "" }, other, false);
    expect(titles(tips)).toEqual(["Big Sal"]);
    expect(tips.get()?.pinned).toBe(true);
  });

  // Regression (a look at the title by keyboard, 2026-12-24): HARD's four lines stood beside the question HARD had turned into.
  it("goes, unless it is held, once its anchor has nothing more to say", () => {
    const { tips } = page();
    const hard = held(tips, "Hard");
    const asks = { title: "Hard", line: "", only: null };
    tips.show(hard.id, { title: "Hard", line: "" }, hard.el, false, undefined, "keys");
    tips.show(hard.id, asks, hard.el, false);
    expect(titles(tips)).toEqual([]);
    tips.hold(hard, "keys");
    tips.show(hard.id, asks, hard.el, true);
    expect(titles(tips)).toEqual(["Hard"]);
  });

  it("opens a word's own beside it, which a sibling's replaces, kept while the pointer crosses to it", () => {
    const { tips } = page();
    tips.hold(held(tips, "Big Sal"), "mouse");
    const grit = held(tips, "Grit", { "data-term": "grit" });
    tips.overWord(1, grit);
    vi.advanceTimersByTime(IN_HOVER_MS + 10);
    expect(titles(tips)).toEqual(["Big Sal", "Grit"]);
    tips.outWord(1, grit.id);
    vi.advanceTimersByTime(IN_GRACE_MS / 2);
    tips.at(2);
    vi.advanceTimersByTime(IN_GRACE_MS * 2);
    expect(titles(tips)).toEqual(["Big Sal", "Grit"]);
    tips.overWord(1, held(tips, "Block"));
    vi.advanceTimersByTime(IN_HOVER_MS + 10);
    expect(titles(tips)).toEqual(["Big Sal", "Block"]);
    // Off them all, those inside close and the held one stays.
    tips.at(1);
    vi.advanceTimersByTime(IN_GRACE_MS + 10);
    expect(titles(tips)).toEqual(["Big Sal"]);
  });

  it("goes three deep and no further, and a phone's back closes the deepest", () => {
    const { tips } = page();
    expect(EXPLAIN_DEPTH).toBe(3);
    tips.hold(held(tips, "Big Sal"), "touch");
    tips.goIn(2, held(tips, "Grit"), "touch");
    tips.goIn(3, held(tips, "Attack"), "touch");
    tips.goIn(4, held(tips, "Block"), "touch");
    expect(titles(tips)).toEqual(["Big Sal", "Grit", "Attack"]);
    tips.back();
    expect(titles(tips)).toEqual(["Big Sal", "Grit"]);
  });

  it("opens the wiki at a page and closes, and stays for a thing with none", () => {
    const { tips, opened } = page();
    tips.hold(held(tips, "Ida's paper"), "mouse");
    tips.wiki(pageOf({ title: "Ida's paper", line: "" }));
    expect(titles(tips)).toEqual(["Ida's paper"]);
    tips.wiki(pageOf({ title: "Exposed 2", line: "" }));
    expect(opened).toEqual(["t:exposed"]);
    expect(tips.chain()).toHaveLength(0);
  });

  it("closes on a press outside, which presses nothing, and keeps one inside", () => {
    const { tips, doc } = page();
    tips.hold(held(tips, "Big Sal"), "mouse");
    tips.goIn(2, held(tips, "Grit"), "mouse");
    expect(press(doc, (sel) => (sel === "[data-explain]" ? {} : null), "mouse").defaultPrevented).toBe(false);
    expect(tips.chain()).toHaveLength(2);
    expect(press(doc, () => null, "mouse").defaultPrevented).toBe(true);
    expect(tips.chain()).toHaveLength(0);
    // A right press goes on, to hold what it lands on.
    tips.hold(held(tips, "Big Sal"), "mouse");
    expect(press(doc, () => null, "mouse", 2).defaultPrevented).toBe(false);
    expect(tips.chain()).toHaveLength(0);
  });

  // Regression (a stranger, 2026-12-24): with a sign's words held, the card he pressed next must not cost him a press.
  it("lets a mouse's press go on to a card of the hand, which it lifts; on another sign it only closes them, and a finger's tap goes on to it", () => {
    for (const [next, by, goesOn] of [["[data-hand-uid]", "mouse", true], ["[data-tip]", "mouse", false], ["[data-tip]", "touch", true]] as const) {
      const { tips, doc } = page();
      const other = el();
      tips.hold(held(tips, "Hunch"), "mouse");
      expect(press(doc, (sel) => (sel === next ? other : null), by).defaultPrevented, `${by} on ${next}`).toBe(!goesOn);
      expect(tips.chain()).toHaveLength(0);
    }
  });

  // A stranger's play: with Ida's paper held open on the desk, the first press on the case file only put the paper away.
  it("closes a paper of the office on a press outside, which goes on to what it lands on; on the paper itself it only closes", () => {
    for (const by of ["mouse", "touch"]) {
      const { tips, doc } = page();
      const lies = el({ "data-tip": "Ida's paper" });
      const paper: Held = { id: tips.id(), words: { title: "Ida's paper", line: "", through: true }, el: lies, from: lies };
      tips.hold(paper, by === "mouse" ? "mouse" : "touch");
      expect(press(doc, () => null, by).defaultPrevented, by).toBe(false);
      expect(tips.chain()).toHaveLength(0);
      tips.hold(paper, by === "mouse" ? "mouse" : "touch");
      expect(press(doc, (sel) => (sel === "[data-tip]" ? lies : null), by).defaultPrevented, by).toBe(true);
      expect(tips.chain()).toHaveLength(0);
    }
  });

  it("closes on Escape, which goes no further", () => {
    const { tips, win } = page();
    tips.hold(held(tips, "Big Sal"), "keys");
    const after = vi.fn();
    win.addEventListener("keydown", after);
    win.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: "Escape" }));
    expect(tips.chain()).toHaveLength(0);
    expect(after).not.toHaveBeenCalled();
  });

  // Rule 4 by finger: a second tap on the word already open goes to its page.
  it("takes a finger's second tap on the open word to its page", () => {
    const { tips, doc, opened } = page();
    const word = el({ "data-term": "exposed", "data-tip": "Exposed" });
    tips.show(tips.id(), { title: "Exposed", line: "" }, word, true, word);
    expect(press(doc, (sel) => (sel === "[data-tip]" ? word : null), "touch").defaultPrevented).toBe(true);
    expect(opened).toEqual(["t:exposed"]);
  });
});

describe("a word on a card", () => {
  const presses = (tips: Tips, cardActs: boolean) => {
    const press = (title: string, more: Partial<Press>): Press => {
      const e = el();
      const words: TipWords = { title, line: "" };
      return { id: tips.id(), el: e, from: e, words: () => words, acts: false, took: () => undefined, ...more };
    };
    const ev = {};
    const at = { pointerId: 7, clientX: 10, clientY: 10 };
    tips.touchDown(press("Block", { taps: true }), at, ev);
    tips.touchDown(press("Duck", { acts: cardActs }), at, ev);
    return at;
  };

  it("takes the tap where the card has none, and leaves the hold to the card", () => {
    const { tips } = page();
    tips.touchUp(presses(tips, false));
    expect(titles(tips)).toEqual(["Block"]);
    tips.clear();
    presses(tips, false);
    vi.advanceTimersByTime(TIP_PRESS_MS + 10);
    expect(titles(tips)).toEqual(["Duck"]);
  });
});

describe("a card's held explanation", () => {
  // The owner, 2026-12-19: "right clicking on a card selection should show upgrades".
  it("draws its upgrade with what changes marked, what its words mean and its way to the wiki", async () => {
    await assets();
    const { store } = s1();
    const face = printedCard("duck")!;
    const draw = (on: boolean) => {
      pageTips.show(pageTips.id(), cardWords(face), el(), on);
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(TipLayer, { height: 900 })));
      pageTips.clear();
      return html;
    };
    const html = draw(true);
    expect(html).toContain("data-upgrades=\"\"");
    expect(html).toMatch(/data-upgrade="1"[^>]*aria-label="Duck\+, upgraded"/);
    expect(html).toContain("data-definitions");
    expect(draw(false)).not.toContain("data-upgrades");
  });

  // A tester, 2026-12-22, signed Royce's paper and only then found out what had gone into his deck.
  it("a card that leaves another in your deck shows that card, pointed at and held", async () => {
    await assets();
    const { store } = s1();
    for (const on of [false, true]) {
      pageTips.show(pageTips.id(), cardWords(printedCard("sign_it")!), el(), on);
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(TipLayer, { height: 900 })));
      pageTips.clear();
      expect(html).toMatch(/data-leaves-card="signed_statement".*Signed Statement/);
    }
  });
});

describe("an offered card's explanation", () => {
  // Regression (a reviewer's film, 2026-12-23): it said the card's whole face again, over the next card.
  it("says only what is new to his deck, nothing where nothing is, and all of it once it is held", async () => {
    await assets();
    const { store } = s1();
    const deck = [printedCard("jab")!];
    const card = printedCard("duck")!;
    const learnt = newOn(card, deck, []);
    expect(newOn(card, [...deck, card], [])).toBeNull();
    const draw = (only: readonly string[] | null, on: boolean) => {
      pageTips.show(pageTips.id(), { ...cardWords(card), only }, el(), on);
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(TipLayer, { height: 900 })));
      pageTips.clear();
      return html;
    };
    expect(draw(null, false)).not.toContain("data-definitions");
    expect(draw(learnt, false)).not.toContain(`>${card.name}<`);
    expect(draw(null, true)).toContain("data-definitions");
  });
});

describe("a word met while choosing", () => {
  // Regression (a stranger, 2026-12-24): three offers in a row said "Paired:", and none said what that is: he had taken the first of them.
  it("is explained on every card that says it until its meaning has stood before him, though his deck says it already", () => {
    const paired = Object.keys(noir.content.cards).map((id) => printedCard(id)!).find((c) => c.text.includes("Paired:"))!;
    expect(newOn(paired, [], [])).toContain("paired");
    expect(newOn(paired, [paired], [])).toContain("paired");
    expect(newOn(paired, [paired], cardTerms(paired).map((t) => wordRead(t.id)))).toBeNull();
  });
});

describe("a card in a row of many", () => {
  // Regression (2026-12-24): a hard case's five offers are a row that says nothing as the mouse passes over it, and two of them said "Paired:".
  it("says a word that is new to him as the mouse rests on it, and nothing else", () => {
    const tips = new Tips();
    const ware = { ...el(), matches: () => true, closest: (q: string) => (q === "[data-card-list]" ? {} : null) } as unknown as HTMLElement;
    const rest = (words: Partial<TipWords>) => {
      tips.hover({ id: tips.id(), el: ware, words: () => ({ title: "Take Pick the Lock", line: "", ...words }), anchor: () => ware, reduced: true });
      tips.moved({ pointerType: "mouse", clientX: 50, clientY: 50 });
      const said = titles(tips);
      tips.clear();
      return said;
    };
    expect(rest({ only: ["paired"] })).toEqual(["Take Pick the Lock"]);
    expect([rest({ only: [] }), rest({ only: null }), rest({})]).toEqual([[], [], []]);
  });
});

describe("a mouse's click on a sign", () => {
  /** The sign's click, as the page sends it: down on it, then the click. What it opened, and what it holds after. */
  const click = (words: TipWords, opts: TipOpts = {}) => {
    const g = globalThis as { Element?: unknown };
    const was = g.Element;
    class El {}
    g.Element = El;
    const opened: string[] = [];
    pageTips.setWiki((p) => void opened.push(p));
    try {
      let tip: TipProps | null = null;
      const Sign = () => ((tip = useTip(words, opts)), null);
      renderToStaticMarkup(createElement(Sign));
      const at = Object.assign(new El(), { ...el(), closest: (sel: string): unknown => (sel === "[data-tip]" ? at : null), contains: () => true }) as unknown as HTMLElement;
      const e = { currentTarget: at, target: at, pointerType: "mouse", button: 0, detail: 1, clientX: 5, clientY: 5, pointerId: 1, timeStamp: 0, preventDefault: () => undefined, stopPropagation: () => undefined, nativeEvent: {} };
      tip!.onPointerDown(e as never);
      tip!.onClickCapture(e as never);
      return { opened, holds: pageTips.chain().filter((o) => o.pinned).map((o) => o.words.title) };
    } finally {
      pageTips.clear();
      g.Element = was;
    }
  };

  // The owner, 2026-12-19: "hovering over something should bring up a tooltip and clicking should bring up the wiki."
  // Regression (2026-12-24): a wish about one sign, the wild under the slots, made the wiki the second press on every sign.
  it("opens its page of the wiki; only one that asks for it, and one with no page, holds its words", () => {
    const hunch = { title: "+1 wild", line: "Four different symbols give you 1 wild.", page: "t:hunch" };
    expect(click(hunch)).toEqual({ opened: ["t:hunch"], holds: [] });
    expect(click(hunch, { word: true })).toEqual({ opened: ["t:hunch"], holds: [] });
    expect(click(hunch, { clickHolds: true })).toEqual({ opened: [], holds: ["+1 wild"] });
    expect(click({ ...hunch, page: null })).toEqual({ opened: [], holds: ["+1 wild"] });
  });
});

describe("what a press on the thing does", () => {
  // Regression (2026-12-22): an enemy held by a right click said "Press for its moves and its wiki page.", though the
  // press had been made and the page's own button stood under the words.
  it("is said as the pointer rests on it, and no more once it is held", async () => {
    await assets();
    const { store } = s1();
    const draw = (on: boolean) => {
      pageTips.show(pageTips.id(), { title: "Mugger", line: "HP 32 of 32.", press: "Press for its moves and its wiki page.", page: "e:mugger" }, el(), on);
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(TipLayer, { height: 900 })));
      pageTips.clear();
      return html.replace(/<[^>]+>/g, "");
    };
    expect(draw(false)).toContain("HP 32 of 32. Press for its moves and its wiki page.");
    expect(draw(true)).toContain("HP 32 of 32.");
    expect(draw(true)).not.toContain("Press for");
  });
});

describe("where an explanation stands", () => {
  const room = { w: 1000, h: 600 };
  it("is above its anchor, below where the top has no room, beside a card, and never past an edge", () => {
    expect(placeTip({ x: 400, y: 300, w: 100, h: 40 }, { w: 200, h: 100 }, room)).toEqual({ x: 350, y: 192 });
    expect(placeTip({ x: 400, y: 20, w: 100, h: 40 }, { w: 200, h: 100 }, room)).toEqual({ x: 350, y: 68 });
    expect(placeTip({ x: 400, y: 380, w: 150, h: 212 }, { w: 300, h: 200 }, room, { beside: true })).toEqual({ x: 558, y: 380 });
    expect(placeTip({ x: 840, y: 380, w: 150, h: 212 }, { w: 300, h: 200 }, room, { beside: true })).toEqual({ x: 532, y: 380 });
    expect(placeTip({ x: 0, y: 300, w: 40, h: 40 }, { w: 300, h: 100 }, room).x).toBe(8);
    // Under a step a raised card lies in the place he points at: the words stand beside it. Clear of it they stand as ever.
    const step = { x: 130, y: 20, w: 160, h: 70 };
    expect(placeTip(step, { w: 300, h: 200 }, room, { lies: { x: 160, y: 120, w: 100, h: 110 } })).toEqual({ x: 298, y: 20 });
    expect(placeTip(step, { w: 300, h: 200 }, room, { lies: { x: 700, y: 400, w: 100, h: 110 } })).toEqual(placeTip(step, { w: 300, h: 200 }, room));
  });

  it("stands a hand card's words beside the row at the nearer end, never on another card, and over the card in a full hand", () => {
    const wide = { w: 1440, h: 900 };
    const cards = (n: number, step: number) => Array.from({ length: n }, (_, i) => ({ x: 400 + i * step, y: 680, w: 150, h: 212 }));
    const sized = (w: number) => ({ w: Math.min(w, 280), h: 180 });
    const row = { cards: cards(4, 168), from: 160, to: 1400, foes: [] };
    const at = (i: number, r: Row = row) => placeByRow({ ...r.cards[i]!, y: 640, h: 250 }, r, sized, wide);
    expect(at(0).x + 224).toBe(392);
    expect(at(3)).toEqual({ x: 1062, y: 680 });
    const full = { cards: cards(8, 110), from: 160, to: 1400, foes: [] };
    expect(at(2, full).y).toBe(640 - 8 - 180);
    // And clear of whom the card is played at: before the first of them.
    const faced = { ...full, foes: [{ x: 1200, y: 100, w: 120, h: 400 }, { x: 900, y: 200, w: 120, h: 420 }] };
    expect(at(2, faced)).toEqual(at(2, full));
    expect(at(7, faced)).toEqual({ x: 900 - 8 - 280, y: 640 - 8 - 180 });
  });

  // Regression (a reviewer's film, 2026-12-23): both lay on what is compared, the next offer and a man's bar.
  it("stands an offer's words under it or at the row's nearer end, never on another offer", () => {
    const wide = { w: 1728, h: 934 };
    for (const n of [1, 2, 3, 5]) {
      for (const h of [500, 760]) {
        const offers = Array.from({ length: n }, (_, i) => ({ x: 864 - (n * 200 - 20) / 2 + i * 200, y: 100, w: 180, h }));
        for (const one of offers) {
          const others = offers.filter((o) => o !== one);
          let size = { w: 0, h: 0 };
          const p = placeByOffers(one, others, (w) => (size = { w: Math.min(w, 280), h: 160 }), wide);
          const on = [one, ...others].filter((o) => p.x < o.x + o.w && o.x < p.x + size.w && p.y < o.y + o.h && o.y < p.y + size.h);
          expect(on, `${n} offers ${h} high, at ${one.x}`).toEqual([]);
          expect(p.x >= 8 && p.x + size.w <= wide.w - 8 && p.y >= 8 && p.y + size.h <= wide.h - 8).toBe(true);
        }
      }
    }
  });

  it("stands END TURN's words clear of everybody's bar, set wider where they reach up to one", () => {
    const desk = { room: { w: 1728, h: 934 }, button: { x: 1500, y: 800, w: 200, h: 90 }, bars: [{ x: 1300, y: 560, w: 260, h: 60 }] };
    const phone = { room: { w: 844, h: 390 }, button: { x: 710, y: 335, w: 128, h: 50 }, bars: [{ x: 75, y: 272, w: 350, h: 24 }, { x: 465, y: 272, w: 245, h: 24 }] };
    for (const { room, button, bars } of [desk, phone]) {
      for (const area of [30_000, 60_000, 90_000]) {
        let size = { w: 0, h: 0 };
        const p = placeUnderBars(button, bars, (w) => (size = { w, h: Math.ceil(area / w) }), room);
        expect([button, ...bars].some((o) => p.x < o.x + o.w && o.x < p.x + size.w && p.y < o.y + o.h && o.y < p.y + size.h), `${area} at ${room.w}`).toBe(false);
        expect(p.x >= 8 && p.x + size.w <= room.w - 8 && p.y >= 8, `${area} at ${room.w}`).toBe(true);
      }
    }
  });

  it("stands a list card's word in the large card's place beside the list, under that card or over it", () => {
    const beside = { x: 700, y: 60, w: 300, h: 540 };
    expect(placeInRoom(beside, { x: 720, y: 150, w: 260, h: 340 }, { w: 280, h: 90 }, room)).toEqual({ x: 710, y: 498 });
    expect(placeInRoom(beside, { x: 720, y: 220, w: 260, h: 340 }, { w: 280, h: 90 }, room)).toEqual({ x: 710, y: 122 });
  });

  it("opened from a word, covers neither the word nor the one before it", () => {
    const prev = { x: 300, y: 200, w: 260, h: 120 };
    const word = { x: 320, y: 230, w: 60, h: 16 };
    const p = placeBeside(prev, word, { w: 240, h: 90 }, room, [prev]);
    expect(p.x).toBeGreaterThanOrEqual(prev.x + prev.w);
    // Against the right edge it goes to the left.
    const right = { ...prev, x: 720 };
    expect(placeBeside(right, { ...word, x: 740 }, { w: 240, h: 90 }, room, [right]).x + 240).toBeLessThanOrEqual(right.x);
  });
});
