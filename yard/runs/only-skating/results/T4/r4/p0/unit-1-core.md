# T4 r4 p0 unit-1-core: the run verbs core lacked

Unit `core` of the architect's plan: asks `T3-most-health` and `T3-coin-shop`, built in the gameplay lane's core.
Both asks were still open with no answer from the harness, so this unit built them. Every change is additive: a game
that sets none of the new fields plays exactly as before. Nothing is committed.

## What was built

| Path | What |
|---|---|
| `yard/packages/core/src/run/most-health.ts` (new) | `lowerMostHealth(sim, n, floor = 1, by?)`: takes `n` off `run.maxHp`, never under `floor` and never under 1, and never raises a most already under the floor. Health above the new most comes down to it with an `hp` event (cause `bleeding`, credited to `by` where given), so the Tier 0 fold and every reader that follows health by its events match the state. No new event: the module words the cut with `emitMech`. Returns what came off. `raiseMostHealth(sim, n)`: adds `n` to the most and heals as much (Regrowth's "15 more health"), with the heal's `hp` event. Both take a `Sim`, so `run.close` (an `EncSim`) and `hub.apply` call them as they are. |
| `yard/packages/core/src/content.ts` | `CardDef.shopOnly?: true`: a fight's, an elite's, a boss's and a prize's offer never draws the card. `Economy.goldSpread?: { normal, elite, boss }`: a won fight pays a whole number from `gold - spread` to `gold + spread`, each as likely. `gold` stays the middle, so the wiki and the sims, which read one number, read the mean. `Economy.fence.shopOnly?`: how many of the shop's `cards` come from shop-only cards (the last slots). `Economy.fence.odds?: "normal" \| "elite"`: the odds the shop's rarities are rolled at (synthesis 2.11: "five at a hard fight's odds"). `goldRange(eco, tier)`: the range a screen says; it throws for a spread that is not a whole number from 0 to the tier's gold. |
| `yard/packages/core/src/run/rewards.ts` | `rewardCards` leaves shop-only cards out. `shopOnlyCards(game)` returns them. `caseGold(game, run, tier, enc)` draws a fight's gold on its own stream through `rollIndex`, so an example can force it. `closeCase` pays `caseGold`. |
| `yard/packages/core/src/run/fence.ts` | `rollFenceStock` fills the last `fence.shopOnly` slots from shop-only cards and the rest from the reward pool, at `fence.odds`. A slot whose pool runs out stays empty and is never filled from the other pool. A `shopOnly` count outside 0 to `cards` throws. The counters are unchanged, so every existing game's stock draws as before. |
| `yard/packages/core/src/rng-keys.ts` | `rngKeys.gold(enc)`: a won fight's gold. |
| `yard/packages/core/src/index.ts` | Exports `run/most-health.ts`. |

Removal cost already goes up each time in core: 75, then 25 more for each removal bought (`removalPrice`, rule 127).
There was nothing to build. A test pins it, because the pack's economy (2.11) depends on it.

## Tests

- `yard/packages/core/test/most-health.test.ts` (8): the cut with health held under it and its event; health already
  under the new most left alone; the floor, the floor of 1, and a most already under the floor; `by` credited; the
  Tier 0 fold holds from 70, 68 and 40; bad counts refused; raising heals as much and keeps the fold; and a risk module
  that calls both: its `run.close` takes 4 a fight down to 30 over 12 fights, and its `hub.apply` gives 15 back. Both
  run under the L62 guard.
- `yard/packages/core/test/coin-range.test.ts` (5): no spread pays exactly as before; with a spread every number of
  10 to 20, 25 to 35 and 95 to 105 comes up over 300 dev seeds; the mean is `gold`; the same fight and seed pay the same,
  a forced roll pins the draw, and two fights draw on two streams; a bad spread is refused.
- `yard/packages/core/test/shop-only.test.ts` (7): no fight's offer at any tier draws a shop-only card over 200 seeds;
  the shop's last two of seven slots are always shop-only and its first five never are; a spent shop-only pool leaves
  its slot empty; a game with none is unchanged and a count past the stock is refused; the opening choice still lists
  what the content lists; `fence.odds: "elite"` rolls at elite odds; the removal is 75, 100, 125, 150.
- Each test fails without its change: the verbs did not exist, gold was always `gold[tier]`, and the reward pool held
  every card.
- Runs: the three files and `yard/packages/core/test/run` pass (31 files, 267 tests). The fast tests of every gameplay
  package (core, sim, mechanics, content-noir, content-anchor, content-plant, content-probe, protocol, wiki, players)
  ran at 3 workers: 291 of 292 files and 4,216 of 4,217 tests pass. The one failure is
  `yard/packages/core/test/manifest.test.ts`: it loads only-skating's pack, which imports `content/gods.ts`, and that
  file does not exist until unit `acts` lands. That failure comes from the pack rebuild, not from this change.
- Typecheck: core, the test project, every named package (sim, protocol, wiki, players, client, shell, harness, loops
  and the rest) and every other game's projects are clean. Delve's client misses an `art-runs` manifest. That error was
  there before this change.

## For the integrator

The answer line for each ask:

- `T3-most-health`: "Built in the gameplay lane, whose path packages/core is (T4 r4 unit core): run/most-health.ts
  `lowerMostHealth(sim, n, floor, by?)` lowers most health for the run and holds health under it with an `hp` event,
  and `raiseMostHealth(sim, n)` raises it and heals as much. Both take a Sim, so `run.close` and `hub.apply` call them.
  Regressions are in packages/core/test/most-health.test.ts, with a risk module that calls both under the L62 guard."
- `T3-coin-shop`: "Built in the gameplay lane (T4 r4 unit core): `Economy.goldSpread` (a fight's gold from a range by
  tier, drawn on rngKeys.gold by the run's seed; `goldRange` is the range a screen says), `CardDef.shopOnly` (never in
  a reward), `Economy.fence.shopOnly` (the shop's count of such cards) and `Economy.fence.odds`. Regressions are in
  packages/core/test/coin-range.test.ts and shop-only.test.ts."

Changes outside this unit's paths, needed once the pack sets `goldSpread` (no unit owns these paths):

1. `yard/packages/core/src/run/leads.ts` `rewardText` says `${pay.gold} gold`. The map's tooltip (shell `RunMap`
   reads `says`) would then promise 15 for a fight that pays 10 to 20. Fix: take the range with
   `goldRange(game.content.economy, kase.tier)` and say `lo` alone when `lo === hi`, else "`lo` to `hi`". `goldRange`
   is in `content.ts` so that leads.ts imports it with no cycle, because rewards.ts imports leads.ts.
