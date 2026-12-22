// A run saved on the hosted build b5251c643 opens on every later build and plays on (ADDENDUM-15 item 0, 2026-12-20).
// b5251c643 is The King Below's pin and is hosted (content 92474a15d956e4ff, its ring-and-a-half bad5f37673e16063). Its
// content hash is this head's today, so its saves open here as they are; the stage is changing the content, and once the
// hash moves a save made there opens only through `migrateSave` (engine.tsx RELEASED). Each fixture in
// fixtures/hosted-b5251c643 is that build's own save slot, made with that commit's code as fixtures/lane-a87f8dc1b was
// (the shell's Store over its delve client, a page's memory storage and run log, a new run on Hard played by the sim's T2
// bot, the slot copied out), under both variants: a fight mid-turn, the map, the Trader with her stock on the shelf, and
// the Trader after a buy (the bot steered to buy her cheapest card first). facts.json is what that build's page showed.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { GameShape } from "../../../../packages/shell/src/game.ts";
import { Page } from "../../../../packages/shell/src/app/App.tsx";
import { StoreContext } from "../../../../packages/shell/src/app/context.tsx";
import { Store } from "../../../../packages/shell/src/app/store.ts";
import { boxFor } from "../../../../packages/shell/src/layout/screens.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { valueField } from "../../../../packages/shell/src/ui/plate/PlateParts.tsx";
import { ManualClock, fakeReplayer } from "../../../../packages/shell/test/fixture/replayer.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { HERO, VALUE } from "../shape.tsx";

const DIR = join(import.meta.dirname, "fixtures", "hosted-b5251c643");
const SLOT = "yard.delve.save";
const HOSTED: Readonly<Record<string, string | null>> = { "92474a15d956e4ff": null, bad5f37673e16063: "ring-and-a-half" };

type Facts = {
  readonly screen: string;
  readonly variant: string | null;
  readonly act: number;
  readonly day: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly deck: readonly string[];
  readonly relics: readonly string[];
  readonly laid: number;
  readonly undo: number;
};
const FACTS = JSON.parse(readFileSync(join(DIR, "facts.json"), "utf8")) as Readonly<Record<string, Facts>>;
const SAVES = readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "facts.json").sort();
type Saved = { readonly contentHash: string; readonly variant: string | null; readonly state: DelveState };
const saved = (f: string): Saved => JSON.parse(readFileSync(join(DIR, f), "utf8")) as Saved;

const BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return b.box;
})();

const pageOf = (store: Store<Shape>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOX })));

/** A page whose storage holds `text` in delve's save slot, as a browser holding that build's save opens this one. */
function pageHolding(text: string) {
  const storage = memoryStore();
  storage.setItem(SLOT, text);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return { store, state: (): DelveState => (JSON.parse(storage.getItem(SLOT)!) as { state: DelveState }).state };
}

const valuesOf = (page: string, field: string): string[] => [...page.matchAll(new RegExp(`data-value-of="${field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>([^<]*)<`, "g"))].map((m) => m[1]!);

const deckOf = (o: DelveObs): string[] => o.inner.run.deck.map((c) => `${c.card}@${c.tier}`).sort();

/** Plays on with the sim's T2 player, each key pressed on the page, until a fight begun after the load has ended or the run is over. */
function playOn(store: Store<Shape>, state: () => DelveState, name: string): { readonly ended: number; readonly over: boolean } {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "t2", t2: { beam: 10 } }));
  let ended = 0;
  let begun = 0;
  for (let n = 0; n < 1500; ) {
    const s = state();
    if (s.inner.screen.screen === "over") return { ended, over: true };
    for (const key of player.next(s)) {
      const before = state().inner.screen.screen;
      const r = store.press(key);
      if (r !== null) throw new Error(`${name}: ${key} was refused after ${n} keys: ${r}`);
      store.settleNow();
      n++;
      const after = state().inner.screen.screen;
      if (after === before) continue;
      expect(pageOf(store).length, `${name}: the page after ${key}`).toBeGreaterThan(0);
      if (after === "encounter") begun++;
      if (before === "encounter") ended++;
      if (begun > 0 && before === "encounter") return { ended, over: after === "over" };
    }
  }
  throw new Error(`${name}: no fight begun after the load ended in 1500 keys`);
}

