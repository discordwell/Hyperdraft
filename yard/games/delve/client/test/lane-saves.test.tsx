// A run saved at the lane's pushed head, a87f8dc1b, opens on this build and plays on (ADDENDUM-12 part 5, 2026-12-19).
// That build's Trader sold three cards and two keepsakes; this one's sells five cards (one at half price), two of her
// own and three keepsakes (LN538), and its content hash is another, so a save made there opens only through the page's
// `migrateSave` (engine.tsx RELEASED). Each fixture in fixtures/lane-a87f8dc1b is that build's own save slot, made with
// that commit's code as fixtures/hosted-36ecdf9d0 was (the shell's Store over its delve client, a page's memory storage
// and run log, a new run on Hard played by the sim's T2 bot, the slot copied out): a fight mid-turn, the map, the Trader
// with her stock on the shelf, and the Trader under the ring-and-a-half. facts.json is what that build's page showed.
//
// A visit to the Trader saved before her new shelves keeps the stock it had, which this page draws and sells; the next
// visit rolls the new shelves. The hosted build's Trader (36ecdf9d0) is held to the same.

import { TAKE_OUT } from "../../../../packages/shell/src/ui/TakeOut.tsx";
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
import type { FenceStock } from "../../../../packages/core/src/index.ts";
import { gameForRun, rollFenceStock } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import { dataFn } from "../../mechanics/course/data.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { HERO, VALUE } from "../shape.tsx";

const FIXTURES = join(import.meta.dirname, "fixtures");
const DIR = join(FIXTURES, "lane-a87f8dc1b");
const SLOT = "yard.delve.save";
const LANE: Readonly<Record<string, string | null>> = { "94bdbd1cd9a915ad": null, "9b1e5a439272e16d": "ring-and-a-half" };

type Facts = {
  readonly screen: string;
  readonly variant: string | null;
  readonly act: number;
  readonly day: number;
  readonly row: number;
  readonly hp: number;
  readonly maxHp: number;
  readonly gold: number;
  readonly deck: readonly string[];
  readonly relics: readonly string[];
  readonly laid: number;
  readonly undo: number;
  readonly lights: number | null;
};
const FACTS = JSON.parse(readFileSync(join(DIR, "facts.json"), "utf8")) as Readonly<Record<string, Facts>>;
const SAVES = readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "facts.json").sort();

const BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return b.box;
})();

const html = (s: string): string => s.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("'", "&#x27;");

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

