// The Trader's stall (2026-12-22; BRIEF 5.103, own.md): four cards a fight could give, each for a card of Wren's of the
// same rarity, dragged onto it from the pack beside them; her own two cards no fight gives and three keepsakes, for gold,
// each drawn with its price whether or not the gold reaches it (ADDENDUM-12 part 2, 2026-12-19; LN538, LN541). Every ware
// and the whole pack stand in the window at the sizes the game is played at.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { TURN_MS, standing, turnOf } from "../../../../packages/shell/src/app/turn.ts";
import type { ActionKey, GameClient, GameShape, Touched } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { BoxContext } from "../../../../packages/shell/src/app/box.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import type { FenceView } from "../../../../packages/core/src/index.ts";
import { skinCss } from "../../../../packages/shell/src/theme/css.ts";
import { blockCss } from "../blocks.ts";
import { CARD_CSS } from "../../../../packages/shell/src/ui/card/style.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveAction, DelveState, Shape } from "../shape.tsx";
import { FRAME } from "../shape.tsx";
import { OPEN_REMOVAL, SHUT_REMOVAL, inMetal, letGoAt, packKinds, pressed, removalLine, stallLayout, stallOf, staysIn, tradeLine, waysToPay, worthLine } from "../stall.tsx";
import { TRADE } from "../trade.tsx";
import { WAY_BACK, firstControl } from "../../../../packages/shell/src/page.ts";
import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
import { WALL, overBelt } from "../frame/room.ts";
import { PRICE_TAG, goneWords, stockLine } from "../views.tsx";
import { STRIP } from "../listed.tsx";
import { faceOf } from "../table.tsx";
import { drags } from "../../../../packages/shell/src/ui/drag.ts";
import { DROP, ZONE } from "../shape.tsx";
import { INK, ramp, voxel } from "../skin.tsx";
import { CRUSHER, IN_MOUTH, OVER_STONES } from "../skin/stall.ts";
import { roadside } from "../skin/world.ts";
import type { Place } from "../shape.tsx";
import { faint, wordsOn } from "./legible.ts";
import { shares } from "./palette.ts";
import { script } from "./scripted.ts";
import { goodsOf } from "./control-of.ts";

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

/** `s` with Hard's Rubble in the pack, a card that never leaves it. */
const withRubble = (s: DelveState): DelveState => {
  const run = s.inner.run;
  return { ...s, inner: { ...s.inner, run: { ...run, deck: { ...run.deck, 9999: { ...Object.values(run.deck)[0]!, uid: 9999, card: "delve_rubble", tier: 0 } } } } } as unknown as DelveState;
};

const fenceOf = (s: DelveState): FenceView => {
  const v = engine.observe(s).inner.screen;
  if (v.view !== "fence") throw new Error(`not at the trader: ${v.view}`);
  return v;
};

/** The markup of the page's element that opens with `attr`, to its zone's end: the next zone, or the page's end. */
function zone(page: string, attr: string): string {
  const at = page.indexOf(attr);
  if (at < 0) return "";
  const next = ['data-zone="shop"', 'data-removal=', 'data-zone="own"', 'data-zone="keepsakes"', 'data-zone="hand"'].map((z) => page.indexOf(z, at + attr.length)).filter((i) => i > at);
  return page.slice(at, next.length === 0 ? undefined : Math.min(...next));
}

const count = (s: string, of: string): number => s.split(of).length - 1;

// 2026-12-23, as asked: "a ware under the pointer comes up a little from the shelf", seen and heard together.
describe("a ware the pointer comes to", () => {
  const s = withGold(frame(FRAME.trader), 80);

  it("comes up off its shelf, its price left on the board, where it can be taken", () => {
    for (const page of [pageOf(storeOf(s)), onPhone(storeOf(s))]) {
      const up = [...page.matchAll(/<button([^>]*)><span data-comes-up=""/g)].map((m) => m[1]!);
      expect(up).toHaveLength(9);
      // The two cards and the three keepsakes for gold: those 80 gold does not reach stay down.
      const fence = fenceOf(s);
      expect(up.filter((b) => /disabled/.test(b))).toHaveLength([...fence.secondShelf!, ...fence.relics].filter((x) => x.price > 80).length);
      for (const ware of page.split("data-comes-up").slice(1)) expect(ware.slice(0, ware.indexOf("</button>"))).not.toContain('style="display:inline-flex;align-items:center;gap:3px;font-size:var(--fs-md)');
    }
  });

  it("is quicker at Fast, and stays where it is with motion off and at Instant", () => {
    const up = (set: Parameters<Store<Shape>["setSettings"]>[0]): string | undefined => {
      const store = storeOf(s);
      store.setSettings(set);
      return /translate:0 -8px;[^}]*transition:translate (\d+)ms/.exec(pageOf(store))?.[1];
    };
    expect([up({ speed: "normal", motion: "full" }), up({ speed: "fast", motion: "full" }), up({ speed: "instant", motion: "full" }), up({ speed: "normal", motion: "reduced" })]).toEqual(["220", "110", undefined, undefined]);
  });

  it("is heard as it comes up, a card of hers as the hand's are, and no button the pointer passes is", () => {
    const over = (on: Touched) => client.audio !== null && "touch" in client.audio ? (client.audio.touch?.("over", on)?.sound ?? null) : null;
    expect([over({ kind: "card", id: "3001", zone: "shop" }), over({ kind: "card", id: "3101", zone: "shop" }), over({ kind: "control", id: "buyRelic:lantern" })]).toEqual(["stall.lift", "stall.lift", "stall.lift"]);
    expect([over({ kind: "card", id: "3", zone: ZONE.hand }), over({ kind: "control", id: "leaveFence" }), over({ kind: "control", id: TAKE_OUT.open })]).toEqual(["card.over", null, null]);
  });
});

