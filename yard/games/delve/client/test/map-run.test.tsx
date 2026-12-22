import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { heldTo, saysIn } from "../../../../harness/checks/page/sweep.tsx";
import type { ActionKey, GameShape } from "../../../../packages/shell/src/game.ts";
import { ENVELOPE_VERSION, openEnvelope } from "../../../../packages/shell/src/game.ts";
import { expectOf } from "../../../../packages/shell/src/session/session.ts";
import type { Says } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { restedWords } from "../bar.tsx";
import { engine } from "../engine.tsx";
import { PRESS_TAG, RUN_SEED, script } from "../facts.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME, KEY } from "../shape.tsx";
import { OPEN_REMOVAL, REMOVE_LINE, TAKE_LINE, removeRowWidth, rewardKind, route, stockLine, traderLine } from "../views.tsx";
import { firstControl } from "../../../../packages/shell/src/page.ts";
import { STAGE_LINE_MS } from "../fight.tsx";
import { LAST_STOP, cardsForSale, facesTaken } from "../../../../packages/core/src/index.ts";

const frames = script(null).frames;
const frame = (id: string): DelveState => {
  const f = frames.find((x) => x.id === id);
  if (f === undefined || f.save === null) throw new Error(`no frame ${id}`);
  return f.save as DelveState;
};

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

/** A store over delve's client holding `s`, as the graphics loop loads a frame. */
function storeOf(s: DelveState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage: null, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(s);
  store.settleNow();
  return store;
}

const BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return b.box;
})();

/** The page the store is on, as the shell's Page draws it. */
const pageOf = (store: Store<Shape>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOX })));

/** One key pressed on the store, as a player presses it once the page is still. */
function press(store: Store<Shape>, key: ActionKey): void {
  store.settleNow();
  const r = store.press(key);
  if (r !== null) throw new Error(`${key} was refused: ${r}`);
  store.settleNow();
}

/** Wren with health to spare: the engine's quick player is no Hard player. */
const tough = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: 999, maxHp: 999 } } });

/** What a stop of the act's map does, by its id, on a run's map as the state or the observation holds it. */
const doesAt = (run: { readonly map?: { readonly stops: readonly { readonly id: string; readonly kind: string }[] } | undefined }, stop: string) =>
  game.content.map?.kinds[run.map?.stops.find((x) => x.id === stop)?.kind ?? ""]?.does.does;

/** The run page's travels open now, each with what its stop does. */
const travels = (s: DelveState) => engine.observe(s).legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [{ key: l.key, does: doesAt(s.inner.run, l.action.action.stop) }] : []));

/**
 * The keys a quick player takes from `s` (the sim's greedy bot through the engine's bridge), on a run page a fight's stop
 * where one is open, until `stop` holds of the state they came to or `most` keys; `each` sees every key and the state it
 * came to.
 */
function walk(from: DelveState, stop: (s: DelveState, key: ActionKey) => boolean, each: (key: ActionKey, s: DelveState) => void = () => {}, most = 400): DelveState {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  let s = from;
  for (let n = 0; n < most && s.inner.screen.screen !== "over"; ) {
    const board = s.inner.screen.screen === "board" ? travels(s) : [];
    const keys = board.length > 0 ? [(board.find((t) => t.does === "fight") ?? board[0]!).key] : player.next(s);
    for (const key of keys) {
      const r = engine.step(s, key);
      if (!r.ok) throw new Error(`${key} was refused: ${r.reason}`);
      s = r.state;
      n++;
      each(key, s);
      if (stop(s, key)) return s;
    }
  }
  throw new Error("the walk never came to what it looked for");
}

describe("the run's first choice (LN122, LN123)", () => {
  it("opens a new run on the reward page marked opening, under the game's opening title, before the first fight", () => {
    const s = engine.newRun({ seed: RUN_SEED, difficulty: "regular", variant: null }, engine.profiles.fresh);
    expect(s).toEqual(frame(FRAME.opening));
    const o = engine.observe(s);
    const title = o.inner.words?.opening ?? "";
    expect(title).not.toBe("");
    expect(o.inner.screen).toMatchObject({ view: "reward", opening: true });
    expect(rewardKind(o.inner)).toBe("opening");
    const page = pageOf(storeOf(s));
    // Regression (G2 r2, looker-rules 7): the title's colon brings on the text game's list, and on the page it brought on
    // nothing: "TAKE ONE BEFORE THEY REACH YOUR DOOR:". It ends on a full stop where the cards stand under it.
    const shown = title.replace(/:\s*$/, ".");
    expect(page).toContain(`>${html(shown)}<`);
    expect(page).not.toMatch(/data-reward-of="opening"[^>]*>[^<]*:</);
    expect(page).toContain('data-reward-of="opening"');
    expect(page).toContain("his miners");
    expect(page.replace(/<[^>]*>/g, "")).toContain("last block to mine ore");
    // Never a fight's reward: no fight was won, and with nothing to raise the forge says nothing.
    expect(page).not.toContain("data-won");
    expect(page).not.toContain("You won the fight.");
    expect(page).not.toContain(TAKE_LINE);
    expect(page).not.toContain('data-region="forge"');
    // Its three cards and the skip, each a control; the fight it opens named.
    const takes = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "takeCard");
    expect(takes).toHaveLength(3);
    for (const l of o.legal) expect(page, l.key).toContain(`data-action-key="${html(l.key)}"`);
    expect(o.next).toMatchObject({ boss: false, act: null });
    expect(page).toContain(html(`Next: ${o.next!.name}`));
  });

  it("leads, taken or left, straight into the run's first fight, with a card taken in the deck", () => {
    const s = frame(FRAME.opening);
    for (const l of engine.observe(s).legal) {
      const r = engine.step(s, l.key);
      if (!r.ok) throw new Error(r.reason);
      expect(r.state.inner.screen.screen, l.key).toBe("encounter");
      const taken = l.action.t === "inner" && l.action.action.t === "takeCard" ? l.action.action.card : null;
      const deck = Object.values(r.state.inner.run.deck).map((c) => c.card as string);
      // A card is laid out with the partner that feeds it, and one take gives both.
      const faces = taken === null ? [] : facesTaken(engine.observe(s).inner, taken);
      if (taken !== null) expect(faces.map((f) => f.card), l.key).toContain(taken);
      for (const f of faces) expect(deck, l.key).toContain(f.card);
      expect(deck.length, l.key).toBe(game.content.starterDeck.length + faces.length);
    }
  });
});

