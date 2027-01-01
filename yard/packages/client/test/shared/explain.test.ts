// The explanations' grammar on this page (shared/ui/Tip.tsx `Tips`; the kit's GRAMMAR.md): a right click holds one and it stays
// as the pointer moves; words inside open their own beside it, one at a time and never past three; a click inside opens the wiki;
// a press outside closes them all and presses nothing, and Escape does; and none lies on what is compared.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { noir } from "@yard/content-noir";
import { IN_GRACE_MS, IN_HOVER_MS } from "../../../shell/src/ui/explain.ts";
import { StoreContext } from "../../src/shared/app/context.tsx";
import type { Held, TipOpts, TipProps, TipWords } from "../../src/shared/ui/Tip.tsx";
import { TIP_LATER_MS, Tips, pageOf, tips as pageTips, useTip } from "../../src/shared/ui/Tip.tsx";
import { TipLayer, placeBeside, placeByOffers, placeByRow, placeInRoom, placeTip, placeUnderBars } from "../../src/shared/ui/TipLayer.tsx";
import { cardWords } from "../../src/shared/ui/card/words.ts";
import { newOn, printedCard } from "../../src/shared/wiki/pages.ts";
import { cardTerms, wordRead } from "../../src/shared/wiki/terms.ts";
import { assets, s1 } from "../encounter/helpers.ts";
import { mounted } from "../mounted.ts";