describe("the Trader's shelves (LN538, LN541)", () => {
  const base = frame(FRAME.trader);
  const fence = fenceOf(base);

  it("holds four cards to trade for, none with a price, two of her own and three keepsakes", () => {
    expect(fence.cards.map((c) => c.price)).toEqual([0, 0, 0, 0]);
    expect(fence.trade).toEqual({ starter: 75 });
    expect(fence.secondShelf).toHaveLength(2);
    expect(fence.relics).toHaveLength(3);
  });

  it("draws the four with what pays for each in its tooltip, what pays where a price would be, and no press that takes one", () => {
    const page = pageOf(storeOf(withGold(base, 999)));
    const shop = zone(page, 'data-zone="shop"');
    expect(count(shop, "data-trade=")).toBe(4);
    for (const c of fence.cards) {
      expect(shop, c.card.name).toContain(html(c.card.name));
      expect(shop, c.card.name).toContain(html(tradeLine(c, 75)));
      expect(shop, c.card.name).toContain(`data-drop="${DROP.trade(c.card.card)}"`);
    }
    expect(count(shop, 'data-lit="rest"')).toBe(4);
    expect(shop).not.toContain("data-action-key");
    // A card for a card is drawn where a ware for gold has its price, on her traded row alone (the coordinator, 2026-12-22).
    expect(count(shop, "data-card-for-card")).toBe(4);
    expect(count(page, "data-card-for-card")).toBe(4);
    expect(shop).not.toContain('data-value-of="gold"');
  });

  it("draws her own shelf apart, under its caption, each card at its price and none of them a fight's", () => {
    const page = pageOf(storeOf(withGold(base, 999)));
    const own = zone(page, 'data-zone="own"');
    expect(own).toContain('data-caption="own"');
    expect(own.indexOf('data-caption="own"')).toBeLessThan(own.indexOf("data-ware="));
    for (const c of fence.secondShelf!) {
      expect(own, c.card.name).toContain(html(c.card.name));
      expect(own, c.card.name).toContain(`<span>${c.price}</span>`);
      const def = game.content.cards[c.card.card];
      expect(def !== undefined && def.type !== "junk" && def.fenceOnly === true, c.card.name).toBe(true);
    }
    expect(zone(page, 'data-zone="shop"')).not.toContain(html(fence.secondShelf![0]!.card.name));
    // Each is bought with its own key, by the button a press on it brings.
    const keys = engine.observe(withGold(base, 999)).legal.filter((l) => l.action.t === "inner" && l.action.action.t === "buyCard" && fence.secondShelf!.some((c) => l.action.t === "inner" && l.action.action.t === "buyCard" && c.card.card === l.action.action.card));
    expect(keys).toHaveLength(2);
    for (const l of keys) expect(own).toContain(goodsOf(l.key));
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
        expect(one, r.name).toContain(goodsOf(key!));
        expect(one, r.name).toContain(html(stockLine("open", r.price, gold, "keepsake")));
      } else {
        expect(key, r.name).toBeUndefined();
        expect(one, r.name).toContain('data-stock="short"');
        expect(one, r.name).toContain(html(`${stockLine("short", r.price, gold, "keepsake")} ${r.text}`));
        expect(one, r.name).toMatch(/<button[^>]*disabled=""/);
      }
    }
  });

  // As asked (2026-12-24): 16 at least. Regression: a list's rows stood at 14.1 to 15.5 px at a desk, Wall on Wall and Leave a Gap among them.
  it("writes the name and the words of every card of the pack at 16 px on the glass at least, at every desk size", () => {
    for (const [w, h] of [[1024, 768], [1280, 720], [1440, 900], [1728, 934], [1920, 1080]] as const) {
      const rows = pageOf(storeOf(base), w, h).split("data-strip=").slice(1).map((row) => row.slice(0, row.indexOf("</button>")));
      const sizes = rows.map((row) => [...row.matchAll(/font-size:([\d.]+)px/g)].map((m) => Number(m[1]) * boxOf(w, h).scale));
      expect(rows.length, `${w}x${h}`).toBeGreaterThan(5);
      expect(Math.min(...sizes.map((s) => s.length)), `${w}x${h}`).toBeGreaterThanOrEqual(2);
      expect(Math.min(...sizes.flat()), `${w}x${h}`).toBeGreaterThanOrEqual(16);
    }
  });

  // 2026-12-23, as asked: "the empty place is left standing empty". It stood faded under a mark until then.
  it("leaves the place of a keepsake bought on this visit empty, and says where it is", () => {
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
    expect(count(kept, "data-empty")).toBe(1);
    expect(count(kept, 'data-art="relic/')).toBe(2);
    expect(kept).not.toContain(`data-art="relic/${r0.relic}"`);
    expect(kept).toContain(html(stockLine("sold", r0.price, 0, "keepsake")));
  });

  it("stands her wares and the whole pack in the window, side by side, at every size the game is played at", () => {
    const n = { first: fence.cards.length, own: fence.secondShelf!.length, keepsakes: fence.relics.length };
    // Cards of two and three blocks among them, which stand as wide as they are (2026-12-24).
    const shelves = [[[1, 1, 1, 1], [1, 1]], [[1, 3, 1, 1], [1, 1]], [[2, 1, 1, 1], [1, 2]], [[3, 1, 2, 1], [1, 3]], [[1, 1, 1, 1], [3, 1]]] as const;
    for (const [w, h] of [[1024, 768], [1280, 720], [1366, 768], [1440, 900], [1728, 934], [1920, 1080]] as const) for (const [first, own] of shelves) {
      const box = boxOf(w, h);
      const l = stallLayout(box.size, { ...n, takes: { first, own } });
      const { h: high } = overBelt(box.size, "desk"), room = { w: box.size.w - WALL.desk + 8, h: high };
      expect([w, h, l.stall + 16 + l.pack.w <= room.w - 32]).toEqual([w, h, true]);
      // Everything stands in the window, and nothing over anything else: the tag under a ware is on its shelf's board.
      const all = [...[...l.first, ...l.own, ...l.keepsakes].map((r) => ({ ...r, h: r.h + 30 })), l.crusher, l.her.plate, { ...l.leave, w: 100, h: 44 }, { x: room.w - 16 - l.pack.w, y: 16, ...l.pack }];
      for (const [i, a] of all.entries()) {
        expect([w, h, i, a.x >= 16 && a.x + a.w <= room.w - 16 + 0.5, a.y >= 0 && a.y + a.h <= room.h - 16 + 0.5]).toEqual([w, h, i, true, true]);
        for (const b of all.slice(i + 1)) expect(a.x + a.w <= b.x + 0.5 || b.x + b.w <= a.x + 0.5 || a.y + a.h <= b.y + 0.5 || b.y + b.h <= a.y + 0.5, `${w}x${h}: ${JSON.stringify([a, b])}`).toBe(true);
      }
      // A keepsake's name keeps room to be read in.
      expect(l.keepsake.w).toBeGreaterThanOrEqual(54);
      // Never larger than a card, and no smaller than a hand card at its least (table.tsx HAND_LEAST is 80).
      expect(l.ware.w).toBeLessThanOrEqual(152);
      expect(l.ware.w).toBeGreaterThanOrEqual(80);
      // The pack has room for a card with its words beside its picture, in two columns from 1440 on.
      expect(l.pack.w).toBeGreaterThanOrEqual((w >= 1440 ? 2 : 1) * (STRIP.wide + 8) + 8);
      expect(pageOf(storeOf(base), w, h)).toContain(`width:${l.ware.w}px`);
    }
  });
});

