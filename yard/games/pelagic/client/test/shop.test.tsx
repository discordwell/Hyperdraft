// The cleaners' clean-out (LN2064b, LN539): the deck is shown only when the clean-out is pressed, each card it can take
// out the button that does; and its way back (`data-control="back"`) shuts the list with nothing removed and nothing
// paid, as Escape does. With the list shut the removals have no control on the page: LN2089's failure of the frames
// runner, which stands until the harness's gesture for a control behind a click lands, is held here as it is.

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { cloneState, legalActions, newRun, seed, step } from "../../../../packages/core/src/index.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import type { Clock, GameShape } from "../../../../packages/shell/src/game.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { createReplayer } from "../../../../packages/shell/src/stage/timeline.ts";
import { saysIn } from "../../../../harness/checks/page/sweep.tsx";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import client from "../index.tsx";
import type { PgState, Shape } from "../shape.tsx";
import { CONTROL, VALUE } from "../shape.tsx";
import { CLEAN_OUT, SHOP_WORDS } from "../shop.tsx";

const still: Clock = { now: () => 0, loop: () => undefined, frozen: () => true };

/** The client's state holding a pack's state (the engine's `pack.enter`: the draft proposed). */
function enter(s: GameState): PgState {
  const e = client.engine.pack?.enter;
  if (e === undefined) throw new Error("the engine enters no pack state");
  return e(s) as PgState;
}

/** A run come to its map's first shop with this much catch. */
function atShop(gold: number): GameState {
  for (let n = 7; n < 40; n++) {
    const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
    const map = s.run.map!;
    const to = map.stops.filter((x) => x.kind === STOP.shop).sort((a, b) => a.row - b.row)[0];
    const from = to === undefined ? undefined : map.stops.find((x) => x.to.includes(to.id));
    if (to === undefined || from === undefined) continue;
    Object.assign(map, { at: from.id, taken: [from.id] });
    Object.assign(s, { screen: { screen: "board" } });
    Object.assign(s.run, { day: from.row + 2, gold });
    const go = legalActions(game, s).find((l) => l.action.t === "travel" && l.action.stop === to.id);
    const r = go === undefined ? null : step(game, s, go.action);
    if (r !== null && r.ok) return r.state;
  }
  throw new Error("no seed comes to a shop");
}

function storeAt(state: GameState): Store<Shape> {
  const store = new Store<Shape>({ randomSeed: () => 1, strict: false, game: client, clock: still, storage: null, replayer: createReplayer });
  store.setSettings({ speed: "instant" });
  store.loadFixture(enter(state));
  return store;
}

function draw(store: Store<Shape>, size: readonly [number, number] = [1440, 900], form: "desk" | "phone" = "desk"): string {
  const b = boxFor({ w: size[0], h: size[1] }, form);
  if (!b.ok) throw new Error(`no box at ${size[0]} by ${size[1]}`);
  return renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: b.box })));
}

