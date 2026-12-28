// A held explanation (ui/Tip.tsx `Tips`; the kit's GRAMMAR.md): what it is of stays open, its words open their own beside it, a
// click in it opens the wiki, and one press outside closes it and does nothing else. In a browser: gfx/input/explain.spec.ts.

import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CardFace } from "../src/game.ts";
import type { Held } from "../src/ui/Tip.tsx";
import { TAKES_CLICKS, TipLayer, Tips, clickGoesToPage, tips as pageTips } from "../src/ui/Tip.tsx";
import { setCardFace } from "../src/ui/card/faces.ts";
import { IN_GRACE_MS, IN_HOVER_MS } from "../src/ui/explain.ts";
import { wordTapped } from "../src/ui/Words.tsx";
import { forgetPages, setPagesFile } from "../src/wiki/pages.ts";
import { tiny } from "./fixture/game.tsx";
import { render, tagsWith, testStore } from "./helpers.ts";

const el = (attrs: Readonly<Record<string, string>> = {}) =>
  ({ isConnected: true, parentElement: null, getAttribute: (n: string) => attrs[n] ?? null, hasAttribute: (n: string) => n in attrs, closest: () => null, matches: () => false, querySelectorAll: () => [] }) as unknown as HTMLElement;

/** A page with an explanation held on it. */
function page() {
  const [win, doc] = [new EventTarget(), new EventTarget()];
  const tips = new Tips({ win, doc });
  const opened: string[] = [];
  tips.setWiki((p) => void opened.push(p));
  const of = (title: string): Held => {
    const e = el();
    return { id: tips.id(), words: { title, line: "" }, el: e, from: e, page: null };
  };
  tips.hold(of("Bench Bell"), "mouse");
  /** The mouse rests on that word of the explanation so deep. */
  const rest = (level: number, title: string) => (tips.overBox(level), tips.overWord(level, of(title)), vi.advanceTimersByTime(IN_HOVER_MS + 10));
  return { win, doc, tips, opened, of, rest, titles: () => tips.chain().map((o) => o.words.title) };
}

describe("a held explanation", () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void (vi.useRealTimers(), forgetPages()));

  it("stays while the mouse rests on something else", () => {
    const { tips, titles } = page(), other = el();
    tips.hover({ id: tips.id(), el: other, words: () => ({ title: "Gold", line: "" }), anchor: () => other, reduced: true });
    tips.moved({ pointerType: "mouse", clientX: 5, clientY: 5 });
    vi.advanceTimersByTime(1000);
    expect(titles()).toEqual(["Bench Bell"]);
  });

  it("opens a word's own beside it, another word's in its place, three deep and no deeper, and closes them as the mouse leaves", () => {
    const { tips, rest, titles } = page();
    rest(1, "Steady");
    // Across the gap to what the word opened.
    tips.outBox();
    vi.advanceTimersByTime(IN_GRACE_MS / 2);
    rest(2, "Block");
    rest(3, "Draw");
    expect(titles()).toEqual(["Bench Bell", "Steady", "Block"]);
    rest(1, "Draw");
    expect(titles()).toEqual(["Bench Bell", "Draw"]);
    tips.outBox();
    vi.advanceTimersByTime(IN_GRACE_MS + 10);
    expect(titles()).toEqual(["Bench Bell"]);
  });

  it("opens a page of the wiki the build holds, and closes with that", () => {
    const { tips, opened, titles } = page();
    setPagesFile({ v: 1, game: "t", title: "T", build: "", pages: [{ id: "t:steady", kind: "term", title: "Steady", text: "", links: [] }] });
    expect([tips.wiki("t:none"), titles()]).toEqual([false, ["Bench Bell"]]);
    expect([tips.wiki("t:steady"), opened, titles()]).toEqual([true, ["t:steady"], []]);
  });

  it("closes with all in it at a click outside or at Escape, which do nothing else", () => {
    for (const [on, type, more] of [["doc", "pointerdown", { pointerType: "mouse", button: 0 }], ["win", "keydown", { key: "Escape" }]] as const) {
      const p = page();
      p.rest(1, "Steady");
      const e = Object.assign(new Event(type, { cancelable: true }), more);
      Object.defineProperty(e, "target", { value: { closest: () => null } });
      p[on].dispatchEvent(e);
      expect([p.titles(), e.defaultPrevented], type).toEqual([[], true]);
    }
  });

  // 2026-12-23: of two lines of words the lower lies on top for a finger, and a tap on "ore" opened "farthest foe" under it.
  it("takes a finger's tap for the word on whose line it lands", () => {
    /** A word 40 by 16, with a finger's 14 px over and under it. */
    const word = (left: number, y: number) => ({ getClientRects: () => [{ left, right: left + 40, top: y - 14, bottom: y + 16 + 14 }] });
    const ore = word(100, 40), foe = word(90, 60);
    expect([wordTapped([foe, ore], 110, 48), wordTapped([foe, ore], 110, 68)]).toEqual([ore, foe]);
    // 2026-12-28, a player by hand: a finger that rests between the two is reading, and opened the nearest one's note.
    expect([wordTapped([foe, ore], 110, 57, 700), wordTapped([foe, ore], 110, 48, 700)]).toEqual([null, ore]);
  });
});

