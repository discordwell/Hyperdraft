// The cleaners' practice (LN2064b, LN539): her cards are shown only when PRACTISE is pressed, each with what it becomes on
// the button that pays for it; and the way back (`data-control="back"`) shuts the list with nothing practised and nothing
// paid, as Escape does. With the list shut a practice has no control on the page, so its gesture is reached through
// PRACTISE, and with it open everything else through the way back (LN2089; gestures.tsx `via`).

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
import { saysIn } from "../../../../packages/shell/node/sweep.tsx";
import { clicksOf, firstControl } from "../../../../packages/shell/src/page.ts";
import { game } from "../../content/index.ts";
import { STOP } from "../../content/keys.ts";
import { gestures } from "../gestures.tsx";
import client from "../index.tsx";
import { PRACTISE, PRACTISE_WORDS } from "../practise.tsx";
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
const paid = (store: Store<Shape>): string[] => store.getSnapshot().legal.flatMap((l) => ((l.key as string).startsWith(PRACTISE) ? [l.key as string] : []));
/** What the run holds that a step changes: its catch, its deck and its screen. */
const held = (store: Store<Shape>) => {
  const o = store.obs()!;
  return JSON.stringify({ gold: o.run.gold, deck: o.run.deck.map((c) => c.uid), screen: o.screen });
};

