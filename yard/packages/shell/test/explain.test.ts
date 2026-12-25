// The explanation grammar's chain (ui/Tip.tsx `Tips`; the kit's GRAMMAR.md, its seven rules): a right click holds an
// explanation and it stays as the pointer moves; words inside a held one open their own beside it, after a wait, one
// sibling at a time, kept while the pointer crosses, and never past three; a click inside opens the wiki where the
// build holds the page, and does nothing where it does not; a press outside closes the whole chain and presses nothing;
// Escape closes it; a finger's second tap on an open word goes to its page; a word inside a thing that acts leaves the
// click to the thing (rule 6, LN503); and a held card's explanation draws its upgrades as faces (rule 7). The browser's
// own order is gfx/input/explain.spec.ts and explain.touch.spec.ts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import type { CardFace } from "../src/game.ts";
import type { Held, TipWords } from "../src/ui/Tip.tsx";
import { BoxContext } from "../src/app/box.ts";
import { setInputKind } from "../src/app/input.ts";
import { boxOf } from "../src/layout/screens.ts";
import { ACTING, TAKES_CLICKS, TipLayer, Tips, clickGoesToPage, pageOfOpen, tips as pageTips } from "../src/ui/Tip.tsx";
import { GFX_ACTING, GFX_HOLD_KEY } from "../gfx/explain.ts";
import { wordTapped } from "../src/ui/Words.tsx";
import { EXPLAIN_DEPTH, HOLD_KEY, IN_GRACE_MS, IN_HOVER_MS, isHoldKey } from "../src/ui/explain.ts";
import { forgetPages, setPagesFile, setThingPages } from "../src/wiki/pages.ts";
import { setCardFace } from "../src/ui/card/faces.ts";
import { CardPage } from "../src/ui/card/page.tsx";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const PHONE = (() => {
  const r = boxOf({ w: 844, h: 390 }, ["desk", "phone"]);
  if (!r.ok) throw new Error("no box for a phone");
  return r.box;
})();

type FakeDoc = EventTarget & { closest: (sel: string) => unknown };

function page() {
  const win = new EventTarget();
  const doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null }) as FakeDoc;
  const tips = new Tips({ win, doc });
  const opened: string[] = [];
  tips.setWiki((p) => void opened.push(p));
  return { win, doc, tips, opened };
}

/** An element as the chain reads one: on the page, with the attributes given. */
function el(attrs: Readonly<Record<string, string>> = {}): HTMLElement {
  const e = {
    isConnected: true,
    parentElement: null,
    getAttribute: (n: string) => attrs[n] ?? null,
    hasAttribute: (n: string) => n in attrs,
    closest: () => null,
    matches: () => false,
    querySelectorAll: () => [],
  };
  return e as unknown as HTMLElement;
}

function held(tips: Tips, title: string, attrs: Readonly<Record<string, string>> = {}, page: string | null = null): Held {
  const e = el(attrs);
  const words: TipWords = { title, line: `${title}'s line.` };
  return { id: tips.id(), words, el: e, from: e, page };
}

const titles = (tips: Tips) => tips.chain().map((o) => o.words.title);

/** The wiki file's pages: a term's and a card's, and no trophy's. */
function pages(): void {
  setPagesFile({
    v: 1,
    game: "t",
    title: "T",
    build: "",
    pages: [
      { id: "t:steady", kind: "term", title: "Steady", text: "", links: [] },
      { id: "t:block", kind: "term", title: "Block", text: "", links: [] },
      { id: "c:strike", kind: "card", title: "Strike", text: "", links: [] },
    ],
  });
}

/** A press on the document, as the held chain hears one before the page. */
function press(doc: FakeDoc, lands: (sel: string) => unknown, pointerType: string, button = 0): Event {
  doc.closest = lands;
  const e = Object.assign(new Event("pointerdown", { cancelable: true }), { pointerType, button });
  doc.dispatchEvent(e);
  return e;
}

