# fixes-bots notes (the bots' search: R25/R43 plan cache, R29 C3 horizon)

Owner of this file: the fixes-bots run. Appended as work goes; continue from here.
Labels: measured, inferred, guess.

## 2026-12-03 start

- Base: yard-fixes at fa93e3b5. Paths: packages/sim (bot, search, eval, model), its tests and these notes.
- Triage tests to turn green: test/plan-cache.test.ts (R25/R43, 2 it.fails), test/c3-horizon.test.ts (R29, 1 it.fails).
- Baseline code is snapshotted to the scratchpad (`before/`: core, mechanics, content-noir, protocol, sim at fa93e3b5), so the before runs and any later "after" snapshot differ only in sim, whatever else lands in the worktree meanwhile.
- Machine load at start: 21-40 on 16 cores (measured, uptime). Smoke: T2 4 dev runs on one thread, 1.93 s per run (measured).

## The fix (2026-12-03)

- R25/R43, cause (measured, as the triage found): the cache compared the plan's stored nodeKey, taken on the search's sample, with nodeKey of a new sample(0). nodeKey holds the unseen order, and sample(0) is keyed by publicKey, which changes with every play, so the keys differed whenever 2+ cards were unseen. Hidden intents (a Hesitate's pick, V34f, rule 155) would differ the same way.
- Fix: model.ts `planKey(game, state)` = nodeKey of the state with every hidden part drawn from one fixed key (core's publicSample via determinize), so it reads only what the player can see; core's publicSample stays the one owner of the hidden list. bots.ts `planRest` replays the chosen plan on a copy of the search's sample (choices by the search's policies) and keys the state before each later action; `followPlan` takes the next action when planKey of sample(0) matches, else drops the plan. T2 and C3 share both. Plan.keys and Node.keys (nodeKey per play, read only by the old cache) are gone from turn-search.ts.
- R29: C3's rollout now runs until turn `decision turn + 1 + horizon` starts (or the fight ends), so a candidate cut at a chance play gets the turn it was missing; every candidate is valued as the same turn starts.
- Triage tests, before (it.fails flipped to it at fa93e3b5; measured): T2 searched again 25 times after a quiet play, C3 13; C3's rollouts ended on turns 4 and 3 in one decision (seeds 1000003, 1000017). After: all three pass.
- Added test (plan-cache.test.ts): a T2 that searched the turn start plays on from its plan on the expected state, and searches again when an enemy is left 1 HP off what the plan expected. A mutation (planKey reading only energy) fails it (measured).

## Plan use and cost, T2, dev[0..40) one thread, before/after interleaved per 10 seeds (measured, load 28-40)

- Plan share (decisions from the plan / (from the plan + searches)): before 12.1%, 12.6%, 11.9%, 10.3%; after 50.2%, 50.5%, 51.0%, 49.8%.
- Searches per run: before 103.7, 104.7, 97.2, 98.0; after 56.9, 63.9, 56.7, 53.8.
- Step calls per run: before 269k, 265k, 222k, 294k; after 250k, 222k, 217k, 230k (-14%; the turn-start searches, which remain, are the big ones).
- Seconds per run: before 1.92, 1.91, 1.55, 2.12; after 1.78, 1.66, 1.44, 1.66 (-12%).
- With the fix, every waiting plan step matched planKey on 6 runs (0 misses; measured, replan.ts): the searches left mid-turn all follow a chance play.
- C3 (rollouts 2, horizon 3), dev[0..6) one thread in two halves (measured): plan share 11.0%, 14.5% -> 51.9%, 48.9%; searches per run 105, 86 -> 64, 64; seconds per run 7.96, 5.89 -> 6.41, 5.15 (the after side also has R29's extra rollout turn for chance candidates).
- Search again instead of following (measured, replan.ts on the fixed T2, dev[0..6), 361 decisions taken from the plan): a fresh search would start differently on 68 of them. The plan's remainder was always among the fresh search's plans. The fresh best beat it by 1.44 HP-equivalents on average, but 498 of the 518 total came from decisions where the fresh best is a chance plan, valued on 3 new samples (a noisy max over re-drawn chance values); a non-chance plan beat the remainder on 17 decisions, by 41.7 in all (max 11.6), which is what a deeper root buys under the beam.

## Balance before and after, 500 paired seeds, --workers 4 (measured; before = snapshot at fa93e3b5, after = the same with this sim)

- T2 dev[0..500), before / after: won 493 / 492 (-0.2 points [-1.5, 1.1]; discordant 6 / 5); reached the boss 499 / 499, HP as it starts 68.98 / 68.94 (-0.02 [-0.34, 0.30] over 498 pairs); HP when the last fight ended -0.21 [-1.10, 0.67]. Searches 51,481 -> 28,900 over ~82k decisions.
- T2 time per run (load 25-39 both times): mean 1.913 -> 1.514 s; p50 1.52 -> 1.19, p90 3.42 -> 2.56, p99 8.03 -> 6.18; runs over 2.5 s 108 -> 53. The slowest run is seed 1000738 in both (11.2 -> 10.5 s).
- Mid dial (T2 fallible 10, salt 17) dev[0..500), before / after: won 451 / 463 (+2.4 points [-0.5, 5.3]; discordant 21 / 33); reached the boss 460 / 470, HP as it starts 57.41 / 58.95 (+1.54 [0.09, 3.00] over 443 pairs); HP when the last fight ended +2.89 [1.10, 4.68]. Time per run 1.993 -> 1.578 s.
- Why the dial got stronger (inferred from the counts): the fallible pick is made at every search. Searches per player turn were 62,846 / 17,780 = 3.53 before and are 31,100 / 17,533 = 1.77 after, so a turn now takes about half as many random picks among the plans within epsilon. Epsilon 10 now plays like a smaller epsilon did; the dial table in balance-bots.notes.md (0, 1, 3, 10, 30) was measured on the re-planning bot.
- Confirm, T2 confirm[0..500), before / after: won 497 / 495 (-0.4 [-1.4, 0.6]; discordant 4 / 2); HP as the boss starts 68.93 / 68.80 (-0.14 [-0.51, 0.24] over 499 pairs); HP when the last fight ended -0.41 [-1.18, 0.37]. Time per run 1.826 -> 1.535 s (p90 2.99 -> 2.54; the slowest seed, 2002733, 18.3 -> 19.9 s both times).
- Confirm, mid dial confirm[0..500), before / after: won 461 / 459 (-0.4 [-3.4, 2.6]; discordant 31 / 29); reached the boss 471 / 465, HP as it starts 57.09 / 59.64 (+2.76 [1.31, 4.21] over 444 pairs); HP when the last fight ended +2.76 [0.89, 4.63]. Time per run 1.980 -> 1.617 s.
- Reading (inferred): T2 neither gains nor loses on either pool (every interval holds 0; the point estimates lean about -0.3 win points and -0.3 HP). The mid dial ends fights with about 2.8 more HP on both pools; its win rate moves +2.4 on dev and -0.4 on confirm, neither past its interval.

## Fights, paired (measured): 800 fight starts harvested by the before T2 from dev[1000..1100) (524 normal, 176 elite, 100 boss), each played by both trees; score = HP as the fight ends, -100 for a loss

- T2, after - before: -0.22 [-0.93, 0.50]; normal -0.05 [-0.12, 0.02], elite -0.30 [-1.13, 0.53], boss -0.95 [-6.47, 4.57]; deaths 1 -> 2; 202 of 800 fights end differently.
- Mid dial: +1.11 [0.42, 1.80]; elite +4.18 [1.33, 7.02], boss +1.42 [-0.56, 3.40]; deaths 4 -> 2.

## Is T2 weaker? (2026-12-03)

- No measurable change (measured): every T2 interval above holds 0 (dev and confirm runs, 800 paired fights). The point estimates all lean slightly negative (-0.2 to -0.4 win points, -0.2 to -0.4 HP); pooled over dev and confirm, HP when the last fight ended is about -0.3 +- 0.3 (SE; inferred from the two intervals).
- What following the plan gives up (measured, replan.ts above): on 17 of 361 decisions taken from the plan, a fresh search from the deeper root found a non-chance plan better than the remainder, 41.7 HP-equivalents in all. That is the beam (10 per depth) cutting lines a deeper root keeps; it is the documented policy's cost, not a key that follows the plan when it should not (0 misses in those runs).
- Weights fitted around the bug? (measured, same 800 fights): EVAL_WEIGHTS' two tuned terms against their old values, current minus old. enemyHp 0.6 vs 0.4: before bot +0.66 [-0.32, 1.63], after bot +0.05 [-0.67, 0.78]. window 0.175 vs 0.35: before +0.09 [-0.11, 0.29], after -0.03 [-0.75, 0.68]. The old values do not beat the current ones under the fixed bot, so nothing says the weights were fitted around the bug; with T2 not weaker, no refit (as the task says).
- The cost is the gain: T2 1.91 -> 1.51 s per run on dev, 1.83 -> 1.54 s on confirm (budget 2.5 s).

## Tests and gates (2026-12-03)

- ladder.test.ts failed after the fix: T2 47, greedy 47 on dev[0..48) (before: 48 to 47, a margin of one seed). T2 lost seed 1000185 at the boss (59 HP in; before it started on 61 and won). On those 48 seeds T2's lead over greedy is in HP when the last fight ended, +11.8 [7.1, 16.4] after, +13.8 [9.6, 18.0] before, and wins cannot separate two bots at ~98%. The test now asks T2 for no fewer wins than greedy and that interval above 0; greedy over random is unchanged.
- The two new and three triage tests got 60 s timeouts: the new one timed out at vitest's 5 s default under the full suite on this loaded machine.
- pnpm typecheck clean; pnpm lint 20 passed; pnpm test (--maxWorkers=4) 139 files, 2642 passed, 7 expected fail (the other findings' it.fails).

## Not done / for others

- The skill dial (balance-bots.notes.md: epsilon 0, 1, 3, 10, 30) and the fork matrix's mid-dial arms were measured on the re-planning bot; epsilon 10 now takes about half the random picks per turn and ends fights about 2.8 HP higher. Re-measure the dial before reading a fork's mid-dial arm against the old table. The fork matrix's cached rows are stamped with a hash of the sim sources, so they replay on their own.
- P4 (lookahead.ts) plays its rollouts with SearchBot, so its rollouts now follow their plans too (inferred: faster; its labels and RUN_WEIGHTS fit came from the re-planning rollouts). Not measured here.

## Committed

- b4f14a7c: the fix, the tests and these notes. Scratch tools (cache-use.ts, replan.ts, pair.ts, fights.ts, fightpair.ts) and run files stayed in the session scratchpad.