describe("the stops of the map that are no fight", () => {
  // A4 r3 (2026-12-19; LN469, LN480): the stop that was Keld's bench, a card for the taking, opens an event drawn from
  // the act's pool, on its own page: its picture from the voxel models (LN491), its keeper's bust where it has one, and
  // a control for each choice the engine takes, never a fight won.
  it("draws an event as its own page, its picture and its keeper by it, a control for every choice", () => {
    const s = frame(FRAME.bench);
    const o = engine.observe(s);
    const ev = o.event;
    if (ev === undefined) throw new Error("the bench's frame stands at no event");
    expect(route(storeOf(s).getSnapshot().model)).toEqual({ view: "service", service: "event" });
    const page = pageOf(storeOf(s));
    expect(page).not.toContain("data-won");
    expect(page).toContain(`data-event-art="${ev.id}"`);
    expect(page).toContain(`data-art="event/${ev.id}"`);
    if (ev.host !== null) expect(page).toContain(`data-host="${ev.host}"`);
    for (const l of o.legal) expect(page, l.key).toContain(`data-action-key="${html(l.key)}"`);
    // Every choice is a control, Walk on among them; one the run cannot pay stands with why.
    expect(ev.choices.filter((c) => c.walk)).toHaveLength(1);
    for (const c of ev.choices) expect(page, c.label).toContain(`data-choice="${html(c.payload)}"`);
  });

  // LN28 (the maintainer): gold had no use; Tansy at the door sells cards for it and takes one out.
  it("draws the trader: each card she sells and each card the engine would take out, a control while the gold reaches it, and the way out", () => {
    const s = frame(FRAME.trader);
    const store = storeOf(s);
    expect(route(store.getSnapshot().model)).toEqual({ view: "service", service: "fence" });
    const o = engine.observe(s);
    const page = pageOf(store);
    const fence = o.inner.screen.view === "fence" ? o.inner.screen : null;
    const removals = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard");
    expect(removals.length).toBeGreaterThan(0);
    expect(traderLine(fence!, removals.length)).toBe("Buy a card, or pay to take one out of your deck.");
    expect(page).toContain(`>${html(traderLine(fence!, removals.length)!)}<`);
    expect(page).toContain(`data-host="trader"`);
    expect(page).toContain(`data-art="bust/trader"`);
    const kinds = new Set(o.legal.map((l) => (l.action.t === "inner" ? l.action.action.t : l.action.t)));
    expect(kinds).toContain("leaveFence");
    // Every legal action has its control on the page by its gesture, as the frames runner holds it (gfx/run.ts): her
    // removal's cards through her removal's offer, which opens her deck (ADDENDUM-12, 2026-12-19; LN539).
    const drawnHere = (at: string): boolean => {
      const m = /^\[([^=]+)="(.*)"\]$/.exec(at);
      return m !== null && page.includes(`${m[1]}="${html(m[2]!.replace(/\\(["\\])/g, "$1"))}"`);
    };
    for (const l of o.legal) {
      const at = firstControl(client.gestures(l, o), drawnHere);
      expect(at === null || drawnHere(at), l.key).toBe(true);
    }
    // Every card she sells is drawn with its price, bought or not.
    expect(fence?.cards.length ?? 0).toBeGreaterThan(0);
    for (const c of fence!.cards) {
      expect(page, c.card.name).toContain(html(c.card.name));
      expect(page, c.card.name).toContain(`<span>${c.price}</span>`);
    }
    // Each card she would take out says its price once her deck is opened, and no card she would not is drawn for it.
    expect(page.split(html(`Take it out of your deck for ${fence!.removalPrice} gold.`)).length - 1).toBe(0);
    store.send({ kind: "local", msg: OPEN_REMOVAL });
    expect(pageOf(store).split(html(`Take it out of your deck for ${fence!.removalPrice} gold.`)).length - 1).toBe(removals.length);
  });

  // Regression (G2 r1 p1, looker-screen 2, looker-first-timer F2): the deck's cards stood over the same gold price as her
  // stock, under one heading, so a Pick at 75 read as a Pick for sale; and once one was taken out no word said which.
  // Regression (the join of block world's two lines, 2026-12-13): the trunk's core leaves her once a removal leaves
  // nothing to pay for (core run/fence.ts `leaveIfOneWay`), and the frame "trader-removed", pressed as it is placed, held
  // too little gold for any card after it, so its page was the next fight's: no page showed the card taken out. The
  // frame is placed here as the graphics loop places it, its press included.
  it("marks every card she would take out apart from her stock, and once one is out, draws that card in their place", () => {
    const f = frames.find((x) => x.id === FRAME.traderRemoved);
    const pressed = f?.tags.find((t) => t.startsWith(`${PRESS_TAG}:`))?.slice(PRESS_TAG.length + 1);
    if (f === undefined || f.save === null || pressed === undefined) throw new Error("no trader-removed frame with its press");
    const s = f.save as DelveState;
    const store = storeOf(s);
    // Her deck, opened over her page for her removal (ADDENDUM-12, 2026-12-19; LN539).
    store.send({ kind: "local", msg: OPEN_REMOVAL });
    const page = pageOf(store);
    const o = engine.observe(s);
    const removals = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard");
    const shop = page.slice(page.indexOf('data-zone="shop"'), page.indexOf('data-zone="remove"'));
    const zone = page.slice(page.indexOf('data-zone="remove"'));
    expect(shop).not.toContain("data-price-out");
    expect(zone.split("data-price-out").length - 1).toBe(removals.length);
    expect(zone).toContain("data-remove-mark");
    const one = removals.find((l) => l.key === pressed)!;
    const uid = one.action.t === "inner" && one.action.action.t === "removeCard" ? (one.action.action.card as unknown as number) : -1;
    const name = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)!.name;
    store.send({ kind: "act", key: one.key });
    store.settleNow();
    expect(route(store.getSnapshot().model)).toEqual({ view: "service", service: "fence" });
    const after = pageOf(store);
    expect(after).not.toContain('data-zone="remove"');
    expect(after).toContain(`data-removed="${uid}"`);
    expect(after).toContain(html(`Tansy took ${name} out of your deck.`));
  });

  // Regression (G2 r1 p1, looker-rules 7): after the removal, with too little gold for any card, the line still said
  // "Buy a card with gold." over three prices out of reach.
  it("never tells the player to buy when the gold reaches no card", () => {
    const fence = { removalUsed: true, removalPrice: 75 };
    expect(traderLine(fence, 0, 0)).toBeNull();
    expect(traderLine({ ...fence, removalUsed: false }, 0, 0)).toBe("Taking a card out of your deck costs 75 gold.");
    expect(traderLine(fence, 0, 1)).toBe("Buy a card with gold.");
    expect(traderLine({ ...fence, removalUsed: false }, 3, 0)).toBe("Pay to take a card out of your deck.");
    const s = frame(FRAME.trader);
    const poor = { ...s, inner: { ...s.inner, run: { ...s.inner.run, gold: 10 } } } as DelveState;
    const page = pageOf(storeOf(poor));
    expect(page).not.toContain(html("Buy a card"));
  });

  // Regression (G2 r2, looker-rules 1, looker-first-timer F7): a card bought stood in her row at its price, faded as a
  // card the gold did not reach was, and only its hover said "Sold."; looker-screen 10: a card the gold did not reach was
  // drawn at full ink, and its tooltip said "Buy it for 75 gold.".
  it("marks a card bought on this visit apart from a card the gold does not reach, each at rest", () => {
    const base = frame(FRAME.trader);
    const stockOf = (st: DelveState) => {
      const o = engine.observe(st);
      return o.inner.screen.view === "fence" ? o.inner.screen.cards : [];
    };
    const stock = [...stockOf(base)].sort((a, b) => a.price - b.price);
    // Gold for her two cheapest cards: once the cheapest is bought, the next is still in reach and a dearer card is not.
    // Her page stays after any buy (ADDENDUM-15 item 3: content `FenceDef.stays`).
    const s = { ...base, inner: { ...base.inner, run: { ...base.inner.run, gold: stock[0]!.price + stock[1]!.price } } } as DelveState;
    const buyKey = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "buyCard" && l.action.action.card === stock[0]!.card.card)!;
    const r = engine.step(s, buyKey.key);
    if (!r.ok) throw new Error(r.reason);
    expect(engine.observe(r.state).inner.screen.view).toBe("fence");
    const cards = stockOf(r.state);
    const gold = engine.observe(r.state).inner.run.gold;
    const sold = cards.filter((c) => c.sold);
    const short = cards.filter((c) => !c.sold && c.price > gold);
    expect(sold.length).toBe(1);
    expect(short.length).toBeGreaterThan(0);
    const page = pageOf(storeOf(r.state));
    // Her first shelf, to her own shelf, her keepsakes or her removal (ADDENDUM-12, 2026-12-19; LN538).
    const ends = ['data-zone="own"', 'data-zone="keepsakes"', 'data-zone="remove"'].map((z) => page.indexOf(z)).filter((i) => i > page.indexOf('data-zone="shop"'));
    const shop = page.slice(page.indexOf('data-zone="shop"'), ends.length === 0 ? undefined : Math.min(...ends));
    expect(shop.split('data-stock="sold"').length - 1).toBe(1);
    expect(shop.split("data-sold-mark").length - 1).toBe(1);
    expect(shop).toContain(html(stockLine("sold", sold[0]!.price, gold)));
    expect(shop).not.toContain(">Sold.<");
    expect(shop.split('data-stock="short"').length - 1).toBe(short.length);
    for (const c of short) {
      expect(shop, c.card.name).toContain(html(stockLine("short", c.price, gold)));
      expect(shop, c.card.name).not.toContain(html(`Buy it for ${c.price} gold.`));
    }
  });

  // Regression (A1 r2 verifier finding 2): every card of the deck was drawn for her removal, each saying "Take it out of
  // your deck", Hard's Rubble among them, which the engine never takes out (core run/fence.ts `removable`).
  it("draws for her removal only the cards the engine takes out: never a Junk card that never leaves", () => {
    const base = frame(FRAME.trader);
    const proto = Object.values(base.inner.run.deck)[0]!;
    const rubble = 9999;
    const s = { ...base, inner: { ...base.inner, run: { ...base.inner.run, deck: { ...base.inner.run.deck, [rubble]: { ...proto, uid: rubble, card: "delve_rubble", tier: 0 } } } } } as unknown as DelveState;
    const o = engine.observe(s);
    expect(o.inner.run.deck.some((c) => (c.uid as unknown as number) === rubble)).toBe(true);
    const removals = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard");
    expect(removals.some((l) => l.action.t === "inner" && l.action.action.t === "removeCard" && (l.action.action.card as unknown as number) === rubble)).toBe(false);
    const opened = storeOf(s);
    opened.send({ kind: "local", msg: OPEN_REMOVAL });
    const page = pageOf(opened);
    const zone = page.slice(page.indexOf('data-zone="remove"'));
    expect(zone).not.toContain("Rubble");
    const price = o.inner.screen.view === "fence" ? o.inner.screen.removalPrice : -1;
    expect(page.split(html(`Take it out of your deck for ${price} gold.`)).length - 1).toBe(removals.length);
    // What each buy and each removal does is a claim the gate holds to the engine's step (page.says-true): its price costs
    // that gold, and a card taken out leaves the deck. Each holds here.
    const claims = saysIn(page).filter((c): c is Says => !("bad" in c));
    expect(claims.length).toBe(saysIn(page).length);
    const trades = o.legal.filter((l) => l.action.t === "inner" && (l.action.action.t === "removeCard" || l.action.action.t === "buyCard"));
    for (const l of trades) expect(claims.some((c) => c.what === "costs" && c.on.includes(l.key)), l.key).toBe(true);
    for (const l of removals) expect(claims.some((c) => c.what === "leaves" && c.on.includes(l.key)), l.key).toBe(true);
    for (const c of claims)
      for (const key of c.on) {
        const r = engine.step(s, key as ActionKey);
        if (!r.ok) throw new Error(r.reason);
        expect(heldTo(client, c, o, engine.observe(r.state)), `${c.what} ${c.of} on ${key}`).toBeNull();
      }
  });

  // Regression (G2 integrator, 2026-12-12, screen.resize-sweep): her removal row wrapped by the window's width, so a
  // resize across 1050 px moved a card a whole line. Its width is set by the cards alone, nine at most a line, even lines.
  it("lays her removal row in lines set by its count of cards, never by the window's width", () => {
    const s = frame(FRAME.trader);
    const n = engine.observe(s).legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard").length;
    const opened = storeOf(s);
    opened.send({ kind: "local", msg: OPEN_REMOVAL });
    const zone = pageOf(opened).match(/<div[^>]*data-zone="remove"[^>]*>/)?.[0] ?? "";
    expect(zone).toContain(`width:${removeRowWidth(n)}px`);
    expect(zone).not.toContain("max-width");
    for (let k = 1; k <= 40; k++) {
      const perLine = Math.floor((removeRowWidth(k) + 8) / (96 + 8));
      const lines = Math.ceil(k / perLine);
      expect(perLine, `${k}`).toBeLessThanOrEqual(REMOVE_LINE);
      expect(lines, `${k}`).toBe(Math.ceil(k / REMOVE_LINE));
      expect(perLine * lines - k, `${k}`).toBeLessThan(lines);
    }
  });

  // Regression (A1 r2 verifier finding 4): after a removal the page stayed on the trader and still said she would take one
  // out. After it, her page says her sale alone; with the gold short of every ware it stays, Leave its one way on, and
  // tells the player to buy nothing (ADDENDUM-15 item 3: it stays open until the player leaves, content `FenceDef.stays`).
  it("says what she does now: after her removal only her sale, and with too little gold the removal's price", () => {
    const s = frame(FRAME.trader);
    const remove = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "removeCard")!;
    const stays = frame(FRAME.traderRemoved);
    const r = engine.step(stays, remove.key);
    if (!r.ok) throw new Error(r.reason);
    const after = engine.observe(r.state);
    expect(after.inner.screen).toMatchObject({ view: "fence", removalUsed: true });
    const reach = after.inner.screen.view === "fence" ? after.inner.screen.cards.filter((c) => !c.sold && c.price <= after.inner.run.gold).length : -1;
    expect(reach).toBeGreaterThan(0);
    const page = pageOf(storeOf(r.state));
    expect(page).toContain(">Buy a card with gold.<");
    expect(page).not.toContain("take one out");
    expect(page).not.toContain('data-zone="remove"');
    // With gold that pays her removal and reaches nothing after it, on either shelf or among her keepsakes, her page stays
    // with Leave alone (ADDENDUM-12, 2026-12-19: the frame's own gold did this while she sold three cards; at half price
    // one stays in reach).
    const was = engine.observe(s).inner.screen;
    const wares = was.view === "fence" ? [...cardsForSale(was).map((c) => c.slot.price), ...was.relics.map((r) => r.price)] : [];
    expect(wares.length).toBeGreaterThan(0);
    const lean: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, gold: (was.view === "fence" ? was.removalPrice : 0) + Math.min(...wares) - 1 } } };
    const leanRemove = engine.observe(lean).legal.find((l) => l.action.t === "inner" && l.action.action.t === "removeCard")!;
    const left = engine.step(lean, leanRemove.key);
    if (!left.ok) throw new Error(left.reason);
    const goldLeft = engine.observe(left.state).inner.run.gold;
    expect(wares.every((p) => p > goldLeft)).toBe(true);
    expect(engine.observe(left.state).inner.screen.view).toBe("fence");
    expect(engine.observe(left.state).legal.flatMap((l) => (l.action.t === "inner" ? [l.action.action.t] : []))).toEqual(["leaveFence"]);
    expect(pageOf(storeOf(left.state))).not.toContain("Buy a card");
    const poor: DelveState = { ...s, inner: { ...s.inner, run: { ...s.inner.run, gold: 0 } } };
    const o = engine.observe(poor);
    const price = o.inner.screen.view === "fence" ? o.inner.screen.removalPrice : -1;
    expect(o.legal.some((l) => l.action.t === "inner" && l.action.action.t === "removeCard")).toBe(false);
    const short = pageOf(storeOf(poor));
    expect(short).toContain(`>Taking a card out of your deck costs ${price} gold.<`);
    expect(short).not.toContain("Buy a card");
    expect(short).not.toContain('data-zone="remove"');
  });
});