describe("a held explanation (rules 2 and 3)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("stays as the pointer moves in and out: a hover elsewhere opens nothing in its place", () => {
    const { tips } = page();
    const bell = held(tips, "Bench Bell");
    tips.hold(bell, "mouse");
    expect(tips.get()?.pinned).toBe(true);
    // The mouse leaves it for another anchor and rests there: the held one stays, and nothing opens over it.
    const other = el();
    tips.unhover(bell.id);
    tips.hover({ id: tips.id(), el: other, words: () => ({ title: "Gold", line: "" }), anchor: () => other, reduced: true });
    tips.moved({ pointerType: "mouse", clientX: 5, clientY: 5 });
    vi.advanceTimersByTime(1000);
    expect(titles(tips)).toEqual(["Bench Bell"]);
    // A focus elsewhere opens nothing in its place either.
    tips.show(tips.id(), { title: "Deck", line: "" }, other, false);
    expect(titles(tips)).toEqual(["Bench Bell"]);
  });

  // Regression (the kit, 2026-12-22): the wheel over a deck closed the card held there.
  it("stays as the page under it scrolls, laid out again; one only shown closes", () => {
    const { tips } = page();
    const card = held(tips, "Strike");
    const word = held(tips, "Steady");
    tips.hold(card, "mouse");
    tips.goIn(2, word, "mouse");
    const was = tips.chain();
    tips.scrolled((x) => x === card.el);
    expect(titles(tips)).toEqual(["Strike", "Steady"]);
    expect(tips.chain()).not.toBe(was);
    tips.clear();
    tips.show(card.id, card.words, card.el, false, card.from);
    tips.scrolled((x) => x !== card.el);
    expect(titles(tips)).toEqual(["Strike"]);
    tips.scrolled((x) => x === card.el);
    expect(titles(tips)).toEqual([]);
  });

  it("opens a word's own beside it after the wait, which a sibling word replaces, kept while the pointer crosses to it", () => {
    const { tips } = page();
    tips.hold(held(tips, "Bench Bell"), "mouse");
    const steady = held(tips, "Steady", { "data-term": "steady" });
    tips.overBox(1);
    tips.overWord(1, steady);
    vi.advanceTimersByTime(IN_HOVER_MS - 10);
    expect(titles(tips)).toEqual(["Bench Bell"]);
    vi.advanceTimersByTime(20);
    expect(titles(tips)).toEqual(["Bench Bell", "Steady"]);
    // Off the word, across the gap, onto the one it opened: within the grace, it stays.
    tips.outWord(1, steady.id);
    tips.outBox();
    vi.advanceTimersByTime(IN_GRACE_MS / 2);
    tips.overBox(2);
    vi.advanceTimersByTime(IN_GRACE_MS * 2);
    expect(titles(tips)).toEqual(["Bench Bell", "Steady"]);
    // Back on the first, a sibling word: its own takes the place of Steady's.
    tips.outBox();
    tips.overBox(1);
    tips.overWord(1, held(tips, "Draw", { "data-term": "draw" }));
    vi.advanceTimersByTime(IN_HOVER_MS + 10);
    expect(titles(tips)).toEqual(["Bench Bell", "Draw"]);
    // The pointer leaves them all for the page: past the grace those inside close, and the held one stays.
    tips.outBox();
    vi.advanceTimersByTime(IN_GRACE_MS + 10);
    expect(titles(tips)).toEqual(["Bench Bell"]);
    expect(tips.get()?.pinned).toBe(true);
  });

  it("goes three deep and no further: a word on the third opens nothing", () => {
    const { tips } = page();
    expect(EXPLAIN_DEPTH).toBe(3);
    tips.hold(held(tips, "Bench Bell"), "mouse");
    tips.overWord(1, held(tips, "Steady"));
    vi.advanceTimersByTime(IN_HOVER_MS + 10);
    tips.overBox(2);
    tips.overWord(2, held(tips, "Block"));
    vi.advanceTimersByTime(IN_HOVER_MS + 10);
    tips.overBox(3);
    expect(titles(tips)).toEqual(["Bench Bell", "Steady", "Block"]);
    tips.overWord(3, held(tips, "Steady"));
    vi.advanceTimersByTime(IN_HOVER_MS * 5);
    expect(titles(tips)).toEqual(["Bench Bell", "Steady", "Block"]);
    tips.goIn(4, held(tips, "Steady"), "touch");
    expect(tips.chain()).toHaveLength(3);
  });

  it("opens nothing inside an explanation only shown, not held", () => {
    const { tips } = page();
    const e = el();
    tips.show(tips.id(), { title: "Bench Bell", line: "" }, e, false);
    tips.goIn(2, held(tips, "Steady"), "touch");
    tips.overWord(1, held(tips, "Steady"));
    vi.advanceTimersByTime(IN_HOVER_MS + 10);
    expect(titles(tips)).toEqual(["Bench Bell"]);
  });

  it("a phone's back closes the deepest", () => {
    const { tips } = page();
    tips.hold(held(tips, "Bench Bell"), "touch");
    tips.goIn(2, held(tips, "Steady"), "touch");
    tips.goIn(3, held(tips, "Block"), "touch");
    tips.back();
    expect(titles(tips)).toEqual(["Bench Bell", "Steady"]);
  });
});

