// The next run from the end of the last (run/Bench.tsx, run/again.ts, app/store.ts): who Strand calls and what he says is
// true of the run just told; one press begins it as they tell it, on Hard, with no page between; a run under a witness is
// kept, counted and gone on with like any other.

import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import type { DealBook } from "@yard/core";
import { NO_DEALS, dealsOf } from "@yard/core";
import type { HoldWorld } from "../../src/shared/app/hold.ts";
import { holdPages } from "../../src/shared/app/hold.ts";
import { legalOf } from "../../src/shared/app/legal.ts";
import type { Snapshot } from "../../src/shared/app/store.ts";
import type { KeyValueStore } from "../../src/shared/session/save.ts";
import { memoryStore } from "../../src/shared/session/save.ts";
import { storedPast } from "../../src/shared/session/past.ts";
import type { Told } from "../../src/run/again.ts";
import { calledFirst } from "../../src/run/again.ts";
import { Reward } from "../../src/run/Reward.tsx";
import { StoreContext } from "../../src/shared/app/context.tsx";
import { FrameContext } from "../../src/shared/layout/phone.ts";
import { frameAt, render } from "../encounter/helpers.ts";
import { mounted } from "../mounted.ts";
import { lose } from "../shared/ends.ts";
import { testStore } from "../shared/store-runs.ts";

const open = (storage: KeyValueStore = memoryStore()) => ({ ...testStore(noir, storage), storage });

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

  // Regression (a player's report, 2026-12-23): two wins with a loss between them, and he said the same line both times,
  // the second time of the telling just lost.
  it("is nobody who told this run or the one before, and nobody he called the last time", () => {
    const long = { ...PLAIN, cards: 35, threwAway: false };
    expect(calledFirst(deals, signed(), long, { tellers: [null] })?.id).toBe("mrs-abernathy");
    expect(calledFirst(deals, signed(), long, { tellers: [null, "mrs-abernathy"] })?.id).toBe("june");
    expect(calledFirst(deals, signed(), long, { tellers: ["june"], before: "mrs-abernathy" })).toBeNull();
    expect(calledFirst(deals, signed(), long, { tellers: [null, null], before: "mrs-abernathy" })?.id).toBe("june");
    // The page read again after a reload says what it said.
    expect(calledFirst(deals, signed(), long, { tellers: [null], called: "mrs-abernathy" })?.id).toBe("mrs-abernathy");
  });
});

describe("a run as a witness tells it", () => {
  it("begins on Hard at one press, with the opening over its first case, and leaves the page the game's own", () => {
    for (const d of deals) {
      const { store } = open();
      store.callWitness(d.tuning);
      const { obs, prologue, variant, screen } = store.getSnapshot();
      expect(obs!.run).toMatchObject({ difficulty: "hard", tuning: { name: d.tuning, deal: d.face } });
      // June begins with no case, so no picture of one freezes.
      expect(prologue).toEqual({ phase: d.id === "june" ? "black" : "freeze" });
      expect(variant).toBe("as-told");
      expect(screen).toBe(d.id === "june" ? "reward" : "encounter");
      expect(render(store)).toContain(`data-teller="${d.id}"`);
      store.next("hard");
      expect(store.getSnapshot().obs!.run).toMatchObject({ act: 1, tuning: { name: "as-told", isDefault: true } });
    }
  });

  it("takes a page of June's draft at one press, five cards at once, and stands on the first morning of Act 3 after six", () => {
    const { store, clock } = open();
    store.callWitness("deal-june");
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

  // Regression (28 December, an act played on the page by program): the last card of the row was among the five, the next
  // page's pictures were not here yet, and the page went blank for good; with others the ticks stood on cards he had not taken.
  it("keeps a page of June's draft as it lay, ticks and all, until the next one is here, whichever five he took", async () => {
    const { store, clock } = open();
    store.callWitness("deal-june");
    clock.advance(400);
    let come = (): void => {};
    const later = new Promise<void>((r) => void (come = r));
    const nth = (s: Snapshot): string => (s.obs?.screen.view === "reward" && s.obs.screen.choice.choice === "card" ? `${s.obs.screen.choice.draft?.after}` : "");
    const world: HoldWorld = { now: () => 0, has: () => false, get: () => later, after: () => new Promise(() => {}), back: () => false, stand: () => () => {}, marks: () => () => {}, onTitle: () => ({ lacks: () => {}, ends: () => {} }) };
    store.drawn = holdPages(store, nth, () => ({ parts: [], files: () => ["a picture"] }), world);
    const frame = frameAt(1728, 934);
    const page = await mounted(createElement(StoreContext.Provider, { value: store }, createElement(FrameContext.Provider, { value: frame }, createElement(Reward, { frame }))));
    const lie = () => page.pressable().filter((k) => k.hasAttribute("data-drafts")).map((k) => `${k.getAttribute("data-drafts")} ${k.getAttribute("data-pick")}`);
    for (const k of page.pressable().filter((x) => x.hasAttribute("data-drafts")).slice(-5)) await page.pressOn(k, "mouse");
    const before = lie();
    expect(before.map((x) => x.endsWith(" on"))).toEqual([...Array(7).fill(false), ...Array(5).fill(true)]);
    await page.pressOn(page.pressable().find((k) => k.getAttribute("data-control") === "draft-take")!, "mouse");
    expect(store.getSnapshot().obs!.run.deck).toHaveLength(6);
    expect(lie()).toEqual(before);
    await page.after(come);
    expect(lie()).toHaveLength(12);
    expect(lie().filter((x) => x.endsWith(" on"))).toEqual([]);
  });

  it("counts, is gone on with after a reload, and is begun again the same way when it is lost", () => {
    const { store, clock, storage } = open();
    store.callWitness("deal-dot");
    const back = open(storage).store;
    expect(back.continueRun()).toBe(true);
    expect(back.getSnapshot().obs!.run.tuning?.name).toBe("deal-dot");
    lose({ store, clock });
    expect(storedPast(storage)!.streaks.hard.runs).toBe(1);
    expect(store.getSnapshot().profile.deals).toMatchObject({ runs: { dot: { ended: 1, won: 0 } } });
    expect(render(store)).toContain("the way Dot Pruitt tells it");
    // Regression (a player's report, 2026-12-23): after a loss nobody else was there to tell the next.
    expect(store.getSnapshot().profile.lately).toEqual({ tellers: ["dot"] });
    const page = render(store);
    expect(page.indexOf('data-control="again"')).toBeGreaterThan(0);
    expect(page.indexOf('data-control="again"')).toBeLessThan(page.indexOf('data-witness="augie"'));
    expect(page).not.toContain('data-witness="dot"');
    store.again();
    expect(store.getSnapshot()).toMatchObject({ screen: "encounter", prologue: null });
    expect(store.getSnapshot().obs!.run).toMatchObject({ difficulty: "hard", day: 1, tuning: { name: "deal-dot" } });
  });
});