// 2026-12-22 (BRIEF 5.103): the trade itself, off the page's own words for it. A card held lights what it pays for.
describe("a card of the pack held at her stall", () => {
  /** Every card the pack's list stands for on `page`: those just alike stand once. */
  const packed = (page: string): number[] => [...page.matchAll(/data-pack-card="([\d ]+)"/g)].flatMap((m) => m[1]!.split(" ").map(Number));
  const base = withGold(frame(FRAME.trader), 999);
  type Card = DelveState["inner"]["run"]["deck"][keyof DelveState["inner"]["run"]["deck"]];
  /** The stall with one card of each rarity in the pack, by the ids of the pool, none of them one she shows. */
  const stocked = (s: DelveState, tier = 0): DelveState => {
    const shown = new Set<string>(fenceOf(s).cards.map((c) => c.card.card));
    const first = Object.values(s.inner.run.deck)[0]! as Card;
    const deck: Record<string, Card> = { ...(s.inner.run.deck as Record<string, Card>) };
    for (const [i, rarity] of (["common", "uncommon", "rare"] as const).entries()) {
      const card = Object.entries(game.content.cards).find(([id, d]) => d.type !== "junk" && d.rarity === rarity && d.fenceOnly !== true && !shown.has(id))![0];
      deck[String(9001 + i)] = { ...first, uid: 9001 + i, card, tier } as unknown as Card;
    }
    return { ...s, inner: { ...s.inner, run: { ...s.inner.run, deck } } } as unknown as DelveState;
  };
  const COMMON = 9001;
  const UNCOMMON = 9002;
  const stall = (s: DelveState) => stallOf(engine.observe(s), engine.observe(s).legal)!;
  /** The page while `uid` is held, `over` a target or none. */
  const holding = (s: DelveState, uid: number, over: string | null = null): string => {
    const store = storeOf(s);
    drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 96, h: 134, over });
    try {
      return pageOf(store);
    } finally {
      drags.set(null);
    }
  };
  /** How each card of hers stands on `page`, by its id. */
  const litOn = (page: string): Record<string, string> => Object.fromEntries([...page.matchAll(/data-trade="([^"]+)"(?: data-stock="[^"]*")? data-lit="([^"]+)"/g)].map((m) => [m[1]!, m[2]!]));
  const starterOf = (s: DelveState): number => stall(s).pack.find((c) => c.card.rarity === "starter" && c.worth !== null && fenceOf(s).cards.some((x) => stall(s).trade(c.uid, x.card.card) !== null))!.uid;

  it("lights hers of the same rarity and leaves the others dark", () => {
    const s = stocked(base);
    for (const [uid, rarity] of [[COMMON, "common"], [UNCOMMON, "uncommon"], [9003, "rare"]] as const) {
      const lit = litOn(holding(s, uid));
      for (const c of fenceOf(s).cards) expect(lit[c.card.card], `${rarity} on ${c.card.name}`).toBe(c.card.rarity === rarity ? "lit" : "dark");
    }
  });

  it("says a starting card takes gold with it for a common, on the tag under each, and lights none without the gold", () => {
    const uid = starterOf(base);
    const page = holding(base, uid);
    const commons = fenceOf(base).cards.filter((c) => c.card.rarity === "common");
    expect(commons.length).toBeGreaterThan(0);
    for (const c of commons) {
      expect(litOn(page)[c.card.card]).toBe("lit");
      const ware = page.slice(page.indexOf(`data-trade="${c.card.card}"`));
      expect(ware.slice(0, (ware.indexOf("data-trade=", 1) + ware.length + 1) % (ware.length + 1) || undefined)).toContain("<span>75</span>");
    }
    expect(Object.values(litOn(holding(withGold(base, 74), uid)))).not.toContain("lit");
  });

  it("shows hers in the metal of the card held, as it comes into the pack", () => {
    const s = stocked(base, 2);
    const c = fenceOf(s).cards.find((x) => x.card.rarity === "common")!;
    const as = inMetal(c.card, 2, engine.observe(s).inner);
    expect(as.tier).toBe(2);
    const store = storeOf(s);
    const sent = letGoAt(stall(s), COMMON, DROP.trade(c.card.card));
    if (sent?.kind !== "act") throw new Error("the drop makes no trade");
    expect(store.press(sent.key)).toBeNull();
    store.settleNow();
    const deck = store.obs()!.inner.run.deck;
    const got = deck.find((x) => x.card === c.card.card)!;
    expect([got.tier, got.text]).toEqual([2, as.text]);
    expect(deck.some((x) => (x.uid as unknown as number) === COMMON)).toBe(false);
    expect(deck).toHaveLength(engine.observe(s).inner.run.deck.length);
    expect(store.obs()!.inner.run.gold).toBe(999);
    // Its place on the shelf stands empty, and what came is marked in the pack.
    expect(litOn(pageOf(store))[c.card.card]).toBe("sold");
    expect(count(zone(pageOf(store), 'data-zone="shop"'), "data-empty")).toBe(1);
    expect(count(zone(pageOf(store), 'data-zone="shop"'), "data-card-uid=")).toBe(3);
  });

  it("goes back from anywhere else: on a dark card of hers, on her own shelf, on the ground, and while nothing is there", () => {
    const s = stocked(base);
    const uncommon = fenceOf(s).cards.find((c) => c.card.rarity === "uncommon");
    for (const target of [null, "", "block:0", ...(uncommon === undefined ? [] : [DROP.trade(uncommon.card.card)]), DROP.trade(fenceOf(s).secondShelf![0]!.card.card)]) expect(letGoAt(stall(s), COMMON, target), String(target)).toBeNull();
  });

  // 2026-12-23, as asked: a list of cards is read without pointing at it, so it scrolls and never draws a card smaller or part of
  // what one says.
  it("says of every kind of card in the pack all it does, once with how many there are", () => {
    const s = stocked(base), o = engine.observe(s).inner;
    const kinds = packKinds(stall(s), o);
    expect(kinds.flatMap((k) => k.uids).length).toBe(o.run.deck.length);
    for (const draw of [pageOf, onPhone]) {
      const strips = zone(draw(storeOf(s)), 'data-zone="hand"').split("data-pack-card=").slice(1);
      expect(strips).toHaveLength(kinds.length);
      for (const [i, { c, uids }] of kinds.entries()) {
        const said = strips[i]!.replace(/<[^>]*>/g, "").replaceAll("&#x27;", "'");
        const { first = "", text } = faceOf(c.card, c.uid, o).face;
        for (const word of `${first} ${text}`.split(/[\s.,:;]+/)) expect(said, c.card.name).toContain(word);
        expect(strips[i]!.includes(`data-alike="${uids.length}"`), c.card.name).toBe(uids.length > 1);
      }
    }
  });

  it("trades nothing and takes nothing out by a press on a card of the pack", () => {
    const page = pageOf(storeOf(base));
    const pack = zone(page, 'data-zone="hand"');
    expect(packed(pack).sort()).toEqual(engine.observe(base).inner.run.deck.map((c) => c.uid as unknown as number).sort());
    for (const l of engine.observe(base).legal) if (l.action.t === "inner" && (l.action.action.t === "tradeCard" || l.action.action.t === "removeCard")) expect(page, l.key).not.toContain(`data-action-key="${html(l.key)}"`);
  });

  it("reaches every trade by a drag of that card, and every card taken out through the crusher's press (gestures.tsx)", () => {
    const o = engine.observe(base);
    const page = pageOf(storeOf(base));
    const on = (at: string): boolean => page.includes(at.slice(1, -1));
    let seen = 0;
    for (const l of o.legal) {
      if (l.action.t !== "inner" || (l.action.action.t !== "tradeCard" && l.action.action.t !== "removeCard")) continue;
      const g = client.gestures(l, o);
      if (l.action.action.t === "removeCard") expect(firstControl(g, on)).toBe(`[data-control="${TAKE_OUT.open}"]`);
      else expect(g.kind === "drag" && on(g.to) && page.includes(/^\[([^\]]*)\]/.exec(g.from)![1]!), l.key).toBe(true);
      seen++;
    }
    expect(seen).toBeGreaterThan(0);
  });
});

