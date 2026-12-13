// The client brought to the run as A1 builds it (A1 r2, 2026-12-12, LN162): "a run opens on the first morning's choice,
// drawn by the shell's reward page marked opening; the run page draws the map from run.map with the shell's RunMap ...;
// the row scenes, each act's closing and opening panels and the ending are drawn with the shell's ScenePanel; a boss's
// opening line is said as its fight opens; the client's own step past a day with one way goes where the map makes it
// needless." The run page's map is run-page.test.tsx's, the rows of one stop one-way.test.tsx's; these are the rest:
// the first choice, the map's stops that are no fight (the bench, the trader, a rest), what the run plays over a page,
// and a boss's line. Each page is drawn as the shell draws it, over the scripted frames (facts.tsx `script`).

import type { ReactElement } from "react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { heldTo, saysIn } from "../../../../harness/checks/page/sweep.tsx";
import type { Line } from "../../../../packages/core/src/index.ts";
import type { ActionKey, GameShape, ViewProps } from "../../../../packages/shell/src/game.ts";
import type { Says } from "../../../../packages/shell/src/page.ts";
import { SCENE_OVER } from "../../../../packages/shell/src/page.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import type { ScenePicture } from "../../../../packages/shell/src/ui/Frame.tsx";
import { ScenePanel } from "../../../../packages/shell/src/ui/Frame.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { art } from "../art.tsx";
import { restedWords } from "../bar.tsx";
import { engine } from "../engine.tsx";
import { RUN_SEED, facts, script } from "../facts.tsx";
import client from "../index.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { FRAME, KEY } from "../shape.tsx";
import { pictureOf } from "../slice.tsx";
import { REMOVE_LINE, TAKE_LINE, playedNow, removeRowWidth, rewardKind, route, stockLine, traderLine } from "../views.tsx";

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

/** The panel over the page now (`Views.over`), drawn; null with none. */
function overOf(store: Store<Shape>): { readonly name: string; readonly markup: string } | null {
  const model = store.getSnapshot().model;
  const over = client.views.over(model);
  if (over === null) return null;
  const markup = renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(over.view, { box: BOX, model, send: (i) => store.send(i) })));
  return { name: over.name, markup };
}

/** Goes on through every picture the run plays now, as CONTINUE does, and returns how many there were. */
function goOn(store: Store<Shape>): number {
  let n = 0;
  while (overOf(store) !== null && n < 20) {
    store.send({ kind: "local", msg: { t: "scene" } });
    n++;
  }
  return n;
}

type PanelProps = { readonly picture: ScenePicture; readonly n: number; readonly of: number; readonly onGo: () => void };

/** The shell's scene panel the view over the page draws now, by its props: its picture, its place, its count and what its CONTINUE does; null with none. */
function panelOf(store: Store<Shape>): PanelProps | null {
  const model = store.getSnapshot().model;
  const over = client.views.over(model);
  if (over === null) return null;
  const el = (over.view as (p: ViewProps<Shape>) => ReactElement<PanelProps> | null)({ box: BOX, model, send: (i) => store.send(i) });
  if (el === null || el.type !== ScenePanel) throw new Error(`the view over the page drew no scene panel: ${over.name}`);
  return el.props;
}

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
      if (taken !== null) expect(deck, l.key).toContain(taken);
      expect(deck.length, l.key).toBe(game.content.starterDeck.length + (taken === null ? 0 : 1));
    }
  });
});