function lightsShown(page: string): number | null {
  const m = /data-status-of="hero"[^>]*aria-label="Lights lit (\d+)\./.exec(page) ?? /aria-label="Lights lit (\d+)\.[^"]*"[^>]*data-status-of="hero"/.exec(page);
  return m === null ? null : Number(m[1]);
}

const courseIn = (s: DelveState): CourseState | null => (s.inner.screen.screen === "encounter" ? ((s.inner.screen.enc.mech?.[COURSE] as unknown as CourseState | undefined) ?? null) : null);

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

describe("a run saved at a87f8dc1b, the lane's pushed head before the Trader's new shelves", () => {
  it("holds that build's own saves, her Trader with stock on the shelf among them, under content this build no longer has", () => {
    expect(SAVES).toEqual(["a1-fight-mid-turn.json", "a1-map.json", "a1-trader.json", "ring-a1-trader.json"]);
    for (const f of SAVES) {
      const env = JSON.parse(readFileSync(join(DIR, f), "utf8")) as { contentHash: string; variant: string | null; state: DelveState };
      expect(Object.keys(LANE), f).toContain(env.contentHash);
      expect(env.variant, f).toBe(LANE[env.contentHash]);
      expect(env.state.inner.contentHash, f).toBe(env.contentHash);
      expect(engine.contentHash(env.variant), `${f}: this build's content is another`).not.toBe(env.contentHash);
      expect(FACTS[f], f).toBeDefined();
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
      expect(valuesOf(page, VALUE.deck), `${f}: the deck's count`).toContain(String(facts.deck.length));
      expect(o.inner.run.relics.map((r) => r.relic), `${f}: the keepsakes`).toEqual(facts.relics);
      expect(valuesOf(page, valueField.hp(HERO)), `${f}: the health`).toContain(`${facts.hp}/${facts.maxHp}`);
      expect(valuesOf(page, VALUE.gold), `${f}: the gold`).toContain(String(facts.gold));
      expect(valuesOf(page, VALUE.act), `${f}: the act`).toContain(String(facts.act));
      expect(o.inner.run.day, `${f}: the day`).toBe(facts.day);
      expect(o.inner.screen.view, `${f}: the page`).toBe(facts.screen);
      expect(o.row.length, `${f}: the row laid`).toBe(facts.laid);
      expect(store.getSnapshot().shell.undoDepth, `${f}: the undo history`).toBe(facts.undo);
      if (facts.lights !== null) {
        const shown = lightsShown(page);
        expect(shown, `${f}: the chip and the course`).toBe(lightsLit(courseIn(state())!, dataFn(game)));
      }
      const played = playOn(store, state, f);
      expect(played.ended + (played.over ? 1 : 0), `${f}: a fight played after the load`).toBeGreaterThan(0);
      expect(store.errors, `${f}: every replay ended on its step's view`).toEqual([]);
    });
});

describe("a Trader's visit saved before her new shelves (LN538)", () => {
  for (const f of ["lane-a87f8dc1b/a1-trader.json", "lane-a87f8dc1b/ring-a1-trader.json", "hosted-36ecdf9d0/a1-trader.json"])
    it(`${f}: keeps the stock it had, sells from it, and the next visit has the new shelves`, () => {
      const text = readFileSync(join(FIXTURES, f), "utf8").trim();
      const saved = (JSON.parse(text) as { state: DelveState }).state;
      if (saved.inner.screen.screen !== "fence") throw new Error(`${f} is not at the Trader`);
      const had: FenceStock = saved.inner.screen.stock;
      expect(had.cards, `${f}: the old shelf`).toHaveLength(3);
      expect(had.secondShelf, `${f}: no shelf of her own then`).toBeUndefined();
      const { store, state } = pageHolding(text);
      expect(store.send({ kind: "continue" })).toBeNull();
      store.settleNow();
      // The visit as it was: her three cards at their prices, her two keepsakes, no shelf of her own.
      const now = state();
      if (now.inner.screen.screen !== "fence") throw new Error(`${f} did not open at the Trader`);
      expect(now.inner.screen.stock).toEqual(had);
      const o = store.obs()!;
      const fence = o.inner.screen.view === "fence" ? o.inner.screen : null;
      expect(fence?.cards.map((c) => [c.card.card, c.price])).toEqual(had.cards.map((c) => [c.offer.card, c.price]));
      expect(fence?.secondShelf).toBeUndefined();
      const page = pageOf(store);
      const shop = page.slice(page.indexOf('data-zone="shop"'), page.indexOf('data-zone="keepsakes"'));
      for (const c of fence!.cards) expect(shop, c.card.name).toContain(html(c.card.name));
      expect(page).not.toContain('data-zone="own"');
      expect(page).not.toContain("data-own-caption");
      expect(page.split("data-keepsake-ware=").length - 1).toBe(had.relics.length);
      expect(page).toContain(`data-control="${TAKE_OUT.open}"`);
      // She sells from it: the cheapest card bought, its gold paid, then the way on.
      const cheapest = [...had.cards].sort((a, b) => a.price - b.price)[0]!;
      const gold = o.inner.run.gold;
      const buy = o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "buyCard" && l.action.action.card === cheapest.offer.card)!;
      expect(store.press(buy.key)).toBeNull();
      store.settleNow();
      expect(state().inner.run.gold).toBe(gold - cheapest.price);
      if (state().inner.screen.screen === "fence") {
        const leave = store.obs()!.legal.find((l) => l.action.t === "inner" && l.action.action.t === "leaveFence")!;
        expect(store.press(leave.key)).toBeNull();
        store.settleNow();
      }
      expect(state().inner.screen.screen).not.toBe("fence");
      // The next visit (core `openFence`: the visit counted, then its stock rolled) is the head's: five cards, one at half
      // price, two of her own and three keepsakes.
      const run = state().inner.run;
      const next = rollFenceStock(gameForRun(game, run), { ...run, fenceVisits: run.fenceVisits + 1 });
      expect(next.cards).toHaveLength(5);
      expect(next.secondShelf).toHaveLength(2);
      expect(next.relics).toHaveLength(3);
      expect(next.cards.filter((c) => c.price < game.content.economy.cardPrice[game.content.cards[c.offer.card]!.rarity as "common" | "uncommon" | "rare"])).toHaveLength(1);
    });
});