// Regression (a player at the hosted copy, 2026-12-22): a press on one of hers lit the cards that pay for it, and a press on
// one of those put the light out and did nothing. The second press lays the two side by side with the price, and one button
// trades them; no press before that one spends anything.
describe("a trade by presses", () => {
  const base = withRubble(withGold(frame(FRAME.trader), 999));
  const stall = (s: DelveState) => stallOf(engine.observe(s), engine.observe(s).legal)!;
  const s0 = stall(base);
  const starter = s0.pack.find((c) => (c.worth?.gold ?? 0) > 0 && s0.first.some((x) => s0.trade(c.uid, x.slot.card.card) !== null))!;
  const hers = s0.first.find((x) => s0.trade(starter.uid, x.slot.card.card) !== null)!.slot.card;
  const key = s0.trade(starter.uid, hers.card)!;
  const RUBBLE = 9999;
  /** Presses what `on` says as the page's own button does. */
  const press = (store: Store<Shape>, on: Parameters<typeof pressed>[2]) =>
    store.send({ kind: "local", msg: { t: "picked", pick: pressed(stallOf(store.obs()!, store.obs()!.legal)!, store.getSnapshot().model.picked ?? null, on) } });
  /** The cards of the pack that stand lit on `page`. */
  const litPack = (page: string) => new Set([...page.matchAll(/data-pack-card="([\d ]+)" data-lit="lit"/g)].flatMap((m) => m[1]!.split(" ").map(Number)));

  it("lays hers and yours side by side with the price at the second press, in either order, and trades at the button", () => {
    for (const draw of [pageOf, onPhone])
      for (const [first, second] of [[{ hers: hers.card }, { mine: starter.uid }], [{ mine: starter.uid }, { hers: hers.card }]] as const) {
        const store = storeOf(base);
        const was = store.obs()!.inner.run;
        for (const c of [TRADE.hers(hers.card), TRADE.mine(starter.uid)]) expect(draw(store)).toContain(`data-control="${c}"`);
        press(store, first);
        const one = draw(store);
        expect(one).not.toContain('data-region="trade-pair"');
        expect(one).not.toContain(`data-action-key="${html(key)}"`);
        // What trades for it glows, and nothing says so in words.
        expect(one).not.toContain("data-trade-why");
        press(store, second);
        const pair = draw(store);
        const open = pair.slice(pair.indexOf('data-region="trade-pair"'));
        expect(open.slice(open.indexOf('data-pair-card="give"'), open.indexOf('data-pair-card="get"'))).toContain(html(starter.card.name));
        expect(open.slice(open.indexOf('data-pair-card="get"'))).toContain(html(hers.name));
        expect(open).toContain(`data-action-key="${html(key)}"`);
        expect(open).toContain("<span>75</span>");
        // Two presses have spent nothing.
        expect([store.obs()!.inner.run.gold, store.obs()!.inner.run.deck]).toEqual([was.gold, was.deck]);
        expect(store.press(key)).toBeNull();
        store.settleNow();
        const now = store.obs()!.inner.run;
        expect([now.gold, now.deck.length, now.deck.some((c) => c.card === hers.card)]).toEqual([was.gold - 75, was.deck.length, true]);
        expect(draw(store)).not.toContain('data-region="trade-pair"');
      }
  });

  it("lets both go at Escape, and one pressed again", () => {
    const store = storeOf(base);
    press(store, { hers: hers.card });
    expect(litPack(pageOf(store))).toEqual(new Set(s0.pack.filter((c) => s0.trade(c.uid, hers.card) !== null).map((c) => c.uid)));
    press(store, { hers: hers.card });
    expect(litPack(pageOf(store)).size).toBe(0);
    press(store, { hers: hers.card });
    press(store, { mine: starter.uid });
    store.cancel();
    expect(store.getSnapshot().model.picked).toBeNull();
    expect(pageOf(store)).not.toContain('data-region="trade-pair"');
  });

  it("turns to the card pressed where it does not trade for the one before", () => {
    expect(pressed(s0, { mine: null, hers: hers.card }, { mine: RUBBLE })).toEqual({ mine: RUBBLE, hers: null });
    expect(pressed(s0, { mine: RUBBLE, hers: null }, { hers: hers.card })).toEqual({ mine: null, hers: hers.card });
  });

  // The same player: with only Rubble in the hand all was grey, and it went back without a word.
  it("says why a card trades for none of hers, held or pressed", () => {
    for (const [s, uid, says] of [[base, RUBBLE, "Rubble pays for nothing here."], [withGold(base, 40), starter.uid, "It takes 75 gold with it, and you have 40."]] as const)
      for (const draw of [pageOf, onPhone]) {
        const store = storeOf(s);
        press(store, { mine: uid });
        expect(draw(store)).toContain(`>${html(says)}<`);
        const held = storeOf(s);
        drags.set({ uid, from: ZONE.hand, x: 0, y: 0, grab: { x: 0, y: 0 }, w: 96, h: 134, over: null });
        try {
          expect(draw(held)).toContain(`>${html(says)}<`);
        } finally {
          drags.set(null);
        }
      }
  });

  // The same player: a Rubble let go on the take-out tile went back without a word. Her line says what the opened deck says
  // of it, and what refused it says No (no.ts); a card one of hers refuses stays picked.
  it("says why of a card that a drop does not take", () => {
    const drop = (s: DelveState, uid: number, why: string | null) => {
      const store = storeOf(s);
      store.send({ kind: "local", msg: { t: "refused", uid, why } });
      return store;
    };
    const rubble = s0.pack.find((c) => c.uid === RUBBLE)!;
    const says = staysIn(s0, rubble, engine.observe(base).inner);
    expect(says).toBe("Rubble never leaves your deck.");
    const poor = withGold(base, 10);
    expect(staysIn(stall(poor), starter, engine.observe(poor).inner)).toBe(removalLine("short", fenceOf(poor).removalPrice, 10));
    for (const draw of [pageOf, onPhone]) {
      const out = drop(base, RUBBLE, says);
      expect(draw(out)).toContain(`>${html(says)}<`);
      expect(out.getSnapshot().model.picked).toBeNull();
      const hers = drop(base, RUBBLE, null);
      expect(draw(hers)).toContain(`>${html("Rubble pays for nothing here.")}<`);
      expect(hers.getSnapshot().model.picked).toEqual({ mine: RUBBLE, hers: null });
    }
  });

  // The same player: her tag said a card for a card, and 11 of the 16 cards took 75 gold too, which nothing told apart.
  it("marks each starting card with the gold it takes, and says both prices under hers while the pack holds both kinds", () => {
    const starters = s0.pack.filter((c) => (c.worth?.gold ?? 0) > 0);
    const plain = Object.entries(game.content.cards).find(([id, d]) => d.type !== "junk" && d.rarity === "common" && d.fenceOnly !== true && !s0.first.some((x) => x.slot.card.card === id))![0];
    const run = base.inner.run;
    const only = (keep: (card: string) => boolean): DelveState =>
      ({ ...base, inner: { ...base.inner, run: { ...run, deck: Object.fromEntries([...Object.entries(run.deck).filter(([, c]) => keep(c.card)), ...(keep(plain) ? [["9500", { ...Object.values(run.deck)[0]!, uid: 9500, card: plain }]] : [])]) } } }) as unknown as DelveState;
    const started = new Set<string>(starters.map((c) => c.card.card));
    for (const [s, tag, ways] of [
      [only((c) => started.has(c)), "starter", { card: false, gold: 75 }],
      [only((c) => started.has(c) || c === plain), "either", { card: true, gold: 75 }],
      [only((c) => c === plain), "card", { card: true, gold: 0 }],
    ] as const) {
      expect(waysToPay(stall(s), "common")).toEqual(ways);
      for (const draw of [pageOf, onPhone]) {
        const page = draw(storeOf(s));
        const ware = page.slice(page.indexOf(`data-trade="${hers.card}"`));
        expect(/data-card-for-card="(\w+)"/.exec(ware)![1]).toBe(tag);
        const pack = page.slice(page.indexOf('data-zone="hand"'));
        expect(count(pack, 'data-adds-gold="75"')).toBe(packKinds(stall(s), engine.observe(s).inner).filter(({ c }) => (c.worth?.gold ?? 0) > 0).length);
      }
    }
  });

  // Regression (a fresh player, 2026-12-23): "+75" and a coin on their own starting cards read as what the trader pays for them.
  it("draws the gold she adds as a price: the coin before its number, the way it goes, and 'you add 75 gold' when pointed at", () => {
    const starters = s0.pack.filter((c) => (c.worth?.gold ?? 0) > 0);
    expect(starters.length).toBeGreaterThan(0);
    for (const c of starters) expect(worthLine(c.worth)).toMatch(/you add 75 gold\.$/);
    for (const draw of [pageOf, onPhone]) {
      const page = draw(storeOf(base));
      const chips = page.split('data-adds-gold="75"').slice(1).map((x) => x.slice(0, x.indexOf("<span>75</span>")));
      expect(chips.length).toBeGreaterThan(new Set(starters.map((c) => c.card.card)).size);
      for (const chip of chips) expect(chip).toContain('data-glyph="gold"');
      // In a price's own inks (views.tsx `WarePrice`), on a tag of its own or on the ware's.
      for (const chip of chips) expect(chip).toContain(`color:${PRICE_TAG.color}`);
      const pack = page.slice(page.indexOf('data-zone="hand"')).split('data-adds-gold="75"').slice(1);
      for (const x of pack) expect(x.slice(0, x.indexOf('data-glyph="gold"'))).toContain("←");
      expect(page).not.toMatch(/\+75/);
    }
  });
});

