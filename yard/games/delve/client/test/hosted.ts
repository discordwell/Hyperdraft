// The saves a hosted head registers (ADDENDUM-15, 2026-12-20): every PLAYABLE head is hosted as soon as it is written,
// and a run saved on it must open on every later head. make-saves.test.tsx writes a head's own saves, made with its own
// code, into fixtures/hosted-<commit>/; hosted-heads.test.tsx and hosted-heads-moved.test.tsx read every folder it wrote.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect } from "vitest";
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
import type { DelveState, Shape } from "../shape.tsx";
import { HERO, KEY, VALUE } from "../shape.tsx";

/** Where the saves stand: test/fixtures. */
export const FIXTURES = join(import.meta.dirname, "fixtures");

/** delve's save slot in the page's storage. */
export const SLOT = "yard.delve.save";

/**
 * The moments of a run kept, in Act 1 under each variant: an event with its choice still open (ADDENDUM-16 item 0), a
 * fight mid-turn, the map, the Trader before and after a buy.
 */
export const MOMENTS = ["a1-event", "a1-fight-mid-turn", "a1-map", "a1-trader", "a1-trader-bought"] as const;
export type Moment = (typeof MOMENTS)[number];

/** A save's file: the moment, after its variant's name for any variant but the pack's own. */
export const fileOf = (variant: string | null, moment: Moment): string => `${variant === null ? "" : `${variant}-`}${moment}.json`;

/** How a folder's saves were made, written beside them as made.json. */
export type Made = {
  /** The commit whose code made them. */
  readonly commit: string;
  /** Its content hash by variant ("default": the pack's own), as engine.tsx RELEASED lists them. */
  readonly hashes: Readonly<Record<string, string>>;
  readonly seed: number;
  readonly difficulty: "hard";
  /** The player: the sim's bot as `makeBot` takes it. */
  readonly bot: { readonly bot: "t2"; readonly t2: { readonly beam: number } };
};

/** What the head that made a save showed of it (its page's readers), which a later head must show after opening it. */
export type Facts = {
  readonly screen: string;
  readonly variant: string | null;
  readonly act: number;
  readonly day: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  /** Each card as `<id>@<tier>`, sorted. */
  readonly deck: readonly string[];
  readonly relics: readonly string[];
  /** Cards laid on the row and not yet worked. */
  readonly laid: number;
  /** Steps the undo history holds. */
  readonly undo: number;
  /** The event the run stands at with its choice still open, by its id, or null (`waiting`). */
  readonly event: string | null;
};

/** The event a saved run stands at with its choice still open, by its id, or null. */
export const waiting = (s: DelveState): string | null => {
  const event = engine.observe(s).event;
  return event !== undefined && event.chose === null ? event.id : null;
};

/** A folder of saves make-saves.test.tsx wrote: its name, how they were made, what each showed, and its files. */
export type Hosted = { readonly name: string; readonly dir: string; readonly made: Made; readonly facts: Readonly<Record<string, Facts>>; readonly saves: readonly string[] };

/** Every folder of fixtures/ that make-saves.test.tsx wrote (it holds made.json), by name. */
export function hostedFolders(): readonly Hosted[] {
  return readdirSync(FIXTURES)
    .filter((name) => existsSync(join(FIXTURES, name, "made.json")))
    .sort()
    .map((name) => {
      const dir = join(FIXTURES, name);
      const read = <T>(f: string): T => JSON.parse(readFileSync(join(dir, f), "utf8")) as T;
      return { name, dir, made: read<Made>("made.json"), facts: read<Record<string, Facts>>("facts.json"), saves: readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "made.json" && f !== "facts.json").sort() };
    });
}

/** A save's slot as stored: its content hash, its variant, the run, and the undo history's base. */
export type Saved = { readonly contentHash: string; readonly variant: string | null; readonly state: DelveState; readonly undo: { readonly base: DelveState } | null };
export const savedIn = (h: Hosted, f: string): Saved => JSON.parse(readFileSync(join(h.dir, f), "utf8")) as Saved;
export const textIn = (h: Hosted, f: string): string => readFileSync(join(h.dir, f), "utf8").trim();

const BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return b.box;
})();

export const pageOf = (store: Store<Shape>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOX })));

/** A page whose storage holds `text` in delve's save slot, as a browser holding that head's save opens this one. */
export function pageHolding(text: string): { readonly store: Store<Shape>; readonly state: () => DelveState } {
  const storage = memoryStore();
  storage.setItem(SLOT, text);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return { store, state: (): DelveState => (JSON.parse(storage.getItem(SLOT)!) as { state: DelveState }).state };
}

const valuesOf = (page: string, field: string): string[] => [...page.matchAll(new RegExp(`data-value-of="${field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>([^<]*)<`, "g"))].map((m) => m[1]!);