/** A run page with a rest open, Wren short of health, and the rest's key; `to` the page the rest goes on to. */
type RestAt = { readonly board: DelveState; readonly key: ActionKey; readonly to: string };

/**
 * The first run page a quick player's run meets with a rest open, Wren short of health: as met, the rest goes straight
 * on into the act's middle fight (a row of one); with ore for the forge's raise, it comes back to the run page, which
 * the raise keeps open (core run/days.ts `startDay`).
 */
const RESTS: readonly RestAt[] = (() => {
  let at: { readonly board: DelveState; readonly key: ActionKey } | null = null;
  walk(
    tough(engine.newRun({ seed: RUN_SEED, difficulty: "regular", variant: null }, engine.profiles.fresh)),
    () => at !== null,
    (_, s) => {
      const rest = s.inner.screen.screen === "board" ? travels(s).find((t) => t.does === "rest") : undefined;
      if (rest !== undefined && at === null) at = { board: { ...s, inner: { ...s.inner, run: { ...s.inner.run, hp: s.inner.run.maxHp - 300 } } }, key: rest.key };
    },
    2000,
  );
  const found = at as { readonly board: DelveState; readonly key: ActionKey } | null;
  if (found === null) throw new Error("no rest met");
  const run = found.board.inner.run;
  const course = (run.mech?.["course"] ?? {}) as { readonly ore?: Readonly<Record<string, number>> };
  const rich: DelveState = { ...found.board, inner: { ...found.board.inner, run: { ...run, mech: { ...run.mech, course: { ...course, ore: { ...course.ore, "2": 60 } } } } } } as DelveState;
  const to = (board: DelveState): string => {
    const r = engine.step(board, found.key);
    if (!r.ok) throw new Error(r.reason);
    return r.state.inner.screen.screen;
  };
  return [found.board, rich].map((board) => ({ board, key: found.key, to: to(board) }));
})();