describe("the wiki from a held explanation (rule 4)", () => {
  afterEach(() => forgetPages());

  it("opens the page the build holds, and the whole chain closes", () => {
    const { tips, opened } = page();
    pages();
    tips.hold(held(tips, "Bench Bell"), "mouse");
    tips.goIn(2, held(tips, "Steady", { "data-term": "steady" }), "mouse");
    expect(tips.wiki("t:steady")).toBe(true);
    expect(opened).toEqual(["t:steady"]);
    expect(tips.chain()).toHaveLength(0);
  });

  it("does nothing for a thing with no page: its explanation stays", () => {
    const { tips, opened } = page();
    pages();
    const bell = held(tips, "Bench Bell", { "data-thing": "r:bench_bell" });
    tips.hold(bell, "mouse");
    expect(pageOfOpen(tips.get()!)).toBe("r:bench_bell");
    expect(tips.wiki(pageOfOpen(tips.get()!))).toBe(false);
    expect(opened).toEqual([]);
    expect(titles(tips)).toEqual(["Bench Bell"]);
  });

  it("reads what an explanation explains: the page it was held with, the thing's, the word's, the card's", () => {
    pages();
    const { tips } = page();
    expect(pageOfOpen(held(tips, "Cracks 2", {}, "t:block"))).toBe("t:block");
    expect(pageOfOpen(held(tips, "Steady", { "data-term": "steady" }))).toBe("t:steady");
    expect(pageOfOpen(held(tips, "Cracks 2", { "data-term-of": "block" }))).toBe("t:block");
    const card = el();
    setCardFace(card, { uid: 1, title: "Strike", text: "Deal 6.", kind: "attack", rarity: "common", art: null, glyph: null, cost: 1, upgraded: false });
    expect(pageOfOpen({ el: card, from: card, words: { title: "Strike", line: "" } })).toBe("c:strike");
  });

  // A tooltip the shell draws from the game's words alone (a bar item, a stop, an intent) names no page: the game says it.
  it("asks the game last for a title that is no term whole, and never over a page, a term or a card the anchor names", () => {
    pages();
    const { tips } = page();
    setThingPages((title) => (title.startsWith("Money") ? "t:block" : null));
    expect(pageOfOpen(held(tips, "Money: 30"))).toBe("t:block");
    expect(pageOfOpen(held(tips, "Day 3 of 9"))).toBe(null);
    expect(pageOfOpen(held(tips, "Money: 30", { "data-thing": "r:bench_bell" }))).toBe("r:bench_bell");
    expect(pageOfOpen(held(tips, "Money: 30", { "data-term": "steady" }))).toBe("t:steady");
    forgetPages();
    expect(pageOfOpen(held(tips, "Money: 30"))).toBe(null);
  });

  // Rule 4 by finger: a second tap on the word already open goes to its page.
  it("takes a finger's second tap on the open word to its page", () => {
    const { tips, doc, opened } = page();
    pages();
    const word = el({ "data-term": "steady", "data-tip": "Steady" });
    tips.show(tips.id(), { title: "Steady", line: "" }, word, true, word);
    const e = press(doc, (sel) => (sel === "[data-tip]" ? word : null), "touch");
    expect(e.defaultPrevented).toBe(true);
    expect(opened).toEqual(["t:steady"]);
  });
});