type FakeDoc = EventTarget & { closest: (sel: string) => unknown };
function page() {
  const win = new EventTarget(), doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null }) as FakeDoc;
  const tips = new Tips({ win, doc }), opened: string[] = [];
  tips.setWiki((p) => void opened.push(p));
  /** The words of a thing of its own, as it holds them. */
  const held = (title: string): Held => { const e = el(); return { id: tips.id(), words: { title, line: `${title}'s line.` }, el: e, from: e }; };
  const press = (inside: boolean, button = 0): boolean => {
    doc.closest = (sel) => (inside && sel === "[data-explain]" ? {} : null);
    const e = Object.assign(new Event("pointerdown", { cancelable: true }), { pointerType: "mouse", button });
    doc.dispatchEvent(e);
    return !e.defaultPrevented;
  };
  return { win, tips, opened, held, press };
}
const el = (more: object = {}): HTMLElement => ({ isConnected: true, parentElement: null, getAttribute: () => null, hasAttribute: () => false, closest: () => null, matches: () => false, querySelectorAll: () => [], ...more }) as unknown as HTMLElement;
const titles = (tips: Tips) => tips.chain().map((o) => o.words.title);
const mouse = (clientX: number, clientY: number) => ({ pointerType: "mouse", clientX, clientY });

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("what the mouse rests on", () => {
  // Regression: a hand's card stood up as it was pointed at and took the word away from under the mouse, whose tip never came.
  it("says what it is at the first try, though the card took it away from under the mouse", () => {
    const { tips, held } = page();
    const over = (title: string, word: boolean) => { const h = held(title); return { id: h.id, el: h.el, words: () => h.words, anchor: () => h.el, reduced: false, word }; };
    const [card, word, next] = [over("Shot of Rye", false), over("Drink", true), over("Energy", true)];
    tips.hover(card);
    tips.hover(word);
    tips.moved(mouse(50, 50));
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

  // Regression (2026-12-24): a hard case's five offers are a row that says nothing as the mouse passes over it, and two of them said "Paired:".
  it("in a row of many cards says a word that is new to him, and nothing else", () => {
    const tips = new Tips(), ware = el({ matches: () => true, closest: (q: string) => (q === "[data-card-list]" ? {} : null) });
    const rest = (words: Partial<TipWords>) => {
      tips.hover({ id: tips.id(), el: ware, words: () => ({ title: "Take Pick the Lock", line: "", ...words }), anchor: () => ware, reduced: true });
      tips.moved(mouse(50, 50));
      const said = titles(tips);
      tips.clear();
      return said;
    };
    expect([rest({ only: ["paired"] }), rest({ only: [] }), rest({ only: null }), rest({})]).toEqual([["Take Pick the Lock"], [], [], []]);
  });
});

describe("a held explanation", () => {
  it("opens a word's own beside it, which a sibling's replaces, kept while the pointer crosses to it; off them all it stays alone", () => {
    const { tips, held } = page();
    tips.hold(held("Big Sal"), "mouse");
    const grit = held("Grit");
    tips.overWord(1, grit);
    vi.advanceTimersByTime(IN_HOVER_MS + 10);
    tips.outWord(1, grit.id);
    vi.advanceTimersByTime(IN_GRACE_MS / 2);
    tips.at(2);
    vi.advanceTimersByTime(IN_GRACE_MS * 2);
    expect(titles(tips)).toEqual(["Big Sal", "Grit"]);
    tips.overWord(1, held("Block"));
    vi.advanceTimersByTime(IN_HOVER_MS + 10);
    expect(titles(tips)).toEqual(["Big Sal", "Block"]);
    tips.at(1);
    vi.advanceTimersByTime(IN_GRACE_MS + 10);
    expect(titles(tips)).toEqual(["Big Sal"]);
  });

  it("goes three deep and no further, and a phone's back closes the deepest", () => {
    const { tips, held } = page();
    tips.hold(held("Big Sal"), "touch");
    ["Grit", "Attack", "Block"].forEach((t, i) => tips.goIn(i + 2, held(t), "touch"));
    expect(titles(tips)).toEqual(["Big Sal", "Grit", "Attack"]);
    tips.back();
    expect(titles(tips)).toEqual(["Big Sal", "Grit"]);
  });

  it("opens the wiki at its page and closes, and stays for a thing with none", () => {
    const { tips, opened, held } = page();
    tips.hold(held("Ida's paper"), "mouse");
    tips.wiki(pageOf({ title: "Ida's paper", line: "" }));
    expect(titles(tips)).toEqual(["Ida's paper"]);
    tips.wiki(pageOf({ title: "Exposed 2", line: "" }));
    expect([opened, titles(tips)]).toEqual([["t:exposed"], []]);
  });

  it("closes on a press outside, which presses nothing, and on Escape, which goes no further; a press inside keeps it", () => {
    const { win, tips, held, press } = page();
    const hold = () => { tips.hold(held("Big Sal"), "mouse"); tips.goIn(2, held("Grit"), "mouse"); };
    hold();
    expect([press(true), titles(tips).length, press(false), titles(tips).length]).toEqual([true, 2, false, 0]);
    // A right press goes on, to hold what it lands on.
    hold();
    expect([press(false, 2), titles(tips).length]).toEqual([true, 0]);
    hold();
    const after = vi.fn();
    win.addEventListener("keydown", after);
    win.dispatchEvent(Object.assign(new Event("keydown", { cancelable: true }), { key: "Escape" }));
    expect([titles(tips).length, after.mock.calls.length]).toEqual([0, 0]);
  });
});

describe("a card's explanation", () => {
  const draws = async () => {
    await assets();
    const { store } = s1();
    return (words: TipWords, held: boolean) => {
      pageTips.show(pageTips.id(), words, el(), held);
      const html = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store }, createElement(TipLayer, { height: 900 })));
      pageTips.clear();
      return html;
    };
  };
  const [jab, duck] = [printedCard("jab")!, printedCard("duck")!];

  // The owner, 2026-12-19: "right clicking on a card selection should show upgrades". Regression (a reviewer's film, 2026-12-23): an
  // offered card's said its whole face again, over the next card.
  it("held draws its upgrade, what its words mean and its way to the wiki; pointed at, only what is new to his deck", async () => {
    const draw = await draws(), learnt = newOn(duck, [jab], []);
    const held = draw(cardWords(duck), true);
    expect(held).toMatch(/data-upgrade="1"[^>]*aria-label="Duck\+, upgraded"/);
    expect(held).toContain("data-definitions");
    expect(draw(cardWords(duck), false)).not.toContain("data-upgrades");
    expect(newOn(duck, [jab, duck], [])).toBeNull();
    expect(draw({ ...cardWords(duck), only: null }, false)).not.toContain("data-definitions");
    expect(draw({ ...cardWords(duck), only: learnt }, false)).not.toContain(`>${duck.name}<`);
    expect(draw({ ...cardWords(duck), only: null }, true)).toContain("data-definitions");
  });

  // Regression (2026-12-31): Shift+F10 on a card come to by key holds the explanation that is open. Held, it asked React for one thing less than before, and the game stopped.
  it("is held where it stands by the key", async () => {
    await assets();
    const { store } = s1(), anchor = el(), words = cardWords(duck), id = pageTips.id();
    pageTips.show(id, words, anchor, false);
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(TipLayer, { height: 900 })));
    const upgrades = () => page.of("div").filter((d) => "data-upgrade" in d).length;
    expect([page.says().includes(duck.name), upgrades()]).toEqual([true, 0]);
    await page.after(() => pageTips.hold({ id, words, el: anchor, from: anchor }, "keys"));
    expect(upgrades()).toBe(1);
    await page.after(() => pageTips.clear());
  });

  // Regression (a stranger, 2026-12-24): three offers in a row said "Paired:", and none said what that is: he had taken the first of them.
  it("explains a word until its meaning has stood before him, though his deck says it already", () => {
    const paired = Object.keys(noir.content.cards).map((id) => printedCard(id)!).find((c) => c.text.includes("Paired:"))!;
    expect(newOn(paired, [paired], [])).toContain("paired");
    expect(newOn(paired, [paired], cardTerms(paired).map((t) => wordRead(t.id)))).toBeNull();
  });
});