describe("a rest (A1 r2 verifier finding 5)", () => {
  it("is met both ways: on to the run page, and straight on into a fight", () => {
    expect(RESTS.map((r) => r.to).sort()).toEqual(["board", "encounter"]);
  });

  // Regression: every rest the sim took went straight on into a fight, and what it mended was said only on the run page,
  // which that step never shows.
  it("says what it mended on the run bar of whatever page it goes on to, until the next step", () => {
    for (const r of RESTS) {
      const store = storeOf(r.board);
      press(store, r.key);
      const m = store.getSnapshot().model;
      const heal = m.obs!.inner.run.hp - r.board.inner.run.hp;
      expect(heal, r.to).toBeGreaterThan(0);
      expect(m.rested, r.to).toBe(heal);
      const page = pageOf(store);
      const bar = page.slice(page.indexOf('data-region="run-bar"'));
      // On the rest's own page the bunk's mark says it, and the bar does not say it again (G2 r1 p1, looker-screen 7).
      if (r.to === "board") {
        expect(bar.slice(0, bar.indexOf("</div>")), r.to).not.toContain("data-rested");
        expect(page.split(`data-slept="${heal}"`).length - 1, r.to).toBe(1);
      } else {
        expect(bar.slice(0, bar.indexOf("</div>")), r.to).toContain(`data-rested="${heal}"`);
        expect(page, r.to).toContain(`aria-label="${html(restedWords(heal))}"`);
      }
      if (r.to === "board") {
        expect(route(m)).toEqual({ view: "rest" });
        // The rest's page is the house's bunk (G2, 2026-12-12): each way on from it, and the forge, a control.
        for (const l of m.legal) expect(page, l.key).toContain(`data-action-key="${html(l.key)}"`);
      } else {
        // The fight the rest went on to, which the player did not choose, opens with its name.
        const fight = m.obs!.inner.screen;
        if (fight.view !== "encounter") throw new Error("no fight");
        expect(m.opening).toMatchObject({ title: fight.case.name });
      }
      expect(client.views.over(store.getSnapshot().model)).toBeNull();
      const next = m.legal.find((l) => l.action.t === "lay") ?? m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "travel" && doesAt(m.obs!.inner.run, l.action.action.stop) !== "rest")!;
      press(store, next.key);
      expect(store.getSnapshot().model.rested, r.to).toBe(0);
      expect(pageOf(store), r.to).not.toContain("data-rested");
    }
  });

  // A rest taken earlier in the act is no later step's: a fight's heal on its reward is not a rest's, and a fight chosen on
  // the run page opens as any fight whose stage opens on a line, its name over it and no word of a rest (A4: every fight
  // opens on its piece's line).
  it("is said of the step that went through it alone, never of a later step of the act", () => {
    const r = RESTS.find((x) => x.to === "encounter")!;
    const store = storeOf(r.board);
    press(store, r.key);
    expect(client.views.over(store.getSnapshot().model)).toBeNull();
    const rested = engine.step(r.board, r.key);
    if (!rested.ok) throw new Error(rested.reason);
    let prev = rested.state;
    let healed = 0;
    walk(
      rested.state,
      (s) => prev.inner.screen.screen === "board" && s.inner.screen.screen === "encounter",
      (key, s) => {
        press(store, key);
        expect(client.views.over(store.getSnapshot().model)).toBeNull();
        const m = store.getSnapshot().model;
        expect(m.rested, key).toBe(0);
        healed += m.healed ?? 0;
        if (!(prev.inner.screen.screen === "board" && s.inner.screen.screen === "encounter")) prev = s;
        else expect(m.opening, key).toMatchObject({ over: null });
      },
    );
    expect(healed, "a fight won after the rest healed, and that was not called a rest").toBeGreaterThan(0);
  });

  // ADDENDUM 10 item 7 (2026-12-19), from the case played: leaving the Trader went through a bunk at full health and into
  // the act's boss with no map shown. The boss waits as the one way on (content/map.ts `waits`): a bunk at full health is
  // a stop the player passes by choice on the run page; a bunk that mends says so on its own page, the boss its way on.
  it("before the act's boss is passed by choice at full health, and the boss waits after it either way", () => {
    const ways = (store: Store<Shape>) => store.obs()!.legal.flatMap((l) => (l.action.t === "inner" && l.action.action.t === "travel" ? [{ key: l.key, stop: l.action.action.stop }] : []));
    const kindOf = (store: Store<Shape>, stop: string) => store.obs()!.inner.run.map?.stops.find((x) => x.id === stop)?.kind;
    const fresh = tough(engine.newRun({ seed: RUN_SEED, difficulty: "regular", variant: null }, engine.profiles.fresh));
    const bunk = walk(fresh, (s) => s.inner.screen.screen === "board" && travels(s).length === 1 && travels(s)[0]!.does === "rest", () => {}, 2000);
    const full = storeOf(bunk);
    expect(route(full.getSnapshot().model)).toEqual({ view: "run" });
    const [rest] = ways(full);
    expect(ways(full)).toHaveLength(1);
    expect(pageOf(full)).toContain(`data-action-key="${html(rest!.key)}"`);
    press(full, rest!.key);
    expect(full.getSnapshot().model.rested).toBe(0);
    expect(route(full.getSnapshot().model)).toEqual({ view: "run" });
    expect(ways(full)).toHaveLength(1);
    expect(kindOf(full, ways(full)[0]!.stop)).toBe(LAST_STOP);
    expect(pageOf(full)).toContain(`data-action-key="${html(ways(full)[0]!.key)}"`);
    // Short of health, the bunk mends: its page says by how much, and its one way on is the boss.
    const hurt = storeOf({ ...bunk, inner: { ...bunk.inner, run: { ...bunk.inner.run, hp: bunk.inner.run.maxHp - 300 } } });
    press(hurt, rest!.key);
    const m = hurt.getSnapshot().model;
    expect(m.rested).toBeGreaterThan(0);
    expect(route(m)).toEqual({ view: "rest" });
    expect(ways(hurt)).toHaveLength(1);
    expect(kindOf(hurt, ways(hurt)[0]!.stop)).toBe(LAST_STOP);
    const page = pageOf(hurt);
    expect(page).toContain(`data-slept="${m.rested}"`);
    expect(page).toContain(`data-action-key="${html(ways(hurt)[0]!.key)}"`);
  });
});

