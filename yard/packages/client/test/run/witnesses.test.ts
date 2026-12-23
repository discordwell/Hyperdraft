// The next run from the end of the last (run/Bench.tsx, run/again.ts, app/store.ts): who Strand calls and what he says is
// true of the run just told; one press begins it as they tell it, on Hard, with no page between; a run under a witness is
// kept, counted and gone on with like any other.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { DealBook } from "@yard/core";
import { NO_DEALS, dealsOf, parseSpendPayload } from "@yard/core";
import { legalOf } from "../../src/shared/app/legal.ts";
import { Store } from "../../src/shared/app/store.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { NEW_CLIENT_PROFILE, parseProfile } from "../../src/shared/session/profile.ts";
import { storedPast } from "../../src/shared/session/past.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import type { Told } from "../../src/run/again.ts";
import { benchOf, calledFirst, freshFirst, said } from "../../src/run/again.ts";
import { augieOffers, unseenCases } from "../../src/run/Bench.tsx";
import { render } from "../encounter/helpers.ts";

function open(storage: KeyValueStore = memoryStore()): { readonly store: Store; readonly clock: ManualClock; readonly storage: KeyValueStore } {
  const clock = new ManualClock();
  const store = new Store({ game: noir, clock, storage, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  return { store, clock, storage };
}

/** Loses the run on the page: every turn ends with nothing spent. */
function lose(store: Store, clock: ManualClock): void {
  for (let i = 0; i < 5; i++) store.advancePrologue(true);
  for (let i = 0; i < 3000 && store.getSnapshot().screen !== "room9"; i++) {
    clock.advance(400);
    const o = store.getSnapshot().obs!;
    const key = legalOf(o, "endTurn").find((l) => parseSpendPayload(l.action.payload)!.spend.length === 0)?.key ?? legalOf(o, "follow")[0]?.key ?? legalOf(o, "takeCard")[0]?.key ?? o.legal[0]!.key;
    expect(store.press(key)).toBeNull();
  }
  expect(store.getSnapshot().screen).toBe("room9");
}

const PLAIN: Told = { days: 36, byFists: 2, gold: 40, relics: 9, cards: 20, threwAway: true, shopped: true, drinks: 1 };
const deals = dealsOf(noir);
const signed = (...ids: readonly string[]): DealBook => ({ ...NO_DEALS, open: true, ended: ids.length, runs: Object.fromEntries(ids.map((id) => [id, { ended: 1, won: 1 }])) });

describe("who is called next", () => {
  it("is whoever the run just told gives the lie to, first of those who have not signed", () => {
    expect(calledFirst(deals, signed(), { ...PLAIN, byFists: 11 })).toEqual({ id: "dot", says: "You put eleven rooms on the floor. She says you never touched anybody." });
    expect(calledFirst(deals, signed("dot"), { ...PLAIN, byFists: 11 })?.id).toBe("june");
    expect(calledFirst(deals, signed(), { ...PLAIN, shopped: false })?.id).toBe("sorkin");
    expect(calledFirst(deals, signed(), PLAIN)).toEqual({ id: "june", says: "Thirty-six days, that took you. She says it took twelve." });
  });

  it("says nothing that is not so: a run of June's twelve days is not called long", () => {
    expect(calledFirst(deals, signed(), { ...PLAIN, days: 12 })).toBeNull();
  });

  // Regression (a player's report, 2026-12-23): two wins with a loss between them, and he said the same line both times,
  // the second time of the telling just lost.
  it("is nobody who told this run or the one before, and nobody he called the last time", () => {
    const long = { ...PLAIN, cards: 35, threwAway: false };
    expect(calledFirst(deals, signed(), long, { tellers: [null] })?.id).toBe("mrs-abernathy");
    expect(calledFirst(deals, signed("june"), long, { tellers: ["june", "mrs-abernathy"], before: "mrs-abernathy" })).toBeNull();
    expect(calledFirst(deals, signed(), long, { tellers: [null, null], before: "mrs-abernathy" })?.id).toBe("june");
    // The page read again after a reload says what it said.
    expect(calledFirst(deals, signed(), long, { tellers: [null], called: "mrs-abernathy" })?.id).toBe("mrs-abernathy");
  });

  it("stands first on the bench of three", () => {
    const all = ["june", "dot", "sorkin", "a", "b"].map((id) => ({ id }));
    expect(benchOf(all, all.slice(0, 3), "b").map((d) => d.id)).toEqual(["b", "june", "dot"]);
    expect(benchOf(all, all.slice(0, 3), "dot").map((d) => d.id)).toEqual(["dot", "june", "sorkin"]);
    expect(benchOf(all, all.slice(0, 3), null).map((d) => d.id)).toEqual(["june", "dot", "sorkin"]);
    // Whoever told the run before stands behind the rest.
    expect(freshFirst(all.slice(0, 3), { tellers: ["sorkin", "june"] }).map((d) => d.id)).toEqual(["dot", "june", "sorkin"]);
  });

  it("has Augie count the cases never met, by name, and says a number as a man does", () => {
    const all = unseenCases(noir, {});
    expect(all).toBeGreaterThan(100);
    // One case stands in two acts under one name: met in either, it is met.
    expect(unseenCases(noir, { met: { shell_game_act1: 1 } })).toBe(all - 1);
    expect(unseenCases(noir, { met: { shell_game_act1: 1, the_shell_game_act3: 2 } })).toBe(all - 1);
    expect(augieOffers(0)).toBe("Somebody else at the end.");
    expect([0, 11, 20, 34, 99].map(said)).toEqual(["no", "eleven", "twenty", "thirty-four", "ninety-nine"]);
  });
});

describe("a run as a witness tells it", () => {
  it("begins on Hard at one press, on black and then in its first case, and leaves the page the game's own", () => {
    for (const d of deals) {
      const { store } = open();
      store.callWitness(d.tuning);
      const { obs, prologue, variant, screen } = store.getSnapshot();
      expect(obs!.run).toMatchObject({ difficulty: "hard", tuning: { name: d.tuning, deal: d.face } });
      expect(prologue).toMatchObject({ phase: "black", straight: true });
      expect(variant).toBe("as-told");
      // A browser that never saw the four panels still sees them; no act's card stands after.
      for (let i = 0; i < 8 && store.getSnapshot().prologue !== null; i++) {
        expect(store.getSnapshot().prologue!.phase).not.toBe("act");
        store.advancePrologue();
      }
      expect(screen).toBe(d.id === "june" ? "reward" : "encounter");
      expect(render(store)).toContain(`data-teller="${d.id}"`);
      store.callWitness(null);
      expect(store.getSnapshot().obs!.run).toMatchObject({ act: 1, tuning: { name: "as-told", isDefault: true } });
    }
  });

  it("takes a page of June's draft at one press, five cards at once, and stands on the first morning of Act 3 after six", () => {
    const { store, clock } = open();
    store.callWitness("deal-june");
    for (let i = 0; i < 5; i++) store.advancePrologue(true);
    for (const [pages, take, picks] of [[4, "takeCard", 5], [1, "takeRelic", 3], [1, "takeRelic", 1]] as const) {
      for (let p = 0; p < pages; p++) {
        clock.advance(400);
        const keys = legalOf(store.getSnapshot().obs!, take).slice(0, picks).map((l) => l.key);
        expect(keys).toHaveLength(picks);
        expect(store.pressAll(keys)).toBeNull();
      }
    }
    clock.advance(400);
    const { obs } = store.getSnapshot();
    expect(obs!.screen.view).toBe("board");
    // Hard's Hangover and the twenty he took.
    expect(obs!.run).toMatchObject({ act: 3, day: 1 });
    expect([obs!.run.deck.length, obs!.run.relics.length]).toEqual([21, 4]);
  });

  it("counts, is gone on with after a reload, and is begun again the same way when it is lost", () => {
    const { store, clock, storage } = open();
    store.callWitness("deal-dot");
    const back = open(storage).store;
    expect(back.continueRun()).toBe(true);
    expect(back.getSnapshot().obs!.run.tuning?.name).toBe("deal-dot");
    lose(store, clock);
    expect(storedPast(storage)!.streaks.hard.runs).toBe(1);
    expect(store.getSnapshot().profile.deals).toMatchObject({ runs: { dot: { ended: 1, won: 0 } } });
    expect(render(store)).toContain("the way Dot Pruitt tells it");
    // Regression (a player's report, 2026-12-23): after a loss nobody else was there to tell the next.
    expect(store.getSnapshot().profile.lately).toEqual({ tellers: ["dot"] });
    store.dismissRoom9();
    const page = render(store);
    expect(page.indexOf('data-control="again"')).toBeGreaterThan(0);
    expect(page.indexOf('data-control="again"')).toBeLessThan(page.indexOf('data-witness="augie"'));
    expect(page).not.toContain('data-witness="dot"');
    store.again();
    expect(store.getSnapshot()).toMatchObject({ screen: "encounter", prologue: { phase: "black" } });
    expect(store.getSnapshot().obs!.run).toMatchObject({ difficulty: "hard", day: 1, tuning: { name: "deal-dot" } });
  });

  it("is kept in the profile, and a profile of before any witness reads as it did", () => {
    const kept = { ...NEW_CLIENT_PROFILE, deals: signed("dot"), signed: { dot: { cases: 28, byHand: 3, cards: 31, mostly: "The Bottle" } }, lately: { tellers: ["dot", null], called: "june", before: "big-sal" } };
    expect(parseProfile(JSON.parse(JSON.stringify(kept)))).toEqual(kept);
    expect(parseProfile({ ...NEW_CLIENT_PROFILE })).toEqual(NEW_CLIENT_PROFILE);
    expect(parseProfile({ ...NEW_CLIENT_PROFILE, signed: { dot: { cases: "x" } }, deals: 3 })).toMatchObject({ signed: {}, deals: NO_DEALS });
  });
});
