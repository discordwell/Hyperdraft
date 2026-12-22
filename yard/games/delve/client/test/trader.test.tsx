// The Trader's shelves (ADDENDUM-12 part 2, 2026-12-19; LN538, LN541): five cards a fight could offer, one at half price
// and marked so; her own shelf of two cards no fight gives; three keepsakes, each drawn with its price whether or not the
// gold reaches it, those out of reach dimmed and saying why. Every ware stands in the window at the sizes the game is
// played at.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { FenceView } from "../../../../packages/core/src/index.ts";
import { cardsForSale } from "../../../../packages/core/src/index.ts";
import { skinCss } from "../../../../packages/shell/src/theme/css.ts";
import { CARD_CSS } from "../../../../packages/shell/src/ui/card/style.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import { script } from "../facts.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { TAKE_OUT_WORDS } from "../takeout.tsx";
import { BAR, HALF_SLIP, OPEN_REMOVAL, SHUT_REMOVAL, removalLine, shelvesWidth, stockLine, wareSize } from "../views.tsx";
import { WAY_BACK, firstControl } from "../../../../packages/shell/src/page.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { WARE_CAP } from "../phone/pages.tsx";
import { INK, ramp, voxel } from "../skin.tsx";
import { doorstep } from "../skin/world.ts";
import { faint, wordsOn } from "./legible.ts";
import { shares } from "./palette.ts";

const frames = script(null).frames;
const frame = (id: string): DelveState => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

const boxOf = (w: number, h: number) => {
  const b = boxFor({ w, h });
  if (!b.ok) throw new Error(`no box at ${w} by ${h}`);
  return b.box;
};

/** A store over delve's client holding `s`, as the graphics loop loads a frame. */
function storeOf(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

const pageOf = (store: Store<Shape>, w = 1440, h = 900): string =>
  renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: boxOf(w, h) })));

/** Her page on a phone held across. */
const onPhone = (store: Store<Shape>): string => {
  const b = boxFor({ w: 844, h: 390 }, "phone");
  if (!b.ok) throw new Error("no box on a phone");
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(BoxContext.Provider, { value: b.box }, createElement(Page, { box: b.box }))));
};

const withGold = (s: DelveState, gold: number): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, gold } } });

const fenceOf = (s: DelveState): FenceView => {
  const v = engine.observe(s).inner.screen;
  if (v.view !== "fence") throw new Error(`not at the trader: ${v.view}`);
  return v;
};

/** The markup of the page's element that opens with `attr`, to its zone's end: the next zone, or the page's end. */
function zone(page: string, attr: string): string {
  const at = page.indexOf(attr);
  if (at < 0) return "";
  const next = ['data-zone="shop"', 'data-zone="own"', 'data-zone="keepsakes"', 'data-zone="remove"', `data-control="${TAKE_OUT.open}"`].map((z) => page.indexOf(z, at + attr.length)).filter((i) => i > at);
  return page.slice(at, next.length === 0 ? undefined : Math.min(...next));
}

const count = (s: string, of: string): number => s.split(of).length - 1;

