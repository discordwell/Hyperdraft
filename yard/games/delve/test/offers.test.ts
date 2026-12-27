// What a run is offered (KEPT.md, bugs 9, 10 and 39; rulings 8, 10, 12, 47 and 51): the rewards after a fight, the stall's two shelves,
// and the keepsakes of the harder fights and the bosses.

import { describe, expect, it } from "vitest";
import type { GameState, MapStop, RelicId, RelicRarity, RngKey, RunState } from "../../../packages/core/src/index.ts";
import { cloneState, fenceOnlyCards, legalActions, makeMap, newRun, relicPool, rngKeys, rollCardOffer, rollFenceStock, rollRelics, seed, step } from "../../../packages/core/src/index.ts";
import { EVENTS, betOf, givesOf } from "../content/events.ts";
import { game } from "../content/index.ts";
import { ROAD_POOL, RUN_POOL } from "../content/pool/skeleton.ts";
import { keepsakesLeft } from "../mechanics/course/changes.ts";
import { PRICED, keepsakeId } from "../mechanics/course/keepsakes.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { brings, canAct, keepsakeSuits, waitsFor } from "../mechanics/course/offers.ts";

const ACTS = [1, 2, 3] as const;
type Offer = { readonly card: string; readonly tier: number };
/** Every card a run with the first deck and no more is offered in an act, over many fights and stalls. */
const rolled = (act: 1 | 2 | 3): { readonly rewards: readonly Offer[]; readonly own: readonly Offer[] } => {
  const { run } = cloneState(newRun(game, { seed: seed(440), difficulty: "hard" }));
  run.act = act;
  const rewards = Array.from({ length: 600 }, (_, i) => rollCardOffer(game, run, `offer/${act}-${i}` as RngKey, (["normal", "elite", "boss"] as const)[i % 3]!)).flat();
  const own = Array.from({ length: 100 }, (_, i) => rollFenceStock(game, Object.assign(run, { fenceVisits: i })).secondShelf ?? []).flat().map((c) => c.offer);
  return { rewards, own };
};
const OFFERED = ACTS.map(rolled);

describe("a card offered", () => {
  // BRIEF 5.50 (LN439, LN440, LN461). Regression: on Hard a card offered late came at the first deck's level, so taking it was taking a weaker one.
  it("comes later in the run at a higher level, on the Trader's own shelf too", () => {
    for (const shelf of ["rewards", "own"] as const) {
      const least = OFFERED.map((o) => Math.min(...o[shelf].map((c) => c.tier)));
      expect([shelf, least[0]! < least[1]!, least[1]! < least[2]!]).toEqual([shelf, true, true]);
    }
  });

  // BRIEF 5.51 (LN464, LN477).
  it("may be any of every road's, to a deck without that road's main card", () => {
    const seen = new Set(OFFERED[1]!.rewards.map((c) => c.card));
    expect(Object.entries(ROAD_POOL).flatMap(([road, { partners }]) => partners.filter((k) => !seen.has(kindId(k)) && !game.content.starterDeck.includes(kindId(k))).map((k) => `${road}: ${k}`))).toEqual([]);
  });

  // 2026-12-23. Regression: somebody's first Landslide came before any Cairn.
  it("comes in Act 1, where it only reads Cairns or Cracks, after one that brings them, and from Act 2 on to every deck", () => {
    const early = (act: 1 | 2): readonly string[] => {
      const { run } = cloneState(newRun(game, { seed: seed(464), difficulty: "hard" })), deck = Object.values(run.deck).map((c) => c.card);
      run.act = act;
      return Array.from({ length: 300 }, (_, i) => rollCardOffer(game, run, `offer/early-${i}` as RngKey, "normal").map((o) => o.card)).flatMap((page) => page.filter((card, i) => {
        const needs = waitsFor(game, card);
        return needs !== null && ![...deck, ...page.slice(0, i)].some((x) => brings(game, x, needs));
      }));
    };
    expect([early(1), early(2).length > 0]).toEqual([[], true]);
  });

  // BRIEF 5.56 (LN538).
  it("is the Trader's own at her stall and nowhere else", () => {
    const hers = new Set<string>(fenceOnlyCards(game).map((c) => c.id));
    expect(hers.size).toBeGreaterThan(0);
    expect(new Set(OFFERED.flatMap((o) => o.own.map((c) => c.card)))).toEqual(hers);
    const given = EVENTS.flatMap((e) => e.choices).flatMap((c) => [...givesOf(c), ...(betOf(c) ?? []).flatMap((o) => o.gets)]).flatMap((x) => (x.k === "card" ? [kindId(x.kind) as string] : []));
    const elsewhere = [...OFFERED.flatMap((o) => o.rewards.map((c) => c.card)), ...given, ...game.content.starterDeck, ...[...RUN_POOL.seeds, ...Object.values(RUN_POOL.partners).flat()].map(kindId)];
    expect(elsewhere.filter((card) => hers.has(card))).toEqual([]);
  });
});