// The owner, 2026-12-19: "hovering over something should bring up a tooltip and clicking should bring up the wiki."
// Regression (2026-12-24): a wish about one sign, the wild under the slots, made the wiki the second press on every sign.
it("a mouse's click on a sign opens its page of the wiki; only one that asks for it, and one with no page, holds its words", () => {
  class El {}
  vi.stubGlobal("Element", El);
  // Whatever a file before this one in the worker had in hand is let go.
  pageTips.touchCancel({ pointerId: 0, clientX: 0, clientY: 0 });
  const click = (words: TipWords, opts: TipOpts = {}) => {
    const opened: string[] = [];
    pageTips.setWiki((p) => void opened.push(p));
    let tip: TipProps | null = null;
    renderToStaticMarkup(createElement(() => ((tip = useTip(words, opts)), null)));
    const at: unknown = Object.assign(new El(), el(), { closest: (sel: string) => (sel === "[data-tip]" ? at : null), contains: () => true });
    const e = { currentTarget: at, target: at, pointerType: "mouse", button: 0, detail: 1, clientX: 5, clientY: 5, pointerId: 1, timeStamp: 0, preventDefault() {}, stopPropagation() {}, nativeEvent: {} };
    tip!.onPointerDown(e as never);
    tip!.onClickCapture(e as never);
    const holds = pageTips.chain().filter((o) => o.pinned).map((o) => o.words.title);
    pageTips.clear();
    return { opened, holds };
  };
  const hunch = { title: "+1 wild", line: "Four different symbols give you 1 wild.", page: "t:hunch" };
  const [wiki, held] = [{ opened: ["t:hunch"], holds: [] }, { opened: [], holds: ["+1 wild"] }];
  expect([click(hunch), click(hunch, { word: true }), click(hunch, { clickHolds: true }), click({ ...hunch, page: null })]).toEqual([wiki, wiki, held, held]);
  vi.unstubAllGlobals();
});