describe("the Trader's shelves (LN538, LN541)", () => {
  const base = frame(FRAME.trader);
  const fence = fenceOf(base);
  const prices = game.content.economy.cardPrice as Readonly<Record<string, number>>;

  it("holds Spire's shop: five cards, one at half price, two of her own, three keepsakes", () => {
    expect(fence.cards).toHaveLength(5);
    expect(fence.cards.filter((c) => c.price < prices[c.card.rarity]!)).toHaveLength(1);
    expect(fence.secondShelf).toHaveLength(2);
    expect(fence.relics).toHaveLength(3);
  });

  it("draws five cards on her first shelf, the one at half price marked and its full price struck out", () => {
    const page = pageOf(storeOf(withGold(base, 999)));
    const shop = zone(page, 'data-zone="shop"');
    for (const c of fence.cards) expect(shop, c.card.name).toContain(html(c.card.name));
    expect(count(shop, "data-stock=")).toBe(0);
    expect(count(shop, "data-half-price")).toBe(1);
    expect(shop).toContain(">Half price<");
    const half = fence.cards.find((c) => c.price < prices[c.card.rarity]!)!;
    expect(shop).toMatch(new RegExp(`data-full-price=""[^>]*>${prices[half.card.rarity]}</s><span>${half.price}</span>`));
    expect(shop).toContain(html(stockLine("open", half.price, 999, "card", prices[half.card.rarity])));
    // Only the half price is struck out.
    expect(count(shop, "data-full-price")).toBe(1);
  });

  // Regression (a player at the hosted copy, 2026-12-22): the slip's foot lay on the card's name. It lies on the card's
  // frame alone (a card's words start no nearer its edge than 5 px), and the rest in the room kept over the shelf.
  it("stands the half price's slip over the card's top edge, off its name", () => {
    expect(HALF_SLIP.on).toBeLessThan(5);
    expect(HALF_SLIP.h - HALF_SLIP.on).toBeLessThanOrEqual(WARE_CAP);
    const store = storeOf(withGold(base, 999));
    for (const page of [pageOf(store), onPhone(store)]) {
      const slip = /<span data-half-price=""[^>]*style="([^"]*)"/.exec(page)?.[1] ?? "";
      expect(slip).toContain(`bottom:calc(100% - ${HALF_SLIP.on}px)`);
      expect(slip).toContain(`height:${HALF_SLIP.h}px`);
      expect(slip).not.toMatch(/(^|;)top:/);
    }
  });

  it("draws her own shelf apart, under its caption, each card at its price and none of them a fight's", () => {
    const page = pageOf(storeOf(withGold(base, 999)));
    const own = zone(page, 'data-zone="own"');
    expect(page).toContain(">Only at Tansy&#x27;s<");
    expect(page.indexOf("data-own-caption")).toBeLessThan(page.indexOf('data-zone="own"'));
    for (const c of fence.secondShelf!) {
      expect(own, c.card.name).toContain(html(c.card.name));
      expect(own, c.card.name).toContain(`<span>${c.price}</span>`);
      const def = game.content.cards[c.card.card];
      expect(def !== undefined && def.type !== "junk" && def.fenceOnly === true, c.card.name).toBe(true);
    }
    expect(zone(page, 'data-zone="shop"')).not.toContain(html(fence.secondShelf![0]!.card.name));
    // Each is bought with its own key, a control of its own.
    const keys = engine.observe(withGold(base, 999)).legal.filter((l) => l.action.t === "inner" && l.action.action.t === "buyCard" && fence.secondShelf!.some((c) => l.action.t === "inner" && l.action.action.t === "buyCard" && c.card.card === l.action.action.card));
    expect(keys).toHaveLength(2);
    for (const l of keys) expect(own).toContain(`data-action-key="${html(l.key)}"`);
  });

  it("draws every keepsake with its price, in reach or not, and says why one is out of reach", () => {
    const dear = Math.max(...fence.relics.map((r) => r.price));
    const cheap = Math.min(...fence.relics.map((r) => r.price));
    expect(cheap).toBeLessThan(dear);
    const gold = cheap;
    const s = withGold(base, gold);
    const legal = engine.observe(s).legal;
    const page = pageOf(storeOf(s));
    const kept = zone(page, 'data-zone="keepsakes"');
    expect(count(kept, "data-keepsake-ware=")).toBe(3);
    for (const r of fence.relics) {
      const ware = kept.slice(kept.indexOf(`data-keepsake-ware="${r.relic}"`));
      const one = ware.slice(0, Math.max(0, ware.indexOf("data-keepsake-ware=", 1)) || undefined);
      expect(one, r.name).toContain(html(r.name));
      expect(one, r.name).toContain(`<span>${r.price}</span>`);
      const key = legal.find((l) => l.action.t === "inner" && l.action.action.t === "buyRelic" && l.action.action.relic === r.relic)?.key;
      if (r.price <= gold) {
        expect(key, r.name).toBeDefined();
        expect(one, r.name).toContain(`data-action-key="${html(key as ActionKey)}"`);
        expect(one, r.name).toContain(html(stockLine("open", r.price, gold, "keepsake")));
      } else {
        expect(key, r.name).toBeUndefined();
        expect(one, r.name).toContain('data-stock="short"');
        expect(one, r.name).toContain(html(`${stockLine("short", r.price, gold, "keepsake")} ${r.text}`));
        expect(one, r.name).toMatch(/<button[^>]*disabled=""/);
      }
    }
  });

  it("marks a keepsake bought on this visit as bought, at rest", () => {
    const r0 = [...fence.relics].sort((a, b) => a.price - b.price)[0]!;
    const s = withGold(base, 999);
    const key = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "buyRelic" && l.action.action.relic === r0.relic)!.key;
    const store = storeOf(s);
    store.settleNow();
    expect(store.press(key)).toBeNull();
    store.settleNow();
    const kept = zone(pageOf(store), 'data-zone="keepsakes"');
    const ware = kept.slice(kept.indexOf(`data-keepsake-ware="${r0.relic}"`));
    expect(ware.slice(0, 400)).toContain('data-stock="sold"');
    expect(count(kept, "data-sold-mark")).toBe(1);
    expect(kept).toContain(html(stockLine("sold", r0.price, 0, "keepsake")));
  });

  it("stands both her rows, her line and her way out in the window at every size the game is played at", () => {
    const n = { first: fence.cards.length, own: fence.secondShelf!.length, keepsakes: fence.relics.length, removal: true };
    for (const [w, h] of [[1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]] as const) {
      const box = boxOf(w, h);
      const size = wareSize(box.size, n);
      const room = box.size.w - 32;
      // Her bust (square, a ware's height) and five cards; her own two, three keepsakes and her removal, three groups.
      const first = size.h + 36 + 5 * size.w + 4 * 14;
      const second = 6 * size.w + 3 * 14 + 2 * 36;
      const tall = 36 + 44 + 3 * 12 + 8 + 2 * (size.h + 30) + 24;
      expect([w, h, first <= room, second <= room, tall <= box.size.h - BAR - 32]).toEqual([w, h, true, true, true]);
      // Never larger than a card, and no smaller than a hand card at its least (table.tsx HAND_LEAST is 80).
      expect(size.w).toBeLessThanOrEqual(152);
      expect(size.w).toBeGreaterThanOrEqual(120);
      expect(pageOf(storeOf(base), w, h)).toContain(`width:${size.w}px`);
    }
  });
});