const unescape = (s: string): string => s.replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&amp;", "&");
const keysOn = (markup: string): Set<string> => new Set([...unescape(markup).matchAll(/ data-action-key="([^"]*)"/g)].map((m) => m[1]!));
const removals = (store: Store<Shape>): string[] => store.getSnapshot().legal.flatMap((l) => (l.action.t === "pack" && l.action.action.t === "removeCard" ? [l.key as string] : []));
/** What the run holds that a step changes: its catch, its deck and its screen. */
const held = (store: Store<Shape>) => {
  const o = store.obs()!;
  return JSON.stringify({ gold: o.run.gold, deck: o.run.deck.map((c) => c.uid), screen: o.screen });
};

describe("the cleaners' clean-out", () => {
  it("shows no removal at rest, only the clean-out, which says its price for each removal", () => {
    const store = storeAt(atShop(300));
    const markup = draw(store);
    const keys = removals(store);
    expect(keys.length).toBeGreaterThan(0);
    // LN2089: the removals are legal and not on the page until the clean-out is pressed.
    for (const k of keys) expect(keysOn(markup).has(k), k).toBe(false);
    expect(markup).toContain(`data-control="${CONTROL.removal}"`);
    const claim = saysIn(markup).find((c) => !("bad" in c) && c.what === "costs" && c.on.includes(keys[0]!));
    expect(claim).toBeDefined();
    if (claim === undefined || "bad" in claim) return;
    expect([...claim.on].sort()).toEqual([...keys].sort());
    expect(claim.of).toBe(VALUE.gold);
    const o = store.obs()!;
    if (o.screen.view !== "fence") throw new Error("no fence");
    expect(claim.n).toBe(o.screen.removalPrice);
  });

  for (const [form, size] of [
    ["desk", [1440, 900]],
    ["phone", [750, 340]],
  ] as const) {
    it(`pressed, shows each card it can take out as the button that does, and a way back (${form})`, () => {
      const store = storeAt(atShop(300));
      store.send(CLEAN_OUT.open);
      const markup = draw(store, size, form);
      expect(markup).toContain('data-region="clean-out"');
      for (const k of removals(store)) expect(keysOn(markup).has(k), k).toBe(true);
      expect(markup).toContain(`data-control="${CONTROL.back}"`);
      expect(markup).toContain(SHOP_WORDS.pick);
    });
  }

  it("left by its way back, removes nothing and costs nothing, and shows the stock again", () => {
    const store = storeAt(atShop(300));
    const before = held(store);
    const atRest = draw(store);
    store.send(CLEAN_OUT.open);
    expect(draw(store)).toContain('data-region="clean-out"');
    expect(store.send(CLEAN_OUT.back)).toBeNull();
    expect(held(store)).toBe(before);
    expect(store.getSnapshot().model.local.removal).toBe(false);
    expect(draw(store)).toBe(atRest);
  });

  it("left by Escape, removes nothing and costs nothing", () => {
    const store = storeAt(atShop(300));
    const before = held(store);
    store.send(CLEAN_OUT.open);
    store.cancel();
    expect(held(store)).toBe(before);
    expect(store.getSnapshot().model.local.removal).toBe(false);
  });

  it("shuts once a card is taken out, the catch paid", () => {
    const store = storeAt(atShop(300));
    const o = store.obs()!;
    if (o.screen.view !== "fence") throw new Error("no fence");
    store.send(CLEAN_OUT.open);
    const key = removals(store)[0]!;
    expect(store.send({ kind: "act", key: key as never })).toBeNull();
    expect(store.getSnapshot().model.local.removal).toBe(false);
    expect(store.obs()!.run.gold).toBe(300 - o.screen.removalPrice);
  });

  it("is shut, saying why, with too little catch for it", () => {
    const s = atShop(0);
    const store = storeAt(s);
    expect(removals(store)).toEqual([]);
    const markup = draw(store);
    const tag = unescape(markup).match(new RegExp(`<button[^>]*data-control="${CONTROL.removal}"[^>]*>`))?.[0] ?? "";
    expect(tag).toContain("disabled");
    const o = store.obs()!;
    if (o.screen.view !== "fence") throw new Error("no fence");
    expect(markup).toContain(SHOP_WORDS.poor(o.screen.removalPrice));
    // Pressed anyway (a stale press), it shows nothing: the list needs a card it can take out.
    store.send(CLEAN_OUT.open);
    expect(draw(store)).not.toContain('data-region="clean-out"');
  });
});

describe("the cleaners' stock", () => {
  it("draws every card and keepsake for sale with its price, said as what buying it costs", () => {
    const store = storeAt(atShop(300));
    const o = store.obs()!;
    if (o.screen.view !== "fence") throw new Error("no fence");
    for (const [form, size] of [
      ["desk", [1024, 768]],
      ["phone", [750, 340]],
    ] as const) {
      const markup = draw(store, size, form);
      const claims = saysIn(markup).flatMap((c) => ("bad" in c ? [] : [c]));
      for (const c of o.screen.cards) {
        const k = `buyCard:${c.card.card}`;
        expect(keysOn(markup).has(k), k).toBe(true);
        expect(claims.find((x) => x.on.includes(k))?.n, k).toBe(c.price);
      }
      for (const r of o.screen.relics) {
        const k = `buyRelic:${r.relic}`;
        expect(keysOn(markup).has(k), k).toBe(true);
        expect(claims.find((x) => x.on.includes(k))?.n, k).toBe(r.price);
        // What a keepsake does is on its tile, read without a pointer (LN2009).
        expect(unescape(markup)).toContain(`data-thing="r:${r.relic}"`);
      }
      if (SHOP_WORDS.line !== null) expect(unescape(markup)).toContain(SHOP_WORDS.line);
    }
  });
});