describe("the cleaners' practice", () => {
  it("shows no card of hers at rest, only PRACTISE, which says its price for each card", () => {
    const store = storeAt(atShop(300));
    const markup = draw(store);
    const keys = paid(store);
    expect(keys.length).toBeGreaterThan(0);
    // LN2089: each is legal and not on the page until PRACTISE is pressed.
    for (const k of keys) expect(keysOn(markup).has(k), k).toBe(false);
    expect(markup).toContain(`data-control="${CONTROL.removal}"`);
    const claim = saysIn(markup).find((c) => !("bad" in c) && c.what === "costs" && c.on.includes(keys[0]!));
    expect(claim).toBeDefined();
    if (claim === undefined || "bad" in claim) return;
    expect([...claim.on].sort()).toEqual([...keys].sort());
    expect(claim.of).toBe(VALUE.gold);
    expect(claim.n).toBe(store.obs()!.deck!.practice);
  });

  for (const [form, size] of [
    ["desk", [1440, 900]],
    ["phone", [750, 340]],
  ] as const) {
    it(`pressed, shows each card she can have practised on the button that pays for it, and a way back (${form})`, () => {
      const store = storeAt(atShop(300));
      store.send(CLEAN_OUT.open);
      const markup = draw(store, size, form);
      expect(markup).toContain('data-region="practise"');
      for (const k of paid(store)) expect(keysOn(markup).has(k), k).toBe(true);
      expect(markup).toContain(`data-control="${CONTROL.back}"`);
      expect(markup).toContain(PRACTISE_WORDS.title);
    });
  }

  // LN2089, LN539: the frames runner and the lockstep driver read each legal action's gesture, and a control that is
  // not on the page failed the shop's frames and the phone's whole runs until each said its way in (the shell's `via`).
  // Shut: a practice is PRACTISE, then its card. Open: everything else is BACK, then its own control. A card is moved
  // home or down on the deck's page, behind the bar's button on both.
  it("reaches every legal action from the page as it is drawn, the practice shut or open", () => {
    const behind = { shut: 0, open: 0 };
    for (const open of [false, true]) {
      const store = storeAt(atShop(300));
      if (open) store.send(CLEAN_OUT.open);
      const on = (st: Store<Shape>) => { const m = unescape(draw(st)); return (at: string): boolean => m.includes(` ${at.slice(1, -1)}`); };
      const drawn = on(store);
      const obs = store.obs()!;
      const legal = store.getSnapshot().legal;
      expect(legal.length).toBeGreaterThan(paid(store).length);
      for (const l of legal) {
        const g = gestures(l, obs);
        const what = `${open ? "open" : "shut"}: ${l.key as string}`;
        if (g.kind !== "click") throw new Error(`${what} is not a click`);
        const first = firstControl(g, drawn);
        expect(first !== null && drawn(first), `${what} starts at ${first}`).toBe(true);
        const clicks = clicksOf(g, drawn);
        const practice = paid(store).includes(l.key as string);
        if ((l.key as string).startsWith("setting:")) {
          expect(clicks, what).toEqual([`[data-control="gang"]`, g.at]);
          continue;
        }
        // A control the page draws is pressed where it stands (the strip and the button stand on both pages); one behind
        // the other page is one press away, and that press costs nothing. A practice is behind PRACTISE and never
        // behind BACK; the stock is behind BACK and never behind PRACTISE.
        expect(clicks, what).toEqual(drawn(g.at) ? [g.at] : [`[data-control="${open ? CONTROL.back : CONTROL.removal}"]`, g.at]);
        if (practice) expect(clicks.length, what).toBe(open ? 1 : 2);
        else behind[open ? "open" : "shut"] += clicks.length - 1;
        if (clicks.length === 2) {
          const other = storeAt(atShop(300));
          if (open) other.send(CLEAN_OUT.open);
          const before = held(other);
          expect(other.send(open ? CLEAN_OUT.back : CLEAN_OUT.open)).toBeNull();
          expect(held(other), what).toBe(before);
          expect(on(other)(g.at), `${what}: drawn after the way in`).toBe(true);
        }
      }
    }
    // Shut, nothing but the practices is behind a press; open, the stock and the way out are.
    expect(behind.shut).toBe(0);
    expect(behind.open).toBeGreaterThan(0);
  });

  it("left by its way back, practises nothing and costs nothing, and shows the stock again", () => {
    const store = storeAt(atShop(300));
    const before = held(store);
    const atRest = draw(store);
    store.send(CLEAN_OUT.open);
    expect(draw(store)).toContain('data-region="practise"');
    expect(store.send(CLEAN_OUT.back)).toBeNull();
    expect(held(store)).toBe(before);
    expect(store.getSnapshot().model.local.removal).toBe(false);
    expect(draw(store)).toBe(atRest);
  });

  it("left by Escape, practises nothing and costs nothing", () => {
    const store = storeAt(atShop(300));
    const before = held(store);
    store.send(CLEAN_OUT.open);
    store.cancel();
    expect(held(store)).toBe(before);
    expect(store.getSnapshot().model.local.removal).toBe(false);
  });

  it("shuts once a card is practised, the catch paid", () => {
    const store = storeAt(atShop(300));
    const price = store.obs()!.deck!.practice;
    store.send(CLEAN_OUT.open);
    const key = paid(store)[0]!;
    expect(store.send({ kind: "act", key: key as never })).toBeNull();
    expect(store.getSnapshot().model.local.removal).toBe(false);
    expect(store.obs()!.run.gold).toBe(300 - price);
  });

  it("is shut, saying why, with too little catch for it", () => {
    const s = atShop(0);
    const store = storeAt(s);
    expect(paid(store)).toEqual([]);
    const markup = draw(store);
    const tag = unescape(markup).match(new RegExp(`<button[^>]*data-control="${CONTROL.removal}"[^>]*>`))?.[0] ?? "";
    expect(tag).toContain("disabled");
    expect(markup).toContain(PRACTISE_WORDS.poor(store.obs()!.deck!.practice));
    // Pressed anyway (a stale press), it shows nothing: the list needs a card she can pay for.
    store.send(CLEAN_OUT.open);
    expect(draw(store)).not.toContain('data-region="practise"');
  });
});

describe("the cleaners' stock", () => {
  it("stays open after the buy that leaves nothing to pay for, till she leaves it", () => {
    const rich = atShop(999);
    const priced = legalActions(game, rich).flatMap((l) => { const r = l.action.t === "buyCard" ? step(game, rich, l.action) : null; return r !== null && r.ok ? [{ action: l.action, price: 999 - r.state.run.gold }] : []; });
    const { action, price } = priced.reduce((a, b) => (b.price < a.price ? b : a));
    const bought = step(game, atShop(price), action);
    if (!bought.ok) throw new Error(JSON.stringify(bought.rejected));
    expect([bought.state.run.gold, bought.state.screen.screen]).toEqual([0, rich.screen.screen]);
    expect(legalActions(game, bought.state).map((l) => l.action.t)).toContain("leaveFence");
  });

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