// 2026-12-23, as asked: the trader's stop is a stall nobody stands at. Its cart, its honesty box and its crusher are drawn in
// code from the voxel parts, on the act's own ground (skin/world.ts `roadside`, skin/stall.ts), and the page's wares stand on
// the painted shelves. It stands under the wares and the pack, and keeps LN9 as the difficulty page's scene does
// (starts.test.tsx).
/** The sizes the game is played at. */
const SIZES = [[1024, 768], [1280, 720], [1366, 768], [1440, 900], [1728, 934], [1920, 1080]] as const;

/** Where it stands in each act. */
const ACTS: readonly Place[] = ["fell", "salt", "hall"];
const STOCK = { first: 4, own: 2, keepsakes: 3 } as const;
/** The scene as theatre.tsx `RoadsideStall` paints it in the page at `w` by `h`: 168 rows tall, as wide as the page over her belt. */
function sceneAt(w: number, h: number, place: Place = "fell") {
  const box = boxOf(w, h);
  const at = stallLayout(box.size, STOCK);
  const cell = overBelt(box.size, "desk").h / 168;
  return { r: roadside(place, Math.round(box.size.w / cell), 168, at.cart), at, cell, box: box.size };
}

describe("the stall by the road (2026-12-23)", () => {
  const base = frame(FRAME.trader);

  it("draws the page over the scene, at every size", () => {
    for (const [w, h] of SIZES) {
      const page = pageOf(storeOf(base), w, h);
      expect(page, `${w}x${h}`).toContain('data-cinema="trader"');
      const scene = page.slice(page.lastIndexOf("<div", page.indexOf('data-cinema="trader"')), page.indexOf('data-cinema="trader"'));
      expect(scene).toContain("position:absolute");
      expect(scene).toContain("z-index:-1");
    }
  });

  it("keeps LN9 in the scene at every size, and leaves no texel unpainted", () => {
    for (const place of ACTS) for (const [w, h] of SIZES) {
      const { r } = sceneAt(w, h, place);
      expect(r.pixels.every(Boolean), `${place} ${w}x${h}`).toBe(true);
      const counts = new Map<string, number>();
      for (const ink of r.pixels) counts.set(ink, (counts.get(ink) ?? 0) + 1);
      const { failed, report } = shares(counts);
      expect(failed, `${place} ${w}x${h} ${report}`).toBe(false);
    }
  });

  it("stands every ware on a painted shelf, under the cloth and between the posts, at every size", () => {
    const wood = new Set(ramp(INK.wood));
    for (const place of ACTS) for (const [w, h] of SIZES) {
      const { r, at, cell, box } = sceneAt(w, h, place);
      const inkAt = (x: number, y: number): string => r.pixels[Math.floor(y / cell) * r.w + Math.floor(x / cell)]!;
      const { cart } = at;
      for (const q of [...at.first, ...at.own, ...at.keepsakes]) {
        const name = `${place} ${w}x${h} ware at ${q.x},${q.y}`;
        // Its foot is the top of a board, within a cell of the picture, and the board under it is wood.
        expect(Math.min(...cart.shelves.map((y) => Math.abs(overBelt(box, "desk").h - y * cell - (q.y + q.h)))), name).toBeLessThanOrEqual(cell);
        expect(wood.has(inkAt(q.x + q.w / 2, q.y + q.h + 2.5 * cell)), name).toBe(true);
        expect(q.y, name).toBeGreaterThanOrEqual(overBelt(box, "desk").h - (cart.hem + 1) * cell);
        expect(q.x, name).toBeGreaterThanOrEqual(cart.from * cell);
        expect(q.x + q.w, name).toBeLessThanOrEqual(cart.to * cell);
      }
    }
  });

  it("stands the crusher on the cart's ground, beside the cart and clear of the pack, one and a half wares wide", () => {
    for (const [w, h] of SIZES) {
      const { at, cell, box } = sceneAt(w, h);
      const name = `${w}x${h}`;
      expect(at.crusher.x, name).toBeGreaterThanOrEqual(at.cart.to * cell);
      expect(at.crusher.x + at.crusher.w, name).toBeLessThanOrEqual(box.w - WALL.desk + 8 - 32 - at.pack.w);
      expect(Math.abs(at.crusher.y + at.crusher.h - (overBelt(box, "desk").h - at.cart.ground * cell)), name).toBeLessThanOrEqual(cell);
      expect(at.crusher.w / at.ware.w, name).toBeCloseTo(1.5, 1);
    }
  });

  // Regression (a fresh player, 2026-12-22): they met the trader in Act 2, on the King's Stair, and stood in Act 1's green
  // meadow.
  it("stands on the act's own ground", () => {
    for (const [i, place] of ACTS.entries()) {
      const page = pageOf(storeOf({ ...base, inner: { ...base.inner, run: { ...base.inner.run, act: (i + 1) as 1 | 2 | 3 } } }));
      expect(page).toContain(`data-place="${place}"`);
    }
    for (const place of ["salt", "hall"] as const) for (const [w, h] of SIZES) expect(sceneAt(w, h, place).r.pixels.some((ink) => ramp(INK.hill).includes(ink)), `turf in ${place}`).toBe(false);
  });

  // 2026-12-23, as asked: nobody stands at the stall and nothing on it speaks.
  it("names nobody and says no line at rest, on the desk and on a phone", () => {
    for (const draw of [pageOf, onPhone]) {
      const page = draw(storeOf(withGold(base, 999)));
      expect(page).not.toContain("data-host=");
      expect(page).not.toContain('data-art="bust/');
      // `trade-hers:` is a control's name in the markup, which no player reads.
      expect(page.replaceAll("trade-hers:", "")).not.toMatch(/Tansy|\b[Ss]he\b|\b[Hh]ers?\b/);
      expect(page).not.toContain("data-trade-why");
    }
  });
});