describe("a finger's tap on the words of an explanation", () => {
  /** A word 40 by 16 at each of `at`, one for each line it stands on, with a finger's 14 px over and under it. */
  const word = (...at: readonly (readonly [x: number, y: number])[]) => ({ getClientRects: () => at.map(([left, y]) => ({ left, right: left + 40, top: y - 14, bottom: y + 16 + 14 })) });

  // Regression (2026-12-23): the lower word lies on top, and a tap on "ore" opened "farthest foe" from the line below.
  it("is for the word on whose line it lands, where the one a line below reaches over it", () => {
    const ore = word([100, 40]), foe = word([90, 60]);
    expect(wordTapped([foe, ore], 110, 48)).toBe(ore);
    expect(wordTapped([foe, ore], 110, 68)).toBe(foe);
    expect(wordTapped([foe, ore], 92, 48)).toBe(foe);
  });

  it("finds a word that goes on in the next line on either, and none where there is none", () => {
    const next = word([200, 40], [0, 60]), ore = word([10, 40]);
    expect([wordTapped([next, ore], 220, 48), wordTapped([next, ore], 20, 66), wordTapped([next, ore], 20, 46)]).toEqual([next, next, ore]);
    expect(wordTapped([next, ore], 120, 48)).toBeNull();
  });
});

describe("a finger's hold that opens an explanation", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  // Regression (the kit's shell-things build, 2026-12-20): a held card's explanation, its upgrades with it, stood over the
  // finger at 800 by 360, and the hold's release clicked its Wiki control.
  it("clicks nothing on its release, wherever the click lands", () => {
    const { win, tips } = page();
    const e = el();
    win.dispatchEvent(Object.assign(new Event("pointerdown"), { pointerType: "touch", pointerId: 7, clientX: 10, clientY: 10 }));
    tips.touchDown({ id: tips.id(), el: e, from: e, words: () => ({ title: "Strike", line: "" }), acts: true, took: () => undefined }, { pointerId: 7, clientX: 10, clientY: 10 });
    vi.advanceTimersByTime(500);
    expect(titles(tips)).toEqual(["Strike"]);
    win.dispatchEvent(Object.assign(new Event("pointerup"), { pointerType: "touch", pointerId: 7, clientX: 10, clientY: 10 }));
    const click = new Event("click", { cancelable: true });
    win.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    // The next tap's click is its own.
    win.dispatchEvent(Object.assign(new Event("pointerdown"), { pointerType: "touch", pointerId: 8, clientX: 10, clientY: 10 }));
    win.dispatchEvent(Object.assign(new Event("pointerup"), { pointerType: "touch", pointerId: 8, clientX: 10, clientY: 10 }));
    const next = new Event("click", { cancelable: true });
    win.dispatchEvent(next);
    expect(next.defaultPrevented).toBe(false);
  });
});

describe("closing the chain (rule 5)", () => {
  it("closes on a click outside, and that click presses nothing", () => {
    const { tips, doc } = page();
    tips.hold(held(tips, "Bench Bell"), "mouse");
    tips.goIn(2, held(tips, "Steady"), "mouse");
    const e = press(doc, () => null, "mouse");
    expect(e.defaultPrevented).toBe(true);
    expect(tips.chain()).toHaveLength(0);
  });

  it("closes on a click on another thing, and does not act on it or open its words", () => {
    const { tips, doc } = page();
    tips.hold(held(tips, "Bench Bell"), "mouse");
    const chip = el({ "data-tip": "Weak" });
    const e = press(doc, (sel) => (sel === "[data-tip]" ? chip : null), "mouse");
    expect(e.defaultPrevented).toBe(true);
    expect(tips.chain()).toHaveLength(0);
  });

  it("keeps a press inside any of its explanations", () => {
    const { tips, doc } = page();
    tips.hold(held(tips, "Bench Bell"), "mouse");
    tips.goIn(2, held(tips, "Steady"), "mouse");
    const e = press(doc, (sel) => (sel === "[data-explain]" ? {} : null), "mouse");
    expect(e.defaultPrevented).toBe(false);
    expect(tips.chain()).toHaveLength(2);
  });

  it("lets a right press outside go on, to hold what it lands on or open the browser's menu there", () => {
    const { tips, doc } = page();
    tips.hold(held(tips, "Bench Bell"), "mouse");
    const e = press(doc, () => null, "mouse", 2);
    expect(e.defaultPrevented).toBe(false);
    expect(tips.chain()).toHaveLength(0);
  });

  it("closes on Escape, which goes no further", () => {
    const { tips, win } = page();
    tips.hold(held(tips, "Bench Bell"), "keys");
    const after = vi.fn();
    win.addEventListener("keydown", after);
    const e = Object.assign(new Event("keydown", { cancelable: true }), { key: "Escape" });
    win.dispatchEvent(e);
    expect(tips.chain()).toHaveLength(0);
    expect(e.defaultPrevented).toBe(true);
    expect(after).not.toHaveBeenCalled();
  });

  it("holds by the keyboard's own right click, and by no letter", () => {
    expect(isHoldKey({ key: "F10", shiftKey: true })).toBe(true);
    expect(isHoldKey({ key: "ContextMenu" })).toBe(true);
    expect(isHoldKey({ key: "F10" })).toBe(false);
    expect(isHoldKey({ key: "F10", shiftKey: true, ctrlKey: true })).toBe(false);
    expect([..."abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"].some((key) => isHoldKey({ key }))).toBe(false);
  });
});