// ADDENDUM-13 item 3 (2026-12-20): the Mac's browser check found her page "a bare slate page". It stands in a place of
// her own, drawn in code from the voxel parts as the title's entrance is (skin/world.ts `doorstep`): the house's door at
// night and her handcart, each with its lamp, outside her shelves; under them, the night and the yard. It takes none of
// the shelves' room (the fit above holds), and keeps LN9 as the difficulty page's scene does (new-run.test.tsx).
/** The sizes the game is played at. */
const SIZES = [[1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]] as const;

/** Her scene as theatre.tsx `TraderRoom` paints it in the page at `w` by `h`: 168 rows tall, as wide as the page under the bar, and the texels her shelves leave free at each side. */
function sceneAt(w: number, h: number) {
  const fence = fenceOf(frame(FRAME.trader));
  const n = { first: fence.cards.length, own: fence.secondShelf!.length, keepsakes: fence.relics.length, removal: true };
  const box = boxOf(w, h);
  const world = Math.round((168 * box.size.w) / (box.size.h - BAR));
  const clear = Math.min(1, shelvesWidth(wareSize(box.size, n), n) / box.size.w);
  const side = Math.max(0, Math.floor((world * (1 - clear)) / 2));
  return { r: doorstep(world, 168, side), side };
}

describe("her place behind her shelves (ADDENDUM-13 item 3)", () => {
  const base = frame(FRAME.trader);
  // The door, the cart and their lamps: inks the night, the bluffs and the yard never use.
  const PIECES = [INK.lamp, INK.wine, INK.brass, INK.iron, INK.wood, INK.ash, INK.mantleDeep, INK.mist].map((ink) => new Set(ramp(ink)));

  it("draws her page over her scene, under her shelves and in none of their room, at every size", () => {
    for (const [w, h] of SIZES) {
      const page = pageOf(storeOf(base), w, h);
      expect(page, `${w}x${h}`).toContain('data-cinema="trader"');
      const scene = page.slice(page.lastIndexOf("<div", page.indexOf('data-cinema="trader"')), page.indexOf('data-cinema="trader"'));
      expect(scene).toContain("position:absolute");
      expect(scene).toContain("z-index:-1");
    }
  });

  it("keeps LN9 in the scene at every size, and leaves no texel unpainted", () => {
    for (const [w, h] of SIZES) {
      const { r } = sceneAt(w, h);
      expect(r.pixels.every(Boolean), `${w}x${h}`).toBe(true);
      const counts = new Map<string, number>();
      for (const ink of r.pixels) counts.set(ink, (counts.get(ink) ?? 0) + 1);
      const { failed, report } = shares(counts);
      expect(failed, `${w}x${h} ${report}`).toBe(false);
    }
  });

  it("stands her door and her cart, and their lamps, outside her shelves at every size, and draws them where a side holds them", () => {
    let drawn = 0;
    for (const [w, h] of SIZES) {
      const { r, side } = sceneAt(w, h);
      const at = r.pixels.flatMap((ink, i) => (PIECES.some((p) => p.has(ink)) ? [i % r.w] : []));
      expect(at.filter((x) => x >= side && x < r.w - side), `${w}x${h}, ${side} texels free at each side`).toEqual([]);
      const door = r.pixels.filter((ink) => ramp(INK.wine).includes(ink)).length;
      const cart = r.pixels.filter((ink) => ramp(INK.mantleDeep).includes(ink)).length;
      if (side >= 19) {
        expect([door, cart].every((k) => k > 5), `${w}x${h}: door ${door}, cart ${cart}`).toBe(true);
        drawn++;
      }
    }
    // The sizes most played at hold both; at 1024 by 768 her shelves take all but a few texels, and the night and the yard stand alone.
    expect(drawn).toBeGreaterThanOrEqual(3);
  });
});