// ADDENDUM-12 part 3 (2026-12-19; LN539): her removal can be backed out of with no card taken out and no gold spent. Since
// 2026-12-22 it is a crusher beside what is traded: a card of the pack is dragged onto it, or a press on it opens the deck,
// where a card is picked before one button takes it (the shell's `TakeOut`).
describe("taking a card out for gold (LN539)", () => {
  const base = withGold(frame(FRAME.trader), 999);
  const removeKeys = (s: DelveState) => engine.observe(s).legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard");
  const uidIn = (l: { readonly action: DelveAction }): number => (l.action.t === "inner" && l.action.action.t === "removeCard" ? (l.action.action.card as unknown as number) : -1);
  const stall = (s: DelveState) => stallOf(engine.observe(s), engine.observe(s).legal)!;

  it("stands beside the cart with its price, a press and a drop on it both open the deck", () => {
    const fence = fenceOf(base);
    const tile = zone(pageOf(storeOf(base)), 'data-removal="open"');
    expect(tile).toContain(`data-drop="${DROP.takeOut}"`);
    expect(tile).toContain(`data-control="${TAKE_OUT.open}"`);
    expect(tile).toContain(html(removalLine("open", fence.removalPrice, 999)));
    expect(tile).toContain(`<span>${fence.removalPrice}</span>`);
    for (const l of removeKeys(base)) expect(letGoAt(stall(base), uidIn(l), DROP.takeOut)).toEqual({ kind: "local", msg: { t: "removing", open: true, card: uidIn(l) } });
  });

  // Regression (a fresh player, 2026-12-23): a card dropped on the tile was out of the deck at once, with no way back, where
  // a press on the tile opened the deck and asked first (LN539).
  it("a card let go on the crusher stands picked in the opened deck, nothing gone or paid until the button is pressed", () => {
    const store = storeOf(base);
    const was = store.obs()!.inner.run;
    // Two of the kinds the opened deck lists, each by the card that stands for it.
    const [one, other] = packKinds(stall(base), engine.observe(base).inner).flatMap(({ c }) => removeKeys(base).filter((l) => uidIn(l) === c.uid)) as [ReturnType<typeof removeKeys>[number], ReturnType<typeof removeKeys>[number]];
    const large = (page: string): string => zone(page, 'data-take-out-large=""');
    for (const draw of [pageOf, onPhone]) {
      store.send(letGoAt(stall(base), uidIn(one), DROP.takeOut)!);
      expect(large(draw(store))).toContain(`data-card-uid="${uidIn(one)}"`);
      expect(draw(store)).toContain(`data-action-key="${html(one.key)}"`);
      expect(draw(store)).toContain(`data-deck-after="${was.deck.length - 1}"`);
      expect([store.obs()!.inner.run.gold, store.obs()!.inner.run.deck.length]).toEqual([was.gold, was.deck.length]);
      store.cancel();
      expect(draw(store)).not.toContain('data-region="take-out"');
      // Opened by a press after that, none is picked.
      store.send({ kind: "local", msg: OPEN_REMOVAL });
      expect(draw(store)).toContain('data-take-out-place=""');
      store.send(letGoAt(stall(base), uidIn(other), DROP.takeOut)!);
      expect(draw(store)).toContain(`data-action-key="${html(other.key)}"`);
      store.send({ kind: "local", msg: SHUT_REMOVAL });
    }
  });

  it("opens the deck at a press, each card that may go to be picked and none taken yet, and Back or Escape shuts it with nothing paid", () => {
    const store = storeOf(base);
    const was = store.obs()!.inner.run;
    expect(removeKeys(base).length).toBeGreaterThan(0);
    for (const draw of [pageOf, onPhone])
      for (const shut of [() => store.send({ kind: "local", msg: SHUT_REMOVAL }), () => store.cancel()]) {
        const rest = draw(store);
        expect(rest).not.toContain('data-region="take-out"');
        expect(zone(rest, 'data-removal="open"')).toContain(`data-control="${TAKE_OUT.open}"`);
        store.send({ kind: "local", msg: OPEN_REMOVAL });
        const open = draw(store);
        expect(open).toContain('data-region="take-out"');
        expect(open).toContain('data-plank-sign="out"');
        expect(open).toContain(`data-control="${WAY_BACK}"`);
        for (const { c } of packKinds(stall(base), engine.observe(base).inner)) expect(open.includes(`data-control="${TAKE_OUT.pick(c.uid)}"`), c.card.name).toBe(stall(base).takeOut(c.uid) !== null);
        // Regression (his phone, 2026-12-22): a second quick tap where the offer had been took a card out. No card's removal
        // is on the page before the card is picked.
        for (const l of removeKeys(base)) expect(open, l.key).not.toContain(`data-action-key="${html(l.key)}"`);
        shut();
        expect(draw(store)).not.toContain('data-region="take-out"');
      }
    expect([store.obs()!.inner.run.gold, store.obs()!.inner.run.deck.length]).toEqual([was.gold, was.deck.length]);
    expect(store.obs()!.inner.screen.view).toBe("fence");
    // Out of the gold's reach a press opens nothing.
    expect(pageOf(storeOf(withGold(base, 40)))).not.toContain(`data-control="${TAKE_OUT.open}"`);
  });

  it("takes out the card let go on the crusher or picked in the opened deck, for its price, and has it go down in it till nothing of it stands out", () => {
    const one = removeKeys(base)[0]!;
    for (const opened of [false, true]) {
      const store = storeOf(base);
      const was = store.obs()!.inner.run;
      if (opened) store.send({ kind: "local", msg: OPEN_REMOVAL });
      expect(store.press(one.key)).toBeNull();
      store.settleNow();
      const now = store.obs()!.inner.run;
      expect(now.gold).toBe(was.gold - fenceOf(base).removalPrice);
      expect(now.deck.map((c) => c.uid)).toEqual(was.deck.map((c) => c.uid).filter((u) => (u as unknown as number) !== uidIn(one)));
      // The card that left is under its stones, and it takes no other.
      const after = pageOf(store);
      expect(after).not.toContain('data-region="take-out"');
      const card = new RegExp(`<span data-removed="${uidIn(one)}"[^>]*>`).exec(after)![0], px = (name: string): number => Number(new RegExp(`[";]${name}:(-?[\\d.]+)px`).exec(card)![1]);
      const crusher = /<span data-removal="used"[^>]*>/.exec(after)![0], high = Number(/[";]height:([\d.]+)px/.exec(crusher)![1]), leans = (IN_MOUTH.leans * Math.PI) / 180;
      const down = (Number(/translate:0 ([\d.]+)%/.exec(card)![1]) / 100) * px("height"), top = px("top") + down + px("height") / 2 - (px("height") * Math.cos(leans) + px("width") * Math.sin(leans)) / 2;
      expect(top, "its upper corner, under the foot of the gap").toBeGreaterThanOrEqual(high * (1 - Math.min(...OVER_STONES.map(([, y]) => y)) / CRUSHER.h));
      expect(after).toContain(html(goneWords(engine.observe(base).inner.run.deck.find((c) => (c.uid as unknown as number) === uidIn(one))!.name).line));
      expect(after).not.toContain(`data-drop="${DROP.takeOut}"`);
      expect(after).not.toContain(`data-control="${TAKE_OUT.open}"`);
    }
  });

  // Regression (a run filmed, 2026-12-23): the opened deck stood over two thirds of the page in one frame, and was gone in one,
  // where every drawer over a page comes and goes in a short fade.
  it("opens and shuts over the page in the fade a drawer has", () => {
    const store = storeOf(base), shuts = [SHUT_REMOVAL, OPEN_REMOVAL, SHUT_REMOVAL].map((msg) => {
      store.send({ kind: "local", msg });
      return standing(client.views, store.getSnapshot());
    });
    const turns = shuts.slice(1).map((to, i) => turnOf(client as unknown as GameClient<GameShape>, shuts[i]!, to, "normal")?.ms);
    expect(turns).toEqual([TURN_MS.over, TURN_MS.over]);
  });

  it("gives back a card that may not leave, the Rubble of Hard", () => {
    const s = withRubble(base);
    const rubble = stall(s).pack.find((c) => c.card.card === "delve_rubble")!;
    expect(rubble.worth).toBeNull();
    expect(letGoAt(stall(s), rubble.uid, DROP.takeOut)).toBeNull();
    for (const c of fenceOf(base).cards) expect(letGoAt(stall(s), rubble.uid, DROP.trade(c.card.card))).toBeNull();
  });

  it("says why no card may go when the gold does not reach it", () => {
    const poor = withGold(frame(FRAME.trader), 40);
    const price = fenceOf(poor).removalPrice;
    expect(removeKeys(poor)).toHaveLength(0);
    const page = pageOf(storeOf(poor));
    expect(page).toContain('data-removal="short"');
    expect(page).toContain(html(removalLine("short", price, 40)));
  });
});

// ADDENDUM-15 item 1 (2026-12-20): the Mac's browser check of the hosted b5251c643 found her removal's page unreadable,
// its heading ("Pick the card Tansy takes out of your deck, for 75 gold.") and every price off-white on off-white. The
// fault is a class (LN523): words drawn in an ink that was never chosen for what stands under them. Every run of words
// on each of her pages is measured off its markup against what it stands on (test/legible.ts: the shell's stylesheets,
// every fill and opacity composited, her scene's inks behind words with no fill of their own), held to WCAG AA.
describe("her words read on what they stand on (ADDENDUM-15 item 1, LN523)", () => {
  const css = skinCss(voxel) + CARD_CSS + blockCss();
  /** Every ink of her scene at `w` by `h`, in any act. */
  const behindAt = (w: number, h: number): string[] => [...new Set(ACTS.flatMap((place) => sceneAt(w, h, place).r.pixels))];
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
    for (const runs of [read(store), wordsOn(onPhone(store), css)]) {
      expect(runs.some((r) => r.text === "Back")).toBe(true);
      expect(faint(runs)).toEqual([]);
    }
  });

  it("reads every word of her page over her scene, at every size, whatever the gold reaches", () => {
    const base = frame(FRAME.trader);
    const fence = fenceOf(base);
    const prices = [...fence.secondShelf!.map((c) => c.price), ...fence.relics.map((r) => r.price), fence.removalPrice];
    for (const gold of [999, 40]) {
      for (const [w, h] of SIZES) {
        const runs = read(storeOf(withGold(base, gold)), w, h);
        // The price of every ware is read, and nothing reads faint.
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
      for (const name of fence.relics.map((r) => r.name)) {
        const said = runs.filter((r) => r.text === name);
        expect(said, `${on}: ${name}`).toHaveLength(1);
        expect(said[0]!.ratio, `${on}: ${name}, ${said[0]!.ink} on ${said[0]!.under}`).toBeGreaterThanOrEqual(4.5);
      }
  });

  it("reads her page after a trade, a buy and her removal, the card it took going down in the crusher", () => {
    const base = withGold(frame(FRAME.trader), 999);
    const legal = engine.observe(base).legal;
    for (const t of ["tradeCard", "buyCard"]) {
      const store = storeOf(base);
      expect(store.press(legal.find((l) => l.action.t === "inner" && l.action.action.t === t)!.key)).toBeNull();
      store.settleNow();
      expect(faint(read(store)), t).toEqual([]);
    }
    const removed = storeOf(base);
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
  /** `s` with the pack's starting cards alone. */
  const starters = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, deck: Object.fromEntries(Object.entries(s.inner.run.deck).filter(([, c]) => game.content.cards[c.card]!.rarity === "starter")) } } }) as DelveState;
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

  it("keeps her page after the last thing the gold reaches is bought, Leave its one way on", () => {
    // The dearer way in: gold for the cheapest of her own cards, and a pack of starting cards alone, which pay for nothing without gold.
    const cheapest = Math.min(...fence.secondShelf!.map((c) => c.price));
    const s = withGold(base, cheapest);
    const buy = inner(s).find((x) => x.a.t === "buyCard")!;
    leftOpen(starters(press(s, buy.key)));
  });

  it("keeps her page after her removal leaves nothing the gold reaches", () => {
    const s = withGold(base, fence.removalPrice);
    const out = inner(s).find((x) => x.a.t === "removeCard")!;
    const after = press(s, out.key);
    expect(engine.observe(after).inner.run.gold).toBe(0);
    leftOpen(starters(after));
  });
});

// Regression (a phone's pages looked through by finger, 2026-12-24): the rock she stands on had come over the crusher, so on
// a phone nobody saw that a card could be taken out there, nor its price.
it("draws the crusher before the rock she stands on, on a phone, in a box that keeps no finger from her plate", () => {
  const page = onPhone(storeOf(withGold(frame(FRAME.trader), 200))), tag = (attr: string): string => new RegExp(`<div[^>]*${attr}[^>]*>`).exec(page)![0], layer = (attr: string): number => Number(/z-index:(\d+)/.exec(tag(attr))?.[1] ?? 0);
  expect(page.indexOf('data-removal="open"')).toBeGreaterThan(page.indexOf('data-before-rock=""'));
  expect(page.indexOf('data-before-rock=""')).toBeGreaterThan(page.indexOf('data-region="herself"'));
  expect(layer('data-before-rock=""')).toBeGreaterThanOrEqual(layer('data-region="herself"'));
  expect(tag('data-before-rock=""')).not.toMatch(/inset|width|height|right|bottom/);
});