describe("the stops of the map that are no fight", () => {
  it("draws Keld's bench as its own choice, Keld by it, never as a fight won", () => {
    const s = frame(FRAME.bench);
    const o = engine.observe(s);
    expect(rewardKind(o.inner)).toBe("prize");
    const page = pageOf(storeOf(s));
    expect(page).not.toContain("data-won");
    expect(page).toContain(`data-host="smith"`);
    expect(page).toContain(`data-art="bust/smith"`);
    for (const l of o.legal) expect(page, l.key).toContain(`data-action-key="${html(l.key)}"`);
  });

  // Regression (G2 r1 p1, looker-rules 2, looker-first-timer F4): the bench's heading was the map stop's words, "Bench: a
  // Cairn, a Drystone Wall or a Hone.", over the three cards each named on its face, and it never said to take one (L60).
  it("heads the bench with what to do, and names none of the cards drawn under it", () => {
    const s = frame(FRAME.bench);
    const o = engine.observe(s);
    const page = pageOf(storeOf(s));
    const heading = /data-reward-of="prize"[^>]*>([^<]*)</.exec(page)?.[1];
    expect(heading).toBe(html(TAKE_LINE));
    const choice = o.inner.screen.view === "reward" ? o.inner.screen.choice : null;
    expect(choice?.choice).toBe("card");
    for (const c of choice?.choice === "card" ? choice.options : []) expect(heading, c.name).not.toContain(html(c.name));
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
    expect(traderLine(fence!, removals.length)).toBe("Buy a card with gold, or pay to take one out of your deck.");
    expect(page).toContain(`>${html(traderLine(fence!, removals.length)!)}<`);
    expect(page).toContain(`data-host="trader"`);
    expect(page).toContain(`data-art="bust/trader"`);
    const kinds = new Set(o.legal.map((l) => (l.action.t === "inner" ? l.action.action.t : l.action.t)));
    expect(kinds).toContain("leaveFence");
    for (const l of o.legal) expect(page, l.key).toContain(`data-action-key="${html(l.key)}"`);
    // Every card she sells is drawn with its price, bought or not.
    expect(fence?.cards.length ?? 0).toBeGreaterThan(0);
    for (const c of fence!.cards) {
      expect(page, c.card.name).toContain(html(c.card.name));
      expect(page, c.card.name).toContain(`<span>${c.price}</span>`);
    }
    // Each card she would take out says its price, and no card she would not is drawn for it.
    expect(page.split(html(`Take it out of your deck for ${fence!.removalPrice} gold.`)).length - 1).toBe(removals.length);
  });

  // Regression (G2 r1 p1, looker-screen 2, looker-first-timer F2): the deck's cards stood over the same gold price as her
  // stock, under one heading, so a Pick at 75 read as a Pick for sale; and once one was taken out no word said which.
  it("marks every card she would take out apart from her stock, and once one is out, draws that card in their place", () => {
    const s = frame(FRAME.trader);
    const store = storeOf(s);
    const page = pageOf(store);
    const o = engine.observe(s);
    const removals = o.legal.filter((l) => l.action.t === "inner" && l.action.action.t === "removeCard");
    const shop = page.slice(page.indexOf('data-zone="shop"'), page.indexOf('data-zone="remove"'));
    const zone = page.slice(page.indexOf('data-zone="remove"'));
    expect(shop).not.toContain("data-price-out");
    expect(zone.split("data-price-out").length - 1).toBe(removals.length);
    expect(zone).toContain("data-remove-mark");
    const one = removals[0]!;
    const uid = one.action.t === "inner" && one.action.action.t === "removeCard" ? (one.action.action.card as unknown as number) : -1;
    const name = o.inner.run.deck.find((c) => (c.uid as unknown as number) === uid)!.name;
    store.send({ kind: "act", key: one.key });
    store.settleNow();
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
    const cheapest = Math.min(...stockOf(base).map((c) => c.price));
    // Gold for the cheapest card alone: once it is bought, no other is in reach.
    const s = { ...base, inner: { ...base.inner, run: { ...base.inner.run, gold: cheapest } } } as DelveState;
    const buyKey = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "buyCard")!;
    const r = engine.step(s, buyKey.key);
    if (!r.ok) throw new Error(r.reason);
    const cards = stockOf(r.state);
    const gold = engine.observe(r.state).inner.run.gold;
    const sold = cards.filter((c) => c.sold);
    const short = cards.filter((c) => !c.sold && c.price > gold);
    expect(sold.length).toBe(1);
    expect(short.length).toBeGreaterThan(0);
    const page = pageOf(storeOf(r.state));
    const shop = page.slice(page.indexOf('data-zone="shop"'), page.indexOf('data-zone="remove"') < 0 ? undefined : page.indexOf('data-zone="remove"'));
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
    const page = pageOf(storeOf(s));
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
    const zone = pageOf(storeOf(s)).match(/<div[^>]*data-zone="remove"[^>]*>/)?.[0] ?? "";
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
  // out.
  it("says what she does now: after her removal only her sale, and with too little gold the removal's price", () => {
    const s = frame(FRAME.trader);
    const remove = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "removeCard")!;
    const r = engine.step(s, remove.key);
    if (!r.ok) throw new Error(r.reason);
    const after = engine.observe(r.state);
    expect(after.inner.screen).toMatchObject({ view: "fence", removalUsed: true });
    const page = pageOf(storeOf(r.state));
    // The gold left reaches none of her cards here (G2 r1 p1, looker-rules 7): the line says nothing of buying.
    const reach = after.inner.screen.view === "fence" ? after.inner.screen.cards.filter((c) => !c.sold && c.price <= after.inner.run.gold).length : -1;
    expect(page).toContain(reach > 0 ? ">Buy a card with gold.<" : "<h2");
    if (reach === 0) expect(page).not.toContain("Buy a card");
    expect(page).not.toContain("take one out");
    expect(page).not.toContain('data-zone="remove"');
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
      goOn(store);
      const next = m.legal.find((l) => l.action.t === "lay") ?? m.legal.find((l) => l.action.t === "inner" && l.action.action.t === "travel" && doesAt(m.obs!.inner.run, l.action.action.stop) !== "rest")!;
      press(store, next.key);
      expect(store.getSnapshot().model.rested, r.to).toBe(0);
      expect(pageOf(store), r.to).not.toContain("data-rested");
    }
  });

  // A rest taken earlier in the act is no later step's: a fight's heal on its reward is not a rest's, and a fight chosen on
  // the run page opens with no name, the page's own way.
  it("is said of the step that went through it alone, never of a later step of the act", () => {
    const r = RESTS.find((x) => x.to === "encounter")!;
    const store = storeOf(r.board);
    press(store, r.key);
    goOn(store);
    const rested = engine.step(r.board, r.key);
    if (!rested.ok) throw new Error(rested.reason);
    let prev = rested.state;
    let healed = 0;
    walk(
      rested.state,
      (s) => prev.inner.screen.screen === "board" && s.inner.screen.screen === "encounter",
      (key, s) => {
        press(store, key);
        goOn(store);
        const m = store.getSnapshot().model;
        expect(m.rested, key).toBe(0);
        healed += m.healed ?? 0;
        if (!(prev.inner.screen.screen === "board" && s.inner.screen.screen === "encounter")) prev = s;
        else expect(m.opening, key).toBeNull();
      },
    );
    expect(healed, "a fight won after the rest healed, and that was not called a rest").toBeGreaterThan(0);
  });

  it("is said on the reward before it when the reward's choice goes through it into the act's last fight", () => {
    const s = frame(FRAME.rewardBoss);
    const next = engine.observe(s).next!;
    expect(next.boss).toBe(true);
    const skip = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")!;
    const r = engine.step(s, skip.key);
    if (!r.ok) throw new Error(r.reason);
    const heal = r.state.inner.run.hp - s.inner.run.hp;
    expect(heal).toBeGreaterThan(0);
    expect(next.heal).toBe(heal);
    const page = pageOf(storeOf(s));
    const line = page.slice(page.indexOf("data-next-fight"), page.indexOf("</span></span>", page.indexOf("data-next-fight")));
    expect(line).toContain(`data-act-heal="${heal}"`);
    expect(line).toContain(html(`You rest on the way and get back ${heal} health.`));
  });
});

