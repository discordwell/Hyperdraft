// The late offers (A4 r2, 2026-12-18; LN439, LN440, LN461). The owner on Hard (BRIEF 5.50): a card offered late came at
// the starter's stone, or a tier above it, far below the tier the deck had reached at the forge, so taking one late was
// taking a weaker card. LN440's split, built as given (content/index.ts `offerTierByAct`): half arrive at the act's tier
// and half one below, so Act 3's offers are tier 3 or tier 4. Act 1's share moved on measurement (LN461, LN438): its
// offers stay at the starter's stone. Before it, every offer in Act 3 was tier 1 or 2 and this file failed.

import { describe, expect, it } from "vitest";
import type { GameState, RngKey } from "../../../packages/core/src/index.ts";
import { cloneState, legalAction, makeMap, newRun, rollCardOffer, rollFenceStock, seed, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { BENCH } from "../content/map.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import { intoFirstFight } from "./helpers/first-fight.ts";

const ROLLS = 400;
const OFFER_TIERS = ["normal", "elite", "boss"] as const;

/** The tiers of every card offered over `ROLLS` reward rolls and as many Trader stocks in `act`, by tier. */
function tiersIn(act: 1 | 2 | 3): { readonly reward: ReadonlyMap<number, number>; readonly trader: ReadonlyMap<number, number> } {
  const reward = new Map<number, number>();
  const trader = new Map<number, number>();
  const run = cloneState(newRun(game, { seed: seed(440), difficulty: "hard" })).run;
  run.act = act;
  for (let i = 0; i < ROLLS; i++) {
    for (const o of rollCardOffer(game, run, `offer/late-${act}-${i}` as RngKey, OFFER_TIERS[i % OFFER_TIERS.length]!)) reward.set(o.tier, (reward.get(o.tier) ?? 0) + 1);
    run.fenceVisits = i;
    for (const c of rollFenceStock(game, run).cards) trader.set(c.offer.tier, (trader.get(c.offer.tier) ?? 0) + 1);
  }
  return { reward, trader };
}

const share = (m: ReadonlyMap<number, number>, tier: number): number => (m.get(tier) ?? 0) / [...m.values()].reduce((a, b) => a + b, 0);

describe("LN440: a late offer arrives at the act's tier or one below it, half each", () => {
  it("as given in Acts 2 and 3, with a dated comment: the act's seam metal (tiers 3, 4) and half one below; Act 1 all one below", () => {
    expect(game.content.economy.offerTierByAct).toEqual({ tier: COURSE_TUNING.seamMetal, below: [10000, 5000, 5000] });
    expect(COURSE_TUNING.seamMetal).toEqual([2, 3, 4]);
  });

  it("Act 1: every card a reward or the Trader offers is the starter's stone, as before LN440 (LN438: the opening stays)", () => {
    const { reward, trader } = tiersIn(1);
    expect([[...reward.keys()], [...trader.keys()]]).toEqual([[game.content.tuning.starterTier], [game.content.tuning.starterTier]]);
  });

  for (const act of [2, 3] as const) {
    it(`Act ${act}: every card a reward or the Trader offers is tier ${act} or ${act + 1}, about half each, rares among them`, () => {
      const { reward, trader } = tiersIn(act);
      for (const [where, m] of [["reward", reward], ["trader", trader]] as const) {
        expect([where, [...m.keys()].sort()]).toEqual([where, [act, act + 1]]);
        expect([where, Math.abs(share(m, act + 1) - 0.5) < 0.08]).toEqual([where, true]);
      }
    });
  }

  it("a boss's offer, all rares, arrives at the act's tier too", () => {
    const run = cloneState(newRun(game, { seed: seed(441), difficulty: "hard" })).run;
    run.act = 3;
    const tiers = new Set<number>();
    for (let i = 0; i < 100; i++) for (const o of rollCardOffer(game, run, `offer/late-boss-${i}` as RngKey, "boss")) tiers.add(o.tier);
    expect([...tiers].sort()).toEqual([3, 4]);
  });
});

// A4 r2 fixer (2026-12-19; LN439, LN440): Keld's bench is offered as a reward is, a choice of three or none, and its
// Drystone Wall is a card the forge raises. Its cards came at the starter's stone in every act (core rewards.ts
// `prizeCards`, the found tier), so an Act 3 wall was the late offer LN439 names. Now they arrive as a reward's do.
describe("LN439: Keld's bench offers its cards at the act's tier, as a reward does", () => {
  /** The bench's offer on seed `n` in `act`, travelled to from the row before it; null when that map has no bench past its first row. */
  function benchOffer(n: number, act: 1 | 2 | 3): readonly { readonly card: string; readonly tier: number }[] | null {
    const s: GameState = cloneState(intoFirstFight(game, newRun(game, { seed: seed(n), difficulty: "regular" })));
    s.screen = { screen: "board" };
    s.run.act = act;
    s.run.day = 2;
    const map = makeMap(game, s.run, act);
    const bench = map.stops.find((x) => x.kind === "bench" && x.row > 0);
    const from = bench === undefined ? undefined : map.stops.find((x) => x.row === bench.row - 1 && x.to.includes(bench.id));
    if (bench === undefined || from === undefined) return null;
    map.at = from.id;
    s.run.map = map;
    const travel = legalAction(game, s, `travel:${bench.id}`);
    const at = travel === null ? null : step(game, s, travel.action);
    if (at === null || !at.ok || at.state.screen.screen !== "reward") return null;
    const choice = at.state.screen.queue[0];
    return choice?.choice === "card" ? choice.options : null;
  }

  /** The tiers the bench offers its cards at over the first seeds whose map has one, in `act`. */
  function benchTiers(act: 1 | 2 | 3): ReadonlyMap<number, number> {
    const out = new Map<number, number>();
    let benches = 0;
    for (let n = 1; n <= 400 && benches < 60; n++) {
      const offer = benchOffer(n, act);
      if (offer === null) continue;
      benches++;
      expect(offer.map((o) => o.card)).toEqual(BENCH.map(kindId));
      for (const o of offer) out.set(o.tier, (out.get(o.tier) ?? 0) + 1);
    }
    expect(benches, `benches found in act ${act}`).toBeGreaterThan(20);
    return out;
  }

  it("Act 1: the starter's stone, as before", () => {
    expect([...benchTiers(1).keys()]).toEqual([game.content.tuning.starterTier]);
  });

  for (const act of [2, 3] as const) {
    it(`Act ${act}: tier ${act} or ${act + 1}, about half each`, () => {
      const m = benchTiers(act);
      expect([...m.keys()].sort()).toEqual([act, act + 1]);
      expect(Math.abs(share(m, act + 1) - 0.5) < 0.15).toBe(true);
    });
  }
});