/** Opens save `f` of `h` on a page and holds that it shows what its head showed: the run as the player left it. */
export function opensAsLeft(h: Hosted, f: string): { readonly store: Store<Shape>; readonly state: () => DelveState } {
  const facts = h.facts[f]!;
  const page = pageHolding(textIn(h, f));
  const { store } = page;
  expect(store.getSnapshot().shell.save, f).toEqual({ kind: "ok", variant: facts.variant });
  expect(store.send({ kind: "continue" }), f).toBeNull();
  store.settleNow();
  const o = store.obs()!;
  const markup = pageOf(store);
  expect(o.inner.run.deck.map((c) => `${c.card}@${c.tier}`).sort(), `${f}: the deck`).toEqual(facts.deck);
  expect(o.inner.run.relics.map((r) => r.relic), `${f}: the keepsakes`).toEqual(facts.relics);
  expect(valuesOf(markup, valueField.hp(HERO)), `${f}: the health`).toContain(`${facts.hp}/${facts.maxHp}`);
  expect(valuesOf(markup, VALUE.gold), `${f}: the gold`).toContain(String(facts.gold));
  expect(o.inner.run.act, `${f}: the act`).toBe(facts.act);
  expect(o.inner.run.day, `${f}: the day`).toBe(facts.day);
  expect(o.inner.screen.view, `${f}: the page`).toBe(facts.screen);
  expect(o.row.length, `${f}: the row laid`).toBe(facts.laid);
  expect(store.getSnapshot().shell.undoDepth, `${f}: the undo history`).toBe(facts.undo);
  // At an event with its choice open: the same event, still waiting on a choice the player can make.
  expect(o.event !== undefined && o.event.chose === null ? o.event.id : null, `${f}: the event waiting`).toBe(facts.event);
  if (facts.event !== null) expect(o.legal.some((l) => l.action.t === "inner" && l.action.action.t === "mech" && l.action.action.payload.startsWith("event:")), `${f}: a choice to make`).toBe(true);
  return page;
}

/**
 * Plays a save on with the sim's T2 player, each key pressed on the page. One saved in a fight goes
 * on until a fight begun after the load has ended: its own fight, the reward, the map and a whole fight. One saved between
 * fights goes on until the first Work of the fight it comes to: the rest of it is a fight as any the pack begins, and the
 * saves in a fight play one whole (2026-12-22: ten saves a hosted head, each played for a whole fight, took the longest of
 * all the page tests, and longer with each head). Either stops where the run is over.
 */
export function playOn(store: Store<Shape>, state: () => DelveState, name: string): void {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "t2", t2: { beam: 2 } }));
  const whole = state().inner.screen.screen === "encounter";
  let begun = false;
  for (let n = 0; n < 1500; ) {
    const s = state();
    if (s.inner.screen.screen === "over") return;
    for (const key of player.next(s)) {
      const before = state().inner.screen.screen;
      const r = store.press(key);
      if (r !== null) throw new Error(`${name}: ${key} was refused after ${n} keys: ${r}`);
      store.settleNow();
      n++;
      const after = state().inner.screen.screen;
      const worked = begun && key === KEY.work;
      if (after !== before) expect(pageOf(store).length, `${name}: the page after ${key}`).toBeGreaterThan(0);
      if (worked && (after !== before || !whole)) return;
      if (after === "encounter" && after !== before) begun = true;
    }
  }
  throw new Error(`${name}: no fight begun after the load in 1500 keys, or none that ended`);
}

/** Opens a Trader save of `h` and holds that her visit keeps the stock it had, what was bought marked so, and that she trades from it, whatever its cards cost then. */
export function traderKeepsStock(h: Hosted, f: string): void {
  const was = savedIn(h, f).state.inner;
  if (was.screen.screen !== "fence") throw new Error(`${f} is not at the Trader`);
  const stock = was.screen.stock;
  const { store, state } = pageHolding(textIn(h, f));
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
  const markup = pageOf(store);
  for (const c of stock.cards.filter((x) => x.sold === true)) expect(markup, `${f}: ${c.offer.card} bought`).toMatch(/data-stock="sold"/);
  // She trades from it: a card of the pack given, one of hers had, the deck as big as it was.
  const trade = o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "tradeCard");
  if (trade === undefined || trade.action.t !== "inner" || trade.action.action.t !== "tradeCard") return;
  const { give, card } = trade.action.action;
  expect(store.press(trade.key)).toBeNull();
  store.settleNow();
  const deck = state().inner.run.deck;
  expect([give in deck, Object.values(deck).some((c) => c.card === card), Object.keys(deck).length]).toEqual([false, true, Object.keys(now.run.deck).length]);
}