describe("uninterrupted play", () => {
  it("resumes a saved fight and undo history without replaying old scenes", () => {
    for (const [variant, previous] of [[null, "791f722418d71e91"], ["ring-and-a-half", "31d4ef022bec6d89"]] as const) {
      const saved = variant === null ? frame(FRAME.seam) : engine.newRun({ seed: RUN_SEED, difficulty: "hard", variant }, engine.profiles.fresh);
      const state = { ...saved, seam: [{ panel: "old" }], inner: { ...saved.inner, contentHash: previous } };
      const slot = { game: client.ns, schema: engine.schema, v: ENVELOPE_VERSION, variant, contentHash: previous, state, undo: { base: state, keys: ["work"] } };
      const opened = openEnvelope<Shape>(JSON.stringify(slot), expectOf(client));
      if (opened.kind !== "ok") throw new Error("lost a compatible save");
      expect(opened.envelope.state).toEqual(saved);
      expect(opened.envelope.undo?.base).toEqual(saved);
      expect(openEnvelope(JSON.stringify({ ...slot, contentHash: "unknown" }), expectOf(client)).kind).toBe("stale");
    }
  });

  // The content hashes of the saves players hold: the trunk's builds before the join (791f…, 31d4…) and the shelf's
  // pinned build, 82c364ec4 (5669ff…, 2507…). A content change after the join (A3's pool) moves the head's hash; until
  // migrateSave reaches it from each of these, every run saved on the shelf would open as another build's and be lost.
  const RELEASED: readonly (readonly [string | null, readonly string[]])[] = [
    [null, ["791f722418d71e91", "5669ff00d7cf546b"]],
    ["ring-and-a-half", ["31d4ef022bec6d89", "25074b7df50055ca"]],
  ];

  it("opens a save of every released content hash on the head's content", () => {
    for (const [variant, hashes] of RELEASED) {
      const head = engine.contentHash(variant)!;
      const saved = variant === null ? frame(FRAME.seam) : engine.newRun({ seed: RUN_SEED, difficulty: "hard", variant }, engine.profiles.fresh);
      for (const previous of hashes) {
        const slot = { game: client.ns, schema: engine.schema, v: ENVELOPE_VERSION, variant, contentHash: previous, state: { ...saved, inner: { ...saved.inner, contentHash: previous } } };
        expect(openEnvelope<Shape>(JSON.stringify(slot), expectOf(client)).kind, `${variant ?? "default"}: ${previous} onto ${head}`).toBe("ok");
      }
    }
  });

  // A3 r3 (2026-12-18; LN426): a released save opens on the head's content whatever its hash is, so what guards a save
  // is what it names: a run that holds a card or a keepsake the pack has since dropped cannot be played on.
  it("opens a released save that names a card or a keepsake the pack no longer holds as another build's", () => {
    const previous = "5669ff00d7cf546b";
    const saved = frame(FRAME.seam);
    const run = saved.inner.run;
    const [uid, first] = Object.entries(run.deck)[0]!;
    const slot = (over: object) => JSON.stringify({ game: client.ns, schema: engine.schema, v: ENVELOPE_VERSION, variant: null, contentHash: previous, state: { ...saved, inner: { ...saved.inner, contentHash: previous, run: { ...run, ...over } } } });
    expect(openEnvelope<Shape>(slot({}), expectOf(client)).kind).toBe("ok");
    expect(openEnvelope<Shape>(slot({ deck: { ...run.deck, [uid]: { ...first, card: "delve_gone" } } }), expectOf(client)).kind).toBe("stale");
    expect(openEnvelope<Shape>(slot({ relics: [...run.relics, "delve_gone"] }), expectOf(client)).kind).toBe("stale");
  });

  // A4 r3 (2026-12-19; LN469, LN480): a released save that stood on Keld's bench, a prize stop then, has had the bench;
  // on the head that stop is an event, and the save opens on with its event behind it, no second one met there.
  it("opens a released save standing on the bench with its event behind it", () => {
    const previous = "5669ff00d7cf546b";
    const saved = frame(FRAME.seam);
    const map = structuredClone(saved.inner.run.map!);
    const bench = map.stops.find((x) => x.kind === "bench")!;
    map.at = bench.id;
    const run = { ...saved.inner.run, map, day: bench.row + 2 };
    const state = { ...saved, inner: { ...saved.inner, contentHash: previous, screen: { screen: "board" as const }, run } };
    const slot = { game: client.ns, schema: engine.schema, v: ENVELOPE_VERSION, variant: null, contentHash: previous, state };
    const opened = openEnvelope<Shape>(JSON.stringify(slot), expectOf(client));
    if (opened.kind !== "ok") throw new Error("the save on the bench did not open");
    const o = engine.observe(opened.envelope.state);
    expect(o.event).toBeUndefined();
    expect(o.legal.some((l) => l.action.t === "inner" && l.action.action.t === "mech" && l.action.action.payload.startsWith("event:"))).toBe(false);
    // The same state of the head's own, never migrated, waits on the event there.
    expect(engine.observe({ ...state, inner: { ...state.inner, contentHash: engine.contentHash(null)! } }).event).toBeDefined();
  });

  // ADDENDUM-15 follow-up (2026-12-20): from a87f8dc1b on the bench is an event, so a save of a87f8dc1b or of the hosted
  // b5251c643 standing on one with its event still to choose opens with that event, as the head's own run there has it,
  // and with nothing met that the run did not meet (engine.tsx `KELDS_BENCH`).
  it("opens a save of a build whose bench was an event, standing on the bench, with its event still to choose", () => {
    const saved = frame(FRAME.seam);
    const map = structuredClone(saved.inner.run.map!);
    const bench = map.stops.find((x) => x.kind === "bench")!;
    map.at = bench.id;
    const run = { ...saved.inner.run, map, day: bench.row + 2 };
    const own = engine.observe({ ...saved, inner: { ...saved.inner, contentHash: engine.contentHash(null)!, screen: { screen: "board" as const }, run } }).event;
    expect(own).toBeDefined();
    for (const previous of ["94bdbd1cd9a915ad", "92474a15d956e4ff"]) {
      const state = { ...saved, inner: { ...saved.inner, contentHash: previous, screen: { screen: "board" as const }, run } };
      const slot = { game: client.ns, schema: engine.schema, v: ENVELOPE_VERSION, variant: null, contentHash: previous, state };
      const opened = openEnvelope<Shape>(JSON.stringify(slot), expectOf(client));
      if (opened.kind !== "ok") throw new Error(`a save of ${previous} on the bench did not open`);
      expect(engine.observe(opened.envelope.state).event, previous).toEqual(own);
      expect(opened.envelope.state.inner.run.mech, previous).toEqual(run.mech);
    }
  });

  // The trunk keeps a won run's save so CONTINUE opens its ending (Envelope.won, ask G2-won-reload); Codex's line
  // migrates a save of the old content. Each line's test holds its own part; this holds both on one save.
  it("opens a won run's save of the old content with the run still won", () => {
    const won = frame(FRAME.summary);
    const previous = "791f722418d71e91";
    const state = { ...won, inner: { ...won.inner, contentHash: previous } };
    const slot = { game: client.ns, schema: engine.schema, v: ENVELOPE_VERSION, variant: null, contentHash: previous, state, won: true };
    const opened = openEnvelope<Shape>(JSON.stringify(slot), expectOf(client));
    if (opened.kind !== "ok") throw new Error(`a won save of ${previous} did not open`);
    expect(opened.envelope.won).toBe(true);
    expect(opened.envelope.contentHash).toBe(engine.contentHash(null));
    expect(engine.observe(opened.envelope.state).inner.screen).toMatchObject({ view: "over", result: "won" });
  });

  it("goes straight to the next fight or result even after a reload", () => {
    for (const id of [FRAME.opening, FRAME.seam, FRAME.summary, "ending-lost"]) {
      const store = storeOf(frame(id));
      expect(client.views.over(store.getSnapshot().model), id).toBeNull();
      expect(store.getSnapshot().model.shell.intro).toBe(false);
    }
  });
});