// Regressions (a reviewer's film, 2026-12-23): words lay on what is compared, the next offer and a man's bar.
it("an explanation stands on the page and on nothing it is about: its own thing, the next card or offer, a bar, the word it came of", () => {
  type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
  const on = (a: Box, b: Box) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
  const [desk, phone, room] = [{ w: 1728, h: 934 }, { w: 844, h: 390 }, { w: 1000, h: 600 }];
  const wrong: string[] = [];
  type Sized = (w: number) => { w: number; h: number };
  /** The words placed by `place`, their size by the width they are given, stand on the page and clear of all of `clear`. */
  const stands = (what: string, page: { w: number; h: number }, clear: readonly Box[], place: (sized: Sized) => { x: number; y: number }, sized: Sized = (w) => ({ w: Math.min(w, 280), h: 160 })) => {
    let size = { w: 0, h: 0 };
    const p = { ...place((w) => (size = sized(w))), ...size };
    if (p.x < 8 || p.y < 8 || p.x + p.w > page.w - 8 || p.y + p.h > page.h - 8) wrong.push(`${what}: off the page`);
    if (clear.some((o) => on(p, o))) wrong.push(`${what}: over something`);
  };
  for (const n of [1, 2, 3, 5]) for (const h of [500, 760]) {
    const offers = Array.from({ length: n }, (_, i) => ({ x: 864 - (n * 200 - 20) / 2 + i * 200, y: 100, w: 180, h }));
    offers.forEach((one, i) => stands(`${n} offers ${h} high, at ${i}`, desk, offers, (sized) => placeByOffers(one, offers.filter((o) => o !== one), sized, desk)));
  }
  for (const [page, button, bars] of [[desk, { x: 1500, y: 800, w: 200, h: 90 }, [{ x: 1300, y: 560, w: 260, h: 60 }]], [phone, { x: 710, y: 335, w: 128, h: 50 }, [{ x: 75, y: 272, w: 350, h: 24 }, { x: 465, y: 272, w: 245, h: 24 }]]] as const)
    stands(`END TURN's at ${page.w}`, page, [button, ...bars], (sized) => placeUnderBars(button, bars, sized, page), (w) => ({ w, h: Math.ceil(60_000 / w) }));
  for (const [n, step] of [[4, 168], [8, 110]] as const) {
    const cards = Array.from({ length: n }, (_, i) => ({ x: 400 + i * step, y: 680, w: 150, h: 212 })), foes = [{ x: 900, y: 200, w: 120, h: 420 }];
    cards.forEach((c, i) => stands(`a hand of ${n}, at ${i}`, { w: 1440, h: 900 }, [{ ...c, y: 640, h: 250 }, ...foes], (sized) => placeByRow({ ...c, y: 640, h: 250 }, { cards, from: 160, to: 1400, foes }, sized, { w: 1440, h: 900 })));
  }
  expect(wrong).toEqual([]);
  // One near an edge, beside a card, off a word inside another, and in the large card's place beside a list.
  const at = (p: { x: number; y: number }, w: number, h: number): Box => ({ ...p, w, h });
  const anchor = { x: 400, y: 20, w: 100, h: 40 }, card = { x: 840, y: 380, w: 150, h: 212 }, first = { x: 720, y: 200, w: 260, h: 120 }, listed = { x: 720, y: 150, w: 260, h: 340 }, step = { x: 130, y: 20, w: 160, h: 70 }, lies = { x: 160, y: 120, w: 100, h: 110 };
  for (const [words, clear] of [
    [at(placeTip(anchor, { w: 200, h: 100 }, room), 200, 100), [anchor]],
    [at(placeTip(card, { w: 300, h: 200 }, room, { beside: true }), 300, 200), [card]],
    // Under a step a raised card lies in the place he points at.
    [at(placeTip(step, { w: 300, h: 200 }, room, { lies }), 300, 200), [step, lies]],
    [at(placeBeside(first, { x: 740, y: 230, w: 60, h: 16 }, { w: 240, h: 90 }, room, [first]), 240, 90), [first]],
    [at(placeInRoom({ x: 700, y: 60, w: 300, h: 540 }, listed, { w: 280, h: 90 }, room), 280, 90), [listed]],
  ] as const) {
    expect(clear.filter((c) => on(words, c))).toEqual([]);
    expect(words.x >= 0 && words.y >= 0 && words.x + words.w <= room.w && words.y + words.h <= room.h).toBe(true);
  }
});
