# T4 r4 p0 unit-1-core: notes

- Unit `core` of the architect's plan: run verbs core lacks (asks T3-most-health, T3-coin-shop).
- Lane: yard-trunk-lanes/only-skating/gameplay. Paths: yard/packages/core/src/{content.ts, run/rewards.ts, run/fence.ts,
  run/most-health.ts (new), rng-keys.ts, index.ts}, yard/packages/core/test/{most-health,coin-range,shop-only}.test.ts.
- Late notes at start: 230 rows, LN257 to LN658. Mine: LN538 (shop wider than reward), LN540 (coin range), LN541 (Spire economy).
- Asks T3-most-health and T3-coin-shop: both open, no harness answer. Build them here.
- Built (uncommitted, in the lane): content.ts `CardDef.shopOnly`, `Economy.goldSpread`, `fence.shopOnly`, `fence.odds`;
  rng-keys `gold(enc)`; rewards.ts `rewardCards` less shop-only, `shopOnlyCards`, `goldRange`, `caseGold` (closeCase pays it);
  fence.ts draws the last `shopOnly` slots from shop-only cards at `fence.odds`; run/most-health.ts `lowerMostHealth`
  (floor, hp held under with an `hp` bleeding event for the Tier 0 fold), `raiseMostHealth` (heals as much); index exports.
- Removal already rises (75 + 25 each, fence.ts removalPrice): nothing to build.
- test/coin-range.test.ts: 5 pass. Late notes re-read: 230 rows, unchanged.
- Moved goldRange to content.ts (on the Economy) so leads.ts can say the range with no import cycle (rewards imports leads).
- Tests: coin-range 5, shop-only 7, most-health 8, all pass; core/test/run 28 files pass. Packages' fast tests at 3
  workers: 291 of 292 files pass; the one failure is core manifest.test loading only-skating's pack, which lacks
  content/gods.ts until unit acts lands (not this unit's). tsc clean: core, test project, every named package, every
  other game (delve's client misses an art-runs manifest, there before this change).
- Late notes re-read before the report: 230 rows, LN658 last, unchanged. Asks T3-most-health and T3-coin-shop still open.
- Report written: run/results/T4/r4/p0/unit-1-core.md. Late notes at the last read: 230 rows, LN658 last; LN538, LN540, LN541 taken, the rest not mine.