describe("a boss's opening line (LN46, LN162)", () => {
  it("is said as its fight opens, and goes with the player's first Work", () => {
    // ADDENDUM 10 item 7 (2026-12-19): the boss is gone to from the run page, its one stop.
    const s = frame(FRAME.bossWay);
    const [boss] = travels(s);
    expect(travels(s)).toHaveLength(1);
    const r = engine.step(s, boss!.key);
    if (!r.ok) throw new Error(r.reason);
    const fight = engine.observe(r.state).inner.screen;
    if (fight.view !== "encounter") throw new Error("no boss fight");
    const line = fight.stage.line!;
    expect(line).not.toBeNull();
    const page = pageOf(storeOf(r.state));
    const at = page.indexOf("data-stage-line");
    expect(at).toBeGreaterThan(0);
    const caption = page.slice(at, page.indexOf("</div>", at));
    expect(caption).toContain(html(line.says));
    expect(caption).toContain(html(line.name));
    // The first Work is the player's next action: the stage holds no line after it.
    const w = engine.step(r.state, KEY.work);
    if (!w.ok) throw new Error(w.reason);
    if (w.state.inner.screen.screen === "encounter") expect(pageOf(storeOf(w.state))).not.toContain("data-stage-line");
  });

  // ADDENDUM 10 item 6a (A4 carry, 2026-12-19): the line stood over the field for the whole first turn, the lays and
  // their previews under it, since only the Work cleared it in core. It goes at the player's first action, a lay among
  // them, and stays gone; and it goes by itself after a few seconds (fight.tsx `STAGE_LINE_MS`).
  it("goes at the player's first lay too, and does not come back when the lay is taken back", () => {
    const s = frame(FRAME.bossWay);
    const store = storeOf(s);
    const legal = () => store.obs()!.legal;
    press(store, travels(s)[0]!.key);
    expect(pageOf(store)).toContain("data-stage-line");
    const lay = legal().find((l) => l.action.t === "lay")!;
    press(store, lay.key);
    expect(pageOf(store)).not.toContain("data-stage-line");
    const back = legal().find((l) => l.action.t === "lift")!;
    press(store, back.key);
    expect(store.obs()!.row).toEqual([]);
    expect(pageOf(store)).not.toContain("data-stage-line");
    expect(STAGE_LINE_MS).toBeGreaterThanOrEqual(3000);
    expect(STAGE_LINE_MS).toBeLessThanOrEqual(8000);
  });
});