// ADDENDUM-12 part 3 (2026-12-19; LN539): her removal is an offer with its price; her deck opens over her page only on a
// press of it, and its Back (or Escape) shuts it with no card taken out and no gold spent.
describe("her removal behind a press, with a way back (LN539)", () => {
  const base = withGold(frame(FRAME.trader), 999);
  const removeKeys = (s: DelveState) => engine.observe(s).legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard");
  const runOf = (store: Store<Shape>) => {
    const run = store.getSnapshot().obs!.inner.run;
    return { gold: run.gold, deck: run.deck.map((c) => c.uid as unknown as number).sort((a, b) => a - b) };
  };

  it("shows her removal as an offer with its price, and her deck nowhere until it is pressed", () => {
    const fence = fenceOf(base);
    const page = pageOf(storeOf(base));
    expect(page).toContain(`data-control="${TAKE_OUT.open}"`);
    expect(page).toContain('data-removal="open"');
    expect(page).toContain(html(removalLine("open", fence.removalPrice, 999)));
    const offer = page.slice(page.indexOf('data-removal="open"'));
    expect(offer.slice(0, offer.indexOf('data-move-on="leave"'))).toContain(`<span>${fence.removalPrice}</span>`);
    expect(page).not.toContain('data-zone="remove"');
    expect(page).not.toContain('data-region="take-out"');
    for (const l of removeKeys(base)) expect(page, l.key).not.toContain(`data-action-key="${html(l.key)}"`);
    // Its cards are reached through the offer, which the page draws (gfx/run.ts holds every gesture's first control).
    for (const l of removeKeys(base)) expect(firstControl(client.gestures(l, engine.observe(base)), (at) => page.includes(at.slice(1, -1)))).toBe(`[data-control="${TAKE_OUT.open}"]`);
  });

  it("opens her deck on a press, and Back shuts it: no card out, no gold spent", () => {
    const store = storeOf(base);
    const was = runOf(store);
    store.send({ kind: "local", msg: OPEN_REMOVAL });
    const open = pageOf(store);
    expect(open).toContain('data-region="take-out"');
    expect(open).toContain(`data-control="${WAY_BACK}"`);
    // Regression (his phone, 2026-12-22): a second quick tap where the offer had been took a card out. No card's removal is
    // on the page before the card is picked.
    expect(removeKeys(base).length).toBeGreaterThan(0);
    for (const l of removeKeys(base)) {
      const via = client.gestures(l, engine.observe(base)) as { readonly via: readonly string[] };
      expect(open, l.key).toContain(via.via[1]!.slice(1, -1));
      expect(open, l.key).not.toContain(`data-action-key="${html(l.key)}"`);
    }
    store.send({ kind: "local", msg: SHUT_REMOVAL });
    const shut = pageOf(store);
    expect(shut).not.toContain('data-region="take-out"');
    expect(runOf(store)).toEqual(was);
    expect(store.getSnapshot().obs!.inner.screen.view).toBe("fence");
  });

  it("shuts her deck on Escape too, with nothing taken", () => {
    const store = storeOf(base);
    const was = runOf(store);
    store.send({ kind: "local", msg: OPEN_REMOVAL });
    expect(pageOf(store)).toContain('data-region="take-out"');
    store.send({ kind: "cancel" });
    expect(pageOf(store)).not.toContain('data-region="take-out"');
    expect(runOf(store)).toEqual(was);
  });

  it("takes out the card picked in the opened deck, for its price, and shows that card in the offer's place", () => {
    const store = storeOf(base);
    const was = runOf(store);
    const price = fenceOf(base).removalPrice;
    store.send({ kind: "local", msg: OPEN_REMOVAL });
    const one = removeKeys(base)[0]!;
    const uid = one.action.t === "inner" && one.action.action.t === "removeCard" ? (one.action.action.card as unknown as number) : -1;
    store.settleNow();
    expect(store.press(one.key)).toBeNull();
    store.settleNow();
    const now = runOf(store);
    expect(now.gold).toBe(was.gold - price);
    expect(now.deck).toEqual(was.deck.filter((u) => u !== uid));
    const page = pageOf(store);
    expect(page).not.toContain('data-region="take-out"');
    expect(page).toContain(`data-removed="${uid}"`);
    expect(page).not.toContain(`data-control="${TAKE_OUT.open}"`);
  });

  it("says why the offer cannot be pressed when the gold does not reach it", () => {
    const poor = withGold(frame(FRAME.trader), 40);
    const price = fenceOf(poor).removalPrice;
    expect(removeKeys(poor)).toHaveLength(0);
    const page = pageOf(storeOf(poor));
    expect(page).toContain('data-removal="short"');
    expect(page).toContain(html(removalLine("short", price, 40)));
    expect(page).toMatch(new RegExp(`data-control="${TAKE_OUT.open}"[^>]*disabled=""|disabled=""[^>]*data-control="${TAKE_OUT.open}"`));
  });
});

