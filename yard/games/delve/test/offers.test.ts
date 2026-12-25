// What a run is offered (KEPT.md, bugs 9 and 10; rulings 8, 10 and 12): the rewards after a fight, the stall's two shelves,
// and the keepsakes of the harder fights and the bosses.

import { describe, expect, it } from "vitest";
import type { MapStop, RelicRarity, RngKey, RunState } from "../../../packages/core/src/index.ts";
import { cloneState, fenceOnlyCards, makeMap, newRun, relicPool, rngKeys, rollCardOffer, rollFenceStock, rollRelics, seed, step } from "../../../packages/core/src/index.ts";
import { EVENTS, betOf, givesOf } from "../content/events.ts";
import { game } from "../content/index.ts";
import { ROAD_POOL, RUN_POOL } from "../content/pool/skeleton.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { canAct, keepsakeSuits } from "../mechanics/course/offers.ts";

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

  // Regression (2026-12-22): the hard fight of Act 2 laid out one keepsake, and what it did was on the meadow, which the run had left.
  it("can still do something in what is left of the run", () => {
    const pool = (run: RunState) => relicPool(game, run, ["common", "uncommon", "rare"] as readonly RelicRarity[]) as readonly string[];
    for (const act of ACTS)
      for (const run of runsAt(act, (s) => s.kind === "vein")) {
        expect(canAct(game, run, "On the meadow, every foe's move shows.")).toBe(act === 1);
        expect(canAct(game, run, "In the Old Country, every foe's move shows.")).toBe(true);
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
  });

  // Regression (2026-12-22): the second boss laid out the one passed over at the first.
  it("by a boss is none that the boss before laid out", () => {
    for (let n = 1; n <= 8; n++) {
      const s = cloneState(newRun(game, { seed: seed(n), difficulty: "regular" }));
      const three = rollRelics(game, s.run, rngKeys.bossRelics(1), relicPool(game, s.run, ["boss"]), 3, 0);
      const r = step(game, { ...s, screen: { screen: "reward", queue: [{ choice: "bossRelic", options: three }], later: [{ choice: "bossRelic", key: rngKeys.bossRelics(2) }], followUps: [], bossClosed: false } }, { t: "takeRelic", relic: three[0]! });
      const open = r.ok && r.state.screen.screen === "reward" ? r.state.screen.queue[0] : undefined;
      if (open?.choice !== "bossRelic") throw new Error("no second boss's choice");
      expect([n, open.options.length, open.options.filter((x) => three.includes(x))]).toEqual([n, 3, []]);
    }
  });
});
