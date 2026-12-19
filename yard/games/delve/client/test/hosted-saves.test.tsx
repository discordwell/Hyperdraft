// A run saved on the hosted build opens on this one and plays on (A4 carry, 2026-12-19; ADDENDUM 10 item 1: "A run in
// progress on the hosted build is lost"). The hosted build is 36ecdf9d0 (content df7664bd9e0cf6c9, its ring-and-a-half
// efd8d8674528b367). Each fixture in fixtures/hosted-36ecdf9d0 is that build's own save slot, the text its page stored:
// made with that commit's code, the shell's Store over its delve client with a page's memory storage and run log, a new
// run on Hard played by the sim's T2 bot (beam 10) through its engine's bridge, the slot copied out at a starting pick, a
// fight mid-turn (a card laid, the Work not pressed), the map, a reward, a forge raise, the Trader, a harder fight's
// keepsake, Keld's bench, the Act 1 boss mid-turn, the boss's reward between the acts, Act 2 mid-fight and its map, and
// three of the ring-and-a-half variant. One run (built-niche) took and laid a Lamp Niche by a fixed policy over the bot,
// for a fight with one standing. facts.json is what that build's page showed of each, read by its own readers.
//
// Each save opens through the page's own path (the title reads the slot: `readSlot`, `openEnvelope`, `migrateSave`),
// CONTINUE resumes it, the page shows the deck, keepsakes, health, act, row and day and the lights it held, and the run
// plays on through a whole fight begun after the load.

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
import { lightsLit } from "../../mechanics/course/ops/counts.ts";
import { dataFn } from "../../mechanics/course/data.ts";
import type { CourseRun, CourseState } from "../../mechanics/types.ts";
import { COURSE } from "../../mechanics/types.ts";
import { engine } from "../engine.tsx";
import client from "../index.tsx";
import type { DelveObs, DelveState, Shape } from "../shape.tsx";
import { HERO, VALUE } from "../shape.tsx";

const DIR = join(import.meta.dirname, "fixtures/hosted-36ecdf9d0");
const SLOT = "yard.delve.save";
const HOSTED: Readonly<Record<string, string | null>> = { df7664bd9e0cf6c9: null, efd8d8674528b367: "ring-and-a-half" };

/** What the hosted build's page showed of a save (the maker's facts.json). */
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
  readonly litAlways: boolean | null;
};
const FACTS = JSON.parse(readFileSync(join(DIR, "facts.json"), "utf8")) as Readonly<Record<string, Facts>>;
const SAVES = readdirSync(DIR).filter((f) => f.endsWith(".json") && f !== "facts.json").sort();

const BOX = (() => {
  const b = boxFor({ w: 1440, h: 900 });
  if (!b.ok) throw new Error("no box");
  return b.box;
})();

const pageOf = (store: Store<Shape>): string => renderToStaticMarkup(createElement(StoreContext.Provider, { value: store as unknown as Store<GameShape> }, createElement(Page, { box: BOX })));

/** A page whose storage holds `text` in delve's save slot, as a browser holding the hosted build's save opens this one. */
function pageHolding(text: string) {
  const storage = memoryStore();
  storage.setItem(SLOT, text);
  const store = new Store<Shape>({ randomSeed: () => 1, strict: true, game: client, clock: new ManualClock(), storage, replayer: fakeReplayer });
  store.setSettings({ speed: "instant" });
  return { store, state: (): DelveState => (JSON.parse(storage.getItem(SLOT)!) as { state: DelveState }).state };
}

/** The texts the page draws under a `data-value-of` field, in order. */
const valuesOf = (page: string, field: string): string[] => [...page.matchAll(new RegExp(`data-value-of="${field.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}"[^>]*>([^<]*)<`, "g"))].map((m) => m[1]!);

/** The number on Wren's lights chip (table.tsx `lightsChip`), read off its words, or null where the page draws none. */
function lightsShown(page: string): number | null {
  const m = /data-status-of="hero"[^>]*aria-label="[^"]*?(\d+)\. Lights lit:/.exec(page) ?? /aria-label="[^"]*?(\d+)\. Lights lit:[^"]*"[^>]*data-status-of="hero"/.exec(page);
  return m === null ? null : Number(m[1]);
}

/** The fight's course in a state, or null off a fight. */
const courseIn = (s: DelveState): CourseState | null => (s.inner.screen.screen === "encounter" ? ((s.inner.screen.enc.mech?.[COURSE] as unknown as CourseState | undefined) ?? null) : null);

/** The run's deck as the facts list it: each card by its id and its tier. */
const deckOf = (o: DelveObs): string[] => o.inner.run.deck.map((c) => `${c.card}@${c.tier}`).sort();

/**
 * Plays on from the page's state with the sim's T2 player through the engine's bridge, pressing each key on the page,
 * until a fight begun after the load has ended or the run is over; the page is drawn at every change of screen. Returns
 * the fights ended and whether the run ended.
 */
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