describe("a click on a word goes to its page", () => {
  /** A word that stands in what `inside` matches. */
  const word = (inside: string) => {
    const round = (sel: string) => (inside !== "" && sel.includes(inside) ? {} : null);
    const w: object = { getAttribute: () => null, matches: () => false, contains: () => false, closest: (sel: string) => (sel === "[data-tip]" ? w : round(sel)), parentElement: { closest: round } };
    return clickGoesToPage(w as HTMLElement, w as HTMLElement, false);
  };

  it.each([
    ["where it stands by itself", "", true],
    // LN503, the owner, 2026-12-19: a word in a hand card's text took the click, and the card was never picked up.
    ["and not in a card, whose click it is", "[data-card]", false],
    // The Beast, 2026-12-22: a card for every thing was up, a thing was clicked, and its page opened over the fight.
    ["nor in a place that takes every click", `[${TAKES_CLICKS}]`, false],
    // A film, 2026-12-23: a click on a ware that was too dear opened the rules at a word of it.
    ["nor on what has said why it takes no press", "[data-why-not]", false],
  ])("%s", (_, inside, goes) => expect(word(inside)).toBe(goes));
});

describe("a held card's explanation", () => {
  afterEach(() => pageTips.clear());
  const face = (tier: number, text: string): CardFace => ({ uid: 0, id: "strike", title: "Strike", text, kind: "attack", rarity: "common", art: null, glyph: null, cost: 1, upgraded: tier > 0, tier });
  const card = (f: CardFace) => {
    const e = el({ "data-card": f.title });
    setCardFace(e, f);
    return e;
  };

  // LN528, the owner: "right clicking on a card selection should show upgrades".
  it("shows each better card it can become, in order", () => {
    const { store } = testStore({ game: { ...tiny, upgradesOf: () => [face(1, "Deal 9 damage."), face(2, "Deal 12 damage.")] } });
    const e = card(face(0, "Deal 6 damage."));
    pageTips.hold({ id: pageTips.id(), words: { title: "Strike", line: "Deal 6 damage." }, el: e, from: e, page: null }, "mouse");
    const m = render(store, createElement(TipLayer));
    expect(["1", "2"].map((n) => tagsWith(m, { "data-upgrade": n }).length)).toEqual([1, 1]);
    expect(m.indexOf("Deal 6 damage.")).toBeLessThan(m.indexOf("Deal 9 damage."));
    expect(m.indexOf("Deal 9 damage.")).toBeLessThan(m.indexOf("Deal 12 damage."));
  });

  // Somebody new on Hard, 2026-12-22: on a page of cards drawn as they would become, nothing showed what a card is now.
  it("shows the card as it is now where the page draws what it would become", () => {
    const { store } = testStore({ game: { ...tiny, upgradesOf: () => [] } });
    pageTips.show(pageTips.id(), { title: "Now: Strike", line: "Made better: Deal 9 damage.", beside: { key: "strike", node: createElement("b", { "data-now": "" }, "Deal 6 damage.") } }, card(face(1, "Deal 9 damage.")), false);
    const m = render(store, createElement(TipLayer));
    expect(tagsWith(m, { "data-now": "" })).toHaveLength(1);
    expect(m).not.toContain("Deal 9 damage.");
  });
});
