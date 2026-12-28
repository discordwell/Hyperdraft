// A phone page under a finger (KEPT.md B11, B12, R24): every part of every page whole and reached, nothing pressed
// under a sheet, one tap that closes it, and a phone held upright asked to turn.

import type { MouseEvent, PointerEvent, ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cloneState } from "../../../../packages/core/src/index.ts";
import { encounterState } from "../../../../packages/sim/src/index.ts";
import type { GameShape, Rect, StageProps } from "../../../../packages/shell/src/game.ts";
import { App } from "../../../../packages/shell/src/app/App.tsx";
import { PartsContext, StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import type { TipProps } from "../../../../packages/shell/src/ui/Tip.tsx";
import { TIP_PRESS_MS, Tips, tips, useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { fightId } from "../../content/fights.ts";
import { game } from "../../content/index.ts";
import { cardWidth, cardData } from "../../mechanics/course/data.ts";
import type { KindKey } from "../../mechanics/course/kinds.ts";
import { KINDS, kindId } from "../../mechanics/course/kinds.ts";
import { courseTuning } from "../../mechanics/course/tuning.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import { frames as placing } from "../facts.tsx";
import { PAST, phoneRoom } from "../frame/room.ts";
import type { Layer } from "../peek.tsx";
import { KEPT_LIVE, inertBeside } from "../peek.tsx";
import { PhoneLaid } from "../phone/course.tsx";
import { beyond } from "../phone/hand.tsx";
import { phoneFightLayout } from "../phone/fight.tsx";
import { phoneFightPage, phoneNightLayout, phoneRestLayout, phoneRewardLayout, phoneRunLayout, phoneTraderLayout } from "../phone/pages.tsx";
import type { Page, Part } from "../phone/rect.tsx";
import { PHONE_NARROW, PHONE_SIZES, PHONE_WIDE, RULES_LEAST, TAP, TEXT_LEAST, inside, least, lineW, meets } from "../phone/rect.tsx";
import { closeShutsWords } from "../phone/sheet.tsx";
import type { DelveState } from "../shape.tsx";
import { tallOf } from "../table.tsx";
import type { El } from "./drawn.tsx";
import { around, boxOf, draw, frame, pageOf, readOf, storeAt } from "./drawn.tsx";
import { script } from "./scripted.ts";

/** The markup of frame `id` on a phone, its tags placed as the frames pass places them. */
function onPhone(id: string): string {
  const store = storeAt(frame(id));
  placing.place?.(script(null).frames.find((f) => f.id === id)!.tags, (m) => store.send(m));
  store.settleNow();
  return pageOf(store, "phone");
}

/** Whether it takes no press: the pointer-events nearest it, its own first, say none. */
const quiet = (e: El): boolean => around(e).map((x) => /pointer-events:(none|auto)/.exec(x.attrs["style"] ?? "")?.[1]).find((v) => v !== undefined) === "none";
const hidden = (e: El): boolean => around(e).some((x) => x.attrs["aria-hidden"] === "true" || "inert" in x.attrs);

describe("a phone page as a finger's walk reads it", () => {
  // Regressions (the phone checks, 2026-12-20): the foes' status lines, the marks over the blocks and what stands beside the
  // course take no press on a phone, yet each was an anchor of words under something, 3,472 presses no finger reached; and a
  // laid card covers its block whole, whose anchor under it was one more.
  it("hides every anchor of words that takes no press, and a block under a laid card is none of its own, its card listing what the block would", () => {
    let quietAnchors = 0, covered = 0, listed = 0;
    for (const id of ["fell-row", "two-folds", "beside", "salt-row", "names-faces", "reward-act-end", "encounter-delve_a2_ravine"]) {
      const els = readOf(onPhone(id)).els, marked = new Set(els.flatMap((e) => ("data-marks-at" in e.attrs ? [e.attrs["data-marks-at"]] : [])));
      for (const e of els.filter((x) => "data-tip" in x.attrs && quiet(x))) {
        quietAnchors++;
        expect(hidden(e), `${id}: ${e.attrs["data-tip"]}`).toBe(true);
      }
      for (const tile of els.filter((e) => "data-laid-tile" in e.attrs)) {
        const at = /^block:(\d+)$/.exec(tile.attrs["data-card-zone"] ?? "")![1]!, block = els.find((e) => e.attrs["data-block"] === at)!;
        expect([block.attrs["data-tip"], els.some((e) => e.attrs["data-block-reach"] === at)], `${id} block ${at}`).toEqual([undefined, false]);
        covered++;
        if (!marked.has(at)) continue;
        expect((tile.attrs["data-lists"] ?? "").length, `${id}, the card over block ${at}`).toBeGreaterThan(0);
        listed++;
      }
    }
    expect([quietAnchors > 20, covered > 2, listed > 0]).toEqual([true, true, true]);
  });

  // Regression (a player on a phone, 2026-12-28): a press on the green sign over a Ring Wall of the hand went through it to the sleeper's hollow,
  // which reaches up to the hand there, and his sheet opened.
  it("a sign over a card of the hand takes a press as the card does", () => {
    const cards = [kindId("doubleshift"), kindId("pick"), kindId("brace")], s = cloneState(encounterState(game, { caseId: fightId(1), difficulty: "regular", soured: false, deck: cards.map((card) => ({ card, upgraded: true, tier: 2 })), relics: [], flags: [], hp: 70 }, 7));
    if (s.screen.screen !== "encounter") throw new Error("no fight");
    const course = s.screen.enc.mech![COURSE] as unknown as CourseState, shift = Number(Object.entries(s.run.deck).find(([, c]) => c.card === cards[0])![0]);
    course.built = [];
    const signs = readOf(draw({ inner: s, row: [{ uid: shift, at: course.len - 3 }] }, "phone")).els.filter((e) => "data-would-gain" in e.attrs && around(e).some((x) => "data-hand-card" in x.attrs));
    expect(signs.map(quiet)).toEqual([false, false]);
  });

  // Regressions (2026-12-20): a card's sheet left what it covers live under it, on the fight the bar and the figures, over the
  // reward, the forge and the deck's drawer the page and the drawer.
  it("has nothing live under a card's sheet but the course, the hand and the words open", () => {
    const els = readOf(onPhone("fight-peek")).els, under = els.filter((e) => "data-under-sheet" in e.attrs);
    expect(under.map((e) => "inert" in e.attrs)).toEqual([true]);
    const covers = (e: El): boolean => around(e.parent).includes(under[0]!);
    for (const [k, v] of [["data-column-of", null], ["data-control", "pack"]] as const) expect(els.some((e) => (v === null ? k in e.attrs : e.attrs[k] === v) && covers(e)), k).toBe(true);
    expect(els.filter((e) => (e.attrs["data-region"] === "course" || "data-tab" in e.attrs || e.attrs["data-region"] === "sheet") && covers(e))).toEqual([]);
    // A card a tap has picked up opens no sheet, so the whole fight stays in reach (2026-12-23).
    for (const id of ["fight", "fight-aim"]) expect(readOf(onPhone(id)).els.filter((e) => "data-under-sheet" in e.attrs).map((e) => "inert" in e.attrs), id).toEqual([false]);

    /** A layer of the app's box, as far as `inertBeside` reads it: `kept` matches the selector of the layers kept live. */
    const layer = (kept: boolean, inert = false): Layer => {
      const attrs = new Map<string, string>(inert ? [["inert", ""]] : []);
      return { hasAttribute: (k) => attrs.has(k), setAttribute: (k, v) => void attrs.set(k, v), removeAttribute: (k) => void attrs.delete(k), matches: (sel) => kept && sel === KEPT_LIVE };
    };
    const layers = [layer(false), layer(false, true), layer(true), layer(false)], live = inertBeside(layers, layers[3]!), inert = () => layers.map((l) => l.hasAttribute("inert"));
    expect(inert()).toEqual([true, true, false, false]);
    live();
    expect(inert()).toEqual([false, true, false, false]);
  });
});

describe("a card's sheet's close, after a hold", () => {
  afterEach(() => {
    tips.clear();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  // Regressions (2026-12-20): the first tap on the close shut only the words a hold had opened beside the sheet; and of a card
  // laid on the course the anchor's own guard, set by the hold, took that tap.
  it("shuts the words and the sheet in one tap, a laid card's too", () => {
    vi.useFakeTimers();
    vi.stubGlobal("fetch", undefined);
    // The browser's order: the window's capture, then the document's, where the pinned words take a tap for themselves.
    const win = new EventTarget(), doc = Object.assign(new EventTarget(), { closest: (_: string): unknown => null }), own = new Tips({ win, doc });
    own.show(own.id(), { title: "Build Higher", line: "Buy it for 75 gold." }, { isConnected: true } as HTMLElement, true);
    const stop = closeShutsWords(win, () => true, own), e = new Event("pointerdown", { cancelable: true });
    win.dispatchEvent(e);
    if (!e.cancelBubble) doc.dispatchEvent(e);
    expect([own.get(), e.defaultPrevented]).toEqual([null, false]);
    stop();

    const element = (holds: readonly object[] = []): HTMLElement => ((el) => Object.assign(el, { contains: (n: unknown): boolean => n === el || holds.includes(n as object) }))({ isConnected: true, closest: () => null, matches: () => true, getAttribute: () => null }) as unknown as HTMLElement;
    const click = (target: HTMLElement, currentTarget: HTMLElement) => {
      const c = { target, currentTarget, stopped: false, stopPropagation: () => void (c.stopped = true), preventDefault: () => {} };
      return c;
    };
    let anchor: TipProps | null = null;
    renderToStaticMarkup(createElement(() => ((anchor = useTip({ title: "Drystone Wall", line: "Press it to take it back." })), null)));
    const o = engine.observe(frame("fell-row")).inner, card = o.run.deck[0]!, r = { x: 0, y: 0, w: 44, h: 44 };
    const { tip: guard } = (PhoneLaid({ r, tile: r, uid: card.uid as unknown as number, card, o: o as never, at: 0, tip: anchor!, listed: [], reach: 0, style: {} }) as ReactElement<{ readonly tip: TipProps }>).props;
    const button = element(), close = click(element(), button), glyph = element(), itself = click(glyph, element([glyph]));
    guard.onPointerDown({ pointerType: "touch", pointerId: 1, clientX: 10, clientY: 10, currentTarget: button, target: button, nativeEvent: {} } as unknown as PointerEvent<HTMLElement>);
    vi.advanceTimersByTime(TIP_PRESS_MS + 1);
    expect(tips.get()?.pinned).toBe(true);
    for (const c of [close, itself]) guard.onClickCapture(c as unknown as MouseEvent<HTMLElement>);
    // The close stands outside the card; the hold's own release, inside it, goes nowhere.
    expect([close.stopped, itself.stopped]).toEqual([false, true]);
  });
});

// Regression (a player on a phone, 2026-12-28): of twelve cards the last was cut off at the right edge, and nothing said that there was more of the hand past it.
it("a hand too long for its row says at each end how many cards lie past it, and one that fits says nothing", () => {
  const base = frame("fell-row"), screen = base.inner.screen as Extract<DelveState["inner"]["screen"], { screen: "encounter" }>, own = Object.values(base.inner.run.deck), uids = Array.from({ length: 16 }, (_, i) => i + 1), deck = Object.fromEntries(uids.map((uid) => [uid, { ...own[uid % own.length]!, uid }]));
  const holding = (n: number): DelveState => ({ ...base, row: [], inner: { ...base.inner, run: { ...base.inner.run, deck }, screen: { ...screen, enc: { ...screen.enc, piles: { ...screen.enc.piles, unseen: [], discard: [], hand: uids.slice(0, n).map((uid) => ({ uid, paired: false })) } } } } }) as unknown as DelveState;
  const at = (n: number) => {
    const { els, texts } = readOf(pageOf(storeAt(holding(n)), "phone", boxOf("phone", { w: 667, h: 331 }))), px = (e: El | undefined, k: string): number => Number(new RegExp(`(?:^|;)${k}:(-?[\\d.]+)px`).exec(e!.attrs["style"]!)?.[1]);
    const room = px(els.find((e) => e.attrs["data-zone"] === "hand"), "width"), cards = els.filter((e) => e.attrs["data-hand-card"] !== undefined);
    return { past: cards.filter((e) => px(e, "left") + px(e, "width") > room + 2).length, says: ["left", "right"].map((side) => texts.find((t) => around(t.el).some((e) => e.attrs["data-hand-beyond"] === side))?.text) };
  };
  expect(at(3)).toEqual({ past: 0, says: [undefined, undefined] });
  const all = at(uids.length);
  expect(all.past, "the hand is too long for the row").toBeGreaterThan(0);
  expect(all.says).toEqual([undefined, `${all.past}`]);
  const slots = [0, 100, 200, 300].map((x) => ({ x, w: 95 }));
  expect([0, 50, 100, 145].map((x) => beyond(slots, x, 250))).toEqual([{ left: 0, right: 2 }, { left: 1, right: 1 }, { left: 1, right: 1 }, { left: 2, right: 0 }]);
});

// Regression (a player on a phone, 2026-12-28): in the forge beside the map "Spit on Your Hands++" ended at the paper's edge, half an "s" and no marks of its level.
it("every card's name in the forge beside the map stands whole, on one line", () => {
  const base = frame("run"), kinds = Object.keys(KINDS) as KindKey[], deck = Object.fromEntries(kinds.map((k, i) => [i + 1, { ...Object.values(base.inner.run.deck)[0]!, uid: i + 1, card: kindId(k), upgraded: true, tier: 3 }]));
  const { els, texts } = readOf(pageOf(storeAt({ ...base, inner: { ...base.inner, run: { ...base.inner.run, act: 3, deck, mech: { ...base.inner.run.mech, [COURSE]: { ...(base.inner.run.mech![COURSE] as object), ore: { 1: 99, 2: 99, 3: 99, 4: 99 } } } } } } as unknown as DelveState), "phone")), names = els.filter((e) => "data-tile-name" in e.attrs);
  const cut = names.flatMap((e) => {
    const name = texts.filter((t) => around(t.el).includes(e)).map((t) => t.text).join(""), room = around(e).some((x) => "data-own-row" in x.attrs) ? 148 - 6 - 12 : 148 - 6 - 44 - 12;
    return lineW(name, 13, "display") > room ? [name] : [];
  });
  expect([names.length > 20, cut]).toEqual([true, []]);
});

// Regression (a player on a phone, 2026-12-28): WORK stood as yellow as ever beside Wren's sheet, and the press on it did nothing but shut that.
it("WORK rests while a press on it only shuts what is open, and not under its own words, which a tap presses through", () => {
  const rests = (): boolean => draw(frame("fell-row"), "phone").includes("data-work-rests"), on = (control: string | null) => ({ isConnected: true, closest: (sel: string) => (control !== null && sel.includes(`"${control}"`) ? {} : null) }) as unknown as HTMLElement;
  expect(rests()).toBe(false);
  try {
    tips.show(tips.id(), { title: "Wren", line: "You have 70 of 70 health." }, on(null), true);
    expect(rests()).toBe(true);
    tips.show(tips.id(), { title: "Work", line: "Everything on the blocks activates." }, on("work"), true);
    expect(rests()).toBe(false);
  } finally {
    tips.clear();
  }
  expect(rests()).toBe(false);
});

describe("a phone", () => {
  const was = (globalThis as { window?: unknown }).window;
  afterEach(() => void ((globalThis as { window?: unknown }).window = was));

  // 2026-12-20: one ask over the page, upright alone, a first load too, with the page still drawn under it.
  it("held on its side plays with no ask over it, and held upright is asked to turn, and nothing else", () => {
    const StandIn = (props: StageProps) => createElement("div", { "data-standin-stage": props.form ?? "desk" });
    const app = (store: Store<never>, w: number, h: number): string => {
      (globalThis as { window?: unknown }).window = { innerWidth: w, innerHeight: h, devicePixelRatio: 3, matchMedia: () => ({ matches: true }) };
      return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(PartsContext.Provider, { value: { Stage: StandIn } }, createElement(App))));
    };
    for (const s of [null, frame("fight")]) for (const [store, w, h] of ((x) => [[x, 844, 390], [x, 390, 844], [storeAt(s), 390, 844]] as const)(storeAt(s))) {
      const page = app(store as never, w, h), asks = [...page.matchAll(/ data-ask="([^"]*)"/g)].map((m) => m[1]!), said = /<p role="alert"[^>]*>(.*?)<\/p>/s.exec(page)?.[1]?.replace(/<svg.*?<\/svg>/s, "").replace(/<[^>]+>/g, "");
      expect([asks, said], `${s === null ? "the title" : "a fight"}, ${w}x${h}`).toEqual(w > h ? [[], undefined] : [["turn"], "Turn the phone."]);
    }
  });

  // DESIGN 1.1, 1.2: 2026-12-20 to 12-24 each of these pages once had a part under another or past the glass, on one size of phone.
  it("has every part of every page whole on it, none over another, each tap a finger's size and each word large enough, on the narrowest and the widest", () => {
    const names = Object.values(game.content.cards).map((c) => ({ name: c.name, wide: cardWidth(c, cardData(game, c.id)!, courseTuning(game)) })).sort((a, b) => b.name.length - a.name.length).slice(0, 7);
    const keepsake = Math.max(...Object.values(game.content.relics).map((x) => `${x.name} ${x.says ?? ""}`.length + 2));
    const pages: [string, Page][] = [];
    for (const size of [...PHONE_SIZES, PHONE_NARROW, PHONE_WIDE, { w: PHONE_NARROW.w, h: PHONE_WIDE.h }, { w: PHONE_WIDE.w, h: PHONE_NARROW.h }]) {
      const room = phoneRoom(size), past = phoneRoom(size, PAST), add = (what: string, page: Page) => void pages.push([`${what}, ${size.w}x${size.h}`, page]);
      for (const foes of [1, 3, 5]) for (const told of [0, 2]) for (const len of [4, 6, 12]) {
        const them = Array.from({ length: foes }, (_, i) => i + 1), l = phoneFightLayout({ size }, them, told, len, 0, { tall: them.map(() => tallOf("delve_wolf")) }, Math.max(foes, 4), foes, false);
        for (const raised of [false, true]) add(`${foes} foes, ${told} told, ${len} blocks${raised ? ", a card up" : ""}`, phoneFightPage(l, { hand: names.map((x) => x.name), takes: names.map((x) => x.wide), raised }));
      }
      for (const tiles of [0, 12]) for (const leftover of [0, 1]) {
        add("the map", phoneRunLayout(room, { tiles, leftover, rows: 7, widest: 3 }));
        for (const ways of [1, 3]) add("the rest", phoneRestLayout(past, { ways, tiles, leftover }));
        add("a night to choose", phoneRestLayout(past, { choosing: true, ways: 0, tiles, leftover }));
        for (const offer of [{ cards: 3, relics: 0 }, { cards: 0, relics: 3 }]) add("a reward", phoneRewardLayout(room, { kind: "fight", corner: true, ...offer, gains: 5, digOn: true, next: false, skip: true, tiles, leftover, relicChars: keepsake, openingChars: 200 }));
      }
      add("the first morning", phoneRewardLayout(room, { kind: "opening", corner: true, cards: 3, relics: 0, gains: 0, next: false, skip: true, tiles: 0, leftover: 0, relicChars: keepsake, openingChars: 200, pairs: true }));
      for (const [first, own] of [[5, 2], [3, 0]] as const) add("the stall", phoneTraderLayout(room, { first, own, keepsakes: 3, line: "", leftover: 1 }));
      for (const cards of [1, 24]) add("a night's list", phoneNightLayout(past, { cards }));
    }
    expect(pages.flatMap(([what, page]) => broken(page).map((x) => `${what}: ${x}`))).toEqual([]);
  });
});

/** What breaks the phone's rules on a page: nothing outside it, over another or too small. */
function broken({ size, parts }: Page): string[] {
  const by = (name: string | undefined): Part | undefined => parts.find((p) => p.name === name), out: string[] = [];
  const within = (a: Part, b: Part): boolean => a.in !== undefined && (a.in === b.name || ((p) => p !== undefined && within(p, b))(by(a.in)));
  const from = (r: Rect, box: Rect): Rect => ({ ...r, x: r.x - box.x, y: r.y - box.y });
  parts.forEach((p, i) => {
    const holds = by(p.in);
    if (!inside(p.r, size) || !(p.r.w > 0 && p.r.h > 0)) out.push(`${p.name} is not whole on the page`);
    if (holds !== undefined && !inside(from(p.r, holds.r), holds.r)) out.push(`${p.name} stands out of ${p.in}`);
    if ((p.kind === "control" || p.kind === "explain") && least(p.r) < TAP - 0.001) out.push(`${p.name} is ${Math.round(least(p.r))} px on its smaller side`);
    if (p.px !== undefined && p.px < (p.rules === true ? RULES_LEAST : TEXT_LEAST)) out.push(`${p.name}'s words are ${p.px} px`);
    for (const q of parts.slice(i + 1)) if ((p.layer ?? 0) >= 0 && (p.layer ?? 0) === (q.layer ?? 0) && meets(p.r, q.r) && !within(p, q) && !within(q, p)) out.push(`${p.name} stands over ${q.name}`);
  });
  return out;
}
