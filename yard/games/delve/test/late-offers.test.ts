// The late offers (A4 r2, 2026-12-18; LN439, LN440, LN461). The owner on Hard (BRIEF 5.50): a card offered late came at
// the starter's stone, or a tier above it, far below the tier the deck had reached at the forge, so taking one late was
// taking a weaker card. LN440's split, built as given (content/index.ts `offerTierByAct`): half arrive at the act's tier
// and half one below, so Act 3's offers are tier 3 or tier 4. Act 1's share moved on measurement (LN461, LN438): its
// offers stay at the starter's stone. Before it, every offer in Act 3 was tier 1 or 2 and this file failed.

import { describe, expect, it } from "vitest";
import type { RngKey } from "../../../packages/core/src/index.ts";
import { cloneState, newRun, rollCardOffer, rollFenceStock, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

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
    // A4 r4 fixer (2026-12-20; LN439): her second shelf's own cards (ADDENDUM-12, LN538) are late offers too.
    // Her first shelf is traded for since 2026-12-22, and a card there comes at the tier of the one given.
    for (const c of rollFenceStock(game, run).secondShelf ?? []) trader.set(c.offer.tier, (trader.get(c.offer.tier) ?? 0) + 1);
  }
  return { reward, trader };
}

const share = (m: ReadonlyMap<number, number>, tier: number): number => (m.get(tier) ?? 0) / [...m.values()].reduce((a, b) => a + b, 0);

describe("LN440: a late offer arrives at the act's tier or one below it, half each", () => {

  for (const act of [2, 3] as const) {
    it(`Act ${act}: every card a reward or the Trader offers is tier ${act} or ${act + 1}, about half each, rares among them`, () => {
      const { reward, trader } = tiersIn(act);
      for (const [where, m] of [["reward", reward], ["trader", trader]] as const) {
        expect([where, [...m.keys()].sort()]).toEqual([where, [act, act + 1]]);
        expect([where, Math.abs(share(m, act + 1) - 0.5) < 0.08]).toEqual([where, true]);
      }
    });
  }
});