describe("a run saved on the hosted build, 36ecdf9d0 (ADDENDUM 10 item 1)", () => {
  it("holds the saves the brief asks for, each the hosted build's own slot", () => {
    for (const want of ["start-pick", "a1-fight-mid-turn", "a1-map", "a1-reward-card", "a1-forge-raised", "a1-trader", "a2-fight-mid-turn", "ring-a1-fight-mid-turn"]) expect(SAVES).toContain(`${want}.json`);
    for (const f of SAVES) {
      const env = JSON.parse(readFileSync(join(DIR, f), "utf8")) as { contentHash: string; variant: string | null; state: DelveState };
      expect(Object.keys(HOSTED), f).toContain(env.contentHash);
      expect(env.variant, f).toBe(HOSTED[env.contentHash]);
      expect(env.state.inner.contentHash, f).toBe(env.contentHash);
      expect(FACTS[f], f).toBeDefined();
    }
  });

  for (const f of SAVES)
    it(`opens ${f} as the player left it and plays on`, () => {
      const text = readFileSync(join(DIR, f), "utf8").trim();
      const facts = FACTS[f]!;
      const { store, state } = pageHolding(text);
      // The title offers it: the slot read through migrateSave, not "the save is of another build's content".
      expect(store.getSnapshot().shell.save, f).toEqual({ kind: "ok", variant: facts.variant });
      expect(store.send({ kind: "continue" }), f).toBeNull();
      store.settleNow();
      const o = store.obs()!;
      const page = pageOf(store);
      // What the player sees: the deck, the keepsakes, the health, the act, the row and the day it held.
      expect(deckOf(o), `${f}: the deck`).toEqual(facts.deck);
      expect(valuesOf(page, VALUE.deck), `${f}: the deck's count`).toContain(String(facts.deck.length));
      expect(o.inner.run.relics.map((r) => r.relic), `${f}: the keepsakes`).toEqual(facts.relics);
      for (const r of facts.relics) expect(page, `${f}: ${r} on the run bar`).toContain(`data-relic="${r}"`);
      expect(valuesOf(page, valueField.hp(HERO)), `${f}: the health`).toContain(`${facts.hp}/${facts.maxHp}`);
      expect(valuesOf(page, VALUE.gold), `${f}: the gold`).toContain(String(facts.gold));
      expect(valuesOf(page, VALUE.act), `${f}: the act`).toContain(String(facts.act));
      expect(valuesOf(page, VALUE.row), `${f}: the row`).toContain(String(facts.row));
      expect(o.inner.run.day, `${f}: the day`).toBe(facts.day);
      expect(o.inner.screen.view, `${f}: the page`).toBe(facts.screen);
      // The row laid and what UNDO takes back are kept.
      expect(o.row.length, `${f}: the row laid`).toBe(facts.laid);
      expect(store.getSnapshot().shell.undoDepth, `${f}: the undo history`).toBe(facts.undo);
      if (facts.lights !== null) {
        // The lights it held, as the head counts them (LN444's one count, 2026-12-18): the hosted build counted the lights
        // standing and no fight's own light; the head counts a fight lit for the fight as one light more.
        const shown = lightsShown(page);
        expect(shown, `${f}: the lights chip`).toBe(facts.lights + (facts.litAlways === true ? 1 : 0));
        expect(shown, `${f}: the chip and the course`).toBe(lightsLit(courseIn(state())!, dataFn(game)));
      }
      const played = playOn(store, state, f);
      expect(played.ended + (played.over ? 1 : 0), `${f}: a fight played after the load`).toBeGreaterThan(0);
      expect(store.errors, `${f}: every replay ended on its step's view`).toEqual([]);
    });

  // The carry table (engine.tsx `STOOD`): a hosted Lamp Niche stood on its block as a light; the head's is a move that
  // keeps no block. The save's own fight keeps the light it held, and without the carry the head would read none.
  it("carries a Lamp Niche standing in a saved fight as the light it was (engine.tsx STOOD)", () => {
    const text = readFileSync(join(DIR, "built-niche.json"), "utf8").trim();
    const saved = (JSON.parse(text) as { state: DelveState }).state;
    const niche = courseIn(saved)!.built.find((b) => b.card === "delve_niche")!;
    expect(niche.at, "the hosted fight has its Lamp Niche on a block").toBeGreaterThanOrEqual(0);
    expect(FACTS["built-niche.json"]!.lights, "the hosted build counted it a light").toBe(1);
    // The head's reading of the fight as saved, uncarried: no light.
    expect(lightsLit(courseIn(saved)!, dataFn(game))).toBe(0);
    const { store, state } = pageHolding(text);
    expect(store.send({ kind: "continue" })).toBeNull();
    store.settleNow();
    const carried = courseIn(state())!.built.find((b) => b.uid === niche.uid)!;
    expect(carried).toMatchObject({ card: "delve_niche", at: niche.at, lamp: true });
    expect(lightsLit(courseIn(state())!, dataFn(game))).toBe(1);
    expect(lightsShown(pageOf(store))).toBe(1);
    // It stands on its block as a light while the fight goes on, and the next fight deals the Lamp Niche as the head's.
    const o = store.obs()!;
    const view = o.inner.screen.view === "encounter" ? (o.inner.screen.mech?.[COURSE] as { readonly blocks: readonly { readonly stands: { readonly uid: number; readonly lamp?: true } | null }[] }) : null;
    expect(view?.blocks[niche.at]?.stands).toMatchObject({ uid: niche.uid, lamp: true });
  });

  // benchBehind: Keld's bench was a prize stop on the hosted build, and the head's pool has it as the event "bench",
  // which a run meets once. A save past a bench it took has met it.
  it("counts Keld's bench met at every bench stop the hosted run took this act", () => {
    const text = readFileSync(join(DIR, "bench-a1-boss-mid-turn.json"), "utf8").trim();
    const saved = (JSON.parse(text) as { state: DelveState }).state;
    const map = saved.inner.run.map!;
    const took = map.stops.filter((s) => s.kind === "bench" && map.taken.includes(s.id)).map((s) => s.id);
    expect(took.length, "the run took a bench before the stop it stands on").toBeGreaterThan(0);
    expect(took).not.toContain(map.at);
    const { store, state } = pageHolding(text);
    expect(store.send({ kind: "continue" })).toBeNull();
    const met = ((state().inner.run.mech?.[COURSE] ?? null) as CourseRun | null)?.met ?? [];
    for (const stop of took) expect(met).toContainEqual({ act: 1, stop, event: "bench", on: true });
  });
});