describe("what the run plays over the page, in the shell's scene panel (LN162)", () => {
  it("plays a row's scene over the page it came to, a picture at a time, then leaves the page to the player", () => {
    const s = frame(FRAME.rowScene);
    const scenes = engine.observe(s).inner.run.map!.scenes!;
    expect(scenes.length).toBeGreaterThan(0);
    // The facts say the scene the state plays, with every line said in it (screen.scene-shown reads them).
    expect(facts.scenes!(engine.observe(s))).toEqual(scenes.map((x) => ({ id: x.id, lines: x.panels.flatMap((p) => p.lines.map((l) => l.says)) })));
    const store = storeOf(s);
    const first = overOf(store)!;
    expect(first.name).toBe(`${SCENE_OVER}:1`);
    expect(first.markup).toContain('data-region="scene-over"');
    const panels = scenes.flatMap((x) => x.panels);
    expect(first.markup).toContain(`data-art="${panels[0]!.panel}"`);
    for (const l of panels[0]!.lines) expect(first.markup).toContain(html(l.says));
    expect(goOn(store)).toBe(panels.length);
    expect(overOf(store)).toBeNull();
  });

  it("plays an act's seam as the step through it comes: the act's closing, then the next act's opening, then the row's scene", () => {
    const s = frame(FRAME.rewardActEnd);
    const skip = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")!;
    const through = engine.step(s, skip.key);
    if (!through.ok) throw new Error(through.reason);
    const flat = (log: readonly unknown[]): { readonly e?: string; readonly panels?: readonly { readonly panel: string }[] }[] =>
      log.flatMap((x) => ("children" in (x as object) ? flat((x as { children: unknown[] }).children) : [x as { readonly e?: string }]));
    const seam = flat(through.log).filter((e) => e.e === "actEnded" || e.e === "actStarted").flatMap((e) => e.panels!.map((p) => p.panel));
    expect(seam.length).toBeGreaterThan(1);
    // The state keeps the seam's pictures, so a save taken on them shows them again; the next step of the pack's ends them.
    expect(through.state.seam?.map((p) => p.panel)).toEqual(seam);
    const row = (engine.observe(through.state).inner.run.map?.scenes ?? []).flatMap((x) => x.panels.map((p) => p.panel));
    const store = storeOf(through.state);
    expect(playedNow(store.getSnapshot().model).map((p) => p.picture)).toEqual([...seam, ...row]);
    expect(overOf(store)!.markup).toContain(`data-art="${seam[0]}"`);
    expect(goOn(store)).toBe(seam.length + row.length);
    expect(route(store.getSnapshot().model)).toEqual({ view: "fight" });
    // A lay keeps them (the client's own staging); a Work, the pack's next step, ends them.
    const lay = engine.observe(through.state).legal.find((l) => l.action.t === "lay")!;
    const laid = engine.step(through.state, lay.key);
    if (!laid.ok) throw new Error(laid.reason);
    expect(laid.state.seam).toEqual(through.state.seam);
    const worked = engine.step(laid.state, KEY.work);
    if (!worked.ok) throw new Error(worked.reason);
    expect(worked.state.seam).toBeUndefined();
    // The seam's frame is this state, with the act's name over the next act's first fight as the step opens it.
    expect(frame(FRAME.seam).seam?.map((p) => p.panel)).toEqual(seam);
  });

  // Regression (A1 r2 verifier finding 3): the tests went on by sending the panel's message to the store, and none pressed
  // the panel's own CONTINUE or read a picture after the first.
  it("goes on through each picture in turn by the panel's own CONTINUE, its count saying how many, and leaves the page after the last", () => {
    for (const id of [FRAME.rowScene, FRAME.seam, FRAME.ending]) {
      const store = storeOf(frame(id));
      const pictures = playedNow(store.getSnapshot().model);
      expect(pictures.length, id).toBeGreaterThan(0);
      for (const [i, picture] of pictures.entries()) {
        const p = panelOf(store);
        expect(p, `${id} picture ${i + 1}`).not.toBeNull();
        expect({ n: p!.n, of: p!.of, picture: p!.picture }, `${id} picture ${i + 1}`).toEqual({ n: i, of: pictures.length, picture });
        expect(overOf(store)!.markup, `${id} picture ${i + 1}`).toContain(`data-art="${picture.picture}"`);
        p!.onGo();
      }
      expect(panelOf(store), id).toBeNull();
    }
    expect(playedNow(storeOf(frame(FRAME.seam)).getSnapshot().model).length).toBeGreaterThan(1);
  });

  // Regression (A1 r2 verifier finding 1): each card laid or lifted played every picture over the fight again, since a
  // lay or a lift keeps them (the client's staging) and set the count gone through back to none.
  it("brings no picture back when a card is laid or lifted, and keeps the place of one not yet gone on from", () => {
    for (const id of [FRAME.seam, FRAME.rowScene]) {
      const s = frame(id);
      expect(s.inner.screen.screen, id).toBe("encounter");
      const store = storeOf(s);
      const all = playedNow(store.getSnapshot().model).length;
      // Laid with a picture still up: the panel holds its place.
      panelOf(store)!.onGo();
      const lay = store.getSnapshot().model.legal.find((l) => l.action.t === "lay")!;
      press(store, lay.key);
      if (all > 1) expect(panelOf(store)?.n, id).toBe(1);
      else expect(panelOf(store), id).toBeNull();
      // Gone through, then a card lifted and laid again: no picture comes back.
      while (panelOf(store) !== null) panelOf(store)!.onGo();
      const lift = store.getSnapshot().model.legal.find((l) => l.action.t === "lift")!;
      press(store, lift.key);
      expect(overOf(store), `${id}: a lift`).toBeNull();
      press(store, store.getSnapshot().model.legal.find((l) => l.action.t === "lay")!.key);
      expect(overOf(store), `${id}: a lay`).toBeNull();
    }
  });

  // Regression (A1 r2 verifier finding 3): a step that kept the count gone through would skip the pictures of a later
  // step; no test played two steps on one store.
  it("plays a later step's pictures from the first, on the same store", () => {
    const from = tough(frame(FRAME.rowScene));
    const store = storeOf(from);
    const first = playedNow(store.getSnapshot().model).length;
    expect(first).toBeGreaterThan(0);
    while (panelOf(store) !== null) panelOf(store)!.onGo();
    // The same keys on the store as on the engine, to the next step of the pack's (no lay or lift) that comes to pictures.
    const staged = (key: ActionKey) => key.startsWith("lay:") || key.startsWith("lift:");
    const came = walk(
      from,
      (s, key) => !staged(key) && (s.inner.run.map?.scenes !== undefined || (s.seam?.length ?? 0) > 0),
      (key) => press(store, key),
    );
    const pictures = playedNow(store.getSnapshot().model);
    const scenes = engine.observe(came).inner.run.map?.scenes ?? [];
    expect(pictures.map((p) => p.picture)).toEqual([...(came.seam ?? []), ...scenes.flatMap((x) => x.panels)].map((p) => p.panel));
    expect(pictures.length).toBeGreaterThan(0);
    expect(client.views.over(store.getSnapshot().model)?.name).toBe(`${SCENE_OVER}:1`);
    expect(panelOf(store)!.picture).toEqual(pictures[0]);
  });

  // Regression (A1 r2 verifier finding 6, S02): a narrated line is the hero's own, said by no speaker.
  it("draws a narrated line said by no one, and a spoken line by its speaker", () => {
    const p = pictureOf({ panel: "scene/a1.mid", lines: [{ name: "Wren", says: "Down, then.", narrated: true }, { name: "Keld", says: "Mind the roof." }] });
    expect(p).toEqual({ picture: "scene/a1.mid", lines: [{ by: null, text: "Down, then." }, { by: "Keld", text: "Mind the roof." }] });
  });

  // Regression (A1 r2 verifier finding 6, A01): a row's scene and an act's seam are pictures `scene/<id>`, drawn as a
  // panel's stand-in until their finals are built.
  it("stands in for each picture the run plays with no final as a story panel, never the missing box", () => {
    const keys = new Set([FRAME.rowScene, FRAME.seam, FRAME.ending].flatMap((id) => playedNow(storeOf(frame(id)).getSnapshot().model).map((p) => p.picture)));
    const scenes = [...keys].filter((k): k is string => k !== null && k.startsWith("scene/"));
    expect(scenes.length).toBeGreaterThan(0);
    const missing = art.standIn("no-such/picture");
    for (const k of keys) if (k !== null && art.picture(k) === null) expect(art.standIn(k), k).not.toBe(missing);
    for (const k of scenes) expect(art.standIn(k), k).not.toBe(missing);
  });

  // Regression (G2 r1 p1, looker-first-timer F5): a scene read, then the run continued from the title, opened under the
  // same scene again, since a reload kept the hints done and not the pictures gone on from.
  it("keeps over a reload how far the player went on through what the run plays, so nothing read plays again", () => {
    const store = storeOf(frame(FRAME.rowScene));
    const n = playedNow(store.getSnapshot().model).length;
    expect(n).toBeGreaterThan(0);
    for (let i = 0; i < n; i++) store.send({ kind: "local", msg: { t: "scene" } });
    const local = { aim: null, raised: null, opening: null, scene: n, rested: 0, peek: null, hintsDone: [], credits: false };
    const back = client.slice.kept!.read(JSON.parse(JSON.stringify(client.slice.kept!.write(local))));
    expect(back?.scene).toBe(n);
    const model = { ...store.getSnapshot().model, scene: back!.scene };
    expect(client.views.over(model)).toBeNull();
    // A save from before kept no count, and reads as none gone through.
    expect(client.slice.kept!.read({ hintsDone: [] })?.scene).toBe(0);
  });

  // Regression (G2 r1 p1, looker-first-timer F3): every scene drew one empty meadow by day with a lamp post: the old man
  // its lines named, the rocks round him, Marl speaking and Wren were in none of them.
  it("draws in each scene with no final its place and everyone who speaks in it, from the cast's own figures", () => {
    const figureOf = (who: Line["who"]): string => (who.by === "augie" ? "player" : who.by === "person" ? String(who.person).replace(/^delve_/, "") : String(who.enemy));
    const slots = [...(game.content.map?.scenes ?? []).flatMap((x) => x.panels), ...game.content.acts.flatMap((a) => [...(a.opening ?? []), ...(a.closing ?? [])])];
    const said = new Map<string, Set<string>>();
    for (const slot of slots)
      for (const choice of slot) {
        if (!choice.panel.startsWith("scene/") || art.picture(choice.panel) !== null) continue;
        const lines = choice.says === null ? [] : Array.isArray(choice.says) ? choice.says : [choice.says as Line];
        const who = said.get(choice.panel) ?? new Set<string>();
        for (const l of lines) who.add(figureOf(l.who));
        said.set(choice.panel, who);
      }
    expect(said.size).toBeGreaterThan(5);
    const drawn = new Set<string>();
    for (const [panel, who] of said) {
      const svg = art.standIn(panel)({ w: 1408, h: 600 });
      expect(drawn.has(svg), `${panel} is a picture of its own`).toBe(false);
      drawn.add(svg);
      expect(svg, panel).toContain('data-figure="player"');
      for (const id of who) expect(svg, `${panel}: ${id}`).toContain(`data-figure="${id}"`);
    }
    // Marl is drawn from the cast stage's own figure of him.
    expect(art.standIn("scene/a1.mid")({ w: 1408, h: 600 })).toMatch(/data-figure="surveyor"[^>]*><image href="data:image\/webp;base64,/);
  });

  // Regression (G2 r2, looker-rules 4): the scene after the middle fight drew the scene before it, the rocks still
  // cornering Marl after the fight the player had just won. Each after-scene's stand-in stands no foe; the content gives
  // it a picture of its own (ask G2-after-scene).
  it("draws each scene after a middle fight with no foe standing, and apart from the scene before it", () => {
    for (const act of [1, 2, 3]) {
      const after = art.standIn(`scene/a${act}.mid.after`)({ w: 1408, h: 600 });
      const before = art.standIn(`scene/a${act}.mid`)({ w: 1408, h: 600 });
      expect(after, `act ${act}`).toContain('data-figure="player"');
      expect(after, `act ${act}`).not.toMatch(/data-figure="delve_/);
      expect(after, `act ${act}`).not.toBe(before);
    }
  });

  it("plays a won run's ending over the ending page, and the way back to the title stays under it", () => {
    const s = frame(FRAME.ending);
    const o = engine.observe(s).inner.screen;
    if (o.view !== "over") throw new Error("not over");
    expect(o.result).toBe("won");
    expect(o.ending.length).toBeGreaterThan(0);
    const store = storeOf(s);
    expect(route(store.getSnapshot().model)).toEqual({ view: "ending" });
    const first = overOf(store)!;
    expect(first.markup).toContain(`data-art="${o.ending[0]!.panel}"`);
    expect(goOn(store)).toBe(o.ending.length);
    expect(pageOf(store)).toContain('data-control="to-title"');
  });
});

describe("a boss's opening line (LN46, LN162)", () => {
  it("is said as its fight opens, and goes with the player's first Work", () => {
    const s = frame(FRAME.rewardBoss);
    const skip = engine.observe(s).legal.find((l) => l.action.t === "inner" && l.action.action.t === "skipCard")!;
    const r = engine.step(s, skip.key);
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
});