describe("a run saved on the hosted build b5251c643 (ADDENDUM-15 item 0)", () => {
  it("holds that build's own saves under both variants: mid-fight, the map, the Trader with stock and after a buy", () => {
    expect(SAVES).toEqual(["a1-fight-mid-turn.json", "a1-map.json", "a1-trader-bought.json", "a1-trader.json", "ring-a1-fight-mid-turn.json", "ring-a1-map.json", "ring-a1-trader-bought.json", "ring-a1-trader.json"]);
    for (const f of SAVES) {
      const env = saved(f);
      expect(Object.keys(HOSTED), f).toContain(env.contentHash);
      expect(env.variant, f).toBe(HOSTED[env.contentHash]);
      expect(env.state.inner.contentHash, f).toBe(env.contentHash);
      expect(env.state.inner.screen.screen, f).toBe(FACTS[f]!.screen);
    }
    const bought = saved("a1-trader-bought.json").state.inner.screen;
    expect(bought.screen === "fence" && bought.stock.cards.some((c) => c.sold === true)).toBe(true);
  });

  // What a later build does with each: its head's hash is another, and `migrateSave` carries the save onto it. Called
  // here with the head's hash whatever it is, so it holds today, while the two hashes are still the same.
  it("is carried onto the head's content by migrateSave, whatever the head's content hash", () => {
    for (const f of SAVES) {
      const env = saved(f);
      const head = engine.contentHash(env.variant)!;
      const moved = engine.migrateSave!(env.state, env.contentHash, head) as DelveState | null;
      expect(moved, `${f}: ${env.contentHash} onto ${head}`).not.toBeNull();
      expect(moved!.inner.contentHash, f).toBe(head);
      expect(moved!.inner.run.deck, f).toEqual(env.state.inner.run.deck);
      expect(moved!.row, f).toEqual(env.state.row);
    }
  });

  for (const f of SAVES)
    it(`opens ${f} as the player left it and plays on`, () => {
      const text = readFileSync(join(DIR, f), "utf8").trim();
      const facts = FACTS[f]!;
      const { store, state } = pageHolding(text);
      expect(store.getSnapshot().shell.save, f).toEqual({ kind: "ok", variant: facts.variant });
      expect(store.send({ kind: "continue" }), f).toBeNull();
      store.settleNow();
      const o = store.obs()!;
      const page = pageOf(store);
      expect(deckOf(o), `${f}: the deck`).toEqual(facts.deck);
      expect(o.inner.run.relics.map((r) => r.relic), `${f}: the keepsakes`).toEqual(facts.relics);
      expect(valuesOf(page, valueField.hp(HERO)), `${f}: the health`).toContain(`${facts.hp}/${facts.maxHp}`);
      expect(valuesOf(page, VALUE.gold), `${f}: the gold`).toContain(String(facts.gold));
      expect(o.inner.run.act, `${f}: the act`).toBe(facts.act);
      expect(o.inner.run.day, `${f}: the day`).toBe(facts.day);
      expect(o.inner.screen.view, `${f}: the page`).toBe(facts.screen);
      expect(o.row.length, `${f}: the row laid`).toBe(facts.laid);
      expect(store.getSnapshot().shell.undoDepth, `${f}: the undo history`).toBe(facts.undo);
      const played = playOn(store, state, f);
      expect(played.ended + (played.over ? 1 : 0), `${f}: a fight played after the load`).toBeGreaterThan(0);
      expect(store.errors, `${f}: every replay ended on its step's view`).toEqual([]);
    });

  for (const f of ["a1-trader.json", "a1-trader-bought.json", "ring-a1-trader-bought.json"])
    it(`${f}: opens her visit with the stock it had, what was bought marked so, and sells from it`, () => {
      const text = readFileSync(join(DIR, f), "utf8").trim();
      const was = saved(f).state.inner;
      if (was.screen.screen !== "fence") throw new Error(`${f} is not at the Trader`);
      const stock = was.screen.stock;
      const { store, state } = pageHolding(text);
      expect(store.send({ kind: "continue" })).toBeNull();
      store.settleNow();
      const now = state().inner;
      if (now.screen.screen !== "fence") throw new Error(`${f} did not open at the Trader`);
      expect(now.screen.stock).toEqual(stock);
      const o = store.obs()!;
      const fence = o.inner.screen.view === "fence" ? o.inner.screen : null;
      expect(fence?.cards.map((c) => [c.card.card, c.price, c.sold === true])).toEqual(stock.cards.map((c) => [c.offer.card, 0, c.sold === true]));
      expect(fence?.secondShelf?.map((c) => c.card.card)).toEqual(stock.secondShelf?.map((c) => c.offer.card));
      expect(fence?.relics.map((r) => r.relic)).toEqual(stock.relics.map((r) => r.relic));
      const page = pageOf(store);
      for (const c of stock.cards.filter((x) => x.sold === true)) expect(page, `${f}: ${c.offer.card} bought`).toMatch(/data-stock="sold"/);
      // She trades from it: a card of the pack given, one of hers had, the deck as big as it was.
      const trade = o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "tradeCard");
      if (trade === undefined || trade.action.t !== "inner" || trade.action.action.t !== "tradeCard") return;
      const { give, card } = trade.action.action;
      expect(store.press(trade.key)).toBeNull();
      store.settleNow();
      const deck = state().inner.run.deck;
      expect([give in deck, Object.values(deck).some((c) => c.card === card), Object.keys(deck).length]).toEqual([false, true, Object.keys(now.run.deck).length]);
    });
});