describe("a click outside a held explanation (rule 6)", () => {
  /** A word in a sentence, and where it stands: in a card (the hand's), or in nothing that acts. */
  function wordIn(inCard: boolean) {
    const card = { tagName: "DIV" };
    const word = {
      getAttribute: () => null,
      matches: () => false,
      closest: (sel: string) => (sel === "[data-tip]" ? word : sel.includes("[data-card]") && inCard ? card : null),
      parentElement: { closest: (sel: string) => (sel.includes("[data-card]") && inCard ? card : null) },
      contains: () => false,
    };
    return word as unknown as HTMLElement;
  }

  // Regression (LN503, the owner, 2026-12-19: a card picked up by a click could not be played): a mouse's click on a
  // word in a hand card's text opened the word's page and took the click, so the card was never picked up.
  it("leaves a click on a word inside a hand card to the card", () => {
    const w = wordIn(true);
    expect(clickGoesToPage(w, w, false)).toBe(false);
  });

  it("takes a click on a word that stands in nothing that acts to its page", () => {
    const w = wordIn(false);
    expect(clickGoesToPage(w, w, false)).toBe(true);
  });

  // Regression (the Beast's fresh player, 2026-12-22): a card for every thing was picked up and a thing clicked, and the
  // thing's page opened over the fight; the card was not played.
  it("leaves a click on whatever stands in a part of the page that takes every click", () => {
    const w = wordIn(false);
    const inRoom = { ...w, closest: (sel: string) => (sel === `[${TAKES_CLICKS}]` ? {} : sel === "[data-tip]" ? inRoom : null) } as unknown as HTMLElement;
    expect(clickGoesToPage(inRoom, inRoom, false)).toBe(false);
  });

  // Regression (a player's film, 2026-12-23): a click on a thing in a shop that was too dear opened the rules at a word of it.
  it("opens no page for a press on what has said why it takes none, on a word of it neither", () => {
    const w = wordIn(false);
    const dear = { ...w, closest: (sel: string) => (sel === "[data-why-not]" ? {} : sel === "[data-tip]" ? dear : null) } as unknown as HTMLElement;
    expect(clickGoesToPage(dear, dear, false)).toBe(false);
  });

  it("is read by the harness's walker as the shell reads it: what a press acts in, and the key that holds", () => {
    expect(GFX_ACTING).toBe(ACTING);
    expect(GFX_HOLD_KEY).toBe(HOLD_KEY);
  });
});