2. `yard/packages/wiki/src/cases.ts` says `${eco.gold[tier]} gold` for each fight. It should say the same range.
3. `yard/games/only-skating/players/forks.ts` `maxHpOf` reads `economy.maxHp`. Once most health moves in a run, it
   should read `run.maxHp`. That file belongs to unit forks.

## Carried and dropped

T4 r1 changed nothing in core (its core-side fix, `T4-incoming-payload`, was in `packages/sim`), so nothing was
carried or dropped here. No existing core test changed.

## Decisions

| What | Alternative | Evidence | To overrule |
|---|---|---|---|
| Health held under a lower most comes down with an `hp` event of cause `bleeding` | cause `damage` (silent in the log); a new event kind | Tier 0 folds `hp` events into the view, so a silent drop breaks the fold. `loseHp` names `bleeding` as "a module's loss that is no hit". only-skating has no over-time status, so the line reads "You lose 4 health." No new event for the client or the wiki to word | change `cause` in `run/most-health.ts` |
| `raiseMostHealth` heals as much as it adds | raise the most alone | The reference game's max health gain does this. Regrowth says "15 more health" | drop the `healRun` call |
| The coin range is a spread each way around `gold` | a low and high pair per tier | The architect said the other games and the wiki still read one number, which now reads as the mean | replace `goldSpread` with a pair |
| Shop-only cards take the stock's last slots, and a slot whose pool runs out stays empty | fill an empty slot from the other pool | LN538: the shop sells different cards. A shop-only slot filled from the reward pool would sell a reward card in its place | `continue` in `rollFenceStock` |
| Added `fence.odds`, which neither ask names | leave the shop at a normal fight's odds | Synthesis 2.11: "five at a hard fight's odds". The pack cannot set it without core | drop `fence.odds` and its test |

## Done

- Both asks built in core, additive, with 20 tests. Every gameplay package's fast suite passes except the manifest
  test, which waits on only-skating's own pack. Every package and every other game typechecks.
- Late notes read at the start, at each note and before this report: 230 rows, LN257 to LN658, unchanged.

## Open

1. Once the pack sets `goldSpread`, the map's tooltip and the wiki say one number for a range (leads.ts, wiki
   cases.ts; see above). That is a change for the integrator outside this unit's paths.
2. The asks also asked for the verb to be known to the contract page (`docs/yard/harness/X4-contract.md`, next to
   `loseForRun`) and to `mechanic.contract`. Both are harness paths. Nothing in `mechanic.contract` rejects a module that
   calls the verbs.