// ADDENDUM-15 item 1 (2026-12-20): the Mac's browser check of the hosted b5251c643 found her removal's page unreadable,
// its heading ("Pick the card Tansy takes out of your deck, for 75 gold.") and every price off-white on off-white. The
// fault is a class (LN523): words drawn in an ink that was never chosen for what stands under them. Every run of words
// on each of her pages is measured off its markup against what it stands on (test/legible.ts: the shell's stylesheets,
// every fill and opacity composited, her scene's inks behind words with no fill of their own), held to WCAG AA.
describe("her words read on what they stand on (ADDENDUM-15 item 1, LN523)", () => {
  const css = skinCss(voxel) + CARD_CSS;
  /** Every ink of her scene under her shelves at `w` by `h`: the band between the door's side and the cart's. */
  const behindAt = (w: number, h: number): string[] => {
    const { r, side } = sceneAt(w, h);
    const inks = new Set<string>();
    for (let i = 0; i < r.pixels.length; i++) if (i % r.w >= side && i % r.w < r.w - side) inks.add(r.pixels[i]!);
    return [...inks];
  };
  const read = (store: Store<Shape>, w = 1440, h = 900) => wordsOn(pageOf(store, w, h), css, behindAt(w, h));

  it("reads a rule whose brackets hold a selector of their own, and ends", () => {
    // Regression (2026-12-22): the shell's css came to hold such a rule, and reading any page never ended.
    const rule = `.dim:not([data-region="shelf"] *) { color: var(--paper); }`;
    const at = (region: string) => faint(wordsOn(`<div data-region="${region}" style="background:var(--paper);color:var(--on-paper)"><span class="dim">75</span></div>`, `${css}\n${rule}`));
    expect(at("shelf")).toEqual([]);
    expect(at("page")).toHaveLength(1);
  });

  it("finds words in the paper ink on paper, and words on a scene too light for them", () => {
    const words = (markup: string, behind: string[] = []) => faint(wordsOn(markup, css, behind));
    expect(words('<div style="background:var(--paper)"><h2>Pick a card</h2><span>75</span></div>')).toEqual([`Pick a card: 1 < 4.5 (${INK.paper} on ${INK.paper})`, `75: 1 < 4.5 (${INK.paper} on ${INK.paper})`]);
    expect(words('<div style="background:var(--paper);color:var(--on-paper)"><span>75</span></div>')).toEqual([]);
    expect(words("<span>75</span>")).toEqual([]);
    expect(words("<span>75</span>", [INK.stone])).toEqual([`75: 2.27 < 4.5 (${INK.paper} on ${INK.stone})`]);
    expect(words('<span style="background:var(--paper);color:var(--on-paper)">75</span>', [INK.stone])).toEqual([]);
    expect(words('<div style="opacity:0.5"><span>75</span></div>')).toHaveLength(1);
    expect(wordsOn('<button disabled="" style="opacity:0.2">Buy</button>', css)[0]!.off).toBe(true);
    expect(wordsOn('<span role="img" aria-label="Pick is out of your deck" style="opacity:0.2">Pick</span>', css)[0]!.off).toBe(true);
  });

  it("reads every word of the opened deck over her page", () => {
    const store = storeOf(withGold(frame(FRAME.trader), 999));
    store.send({ kind: "local", msg: OPEN_REMOVAL });
    const runs = read(store);
    expect(runs.filter((r) => r.text === TAKE_OUT_WORDS.trader.ask)).toHaveLength(1);
    expect(faint(runs)).toEqual([]);
  });

  it("reads every word of her page over her scene, at every size, whatever the gold reaches", () => {
    const base = frame(FRAME.trader);
    const fence = fenceOf(base);
    const prices = [...cardsForSale(fence).map((c) => c.slot.price), ...fence.relics.map((r) => r.price), fence.removalPrice];
    for (const gold of [999, 40]) {
      for (const [w, h] of SIZES) {
        const runs = read(storeOf(withGold(base, gold)), w, h);
        // Her line, her own shelf's caption, and the price of every ware are read, and none of them reads faint.
        expect(runs.filter((r) => r.text === "Only at Tansy's"), `${gold} gold, ${w}x${h}`).toHaveLength(1);
        for (const p of prices) expect(runs.some((r) => r.text === String(p)), `${p} at ${gold} gold`).toBe(true);
        expect(faint(runs), `${gold} gold, ${w}x${h}`).toEqual([]);
      }
    }
  });

  // Regression (a player at the hosted copy, 2026-12-22): a keepsake out of reach was dimmed twice, by the page and by
  // the shell's disabled button, to a quarter of its ink, and its name could not be read.
  it("reads the name of every ware the gold does not reach, on the desk and on a phone", () => {
    const base = withGold(frame(FRAME.trader), 40);
    const fence = fenceOf(base);
    expect(Math.min(...fence.relics.map((r) => r.price))).toBeGreaterThan(40);
    const phone = wordsOn(onPhone(storeOf(base)), css);
    for (const [on, runs] of [["desk", read(storeOf(base))], ["phone", phone]] as const)
      for (const name of [...fence.relics.map((r) => r.name), ...(on === "desk" ? ["Take a card out"] : [])]) {
        const said = runs.filter((r) => r.text === name);
        expect(said, `${on}: ${name}`).toHaveLength(1);
        expect(said[0]!.ratio, `${on}: ${name}, ${said[0]!.ink} on ${said[0]!.under}`).toBeGreaterThanOrEqual(4.5);
      }
  });

  it("reads her page after a buy and after her removal, the card she took out in the offer's place", () => {
    const base = withGold(frame(FRAME.trader), 999);
    const legal = engine.observe(base).legal;
    const buy = legal.find((l) => l.action.t === "inner" && l.action.action.t === "buyCard")!;
    const bought = storeOf(base);
    bought.settleNow();
    expect(bought.press(buy.key)).toBeNull();
    bought.settleNow();
    expect(faint(read(bought))).toEqual([]);
    const removed = storeOf(base);
    removed.send({ kind: "local", msg: OPEN_REMOVAL });
    removed.settleNow();
    expect(removed.press(legal.find((l) => l.action.t === "inner" && l.action.action.t === "removeCard")!.key)).toBeNull();
    removed.settleNow();
    const page = pageOf(removed);
    expect(page).toContain("data-removed=");
    expect(faint(read(removed))).toEqual([]);
  });
});

