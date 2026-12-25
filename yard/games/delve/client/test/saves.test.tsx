// A run saved by an older copy of the game opens in this one as it was left and plays on (2026-12-19 and 12-20: "A run in
// progress on the hosted build is lost"). Each folder of fixtures/ holds the save slots of one hosted copy, made by that
// copy's own code (a new run on Hard, played by the test player), and facts.json, what its page showed of each. The folders:
// the oldest (36ecdf9d0), two of the days after (a87f8dc1b, before the Trader's own shelf, and b5251c643) and the newest.

import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Store } from "../../../../packages/shell/src/app/store.ts";
import { memoryStore } from "../../../../packages/shell/src/session/save.ts";
import { SAVE_REFUSED } from "../../../../packages/shell/src/game.ts";
import { makeBot } from "../../../../packages/sim/src/index.ts";
import { enginePlayer } from "../../../../loops/player.ts";
import { game } from "../../content/index.ts";
import { dataFn } from "../../mechanics/course/data.ts";
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import type { CourseRun, CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import type { DelveState, Shape } from "../shape.tsx";
import { KEY, VALUE } from "../shape.tsx";
import { pageOf, storeAt, valuesOf } from "./drawn.tsx";

const FIXTURES = join(import.meta.dirname, "fixtures"), SLOT = "yard.delve.save";
type Facts = { readonly screen: string; readonly variant: string | null; readonly act: number; readonly day: number; readonly hp: number; readonly maxHp: number; readonly gold: number; readonly deck: readonly string[]; readonly relics: readonly string[]; readonly laid: number; readonly undo: number; readonly event?: string | null };
type Env = { readonly contentHash: string; readonly state: DelveState; readonly undo: { readonly base: DelveState } | null };
const textOf = (at: string): string => readFileSync(join(FIXTURES, at), "utf8").trim();
const envOf = (at: string): Env => JSON.parse(textOf(at)) as Env;
const SAVES = readdirSync(FIXTURES).sort().flatMap((of) => Object.entries(JSON.parse(textOf(`${of}/facts.json`)) as Record<string, Facts>).map(([f, facts]) => ({ of, at: `${of}/${f}`, facts })));

/** A page whose browser holds `text` in the game's slot, and the run as the slot has it now. */
function holding(text: string): { readonly store: Store<Shape>; readonly state: () => DelveState } {
  const storage = memoryStore();
  storage.setItem(SLOT, text);
  return { store: storeAt(null, storage), state: () => (JSON.parse(storage.getItem(SLOT)!) as Env).state };
}
/** The same, past CONTINUE. */
function opened(text: string): ReturnType<typeof holding> {
  const page = holding(text);
  expect(page.store.send({ kind: "continue" })).toBeNull();
  page.store.settleNow();
  return page;
}
const courseIn = (s: DelveState): CourseState => (s.inner.screen.screen === "encounter" ? s.inner.screen.enc.mech![COURSE] : null) as unknown as CourseState;

/** Plays on by the keys on the page until a fight begun after the load has ended, or the run has. */
function playOn({ store, state }: ReturnType<typeof holding>, where: string): void {
  const player = enginePlayer(engine, game, makeBot(game, { bot: "greedy" }));
  for (let n = 0, begun = false; n < 1500; ) for (const key of player.next(state())) {
    const was = state().inner.screen.screen, refused = store.press(key);
    if (refused !== null) throw new Error(`${where}: ${key} was refused after ${n} keys: ${refused}`);
    store.settleNow();
    n++;
    const is = state().inner.screen.screen;
    if (is === "over" || (begun && key === KEY.work && is !== was)) return;
    if (is === "encounter" && is !== was) begun = true;
  }
  throw new Error(`${where}: no fight begun and ended in 1500 keys`);
}

describe("a run saved by an older copy", () => {
  it("opens as the player left it: her cards, keepsakes, health, gold, the page, the row laid and what UNDO takes back", () => {
    for (const { at, facts } of SAVES) {
      const { store } = holding(textOf(at));
      expect(store.getSnapshot().shell.save, at).toMatchObject({ kind: "ok", variant: facts.variant });
      expect(store.send({ kind: "continue" }), at).toBeNull();
      store.settleNow();
      const o = store.obs()!, page = pageOf(store), { run, screen } = o.inner;
      expect({ screen: screen.view, act: run.act, day: run.day, deck: run.deck.map((c) => `${c.card}@${c.tier}`).sort(), relics: run.relics.map((r) => r.relic), laid: o.row.length, undo: store.getSnapshot().shell.undoDepth }, at).toEqual({ screen: facts.screen, act: facts.act, day: facts.day, deck: facts.deck, relics: facts.relics, laid: facts.laid, undo: facts.undo });
      expect(page, at).toContain(`Wren: health ${facts.hp} of ${facts.maxHp}`);
      expect(valuesOf(page, VALUE.gold), at).toContain(`${facts.gold}`);
      if (facts.event !== undefined) expect(o.event?.chose === null ? o.event.id : null, `${at}: the event that waits`).toBe(facts.event);
    }
    expect(SAVES.length).toBeGreaterThan(30);
  });

  it.each([...new Set(SAVES.map((x) => x.of))])("plays on to the end of its fight and through the next, %s", (of) => {
    const page = opened(textOf(`${of}/a1-fight-mid-turn.json`));
    playOn(page, of);
    expect(page.store.errors, "every replay ended on its step's page").toEqual([]);
  });

  // LN538: a visit saved before the Trader had a shelf of her own.
  it("keeps the stock of a visit to the Trader, what was bought marked so, and she trades from it", () => {
    let bought = 0;
    for (const { at } of SAVES.filter((x) => x.facts.screen === "fence")) {
      const was = envOf(at).state.inner, { store, state } = opened(textOf(at)), now = state().inner;
      if (was.screen.screen !== "fence" || now.screen.screen !== "fence") throw new Error(`${at} is not at the Trader`);
      expect(now.screen.stock, at).toEqual(was.screen.stock);
      const sold = now.screen.stock.cards.filter((c) => c.sold === true).length;
      if (sold > 0 && ++bought) expect(pageOf(store), at).toContain('data-stock="sold"');
      const trade = store.obs()!.legal.find((l) => l.action.t === "inner" && l.action.action.t === "tradeCard");
      if (trade?.action.t !== "inner" || trade.action.action.t !== "tradeCard") continue;
      const { give, card } = trade.action.action;
      expect(store.press(trade.key), at).toBeNull();
      store.settleNow();
      const { deck } = state().inner.run;
      expect([give in deck, Object.values(deck).some((c) => c.card === card), Object.keys(deck).length], at).toEqual([false, true, Object.keys(now.run.deck).length]);
    }
    expect(bought).toBeGreaterThan(0);
  });

  // The oldest copy's Lamp Niche stood on its block as a light, and Keld's bench was a stop of its own, which now is an event a run meets once.
  it("has the light of a Lamp Niche that stood, and has met Keld's bench where it stopped there", () => {
    const niche = envOf("hosted-36ecdf9d0/built-niche.json"), stood = courseIn(niche.state).built.find((b) => b.card === "delve_niche")!, now = courseIn(opened(JSON.stringify(niche)).state());
    expect([now.built.find((b) => b.uid === stood.uid), lightsLit(now, dataFn(game))]).toEqual([expect.objectContaining({ at: stood.at, lamp: true }), 1]);
    const bench = envOf("hosted-36ecdf9d0/bench-a1-boss-mid-turn.json"), { map } = bench.state.inner.run, took = map!.stops.filter((x) => x.kind === "bench" && map!.taken.includes(x.id));
    const { met } = opened(JSON.stringify(bench)).state().inner.run.mech![COURSE] as unknown as CourseRun;
    expect(took.length).toBeGreaterThan(0);
    for (const { id } of took) expect(met).toContainEqual({ act: 1, stop: id, event: "bench", on: true });
  });

  // Every copy's saves go on, one nobody listed too (2026-12-22; until then each had to be listed first).
  it("opens whatever copy made it, and one with a card the game no longer has is refused in words", () => {
    for (const { at } of SAVES.filter((x) => x.facts.screen === "encounter")) {
      const env = envOf(at), unknown = "0000000000000000", of = (s: DelveState): DelveState => ({ ...s, inner: { ...s.inner, contentHash: unknown } });
      const other = { ...env, contentHash: unknown, state: of(env.state), undo: env.undo === null ? null : { ...env.undo, base: of(env.undo.base) } };
      expect(holding(JSON.stringify(other)).store.getSnapshot().shell.save?.kind, at).toBe("ok");
      const deck = Object.fromEntries(Object.entries(env.state.inner.run.deck).map(([k, c]) => [k, { ...c, card: "gone" }]));
      const gone = { ...other, state: { ...other.state, inner: { ...other.state.inner, run: { ...other.state.inner.run, deck } } } };
      expect(holding(JSON.stringify(gone)).store.getSnapshot().shell.save, at).toMatchObject({ kind: "stale", said: SAVE_REFUSED.version });
    }
  });
});