describe("a held card's explanation (rule 7)", () => {
  afterEach(() => {
    pageTips.clear();
    forgetPages();
  });

  const face = (title: string, upgraded: boolean, text: string): CardFace => ({ uid: 0, id: title.toLowerCase(), title, text, kind: "attack", rarity: "common", art: null, glyph: null, cost: 1, upgraded, tier: upgraded ? 1 : 0 });

  function holdCard(f: CardFace, by: "touch" | "mouse" = "mouse"): void {
    const card = el({ "data-card": f.title });
    setCardFace(card, f);
    pageTips.hold({ id: pageTips.id(), words: { title: f.title, line: f.text }, el: card, from: card, page: null }, by);
  }

  it("draws each upgrade the game gives as the card it becomes, in order, with the card's own words and its way to the wiki", () => {
    pages();
    const ups = [face("Strike", true, "Deal 9 damage."), { ...face("Strike", true, "Deal 12 damage."), tier: 2 }];
    const { store } = testStore({ game: { ...tiny, upgradesOf: () => ups } });
    holdCard(face("Strike", false, "Deal 6 damage."));
    const m = render(store, createElement(TipLayer));
    expect(tagsWith(m, { id: "yard-tip", "data-pinned": "true" })).toHaveLength(1);
    expect(tagsWith(m, { "data-upgrade": "1" })).toHaveLength(1);
    expect(tagsWith(m, { "data-upgrade": "2" })).toHaveLength(1);
    expect(m.indexOf("Deal 9 damage.")).toBeLessThan(m.indexOf("Deal 12 damage."));
    expect(m).toContain("Deal 6 damage.");
    expect(tagsWith(m, { "data-tip-wiki": "c:strike" })).toHaveLength(1);
    expect(tagsWith(m, { "data-held-mark": "" })).toHaveLength(1);
  });

  // Regressions (by finger at 844 by 390, 2026-12-24): the one upgrade stood under the words, cut at the explanation's foot,
  // with room at its right; and the row of them took a finger sideways alone, so a swipe begun on it scrolled nothing.
  it("has the one upgrade beside the words on a phone, and a row of more under them, and either lets a finger scroll the words", () => {
    const up = face("Strike", true, "Deal 9 damage.");
    for (const [ups, by, beside] of [[[up], "touch", 1], [[up, { ...up, tier: 2 }], "touch", 0], [[up], "mouse", 0]] as const) {
      const { store } = testStore({ game: { ...tiny, upgradesOf: () => ups } });
      holdCard(face("Strike", false, "Deal 6 damage."), by);
      const m = render(store, by === "touch" ? createElement(BoxContext.Provider, { value: PHONE }, createElement(TipLayer)) : createElement(TipLayer));
      expect(tagsWith(m, { "data-tip-aside": "" })).toHaveLength(beside);
      const row = tagsWith(m, { "data-upgrade-faces": "" })[0];
      expect(row).toContain("touch-action:pan-x pan-y");
      expect(row, "scrolls sideways alone, so the swipe goes on to the words").toContain("overflow:auto hidden");
    }
  });

  it("marks on each upgrade of a card offered what is new against the card before it, and marks nothing on a hand card's", () => {
    const ups = [face("Strike", true, "Deal 9 damage."), { ...face("Strike", true, "Deal 9 damage. Draw 1."), tier: 2, cost: 0 }];
    const { store } = testStore({ game: { ...tiny, upgradesOf: () => ups } });
    const marks = (attrs: Readonly<Record<string, string>>) => {
      const card = el({ "data-card": "Strike", ...attrs });
      setCardFace(card, face("Strike", false, "Deal 6 damage."));
      pageTips.hold({ id: pageTips.id(), words: { title: "Strike", line: "Deal 6 damage." }, el: card, from: card, page: null }, "mouse");
      const m = render(store, createElement(TipLayer));
      return { words: [...m.matchAll(/<mark[^>]*>(.*?)<\/mark>/g)].map((x) => x[1]!.replace(/<[^>]*>/g, "").replaceAll("\u00a0", " ")), costs: tagsWith(m, { "data-new": "true" }).length + tagsWith(m, { "data-new": "" }).length };
    };
    expect(marks({ "data-pick": "" })).toEqual({ words: ["9", "Draw 1."], costs: 1 });
    // A hand card says its numbers as they are this turn, and its upgrade's are the printed ones.
    expect(marks({})).toEqual({ words: [], costs: 0 });
  });

  // Regression (a fresh player on Hard, 2026-12-22): on a page of cards drawn as they would become, nothing said what a
  // card is now but a line of words, so what each gains could not be weighed.
  it("draws the card as it is now in place of the words, on a hover and held, where the anchor gives one, and says the line to neither", () => {
    const { store } = testStore({ game: { ...tiny, upgradesOf: () => [] } });
    const card = el({ "data-card": "Strike", "data-pick": "" });
    setCardFace(card, face("Strike", true, "Deal 9 damage."));
    const words: TipWords = { title: "Now: Strike", line: "Deal 6 damage. Made better: Deal 9 damage.", beside: { key: "strike", node: createElement("b", { "data-now": "" }, "Deal 6 damage.") } };
    const drawn = (): string => render(store, createElement(TipLayer));
    pageTips.show(pageTips.id(), words, card, false);
    const hover = drawn();
    pageTips.hold({ id: pageTips.id(), words, el: card, from: card, page: null }, "mouse");
    const held = drawn();
    for (const m of [hover, held]) {
      expect(m).toContain("Now: Strike");
      expect(tagsWith(m, { "data-now": "" })).toHaveLength(1);
      expect(m).not.toContain("Made better: Deal 9");
      // What it would become stands on the page, as large, and what that becomes in turn is not said of the card as it is.
      expect(m).not.toContain("Deal 9 damage.");
      expect(m).not.toContain("No further upgrade.");
    }
  });

  // Regression (the kit, 2026-12-22): on a phone the Wiki control stood at the foot of every held card, below what
  // the card becomes, so it lay under the fold and the way to the page could not be seen.
  it("puts a finger's way to the wiki in its head, before the card's words, and a mouse's at its foot", () => {
    pages();
    const { store } = testStore({ game: { ...tiny, upgradesOf: () => [face("Strike", true, "Deal 9 damage.")] } });
    const at = (by: "touch" | "mouse") => {
      holdCard(face("Strike", false, "Deal 6 damage."), by);
      const m = render(store, createElement(TipLayer));
      expect(tagsWith(m, { "data-tip-wiki": "c:strike" })).toHaveLength(1);
      return { wiki: m.indexOf("data-tip-wiki"), words: m.indexOf("Deal 6 damage."), becomes: m.indexOf("Deal 9 damage.") };
    };
    const finger = at("touch");
    expect(finger.wiki).toBeLessThan(finger.words);
    const mouse = at("mouse");
    expect(mouse.wiki).toBeGreaterThan(mouse.becomes);
  });

  it("offers a refused thing's Why? once held, to a mouse as to a finger", () => {
    const { store } = testStore();
    const card = el();
    for (const by of ["mouse", "touch"] as const) {
      pageTips.hold({ id: pageTips.id(), words: { title: "Strike", line: "It costs 1 energy.", more: { label: "Why?", go: () => {} } }, el: card, from: card, page: null }, by);
      const m = render(store, createElement(TipLayer));
      expect(tagsWith(m, { "data-tip-more": "" }), by).toHaveLength(1);
      expect(m).toContain("Why?");
    }
  });

  // Regression (gfx:input explain, 2026-12-23): the keyboard's focus stands its words by a part of the page as a hover
  // does, was taken for one, and nobody was told the key that holds them.
  it("names the key that holds it to the keys alone, never to a hover after a key was pressed", () => {
    const { store } = testStore();
    const card = el();
    setInputKind("keys");
    try {
      const shown = (opts?: { readonly by: "keys" }) => {
        pageTips.show(pageTips.id(), { title: "Strike", line: "Deal 6 damage." }, card, false, card, opts);
        return tagsWith(render(store, createElement(TipLayer)), { "data-tip-hold-key": "" }).length;
      };
      expect(shown({ by: "keys" })).toBe(1);
      expect(shown()).toBe(0);
    } finally {
      setInputKind("mouse");
    }
  });

  it("gives a card's own sheet the way to its page, where the build holds one", () => {
    const { store } = testStore();
    const at = (f: CardFace) => render(store, createElement(CardPage, { face: f }));
    const strike = face("Strike", true, "Deal 9 damage.");
    expect(at(strike)).toBe("");
    pages();
    expect(tagsWith(at(strike), { "data-control": "card-page", "data-wiki-link": "c:strike", "aria-label": "Strike: wiki" })).toHaveLength(1);
    expect(at(face("Guard", false, "Gain 5 block."))).toBe("");
  });

  it("says a card at its top has no further upgrade", () => {
    const { store } = testStore({ game: { ...tiny, upgradesOf: () => [] } });
    holdCard(face("Strike", true, "Deal 9 damage."));
    const m = render(store, createElement(TipLayer));
    expect(tagsWith(m, { "data-upgrades-none": "" })).toHaveLength(1);
    expect(m).toContain("No further upgrade.");
  });

  it("says nothing of upgrades for a game that gives none, and draws no Wiki control for a card with no page", () => {
    const { store } = testStore();
    holdCard(face("Strike", false, "Deal 6 damage."));
    const m = render(store, createElement(TipLayer));
    expect(m).not.toContain("data-upgrades");
    expect(m).not.toContain("data-tip-wiki");
    expect(m).toContain("Deal 6 damage.");
  });
});