// ADDENDUM-15 item 3 (2026-12-20; the coordinator after the Mac's browser check of the hosted b5251c643: "let it stay
// open until the player leaves"): her shop closed by itself once a buy or her removal left nothing the gold reached (the
// map's rule that a page with one way on goes on, core run/fence.ts `leaveIfOneWay`). It stays open until Leave.
describe("her shop stays open until the player leaves (ADDENDUM-15 item 3)", () => {
  const base = frame(FRAME.trader);
  const fence = fenceOf(base);
  const inner = (s: DelveState) => engine.observe(s).legal.flatMap((l) => (l.action.t === "inner" ? [{ key: l.key, a: l.action.action }] : []));
  const press = (s: DelveState, key: ActionKey): DelveState => {
    const r = engine.step(s, key);
    if (!r.ok) throw new Error(r.reason);
    return r.state;
  };
  const leftOpen = (s: DelveState) => {
    expect(engine.observe(s).inner.screen.view).toBe("fence");
    expect(inner(s).map((x) => x.a.t)).toEqual(["leaveFence"]);
    const page = pageOf(storeOf(s));
    expect(page).toContain('data-region="fence"');
    expect(page).toContain('data-move-on="leave"');
    const on = press(s, inner(s)[0]!.key);
    expect(engine.observe(on).inner.screen.view).not.toBe("fence");
    expect(engine.observe(on).inner.run.gold).toBe(engine.observe(s).inner.run.gold);
  };

  it("keeps her page after the last card the gold reaches is bought, Leave its one way on", () => {
    const cheapest = Math.min(...cardsForSale(fence).map((c) => c.slot.price));
    expect(cheapest).toBeLessThan(fence.removalPrice);
    const s = withGold(base, cheapest);
    const buy = inner(s).find((x) => x.a.t === "buyCard")!;
    leftOpen(press(s, buy.key));
  });

  it("keeps her page after her removal leaves nothing the gold reaches", () => {
    const s = withGold(base, fence.removalPrice);
    const out = inner(s).find((x) => x.a.t === "removeCard")!;
    const after = press(s, out.key);
    expect(engine.observe(after).inner.run.gold).toBe(0);
    leftOpen(after);
  });
});