// As asked, 2026-12-20: it stays open until she leaves. It closed by itself after the last thing the gold reached. A keepsake is bought, since a
// card from her shelf would pay for one of the four.
it("the Trader's stall stays open when nothing there is in reach any more, after a buy and after a card taken out", () => {
  const fresh = newRun(game, { seed: seed(1), difficulty: "regular" }), stock = rollFenceStock(game, fresh.run);
  for (const [t, gold] of [["buyRelic", Math.min(...stock.relics.map((r) => r.price))], ["removeCard", stock.removalPrice]] as const) {
    const s = cloneState({ ...fresh, screen: { screen: "fence", stock } } as GameState);
    s.run.gold = gold;
    const pays = legalActions(game, s).find((l) => l.action.t === t)!, r = step(game, s, pays.action);
    if (!r.ok) throw new Error(`${t} is refused`);
    expect([t, r.state.run.gold, r.state.screen.screen, legalActions(game, r.state).map((l) => l.action.t)]).toEqual([t, 0, "fence", ["leaveFence"]]);
  }
});

describe("a keepsake laid out", () => {
  /** Runs come to such a stop of an act. */
  const runsAt = (act: 1 | 2 | 3, stop: (s: MapStop) => boolean): readonly RunState[] =>
    [1, 2, 3, 4].flatMap((n) => {
      const { run } = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
      run.act = act;
      const map = makeMap(game, run, act), at = map.stops.find(stop);
      if (at === undefined) return [];
      run.map = Object.assign(map, { at: at.id });
      return [run];
    });

  /** What a second choice lays out, once `first` has been taken of the one before it. */
  function then(s: GameState, choice: "bossRelic" | "eliteRelic", first: readonly RelicId[], key: RngKey): readonly RelicId[] {
    const r = step(game, { ...s, screen: { screen: "reward", queue: [{ choice, options: first }], later: [{ choice, key }], followUps: [], bossClosed: false } }, { t: "takeRelic", relic: first[0]! });
    const open = r.ok && r.state.screen.screen === "reward" ? r.state.screen.queue[0] : undefined;
    if (open?.choice !== choice) throw new Error("no second choice");
    return open.options;
  }

  // Regression (2026-12-22): the hard fight of Act 2 laid out one keepsake, and what it did was on the meadow, which the run had left.
  it("can still do something in what is left of the run", () => {
    const pool = (run: RunState) => relicPool(game, run, ["common", "uncommon", "rare"] as readonly RelicRarity[]) as readonly string[];
    for (const act of ACTS)
      for (const run of runsAt(act, (s) => s.kind === "vein")) {
        expect(canAct(game, run, "On the meadow, every foe's move shows.")).toBe(act === 1);
        expect(canAct(game, run, "In the King's Country, every foe's move shows.")).toBe(true);
        for (const id of pool(run)) expect([act, id, canAct(game, run, game.content.relics[id as never]!.says ?? "")]).toEqual([act, id, true]);
        expect(pool(run)).toContain(keepsakeId("hardhat"));
      }
  });

  // 2026-12-23.
  it("has a use for the deck at hand: each has one for the first deck, and one that names a card or a kind has none without it", () => {
    const unfit = (...cards: readonly ("brace" | "wall" | "pick" | "chisel")[]): readonly string[] => {
      const { run } = cloneState(newRun(game, { seed: seed(1), difficulty: "regular", ...(cards.length === 0 ? {} : { deck: cards.map((k) => ({ card: kindId(k), upgraded: true })) }) }));
      const suits = keepsakeSuits(game, run);
      return Object.values(game.content.relics).filter((r) => !suits(r.id)).map((r) => r.id);
    };
    const none = unfit("brace");
    expect([unfit(), unfit("brace", "wall", "pick", "chisel")]).toEqual([[], []]);
    for (const more of ["wall", "pick"] as const) expect([more, unfit("brace", more).length < none.length, unfit("brace", more).length > 0]).toEqual([more, true, true]);
    // One of a hard fight's two has one.
    for (let n = 1; n <= 40; n++) {
      const s = newRun(game, { seed: seed(n), difficulty: "regular", deck: [{ card: kindId("brace"), upgraded: true }] });
      const two = then(s, "eliteRelic", [keepsakeId("vest") as RelicId], rngKeys.relic(rngKeys.bossRelics(2) as never));
      expect([n, two.length, two.every((id) => none.includes(id))]).toEqual([n, 2, false]);
    }
  });

  // BRIEF 5.104: she can leave one that costs her something.
  it("is never one with a price of its own where an Event gives it unseen, and may be one after a hard fight", () => {
    for (const act of ACTS) {
      const priced = (all: readonly string[]) => PRICED.filter((k) => all.includes(keepsakeId(k))).length;
      const unseen = runsAt(act, (s) => s.kind === "bench").flatMap((run) => keepsakesLeft(game, run, { k: "keepsake" }));
      expect([act, unseen.length > 0, priced(unseen)]).toEqual([act, true, 0]);
      expect(priced(runsAt(act, (s) => s.kind === "vein").flatMap((run) => relicPool(game, run, ["common", "uncommon", "rare"])))).toBeGreaterThan(0);
    }
  });

  // Regression (2026-12-22): the second boss laid out the one passed over at the first.
  it("by a boss is none that the boss before laid out", () => {
    for (let n = 1; n <= 8; n++) {
      const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
      const three = rollRelics(game, s.run, rngKeys.bossRelics(1), relicPool(game, s.run, ["boss"]), 3, 0);
      const next = then(s, "bossRelic", three, rngKeys.bossRelics(2));
      expect([n, next.length, next.filter((x) => three.includes(x))]).toEqual([n, 3, []]);
    }
  });
});
