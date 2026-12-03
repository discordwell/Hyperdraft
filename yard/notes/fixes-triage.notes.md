# Fixes triage: which open review-4a findings still reproduce (2026-12-03)

Task: for R3, R42, R10, R17, R23/R39, R24, R25/R43, R26/R40, R27, R29 and the
two END TURN forecast readings (rule 154 "current Block", rule 47/154 fleeing
enemy), decide still present / already fixed / not a defect at the head of
`yard-fixes`, write the failing tests (`it.fails`, marked with the finding's
number), and size each defect against the numbers balance work reads. No fixes.

Head at start: 16582ba1. Labels: measured, inferred, guess.

## Progress log

### 12:45 code read at head (16582ba1)
- R3: `zones.ts shuffleDiscardIntoDraw` still passes `piles.discard` unsorted to `rollShuffle`. Present (read from code).
- R42: `leads.ts drawLead` still `pool[roll(pool.length)]`; `rewards.ts rollRelics` and `fence.ts rollFenceStock` still splice at `rollBelow(.., pool.length)` from `relicPool` (owned relics removed). Present (read from code).
- R10: 1ca345ca fixed the day-12 souring half (a lead that would sour on the boss's day vanishes; board-truth.test.ts covers it). harness.ts:190-196 still counts every `leadArrived` as offered and every non-followed `leadGone` as cold, so a soured re-add still counts twice. Present in part (read from code).
- R17: bin/coverage.ts still merges sampled-encounter coverage into the run coverage (`cov` shared). Present (read from code).
- R23/R39: harness.ts:203 and :230 unchanged in logic. New shape since e352b4cd: `bossHp` is set only in `startEncounter`, so a chained boss leaves `row.bossHp` null; `bossReached`, mean HP at the boss, and the fork matrix's `bossHpDiff` (fork-matrix.ts:214) all drop that run. fork-meter.ts keys on `enc.key` and handles the chain itself. Present (read from code).
- R24: ab.ts accept still `log((1-beta)/alpha)` per side. Present (read from code).
- R25/R43: bots.ts:144 and encounter-search.ts:93 still compare full nodeKey incl. unseen order. Present (read from code).
- R26/R40: ab.ts finalHp still last hpCurve point (post heal). e352b4cd added a separate "HP as the boss starts" line (bossDiff), which the fork matrix reads instead; "final HP B - A" is still printed and still post-heal. Present (read from code).
- R27: harness addRun still credits every relic in the final state; run-policy relicScore still flat (relicValue 14 for every relic). Present (read from code).
- R29: encounter-search.ts playPlan/rollout unchanged. Present (read from code).

### 12:50 forecast readings (measured with review-4a/triage/forecast-readings.ts, forecast-mouthguard.ts)
- Rule 154 "after your current Block absorbs what it can": the screen uses Block as it stands when each hit lands. Rainy Day Fund (end-of-turn Block): Block now 0, Incoming {3, 0 after Block}, 0 lands. Mouthguard (Block gained mid enemy turn): Block now 0, Incoming {4, 1 after Block}, 1 lands. Measured. The screen is right about what happens; the sentence's "current" is not what it computes (observe.ts:214's doc says "current Block" too). Not a behaviour defect; the sentence needs making exact.
- Fleeing enemy: two Biters that flee when the end-of-turn Both spend fills step 1. Screen shows each "Bite 3" (text screen: "intends Bite 3" twice), Incoming {0, 0}, and nothing lands. Measured. Incoming follows rule 154 ("every enemy that will live to act"). The intents do not follow rule 47 ("the number in a shown intent is the hit as it will land if you end your turn now"): 3 is shown and nothing lands; the shown hits (6) do not add up to Incoming (0). forecast.ts reads an actor that never comes to act "as it stands now" by design.
- Side observation (measured, latent): an intent whose own first part applies Exposed to you shows its pre-Exposed number (test enemy: "1 Exposed on you and 3 damage", 4 lands; Incoming 4). Rule 47 only counts earlier intents' statuses. No noir action applies a status before an attack in the same action (scan: none), so latent.

### 13:05 tests written (each shown failing at head with it.fails -> it, and passing under a throwaway candidate fix applied with git apply and reversed; patches in the session scratchpad)
- R3: packages/core/test/engine/reshuffle-129.test.ts. Fails at head: seed 1, discard [1..6] deals [3,1,6,5,2,4], [2,1,..] deals [3,2,6,5,1,4]. Passes with the discard sorted by uid before rollShuffle. Measured.
- R42: packages/core/test/run/pool-draws-129.test.ts (lead, Fence, elite relic, bonus relic; real rng, small test world). All four fail at head (e.g. seed 2: p1 offered before turns day 3's p3 into p6; seed 1 holding ru1 turns the Fence's [rf1,rc2,rc1] into [rf1,rc1,rr1]). All four pass with a keyed per-item priority draw (lowest priority still in the pool wins). Measured.
- R10, R23/R39, R26/R40, R27 (two tests): packages/sim/test/harness-books.test.ts, real noir runs through playMeasuredRun (greedy; a SteerBot that lets elites sour and follows an elite on day 11).
  - R23/R39 at head: dev seed 1000010 (steer) closes soured twelve_dollars_and_a_watch on day 11 and starts sorkins_vault in the same step: row.encounters 11 for 12 fights, the boss has no row, row.bossHp null. Measured.
  - R10 at head: seed 1000003 a1_9_big_sal offered 2, cold 2. Measured.
  - R26/R40 at head: seed 1000003 greedy won, boss fight ended on 48 HP, A/B final HP reads 65. Measured.
  - R27 at head: late_hours taken after the last fight shows runs 1 / won 1; reversing the boss relic offer flips the pick from late_hours to blank_check. Measured.
  - All five pass with a candidate harness (close on enc.key change, open when no encounter is tracked, count unsoured leadArrived, cold once per lead, lastFightHp on the row, relics credited when held at an encounter start, ties broken by action key). Measured.
- R24: packages/sim/test/sprt.test.ts, exact chance under H0 with summarise() deciding each state, checked after every discordant pair, up to 400. At head: a winner is declared 9.07% of the time (each side 4.5%). With accept at log((1-beta)/(alpha/2)): 4.5% in all, passes. Measured.
- R25/R43: packages/sim/test/plan-cache.test.ts, cold opens of dev runs, true state, counts searches right after a play that met no chance (unseen size, shuffles, nextEnemyUid unchanged). At head T2: 25 of 37 such decisions searched again; C3: 13 of 19. With the cache comparing field 10 as a multiset: 0, passes. Measured.
- R29: packages/sim/test/c3-horizon.test.ts, a spy PublicModel keeps C3's rollout samples (played in place). At head (horizon 2): seed 1000003 decision 1 has in-fight rollouts ending on turns 4 and 3. With a chance candidate's rollout playing horizon + 1 turns: all equal, passes. Measured.
- R17: packages/sim/test/census-reach.test.ts runs `bin/coverage.ts 150 2 0` (3 s). At head all 10 boss relics count as fired (from sampled encounters). With a separate run coverage feeding the report: all 10 listed never fired, passes. Measured.
- Rule 47 reading (fleeing enemy): packages/protocol/test/truth/forecast-readings.test.ts. At head the shown hits are 6, Incoming 0, nothing lands. With forecast.ts not showing an enemy that never comes to act in the copy's enemy turn: passes, and forecast.test.ts still passes. Measured. Rule 154 reading (Block): the same file pins Mouthguard (passing), next to forecast.test.ts's Rainy Day Fund.
- Typecheck of tests (tsconfig.test.json) clean; the 8 new files: 3 passed, 16 expected fail.
